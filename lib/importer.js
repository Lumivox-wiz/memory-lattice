// 忆枢 · 导出文件导入 / 迁移
//
// 场景：换机器、换 profile、把记忆库分享给未来的自己，或者从别的记忆插件
// 导出的 JSON 里搬数据过来。要求是「搬得准」和「搬得安全」：
//
//   搬得准：调度状态一起搬（strength / ease / interval / due_at / 复习次数 /
//           命中次数），所以导入后遗忘曲线接着走，而不是所有卡都回到「刚学会」。
//   搬得安全：默认 skip（同内容跳过）、先 dry-run 预览再落地、replace 需显式
//           二次确认、非法字段一律夹紧而不是原样写库（导入文件是外部输入）。
//
// 四种模式：
//   skip    同内容跳过，其余新建（默认，可重复执行）
//   merge   同内容跳过；近似重复（Dice ≥ 0.85）改为强化已有条目而非新建
//   new     全部新建（允许内容重复，用于对照实验）
//   replace 先硬删现有记忆与画像快照，再全部导入（危险，需 confirm:'REPLACE'）

import fs from "node:fs"
import path from "node:path"
import { getDb, logAction, getLibraryId, setConfig } from './db.js'
import { KINDS, tokenize, diceSimilarity } from './store.js'
import { redactSensitive, maskSensitive } from './safety.js'
import { initialIntervalHours } from './ebbinghaus.js'
import { isEncryptedEnvelope, decryptPayload, BACKUP_FORMAT, LEGACY_BACKUP_FORMATS, CONFIG_EXPORT_WHITELIST } from './backup.js'

export const EXPORT_FORMAT = 'memory-lattice-export/v1'
export const IMPORT_MODES = ['skip', 'merge', 'new', 'replace']

const STATUSES = new Set(['active', 'pending', 'sleeping', 'rejected'])
const MAX_ITEMS = 20000
const MAX_TITLE = 200
const MAX_BODY = 20000
const LOCK_DIR_NAME = ".memory-lattice-import.lock"

export function acquireImportLock(root, { now = Date.now(), staleMs = 10 * 60_000 } = {}) {
  const base = path.resolve(String(root || "."))
  const lockDir = path.join(base, LOCK_DIR_NAME)
  const ownerFile = path.join(lockDir, 'owner.json')
  const locked = () => ({ ok: false, code: 'IMPORT_LOCKED', error: '另一个导入正在进行，请稍后重试' })
  const failed = () => ({ ok: false, code: 'IMPORT_LOCK_FAILED', error: '无法创建导入锁' })
  try { fs.mkdirSync(base, { recursive: true }) } catch { return failed() }
  const tryMkdir = () => {
    try { fs.mkdirSync(lockDir); return true }
    catch (e) { if (e?.code === 'EEXIST') return false; throw e }
  }
  let acquired = false
  try {
    acquired = tryMkdir()
    if (!acquired) {
      let created = NaN
      try {
        const info = JSON.parse(fs.readFileSync(ownerFile, 'utf8'))
        created = Number(info?.createdAt)
      } catch {
        try { created = fs.statSync(lockDir).mtimeMs } catch { created = NaN }
      }
      if (Number.isFinite(created) && now - created > staleMs) {
        try { fs.rmSync(lockDir, { recursive: true, force: true }) } catch { /* ignore */ }
        acquired = tryMkdir()
      }
    }
  } catch {
    return failed()
  }
  if (!acquired) return locked()
  const token = `${process.pid}-${now}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
  try {
    fs.writeFileSync(ownerFile, JSON.stringify({ token, pid: process.pid, createdAt: now }))
  } catch {
    try { fs.rmSync(lockDir, { recursive: true, force: true }) } catch { /* ignore */ }
    return failed()
  }
  return { ok: true, lockDir, token }
}

export function releaseImportLock(lock) {
  if (!lock?.ok) return false
  try {
    const ownerFile = path.join(lock.lockDir, 'owner.json')
    const info = JSON.parse(fs.readFileSync(ownerFile, 'utf8'))
    if (!info || info.token !== lock.token) return false
    fs.rmSync(lock.lockDir, { recursive: true, force: true })
    return true
  } catch {
    return false
  }
}

const clamp = (v, lo, hi, fallback) => {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.min(hi, Math.max(lo, n))
}
const int = (v, lo, hi, fallback) => Math.round(clamp(v, lo, hi, fallback))
const iso = (v) => {
  const t = Date.parse(String(v || ''))
  return Number.isFinite(t) && t > 0 ? new Date(t).toISOString() : ''
}
const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim()
/**
 * 时间统一解析为 epoch ms（0.2.16）：SQLite 空格格式是 UTC，JS 默认按本地时区
 * 解析会偏 8 小时；裸字符串比较更会因 'T'>' ' 让 ISO 行恒胜。一律 epoch 比较，
 * 无法解析视为最旧（0）。
 */
export function parseEpoch(v) {
  const s = String(v || '').trim()
  if (!s) return 0
  const t = Date.parse(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s) ? s.replace(' ', 'T') + 'Z' : s)
  return Number.isFinite(t) ? t : 0
}
/** 内容指纹：只认标题+正文（与 layer/kind 无关）—— 同一段记忆换层也算同一条。 */
const signature = (m) => `${norm(m.title)}\u0000${norm(m.body)}`

/**
 * 解析并规范化导入载荷。接受四种形状：
 *   1) 本插件导出文件（{format, memories, personaSnapshots, deletions?}）
 *   2) **加密信封**（{format, encrypted, data}）—— 需要 passphrase
 *   3) 裸数组 [{title, body, ...}]
 *   4) 别的工具导出的 { memories: [...] }（无 format 字段也认）
 * @param {object} opts {passphrase?:string}
 * @returns {{ok:boolean, error?:string, format:string, memories:Array, personas:Array, deletions:Array, issues:string[], truncated:boolean, encrypted:boolean}}
 */
export function normalizePayload(raw, { passphrase = '' } = {}) {
  let obj = raw
  let encrypted = false
  const emptyParsed = (extra = {}) => ({
    ok: false, error: '', format: '', memories: [], personas: [], deletions: [],
    working: [], personaExclusions: [], config: {}, libraryId: '', issues: [], truncated: false,
    encrypted, ...extra,
  })
  if (isEncryptedEnvelope(obj)) {
    encrypted = true
    try { obj = decryptPayload(obj, passphrase) } catch (e) {
      return emptyParsed({ error: String(e?.message || e), format: BACKUP_FORMAT, encrypted: true })
    }
  }
  if (typeof obj === 'string') {
    try { obj = JSON.parse(obj) } catch { return emptyParsed({ error: '不是合法的 JSON' }) }
  }
  const issues = []
  let list = []
  let personas = []
  let deletions = []
  let working = []
  let personaExclusions = []
  let config = {}
  let libraryId = ''
  let format = ''
  if (Array.isArray(obj)) {
    list = obj
  } else if (obj && typeof obj === 'object') {
    format = String(obj.format || obj.schema || '')
    if (Array.isArray(obj.memories)) list = obj.memories
    else if (Array.isArray(obj.items)) list = obj.items
    else if (Array.isArray(obj.data)) list = obj.data
    else return emptyParsed({ error: '文件里没有 memories / items / data 数组', format, issues })
    personas = Array.isArray(obj.personaSnapshots) ? obj.personaSnapshots : (Array.isArray(obj.personas) ? obj.personas : [])
    libraryId = String(obj.libraryId || '').slice(0, 80)
    if (Array.isArray(obj.working)) {
      working = obj.working.filter((w) => w && String(w.text || '').trim()).slice(0, 1000).map((w) => ({
        text: maskSensitive(String(w.text).slice(0, 500)),
        kind: w.kind === 'promise' ? 'promise' : 'todo',
        suggested: w.suggested ? 1 : 0,
        created_at: iso(w.created_at) || new Date().toISOString(),
        expires_at: iso(w.expires_at) || new Date(Date.now() + 3 * 86400_000).toISOString(),
        done_at: iso(w.done_at) || null,
      }))
    }
    if (Array.isArray(obj.personaExclusions)) {
      personaExclusions = obj.personaExclusions
        .map((e) => ({ memory_id: Number(e?.memory_id), created_at: iso(e?.created_at) || new Date().toISOString() }))
        .filter((e) => Number.isInteger(e.memory_id) && e.memory_id > 0).slice(0, MAX_ITEMS)
    }
    if (obj.config && typeof obj.config === 'object') {
      for (const k of CONFIG_EXPORT_WHITELIST) if (obj.config[k] !== undefined) config[k] = String(obj.config[k]).slice(0, 200)
    }
    // 增量备份携带的「对端已删除」清单（只用于对齐，不带正文）
    if (Array.isArray(obj.deletions)) {
      deletions = obj.deletions
        .map((d) => ({ id: Number(d?.id), deleted_at: iso(d?.deleted_at) }))
        .filter((d) => Number.isInteger(d.id) && d.id > 0 && d.deleted_at)
        .slice(0, MAX_ITEMS)
    }
  } else {
    return emptyParsed({ error: '无法识别的文件结构' })
  }
  if (format && format !== EXPORT_FORMAT && format !== BACKUP_FORMAT && !LEGACY_BACKUP_FORMATS.includes(format)) issues.push(`格式标记是 ${format}（本插件当前为 ${EXPORT_FORMAT}），按通用字段尽力解析`)

  const truncated = list.length > MAX_ITEMS
  if (truncated) issues.push(`条目数超过上限 ${MAX_ITEMS}，只导入前 ${MAX_ITEMS} 条`)

  const memories = []
  let skipped = 0
  for (const item of list.slice(0, MAX_ITEMS)) {
    if (!item || typeof item !== 'object') { skipped++; continue }
    const rawTitle = String(item.title ?? '').trim().slice(0, MAX_TITLE)
    const rawBody = String(item.body ?? item.content ?? item.text ?? '').trim().slice(0, MAX_BODY)
    if (!rawTitle && !rawBody) { skipped++; continue }
    const title = redactSensitive(rawTitle).text
    const body = redactSensitive(rawBody).text
    const status = STATUSES.has(String(item.status)) ? String(item.status) : 'active'
    const layer = item.layer === 'stm' ? 'stm' : 'ltm'
    const kind = KINDS.includes(String(item.kind)) ? String(item.kind) : 'knowledge'
    const interval = clamp(item.interval_hours, 4, 24 * 365, initialIntervalHours(kind))
    const created = iso(item.created_at) || new Date().toISOString()
    const due = iso(item.due_at) || new Date(Date.parse(created) + interval * 3600_000).toISOString()
    let tags = []
    if (Array.isArray(item.tags)) tags = item.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 12)
    else if (typeof item.tags === 'string') {
      try { const v = JSON.parse(item.tags); if (Array.isArray(v)) tags = v.map(String).slice(0, 12) } catch { tags = item.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12) }
    }
    tags = tags.map((t) => maskSensitive(t))
    const rawId = Number(item.id)
    memories.push({
      // 本插件自己的导出带 id：增量恢复靠它对上号（外部工具没有 id，走内容指纹去重）
      id: Number.isInteger(rawId) && rawId > 0 ? rawId : null,
      title: title || body.slice(0, 40), body, tags, layer, kind, status,
      strength: clamp(item.strength, 0, 10, 1),
      ease: clamp(item.ease, 1.3, 2.8, 2.5),
      interval_hours: interval,
      due_at: due,
      last_review_at: iso(item.last_review_at) || null,
      review_count: int(item.review_count, 0, 100000, 0),
      hits: int(item.hits, 0, 100000, 0),
      source: String(item.source || 'import').slice(0, 40),
      submitted_by: String(item.submitted_by || '').slice(0, 60),
      created_at: created,
      updated_at: iso(item.updated_at) || created,
      sleeping_at: iso(item.sleeping_at) || null,
      last_decay_at: iso(item.last_decay_at) || null,
      content_hash: /^[0-9a-f]{64}$/i.test(String(item.content_hash || '')) ? String(item.content_hash).toLowerCase() : null,
    })
  }
  if (skipped) issues.push(`${skipped} 条没有标题也没有正文，已跳过`)

  const snaps = personas
    .filter((p) => p && typeof p === 'object' && String(p.content || '').trim())
    .slice(0, 200)
    .map((p) => ({
      content: maskSensitive(String(p.content).slice(0, 20000)),
      summary: maskSensitive(String(p.summary || '').slice(0, 200)),
      trigger: String(p.trigger || 'import').slice(0, 40),
      memory_count: int(p.memory_count, 0, 100000, 0),
      evidence_ids: (() => {
        let v = p.evidence_ids
        if (typeof v === 'string') { try { v = JSON.parse(v) } catch { v = [] } }
        return Array.isArray(v) ? JSON.stringify(v.filter((x) => Number.isInteger(Number(x))).slice(0, 500)) : '[]'
      })(),
      created_at: iso(p.created_at) || new Date().toISOString(),
    }))

  if (!memories.length && !deletions.length) issues.push('没有可导入的记忆条目')
  const ok = memories.length > 0 || deletions.length > 0
  return { ok, error: ok ? undefined : '没有可导入的记忆条目', format, libraryId, memories, personas: snaps, deletions, working, personaExclusions, config, issues, truncated, encrypted }
}

/** 现有条目的内容指纹集合（含已软删的：避免「删了又被导入回来」）。 */
function existingIndex(db) {
  const rows = db.prepare(`SELECT id, title, body, status, deleted_at FROM memories`).all()
  const sigs = new Set()
  const live = []
  for (const r of rows) {
    sigs.add(signature(r))
    if (!r.deleted_at) live.push(r)
  }
  return { sigs, live }
}

/**
 * 预览：不写库，只算「会发生什么」。UI 的导入确认页就靠它。
 * 带 id 的条目（本插件自己的导出）走「按 id 对齐」：对端更新过就是 update，
 * 没更新过就是 skip —— 这是增量恢复能收敛的前提。
 * @returns {{ok:boolean, total:number, create:number, update:number, skip:number, merge:number,
 *            deleted:number, byKind:object, byLayer:object, byStatus:object, personas:number,
 *            personaNew:number, samples:Array, issues:string[], encrypted:boolean}}
 */
export function previewImport(root, raw, { mode = 'skip', passphrase = '' } = {}) {
  const parsed = normalizePayload(raw, { passphrase })
  const empty = {
    ok: false, total: 0, create: 0, update: 0, skip: 0, merge: 0, deleted: 0, conflict: 0, sameSource: false, working: 0,
    conflictList: [], deleteConflict: 0,
    byKind: {}, byLayer: {}, byStatus: {}, personaNew: 0, personaTotal: 0, samples: [],
    issues: parsed.issues || [], encrypted: parsed.encrypted,
  }
  if (!parsed.ok) return { ...empty, error: parsed.error }
  const db = getDb(root)
  // replace 会先清空记忆再导入：预览按「空库」算，否则会显示「跳过 N」而实际清空后全量新建
  const replacing = mode === 'replace'
  const { sigs, live } = replacing ? { sigs: new Set(), live: [] } : existingIndex(db)
  const byId = replacing ? new Map() : new Map(db.prepare('SELECT id, title, body, status, updated_at, deleted_at FROM memories').all().map((r) => [r.id, r]))
  const seen = new Set()
  const docTokens = live.map((r) => ({ id: r.id, tokens: tokenize(`${r.title} ${r.body}`) })).slice(0, 4000)
  // 0.2.16 来源校验：同源（libraryId 相同）才允许按 id 对齐；异源/未知绝不覆盖。
  // 空库恢复 / 整库替换会收养来源身份（跨机迁移后增量备份才能继续同源对齐）。
  const localEmpty = Number(db.prepare('SELECT COUNT(*) n FROM memories').get().n) === 0
  const sameSource = !!parsed.libraryId && (parsed.libraryId === getLibraryId(db) || localEmpty || mode === 'replace')

  const out = {
    ok: true, total: parsed.memories.length, create: 0, update: 0, skip: 0, merge: 0, deleted: 0, conflict: 0, sameSource,
    conflictList: [], deleteConflict: 0,
    byKind: {}, byLayer: {}, byStatus: {}, personaNew: 0, personaTotal: parsed.personas.length,
    samples: [], issues: parsed.issues.slice(), encrypted: parsed.encrypted,
  }
  const pushConflict = (id, title, reason) => {
    if (out.conflictList.length >= 50) return
    out.conflictList.push({ id, title: String(title || '').slice(0, 80), reason })
  }
  for (const m of parsed.memories) {
    const sig = signature(m)
    out.byKind[m.kind] = (out.byKind[m.kind] || 0) + 1
    out.byLayer[m.layer] = (out.byLayer[m.layer] || 0) + 1
    out.byStatus[m.status] = (out.byStatus[m.status] || 0) + 1
    let action = 'create'
    let nearId = undefined
    const own = m.id ? byId.get(m.id) : null
    if (mode !== 'new' && sameSource && own) {
      const tIn = parseEpoch(m.updated_at), tOwn = parseEpoch(own.updated_at)
      if (tIn > tOwn) action = 'update'
      else if (tIn === tOwn && signature(own) !== sig) { action = 'conflict'; pushConflict(m.id, m.title, 'same-id-different-content') }
      else action = 'skip'
    } else if (mode !== 'new' && !sameSource && own && signature(own) !== sig) {
      // 异源同 id 不同内容：按新条目导入（分配新 id），计 conflict 提醒，绝不覆盖
      out.conflict++
      pushConflict(m.id, m.title, 'different-source')
      action = sigs.has(sig) || seen.has(sig) ? 'skip' : 'create'
    } else if (sigs.has(sig) || seen.has(sig)) action = 'skip'
    else if (mode === 'merge') {
      const t = tokenize(`${m.title} ${m.body}`)
      for (const d of docTokens) {
        if (diceSimilarity(t, d.tokens) >= 0.85) { action = 'merge'; nearId = d.id; break }
      }
    }
    if (action === 'create') out.create++
    else if (action === 'update') out.update++
    else if (action === 'merge') out.merge++
    else if (action === 'conflict') { out.conflict++; out.skip++ }
    else out.skip++
    seen.add(sig)
    if (out.samples.length < 8) out.samples.push({ title: m.title.slice(0, 48), action, nearId })
  }
  // 删除清单仅同源且非 new 模式生效（异源 id 无意义，忽略并提示）
  out.deleted = 0
  for (const d of (mode !== 'new' && sameSource) ? parsed.deletions : []) {
    const own = byId.get(d.id)
    if (!own || own.deleted_at) continue
    if (parseEpoch(own.updated_at) > parseEpoch(d.deleted_at)) {
      out.deleteConflict++
      pushConflict(d.id, own.title, 'delete-conflict')
    } else {
      out.deleted++
    }
  }
  if (!sameSource && parsed.deletions.length) out.issues.push(`来源不同/未知：${parsed.deletions.length} 条删除清单已忽略，不会删除本地记录`)
  if (!sameSource && out.conflict) out.issues.push(`来源不同/未知：${out.conflict} 条与本地同 ID 不同内容，将按新条目导入，不覆盖本地`)
  out.working = (parsed.working || []).length
  const existingSnaps = new Set(db.prepare('SELECT content FROM persona_snapshots').all().map((r) => norm(r.content)))
  out.personaNew = parsed.personas.filter((p) => !existingSnaps.has(norm(p.content))).length
  return out
}

/**
 * 执行导入。
 * @param {object} opts {mode, confirm, passphrase, now}
 * @returns {{ok:boolean, error?:string, mode:string, created:number, updated:number, skipped:number,
 *            merged:number, deleted:number, personas:number, wiped:number}}
 */
export function applyImport(root, raw, { mode = 'skip', confirm = '', passphrase = '', now = Date.now() } = {}) {
  const fail = (error) => ({ ok: false, error, mode, created: 0, updated: 0, skipped: 0, merged: 0, deleted: 0, deleteConflict: 0, conflict: 0, personas: 0, wiped: 0 })
  if (!IMPORT_MODES.includes(mode)) return fail(`未知导入模式：${mode}`)
  const parsed = normalizePayload(raw, { passphrase })
  if (!parsed.ok) return fail(parsed.error)
  if (mode === 'replace' && confirm !== 'REPLACE') return fail('整库替换需要显式确认（confirm="REPLACE"）')

  const lock = acquireImportLock(root, { now })
  if (!lock.ok) return { ...fail(lock.error), code: lock.code }
  try {
    const db = getDb(root)
    // 整个导入（清库 + 删除同步 + upsert + 快照）必须原子：中途异常不能留下「原库已空、新数据半截」。
    // 用 IMMEDIATE 抢写锁，避免并发导入交错；异常一律 ROLLBACK 后返回 fail（API 层没有 try/catch，不能抛）。
    db.exec('BEGIN IMMEDIATE')
    try {
      return applyImportInTx(db, parsed, { mode, now })
    } catch (e) {
      try { db.exec('ROLLBACK') } catch { /* 已回滚 / 无事务时忽略 */ }
      return fail(`导入失败，已回滚（原数据未被破坏）：${e?.message || e}`)
    }
  } finally {
    releaseImportLock(lock)
  }
}

/** 在已开启的事务里执行导入主体；成功由调用方 COMMIT，异常由调用方 ROLLBACK。 */
function applyImportInTx(db, parsed, { mode, now }) {
  let wiped = 0
  if (mode === 'replace') {
    wiped = Number(db.prepare('DELETE FROM memories').run().changes) || 0
    db.prepare('DELETE FROM persona_snapshots').run()
    db.prepare('DELETE FROM working').run()
    db.prepare('DELETE FROM persona_exclusions').run()
  }
  const localEmpty = Number(db.prepare('SELECT COUNT(*) n FROM memories').get().n) === 0
  const sameSource = !!parsed.libraryId && (parsed.libraryId === getLibraryId(db) || localEmpty || mode === 'replace')
  if (sameSource && parsed.libraryId !== getLibraryId(db)) setConfig(db, 'library_id', parsed.libraryId) // 空库/replace 收养身份

  const { sigs, live } = existingIndex(db)
  const byId = new Map(db.prepare('SELECT id, title, body, status, updated_at, deleted_at FROM memories').all().map((r) => [r.id, r]))
  const docTokens = live.map((r) => ({ id: r.id, tokens: tokenize(`${r.title} ${r.body}`) })).slice(0, 4000)
  const insert = db.prepare(`INSERT INTO memories
    (id, layer, kind, title, body, tags, status, strength, ease, interval_hours, due_at, last_review_at,
     review_count, hits, source, submitted_by, created_at, updated_at, sleeping_at, last_decay_at, content_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const updateById = db.prepare(`UPDATE memories SET
      layer = ?, kind = ?, title = ?, body = ?, tags = ?, status = ?, strength = ?, ease = ?,
      interval_hours = ?, due_at = ?, last_review_at = ?, review_count = ?, hits = ?, source = ?,
      submitted_by = ?, updated_at = ?, sleeping_at = ?, last_decay_at = ?, content_hash = ?, deleted_at = NULL, deleted_from_status = NULL
    WHERE id = ?`)

  let created = 0, updated = 0, skipped = 0, merged = 0, deleted = 0, deleteConflict = 0, conflict = 0

  // ① 增量删除清单：仅同源生效（异源 id 无意义，绝不删本地）；new = 全部新建，不动既有记录
  for (const d of (mode !== 'new' && sameSource) ? parsed.deletions : []) {
    const row = byId.get(d.id)
    if (!row || row.deleted_at) continue
    if (parseEpoch(row.updated_at) > parseEpoch(d.deleted_at)) { deleteConflict++; continue }
    db.prepare(`UPDATE memories SET status = 'deleted', deleted_at = ?, updated_at = ?, deleted_from_status = ? WHERE id = ?`)
      .run(d.deleted_at, d.deleted_at, row.status, d.id)
    logAction(db, d.id, 'import-delete', 'incremental')
    deleted++
  }

  // ② 逐条 upsert
  for (const m of parsed.memories) {
    const sig = signature(m)
    const own = m.id ? byId.get(m.id) : null
    if (mode !== 'new' && !sameSource && own && signature(own) !== sig) conflict++
    if (mode !== 'new' && sameSource && own) {
      const tIn = parseEpoch(m.updated_at), tOwn = parseEpoch(own.updated_at)
      if (tIn === tOwn && signature(own) !== sig) { conflict++; skipped++; continue }
      if (!(tIn > tOwn)) { skipped++; continue }
      updateById.run(
        m.layer, m.kind, m.title, m.body, JSON.stringify(m.tags), m.status,
        m.strength, m.ease, m.interval_hours, m.due_at, m.last_review_at,
        m.review_count, m.hits, m.source, m.submitted_by, m.updated_at, m.sleeping_at, m.last_decay_at, m.content_hash, m.id,
      )
      logAction(db, m.id, 'import-update', mode)
      sigs.add(sig)
      updated++
      continue
    }
    if (mode !== 'new' && sigs.has(sig)) { skipped++; continue }
    if (mode === 'merge') {
      const t = tokenize(`${m.title} ${m.body}`)
      let near = null
      for (const d of docTokens) {
        if (diceSimilarity(t, d.tokens) >= 0.85) { near = d.id; break }
      }
      if (near) {
        // 只强化、不拼正文：拼接会搅乱原文边界（复核意见 ② 的结论）。
        db.prepare(`UPDATE memories SET hits = hits + ?, review_count = review_count + 1,
            strength = MIN(10, strength + 0.4), last_review_at = ?, updated_at = ? WHERE id = ?`)
          .run(Math.max(1, m.hits), new Date(now).toISOString(), new Date(now).toISOString(), near)
        logAction(db, near, 'reinforce', 'import-merge')
        merged++
        sigs.add(sig)
        continue
      }
    }
    const info = insert.run(
      sameSource && !own ? (m.id ?? null) : null, // 仅同源保留原 id；异源一律新 id，绝不占用/覆盖本地
      m.layer, m.kind, m.title, m.body, JSON.stringify(m.tags), m.status,
      m.strength, m.ease, m.interval_hours, m.due_at, m.last_review_at,
      m.review_count, m.hits, m.source, m.submitted_by, m.created_at, m.updated_at, m.sleeping_at, m.last_decay_at, m.content_hash,
    )
    logAction(db, Number(info.lastInsertRowid), 'import', mode)
    sigs.add(sig)
    created++
  }

  let personas = 0
  const hasSnap = db.prepare('SELECT content FROM persona_snapshots')
  const snapSet = new Set(hasSnap.all().map((r) => norm(r.content)))
  const insertSnap = db.prepare('INSERT INTO persona_snapshots (content, summary, trigger, memory_count, evidence_ids, created_at) VALUES (?, ?, ?, ?, ?, ?)')
  for (const p of parsed.personas) {
    const k = norm(p.content)
    if (snapSet.has(k)) continue
    insertSnap.run(p.content, p.summary, p.trigger, p.memory_count, p.evidence_ids || '[]', p.created_at)
    snapSet.add(k)
    personas++
  }

  // working 待办：按 text+kind 去重导入（异源也安全，无 id 语义）
  let workingImported = 0
  const existingWorking = new Set(db.prepare('SELECT text, kind, done_at FROM working').all().map((w) => `${w.kind}\u0000${norm(w.text)}\u0000${w.done_at || ''}`))
  const insertWorking = db.prepare('INSERT INTO working (text, kind, suggested, created_at, expires_at, done_at) VALUES (?, ?, ?, ?, ?, ?)')
  for (const w of parsed.working || []) {
    const k = `${w.kind}\u0000${norm(w.text)}\u0000${w.done_at || ''}`
    if (existingWorking.has(k)) continue
    insertWorking.run(w.text, w.kind, w.suggested, w.created_at, w.expires_at, w.done_at)
    existingWorking.add(k)
    workingImported++
  }
  // persona_exclusions 的 memory_id 只在同源有意义；异源跳过，绝不误伤本地条目
  let exclusionsImported = 0
  if (sameSource) {
    const insEx = db.prepare('INSERT OR IGNORE INTO persona_exclusions (memory_id, created_at) VALUES (?, ?)')
    for (const e of parsed.personaExclusions || []) exclusionsImported += Number(insEx.run(e.memory_id, e.created_at).changes) || 0
  }
  // 异源/未知来源导入时绝不套用 config（尤其 auditMode：审核模式只由宿主设置单向同步进库，
  // 外部文件静默把 auditMode 改成 none 等于绕过审核红线）
  for (const [k, v] of Object.entries(parsed.config || {})) {
    if (k === 'auditMode') continue
    setConfig(db, k, v)
  }

  // 导入的条目可能带着远早于本地水位的 updated_at；不处理的话下一次增量备份查不到它们。
  // 有任何实际写入就清掉水位，让下一次备份自动做全量，保证恢复的数据进入备份链。
  if (created || updated || deleted || merged || wiped || personas || workingImported || exclusionsImported) {
    db.prepare("DELETE FROM config WHERE key = 'lastBackupAt'").run()
  }

  db.exec('COMMIT')
  return { ok: true, mode, created, updated, skipped, merged, deleted, deleteConflict, conflict, sameSource, personas, working: workingImported, exclusions: exclusionsImported, wiped, encrypted: parsed.encrypted }
}
