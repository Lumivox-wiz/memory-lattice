// 可选本地 embedding 抽象层：只做配置归一、校验、安全回退与超时保护。
// 不顶层导入第三方模型包、不联网；真实 provider 由调用方通过 options.loadProvider 注入。

const DEFAULT_TIMEOUT_MS = 15000

export function normalizeEmbeddingConfig(cfg = {}) {
  const c = cfg && typeof cfg === 'object' ? cfg : {}
  return {
    enabled: c.embeddingEnabled === true,
    provider: String(c.embeddingProvider ?? '').trim(),
    model: String(c.embeddingModel ?? '').trim(),
    modelPath: String(c.embeddingModelPath ?? '').trim(),
  }
}

export function validateEmbedder(embedder) {
  if (!embedder || typeof embedder !== 'object') return 'embedder-missing'
  if (typeof embedder.id !== 'string' || !embedder.id.trim()) return 'embedder-id-missing'
  if (typeof embedder.model !== 'string' || !embedder.model.trim()) return 'embedder-model-missing'
  if (!Number.isInteger(embedder.dim) || embedder.dim <= 0) return 'embedder-dim-invalid'
  if (typeof embedder.embed !== 'function') return 'embedder-embed-missing'
  return ''
}

function errText(e) {
  if (e && typeof e.message === 'string' && e.message) return e.message
  try { return String(e) } catch { return 'unknown-error' }
}

async function withTimeout(factory, timeoutMs, timeoutReason) {
  let timer
  try {
    return await Promise.race([
      Promise.resolve().then(factory),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(timeoutReason)), timeoutMs)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}

async function defaultLoadProvider(cfg) {
  if (cfg.provider !== 'local') return { ok: false, reason: 'provider-not-installed' }
  try {
    const mod = await import('./embeddings-local.js')
    if (!mod || typeof mod.loadLocalProvider !== 'function') {
      return { ok: false, reason: 'local-backend-unavailable:adapter-missing' }
    }
    return await mod.loadLocalProvider(cfg)
  } catch (e) {
    return { ok: false, reason: `local-loader-failed:${errText(e)}` }
  }
}

function checkVectors(vectors, count, dim) {
  if (!Array.isArray(vectors)) return 'vectors-not-array'
  if (vectors.length !== count) return 'vectors-count-mismatch'
  for (const row of vectors) {
    if (!Array.isArray(row)) return 'vector-row-not-array'
    if (row.length !== dim) return 'vector-dim-mismatch'
    for (const v of row) {
      if (typeof v !== 'number' || !Number.isFinite(v)) return 'vector-not-numeric'
    }
  }
  return ''
}

export async function createEmbeddingService(cfg = {}, options = {}) {
  const norm = normalizeEmbeddingConfig(cfg)
  const opts = options && typeof options === 'object' ? options : {}
  const rawTimeout = Number(opts.timeoutMs)
  const timeoutMs = Number.isFinite(rawTimeout) && rawTimeout > 0 ? rawTimeout : DEFAULT_TIMEOUT_MS
  const rawEmbedTimeout = Number(opts.embedTimeoutMs)
  const embedTimeoutMs = Number.isFinite(rawEmbedTimeout) && rawEmbedTimeout > 0 ? rawEmbedTimeout : timeoutMs

  const make = (status, reason, extra = {}) => ({
    enabled: norm.enabled,
    status,
    reason,
    provider: norm.provider,
    model: norm.model,
    dim: extra.dim ?? 0,
    embedder: extra.embedder ?? null,
    embed: async (texts) => {
      if (status !== 'ready') return { ok: false, reason: reason || status }
      if (!Array.isArray(texts)) return { ok: false, reason: 'texts-not-array' }
      if (texts.length === 0) return { ok: true, vectors: [] }
      let vectors
      try {
        vectors = await withTimeout(() => extra.embedder.embed(texts), embedTimeoutMs, 'embed-timeout')
      } catch (e) {
        const msg = errText(e)
        return { ok: false, reason: msg === 'embed-timeout' ? 'embed-timeout' : `embed-failed:${msg}` }
      }
      const bad = checkVectors(vectors, texts.length, extra.dim)
      if (bad) return { ok: false, reason: `invalid-vectors:${bad}` }
      return { ok: true, vectors }
    },
  })

  if (!norm.enabled) return make('disabled', 'disabled')
  if (!norm.provider) return make('unavailable', 'missing-provider')
  if (!norm.modelPath) return make('unavailable', 'missing-model-path')

  const loadProvider = typeof opts.loadProvider === 'function'
    ? opts.loadProvider
    : defaultLoadProvider

  let loaded
  try {
    loaded = await withTimeout(() => loadProvider({ ...norm }), timeoutMs, 'provider-timeout')
  } catch (e) {
    const msg = errText(e)
    return make('unavailable', msg === 'provider-timeout' ? 'provider-timeout' : `provider-load-failed:${msg}`)
  }
  if (!loaded || loaded.ok !== true) {
    const raw = loaded && loaded.reason != null ? String(loaded.reason).trim() : ''
    return make('unavailable', raw || 'provider-unavailable')
  }

  const embedder = loaded.embedder
  const invalid = validateEmbedder(embedder)
  if (invalid) return make('unavailable', `invalid-embedder:${invalid}`)

  return make('ready', '', { dim: embedder.dim, embedder })
}
