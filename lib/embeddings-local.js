// 可选本地 embedding 后端适配（T1.4）：不随包分发模型、不自动下载/安装依赖、不联网。
// 只有用户自行安装 @huggingface/transformers 并放置合规模型目录后才生效；任何异常都返回明确失败原因。

import { existsSync, statSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

function errText(e) {
  if (e && typeof e.message === 'string' && e.message) return e.message
  try { return String(e) } catch { return 'unknown-error' }
}

function isModuleNotFound(e) {
  const code = e && e.code ? String(e.code) : ''
  if (code === 'ERR_MODULE_NOT_FOUND' || code === 'MODULE_NOT_FOUND') return true
  const msg = errText(e)
  return /Cannot find (package|module)|Failed to resolve (module|import)/i.test(msg)
}

function safeStat(p) {
  try { return statSync(p) } catch { return null }
}

export async function loadLocalProvider(cfg = {}, options = {}) {
  try {
    const c = cfg && typeof cfg === 'object' ? cfg : {}
    const opts = options && typeof options === 'object' ? options : {}
    const modelPath = String(c.modelPath ?? '').trim()
    if (!modelPath) return { ok: false, reason: 'model-path-missing' }
    const dirStat = safeStat(modelPath)
    if (!dirStat) return { ok: false, reason: 'model-path-missing' }
    if (!dirStat.isDirectory()) return { ok: false, reason: 'model-path-not-directory' }

    const configPath = path.join(modelPath, 'config.json')
    const tokenizerPath = path.join(modelPath, 'tokenizer.json')
    const onnxDir = path.join(modelPath, 'onnx')
    const configStat = safeStat(configPath)
    const tokenizerStat = safeStat(tokenizerPath)
    const onnxStat = safeStat(onnxDir)
    if (!configStat || !configStat.isFile() || !tokenizerStat || !tokenizerStat.isFile() || !onnxStat || !onnxStat.isDirectory()) {
      return { ok: false, reason: 'model-files-missing' }
    }
    let onnxFiles
    try {
      onnxFiles = readdirSync(onnxDir).filter((name) => String(name).toLowerCase().endsWith('.onnx'))
    } catch {
      return { ok: false, reason: 'model-files-missing' }
    }
    if (onnxFiles.length === 0) return { ok: false, reason: 'model-files-missing' }

    let modelConfig
    try {
      modelConfig = JSON.parse(readFileSync(configPath, 'utf8'))
    } catch {
      return { ok: false, reason: 'model-config-invalid' }
    }
    const dim = Number(modelConfig && modelConfig.hidden_size)
    if (!Number.isInteger(dim) || dim <= 0) return { ok: false, reason: 'model-config-invalid' }

    const pipelineFactory = typeof opts.pipelineFactory === 'function' ? opts.pipelineFactory : null
    let mod = null
    if (!pipelineFactory || typeof opts.importModule === 'function') {
      const importModule = typeof opts.importModule === 'function'
        ? opts.importModule
        : (name) => import(name)
      try {
        mod = await importModule('@huggingface/transformers')
      } catch (e) {
        if (isModuleNotFound(e)) return { ok: false, reason: 'optional-package-missing' }
        return { ok: false, reason: `local-backend-unavailable:${errText(e)}` }
      }
    }
    const modulePipeline = mod && typeof mod.pipeline === 'function' ? mod.pipeline : null
    if (!pipelineFactory && !modulePipeline) {
      return { ok: false, reason: 'local-backend-unavailable:pipeline-missing' }
    }
    if (mod && mod.env && typeof mod.env === 'object') {
      mod.env.allowRemoteModels = false
      mod.env.allowLocalModels = true
    }

    const modelName = String(c.model ?? '').trim() || path.basename(path.resolve(modelPath))
    const quantized = existsSync(path.join(onnxDir, 'model_quantized.onnx'))
    const pipelineOptions = quantized ? { dtype: 'q8' } : {}

    let pipelinePromise = null
    const getExtractor = () => {
      if (!pipelinePromise) {
        pipelinePromise = Promise.resolve().then(() => {
          if (pipelineFactory) return pipelineFactory('feature-extraction', modelPath, pipelineOptions)
          return mod.pipeline('feature-extraction', modelPath, pipelineOptions)
        })
      }
      return pipelinePromise
    }

    const embed = async (texts) => {
      if (!Array.isArray(texts)) throw new Error('texts-not-array')
      if (texts.length === 0) return []
      let extractor
      try {
        extractor = await getExtractor()
      } catch (e) {
        throw new Error(`local-model-load-failed:${errText(e)}`)
      }
      if (typeof extractor !== 'function') throw new Error('local-model-load-failed:extractor-not-function')
      let output
      try {
        output = await extractor(texts, { pooling: 'mean', normalize: true })
      } catch (e) {
        throw new Error(`local-embed-failed:${errText(e)}`)
      }
      let rows
      if (Array.isArray(output)) rows = output
      else if (output && typeof output.tolist === 'function') rows = output.tolist()
      else if (output && typeof output.toList === 'function') rows = output.toList()
      else throw new Error('local-embed-output-invalid')
      if (!Array.isArray(rows) || rows.length !== texts.length) throw new Error('local-embed-count-mismatch')
      const out = []
      for (const row of rows) {
        if (!row || typeof row.length !== 'number') throw new Error('local-embed-output-invalid')
        if (row.length !== dim) throw new Error('local-embed-dim-mismatch')
        const vec = new Array(dim)
        for (let i = 0; i < dim; i++) {
          const v = row[i]
          if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('local-embed-not-numeric')
          vec[i] = v
        }
        out.push(vec)
      }
      return out
    }

    return { ok: true, embedder: { id: 'local-transformers', model: modelName, dim, embed } }
  } catch (e) {
    return { ok: false, reason: `local-backend-unavailable:${errText(e)}` }
  }
}
