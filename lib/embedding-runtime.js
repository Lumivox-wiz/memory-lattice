// 忆枢 · embedding 运行时（T1.3b）：配置刷新、查询向量、混合检索与后台增量索引调度。
// 默认关闭零成本；不联网、不加载真实模型；所有方法不抛异常；不保留定时器/句柄。

import { normalizeEmbeddingConfig, createEmbeddingService } from './embeddings.js'
import { indexPendingEmbeddings } from './embed-index.js'
import { search as storeSearch } from './store.js'

function initialState() {
  return { enabled: false, status: 'disabled', reason: 'disabled', model: '', dim: 0 }
}

function errText(e) {
  if (e && typeof e.message === 'string' && e.message) return e.message
  try { return String(e) } catch { return 'unknown-error' }
}

async function withTimeout(factory, timeoutMs, timeoutReason) {
  let timer = null
  try {
    return await Promise.race([
      Promise.resolve().then(factory),
      new Promise((_, reject) => {
        const raw = Number(timeoutMs)
        const ms = Number.isFinite(raw) && raw > 0 ? raw : 5000
        timer = setTimeout(() => reject(new Error(timeoutReason)), ms)
      }),
    ])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

function normalizeVector(raw, dim) {
  if (!raw || typeof raw !== 'object' || typeof raw.length !== 'number' || raw.length !== dim) return null
  const out = new Array(dim)
  for (let i = 0; i < dim; i++) {
    const v = raw[i]
    if (typeof v !== 'number' || !Number.isFinite(v)) return null
    out[i] = v
  }
  return out
}

export function createEmbeddingRuntime(options = {}) {
  const opts = options && typeof options === 'object' ? options : {}
  const {
    getConfig,
    getRoot,
    createService = createEmbeddingService,
    indexPending = indexPendingEmbeddings,
  } = opts
  // 服务创建（校验 provider/模型目录）保持快超时；默认查询超时放宽以容纳本地模型首次懒加载。
  const rawBaseTimeout = Number(opts.timeoutMs)
  const hasExplicitTimeout = Number.isFinite(rawBaseTimeout) && rawBaseTimeout > 0
  const baseTimeoutMs = hasExplicitTimeout ? rawBaseTimeout : 5000
  const rawLoadTimeout = Number(opts.loadTimeoutMs)
  const createTimeoutMs = Number.isFinite(rawLoadTimeout) && rawLoadTimeout > 0 ? rawLoadTimeout : baseTimeoutMs
  const rawQueryTimeout = Number(opts.queryTimeoutMs)
  const embedTimeoutMs = Number.isFinite(rawQueryTimeout) && rawQueryTimeout > 0
    ? rawQueryTimeout
    : (hasExplicitTimeout ? baseTimeoutMs : 60000)

  let state = initialState()
  let service = null
  let activeKey = null
  let epoch = 0
  let pendingRefresh = null
  let pendingKey = ''
  let inFlightIndex = null

  const safeRoot = () => {
    try { return typeof getRoot === 'function' ? getRoot() : undefined } catch { return undefined }
  }

  const disposeService = (svc) => {
    try { if (svc && typeof svc.dispose === 'function') svc.dispose() } catch { /* 忽略服务释放错误 */ }
  }

  const runRefresh = async (norm, key, myEpoch) => {
    if (!norm.enabled) {
      if (myEpoch !== epoch) return
      disposeService(service)
      service = null
      state = { enabled: false, status: 'disabled', reason: 'disabled', model: norm.model, dim: 0 }
      activeKey = key
      return
    }
    let svc = null
    try {
      svc = await createService({
        embeddingEnabled: norm.enabled,
        embeddingProvider: norm.provider,
        embeddingModel: norm.model,
        embeddingModelPath: norm.modelPath,
      }, { timeoutMs: createTimeoutMs, embedTimeoutMs })
    } catch (e) {
      if (myEpoch !== epoch) return
      disposeService(service)
      service = null
      state = { enabled: true, status: 'unavailable', reason: `create-failed:${errText(e)}`, model: norm.model, dim: 0 }
      activeKey = key
      return
    }
    if (myEpoch !== epoch) { disposeService(svc); return }
    disposeService(service)
    if (!svc || typeof svc !== 'object') {
      service = null
      state = { enabled: true, status: 'unavailable', reason: 'invalid-service', model: norm.model, dim: 0 }
      activeKey = key
      return
    }
    service = svc
    const status = typeof svc.status === 'string' && svc.status ? svc.status : 'unavailable'
    const rawReason = typeof svc.reason === 'string' ? svc.reason : ''
    const model = typeof svc.model === 'string' && svc.model ? svc.model : norm.model
    const rawDim = Number(svc.dim)
    const dim = Number.isInteger(rawDim) && rawDim > 0 ? rawDim : 0
    const enabled = typeof svc.enabled === 'boolean' ? svc.enabled : true
    state = {
      enabled,
      status,
      reason: status === 'ready' ? '' : (rawReason || status),
      model,
      dim,
    }
    activeKey = key
  }

  async function refresh() {
    try {
      let rawCfg
      try {
        rawCfg = typeof getConfig === 'function' ? getConfig() : {}
      } catch (e) {
        epoch++
        activeKey = null
        disposeService(service)
        service = null
        state = { enabled: false, status: 'unavailable', reason: `config-failed:${errText(e)}`, model: '', dim: 0 }
        return state
      }
      safeRoot()
      const norm = normalizeEmbeddingConfig(rawCfg && typeof rawCfg === 'object' ? rawCfg : {})
      const key = norm.enabled ? JSON.stringify([norm.provider, norm.model, norm.modelPath]) : 'disabled'
      if (key === activeKey) return state
      if (pendingRefresh && pendingKey === key) {
        try { await pendingRefresh } catch { /* 已由内部记录状态 */ }
        return state
      }
      const myEpoch = ++epoch
      const task = runRefresh(norm, key, myEpoch).catch(() => {})
      pendingRefresh = task
      pendingKey = key
      try { await task } finally {
        if (pendingRefresh === task) { pendingRefresh = null; pendingKey = '' }
      }
      return state
    } catch {
      return state
    }
  }

  function status() {
    return state
  }

  async function embedQuery(text) {
    try {
      const q = String(text ?? '').replace(/\s+/g, ' ').trim()
      if (!q) return { ok: false, reason: 'empty-text' }
      const cur = state
      if (!service || cur.status !== 'ready') return { ok: false, reason: cur.reason || cur.status || 'unavailable' }
      const svc = service
      const rawDim = Number(svc.dim)
      const dim = Number.isInteger(rawDim) && rawDim > 0 ? rawDim : cur.dim
      if (!Number.isInteger(dim) || dim <= 0) return { ok: false, reason: 'invalid-dim' }
      let res
      try {
        res = await withTimeout(() => svc.embed([q]), embedTimeoutMs, 'embed-timeout')
      } catch (e) {
        const msg = errText(e)
        return { ok: false, reason: msg === 'embed-timeout' ? 'embed-timeout' : `embed-failed:${msg}` }
      }
      if (!res || typeof res !== 'object' || res.ok !== true) {
        const why = res && res.reason ? String(res.reason) : 'embed-failed'
        return { ok: false, reason: why }
      }
      if (!Array.isArray(res.vectors) || res.vectors.length !== 1) return { ok: false, reason: 'invalid-vector' }
      const vector = normalizeVector(res.vectors[0], dim)
      if (!vector) return { ok: false, reason: 'invalid-vector' }
      const model = typeof svc.model === 'string' && svc.model ? svc.model : cur.model
      return { ok: true, vector, model, dim }
    } catch (e) {
      return { ok: false, reason: `embed-failed:${errText(e)}` }
    }
  }

  async function search(query, searchOpts = {}) {
    const rawOpts = searchOpts && typeof searchOpts === 'object' ? searchOpts : {}
    const hasRoot = Object.prototype.hasOwnProperty.call(rawOpts, 'root')
    let baseOpts = rawOpts
    if (hasRoot) {
      const { root: _ignored, ...rest } = rawOpts
      baseOpts = rest
    }
    const root = hasRoot && rawOpts.root !== undefined && rawOpts.root !== null ? rawOpts.root : safeRoot()
    let emb = { ok: false }
    try { emb = await embedQuery(query) } catch { emb = { ok: false, reason: 'embed-failed' } }
    if (emb && emb.ok === true) {
      try {
        return storeSearch(root, query, {
          ...baseOpts,
          embeddingVector: emb.vector,
          embeddingModel: emb.model,
          embeddingDim: emb.dim,
        })
      } catch {
        try { return storeSearch(root, query, baseOpts) } catch { return [] }
      }
    }
    try { return storeSearch(root, query, baseOpts) } catch { return [] }
  }

  function ensureIndex(indexOpts = {}) {
    try {
      const cur = state
      if (!service || cur.status !== 'ready') {
        return Promise.resolve({ ok: false, status: cur.status, reason: cur.reason || cur.status || 'unavailable' })
      }
      if (inFlightIndex) return inFlightIndex
      const io = indexOpts && typeof indexOpts === 'object' ? indexOpts : {}
      const limit = io.limit === undefined ? 0 : io.limit
      const batchSize = io.batchSize === undefined ? 16 : io.batchSize
      const root = safeRoot()
      const svc = service
      const task = Promise.resolve()
        .then(() => indexPending(root, svc, { limit, batchSize }))
        .then((r) => (r && typeof r === 'object' ? r : { ok: false, reason: 'invalid-index-result' }))
        .catch((e) => ({ ok: false, reason: `index-failed:${errText(e)}` }))
        .finally(() => { if (inFlightIndex === task) inFlightIndex = null })
      inFlightIndex = task
      return task
    } catch (e) {
      return Promise.resolve({ ok: false, reason: `index-failed:${errText(e)}` })
    }
  }

  function dispose() {
    epoch++
    activeKey = null
    pendingRefresh = null
    pendingKey = ''
    inFlightIndex = null
    disposeService(service)
    service = null
    state = initialState()
  }

  return { refresh, status, embedQuery, search, ensureIndex, dispose }
}
