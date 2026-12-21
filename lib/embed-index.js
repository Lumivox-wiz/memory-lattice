// 忆枢 · embedding 向量表与增量索引（T1.2）
// 只维护 memory_vectors 表：不接入检索、不调用真实模型、不联网、不创建定时器。

import { createHash } from 'node:crypto'
import { getDb } from './db.js'

const INDEXABLE_WHERE = `deleted_at IS NULL AND status IN ('active','pending','sleeping')`

function normalizeTagList(raw) {
  let list = raw
  if (typeof raw === 'string') {
    try { list = JSON.parse(raw || '[]') } catch { list = [] }
  }
  if (!Array.isArray(list)) list = []
  return list
    .map((t) => (t == null ? '' : String(t).trim()))
    .filter(Boolean)
    .sort()
}

function embeddingText(memory) {
  const m = memory && typeof memory === 'object' ? memory : {}
  const title = m.title == null ? '' : String(m.title)
  const body = m.body == null ? '' : String(m.body)
  const tags = normalizeTagList(m.tags)
  return `${title}\n${body}\n${JSON.stringify(tags)}`
}

/** 嵌入文本（title + body + 规范化标签）的 SHA-256 十六进制指纹。 */
export function sourceHash(memory) {
  return createHash('sha256').update(embeddingText(memory), 'utf8').digest('hex')
}

/** Float32 向量 → 小端 BLOB。 */
export function encodeVector(vec) {
  if (!vec || typeof vec.length !== 'number') throw new Error('vector-invalid')
  const dim = vec.length
  if (!Number.isInteger(dim) || dim <= 0) throw new Error('vector-dim-invalid')
  const buf = Buffer.alloc(dim * 4)
  for (let i = 0; i < dim; i++) {
    const value = vec[i]
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('vector-not-numeric')
    buf.writeFloatLE(value, i * 4)
  }
  return buf
}

/** BLOB → Float32 向量；长度/dim 不符或内容损坏返回 null。 */
export function decodeVector(blob, dim) {
  if (!Number.isInteger(dim) || dim <= 0) return null
  let bytes = null
  if (blob instanceof Uint8Array) bytes = Buffer.from(blob.buffer, blob.byteOffset, blob.byteLength)
  else if (blob instanceof ArrayBuffer) bytes = Buffer.from(blob)
  else if (ArrayBuffer.isView(blob)) bytes = Buffer.from(blob.buffer, blob.byteOffset, blob.byteLength)
  if (!bytes || bytes.byteLength !== dim * 4) return null
  const out = new Float32Array(dim)
  for (let i = 0; i < dim; i++) {
    const value = bytes.readFloatLE(i * 4)
    if (!Number.isFinite(value)) return null
    out[i] = value
  }
  return out
}

function validateEmbedVectors(vectors, count, dim) {
  if (!Array.isArray(vectors)) return 'vectors-not-array'
  if (vectors.length !== count) return 'vectors-count-mismatch'
  for (const row of vectors) {
    if (!row || typeof row !== 'object' || typeof row.length !== 'number') return 'vector-row-invalid'
    if (row.length !== dim) return 'vector-dim-mismatch'
    for (let i = 0; i < dim; i++) {
      const value = row[i]
      if (typeof value !== 'number' || !Number.isFinite(value)) return 'vector-not-numeric'
    }
  }
  return ''
}

function errText(e) {
  if (e && typeof e.message === 'string' && e.message) return e.message
  try { return String(e) } catch { return 'unknown-error' }
}

function makeFailure(status, reason, fields = {}) {
  return {
    ok: false,
    status,
    reason,
    indexed: fields.indexed || 0,
    skipped: fields.skipped || 0,
    removed: fields.removed || 0,
    pending: fields.pending || 0,
    total: fields.total || 0,
    model: fields.model || '',
    dim: fields.dim || 0,
  }
}

function remainingPending(root, model, dim) {
  const st = getEmbeddingIndexStats(root, { model, dim })
  return { pending: st.total - st.indexed, total: st.total }
}

/** 统计可见记忆的向量索引状态；查询失败安全返回零值。 */
export function getEmbeddingIndexStats(root, options = {}) {
  const opts = options && typeof options === 'object' ? options : {}
  const wantModel = typeof opts.model === 'string' ? opts.model : String(opts.model ?? '')
  const rawDim = Number(opts.dim)
  const wantDim = Number.isInteger(rawDim) && rawDim >= 0 ? rawDim : 0
  try {
    const db = getDb(root)
    const memories = db.prepare(`SELECT id, title, body, tags FROM memories WHERE ${INDEXABLE_WHERE}`).all()
    const rows = db.prepare('SELECT memory_id, model, dim, content_hash FROM memory_vectors').all()
    const byId = new Map(rows.map((r) => [Number(r.memory_id), r]))
    let indexed = 0
    let pending = 0
    let stale = 0
    for (const mem of memories) {
      const row = byId.get(Number(mem.id))
      if (!row) { pending++; continue }
      const matches = String(row.model) === wantModel
        && Number(row.dim) === wantDim
        && String(row.content_hash) === sourceHash(mem)
      if (matches) indexed++
      else stale++
    }
    return { total: memories.length, indexed, pending, stale, model: wantModel, dim: wantDim }
  } catch {
    return { total: 0, indexed: 0, pending: 0, stale: 0, model: wantModel, dim: wantDim }
  }
}

/** 删除单条记忆的向量（失败不抛）。 */
export function removeMemoryVectors(root, memoryId) {
  const id = Number(memoryId)
  if (!Number.isInteger(id) || id <= 0) return { ok: false, removed: 0, error: 'invalid memory id' }
  try {
    const db = getDb(root)
    const info = db.prepare('DELETE FROM memory_vectors WHERE memory_id = ?').run(id)
    return { ok: true, removed: Number(info.changes) || 0 }
  } catch (e) {
    return { ok: false, removed: 0, error: errText(e) }
  }
}

/** 清空全部向量（失败不抛）。 */
export function clearEmbeddingVectors(root) {
  try {
    const db = getDb(root)
    const info = db.prepare('DELETE FROM memory_vectors').run()
    return { ok: true, removed: Number(info.changes) || 0 }
  } catch (e) {
    return { ok: false, removed: 0, error: errText(e) }
  }
}

/**
 * 增量索引：只为可见且缺少匹配向量的记忆调用 service.embed，按批校验后事务写入。
 * 任一批失败/非法/异常时保留该批旧向量并返回 ok:false（不写半批）。
 */
export async function indexPendingEmbeddings(root, service, options = {}) {
  const opts = options && typeof options === 'object' ? options : {}
  const batchSize = opts.batchSize === undefined ? 16 : opts.batchSize
  const limit = opts.limit === undefined ? 0 : opts.limit
  const now = opts.now === undefined ? Date.now() : opts.now

  const svc = service && typeof service === 'object' ? service : null
  const status = svc && typeof svc.status === 'string' ? svc.status : 'unavailable'
  const model = svc && typeof svc.model === 'string' ? svc.model : ''
  const rawDim = svc ? Number(svc.dim) : 0
  const dim = Number.isInteger(rawDim) && rawDim > 0 ? rawDim : 0
  const reason = svc && typeof svc.reason === 'string' && svc.reason ? svc.reason : ''

  if (status !== 'ready') {
    const st = getEmbeddingIndexStats(root, { model, dim })
    return makeFailure(status, reason || status || 'unavailable', {
      skipped: st.indexed,
      pending: st.total - st.indexed,
      total: st.total,
      model,
      dim,
    })
  }
  if (!model || dim <= 0 || !svc || typeof svc.embed !== 'function') {
    const st = getEmbeddingIndexStats(root, { model, dim })
    return makeFailure(status, 'invalid-service', {
      skipped: st.indexed,
      pending: st.total - st.indexed,
      total: st.total,
      model,
      dim,
    })
  }

  let db, visible, existing
  try {
    db = getDb(root)
    visible = db.prepare(`SELECT id, title, body, tags FROM memories WHERE ${INDEXABLE_WHERE} ORDER BY id ASC`).all()
    existing = new Map(db.prepare('SELECT memory_id, model, dim, content_hash FROM memory_vectors').all()
      .map((r) => [Number(r.memory_id), r]))
  } catch (e) {
    return makeFailure(status, `db-read-failed:${errText(e)}`, { model, dim })
  }

  let skipped = 0
  const pendingRows = []
  for (const mem of visible) {
    const row = existing.get(Number(mem.id))
    if (row && String(row.model) === model && Number(row.dim) === dim && String(row.content_hash) === sourceHash(mem)) {
      skipped++
    } else {
      pendingRows.push(mem)
    }
  }

  const rawLimit = Number(limit)
  const maxItems = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : 0
  const work = maxItems > 0 ? pendingRows.slice(0, maxItems) : pendingRows
  const rawBatch = Number(batchSize)
  const size = Number.isFinite(rawBatch) && rawBatch >= 1 ? Math.floor(rawBatch) : 16
  const stampMs = Number(now)
  const stamp = new Date(Number.isFinite(stampMs) ? stampMs : Date.now()).toISOString()

  let indexed = 0
  for (let start = 0; start < work.length; start += size) {
    const batch = work.slice(start, start + size)
    const texts = batch.map((m) => embeddingText(m))
    let embedRes
    try {
      embedRes = await svc.embed(texts)
    } catch (e) {
      const rem = remainingPending(root, model, dim)
      return makeFailure(status, `embed-threw:${errText(e)}`, {
        indexed, skipped, pending: rem.pending, total: rem.total, model, dim,
      })
    }
    if (!embedRes || typeof embedRes !== 'object' || embedRes.ok !== true) {
      const rem = remainingPending(root, model, dim)
      const why = embedRes && embedRes.reason ? String(embedRes.reason) : 'embed-failed'
      return makeFailure(status, why, {
        indexed, skipped, pending: rem.pending, total: rem.total, model, dim,
      })
    }
    const bad = validateEmbedVectors(embedRes.vectors, batch.length, dim)
    if (bad) {
      const rem = remainingPending(root, model, dim)
      return makeFailure(status, `invalid-vectors:${bad}`, {
        indexed, skipped, pending: rem.pending, total: rem.total, model, dim,
      })
    }

    try {
      db.exec('BEGIN IMMEDIATE')
      try {
        const upsert = db.prepare(`INSERT INTO memory_vectors
          (memory_id, model, dim, content_hash, vector, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(memory_id) DO UPDATE SET
            model = excluded.model,
            dim = excluded.dim,
            content_hash = excluded.content_hash,
            vector = excluded.vector,
            updated_at = excluded.updated_at`)
        for (let i = 0; i < batch.length; i++) {
          const mem = batch[i]
          const blob = encodeVector(embedRes.vectors[i])
          upsert.run(Number(mem.id), model, dim, sourceHash(mem), blob, stamp)
        }
        db.exec('COMMIT')
      } catch (e) {
        try { db.exec('ROLLBACK') } catch { /* 已回滚 */ }
        throw e
      }
    } catch (e) {
      const rem = remainingPending(root, model, dim)
      return makeFailure(status, `write-failed:${errText(e)}`, {
        indexed, skipped, pending: rem.pending, total: rem.total, model, dim,
      })
    }
    indexed += batch.length
  }

  let removed = 0
  try {
    const info = db.prepare(`DELETE FROM memory_vectors
      WHERE model != ? OR dim != ?
         OR memory_id NOT IN (SELECT id FROM memories WHERE ${INDEXABLE_WHERE})`).run(model, dim)
    removed = Number(info.changes) || 0
  } catch (e) {
    const rem = remainingPending(root, model, dim)
    return makeFailure(status, `cleanup-failed:${errText(e)}`, {
      indexed, skipped, removed, pending: rem.pending, total: rem.total, model, dim,
    })
  }

  const st = getEmbeddingIndexStats(root, { model, dim })
  return {
    ok: true,
    status,
    reason: '',
    indexed,
    skipped,
    removed,
    pending: st.total - st.indexed,
    total: st.total,
    model,
    dim,
  }
}
