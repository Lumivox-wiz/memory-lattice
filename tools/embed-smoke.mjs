// 忆枢 · 本地 embedding 手动实测入口（T1.4）
// 只做检测与样例推理：不联网、不自动安装依赖、不自动下载模型、不写仓库模型文件。

import { loadLocalProvider } from '../lib/embeddings-local.js'

const USAGE = `用法：node tools/embed-smoke.mjs <模型目录> [--model 名称]
  或：node tools/embed-smoke.mjs --model-path <模型目录> [--model 名称]
  也可设置环境变量 MEMORY_LATTICE_EMBEDDING_MODEL_PATH。
本脚本要求你已自行安装 @huggingface/transformers 并放置合规模型目录；脚本不会联网、不会自动安装或下载。`

function printModelHint() {
  console.log('模型目录需包含：')
  console.log('  <model-dir>/')
  console.log('    config.json          （含 hidden_size 字段）')
  console.log('    tokenizer.json')
  console.log('    onnx/')
  console.log('      model_quantized.onnx  （量化版，推荐；存在时自动使用 q8）')
  console.log('      或至少一个 .onnx 文件')
  console.log('推荐示例：bge-small-zh-v1.5 的 ONNX 量化版（约 24MB），请自行下载后放到本地目录。')
}

function printHint(reason) {
  const r = String(reason || '')
  if (r === 'optional-package-missing') {
    console.log('未检测到可选包 @huggingface/transformers。')
    console.log('只有你决定启用本地 embedding 时才需要自行安装（例如在你选定的目录执行 npm install @huggingface/transformers，体积约数百 MB）。')
    console.log('本脚本不会自动安装、不会联网；不安装时插件会安全回退到原有本地检索。')
    return
  }
  if (r.startsWith('model-path') || r.startsWith('model-files') || r.startsWith('model-config')) {
    printModelHint()
    return
  }
  if (r.startsWith('local-model-load-failed')) {
    console.log('本地模型加载失败：请确认模型文件完整、与当前 @huggingface/transformers 版本兼容。')
    printModelHint()
    return
  }
  console.log('请检查模型目录与可选包安装状态；本脚本不会联网或自动下载。')
}

function parseArgs(argv) {
  let modelPath = ''
  let modelName = ''
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--help' || a === '-h') return { help: true, modelPath: '', modelName: '' }
    if (a === '--model-path' && i + 1 < argv.length) { modelPath = argv[++i]; continue }
    if (a.startsWith('--model-path=')) { modelPath = a.slice('--model-path='.length); continue }
    if (a === '--model' && i + 1 < argv.length) { modelName = argv[++i]; continue }
    if (a.startsWith('--model=')) { modelName = a.slice('--model='.length); continue }
    if (!a.startsWith('-') && !modelPath) modelPath = a
  }
  return { help: false, modelPath, modelName }
}

const parsed = parseArgs(process.argv.slice(2))
if (parsed.help) {
  console.log(USAGE)
  process.exit(0)
}
const modelPath = String(parsed.modelPath || process.env.MEMORY_LATTICE_EMBEDDING_MODEL_PATH || '').trim()
const modelName = String(parsed.modelName || process.env.MEMORY_LATTICE_EMBEDDING_MODEL || '').trim()
if (!modelPath) {
  console.error('缺少模型目录参数。')
  console.log(USAGE)
  printModelHint()
  process.exit(1)
}

const loadedAt = Date.now()
const loaded = await loadLocalProvider({ modelPath, model: modelName })
if (!loaded || loaded.ok !== true) {
  const reason = loaded && loaded.reason ? String(loaded.reason) : 'unknown-error'
  console.error(`本地 embedding 不可用：${reason}`)
  printHint(reason)
  process.exit(1)
}

const embedder = loaded.embedder
const samples = ['忆枢本地 embedding 冒烟测试', 'local embedding smoke test']
try {
  const t0 = Date.now()
  const vectors = await embedder.embed(samples)
  const elapsedMs = Date.now() - t0
  if (!Array.isArray(vectors) || vectors.length !== samples.length) {
    throw new Error('unexpected-vectors')
  }
  const mem = process.memoryUsage()
  console.log(`本地 embedding 冒烟成功：provider=${embedder.id} model=${embedder.model} dim=${embedder.dim}`)
  console.log(`向量条数=${vectors.length} 耗时=${elapsedMs}ms 总耗时=${Date.now() - loadedAt}ms`)
  console.log(`内存：rss=${(mem.rss / 1048576).toFixed(1)}MB heapUsed=${(mem.heapUsed / 1048576).toFixed(1)}MB`)
  const first = vectors[0]
  const preview = Array.isArray(first) ? first.slice(0, 5).map((n) => Number(n).toFixed(4)).join(', ') : ''
  console.log(`首条向量前 5 维：${preview}${first && first.length > 5 ? ' …' : ''}`)
} catch (e) {
  const msg = e && typeof e.message === 'string' && e.message ? e.message : String(e)
  console.error(`本地模型推理失败：${msg}`)
  printHint(msg)
  process.exit(1)
}
