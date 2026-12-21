// 忆枢 · SQLite 存储层（node:sqlite 内置，零依赖）
//
// 4 张表：config / memories / persona_snapshots / review_log
//
// 设计（相对 memory-eternal 的核心差异）：
// - 单一 memories 表 + layer('stm'|'ltm') + status('active'|'pending'|'sleeping'|'rejected'|'deleted')。
//   读路径全部经 lib/store.js 的固定查询（active 可见性集中在一处，不靠每处 SQL 自觉）。
// - 每条记忆带艾宾浩斯调度状态：strength / ease / interval_hours / due_at / review_count / hits。
// - persona_snapshots 是人格画像的版本历史（只追加，不修改）——成长轨迹的数据源。
// - review_log 记录所有状态变更与强化事件，审计与「记忆怎么来的」可追溯。

import { DatabaseSync } from 'node:sqlite'
import path from 'node:path'
import { mkdirSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { redactSensitive } from './safety.js'

const DB_FILE = 'memory-lattice.db'

const instances = new Map()

export function getDb(root) {
  const resolved = path.resolve(root)
  if (instances.has(resolved)) return instances.get(resolved)
  mkdirSync(resolved, { recursive: true })
  const db = new DatabaseSync(path.join(resolved, DB_FILE))
  db.exec('PRAGMA journal_mode=WAL')
  db.exec('PRAGMA foreign_keys=ON')
  initTables(db, resolved)
  instances.set(resolved, db)
  return db
}

export function closeDb(root) {
  const resolved = path.resolve(root)
  const db = instances.get(resolved)
  if (db) { db.close(); instances.delete(resolved) }
}

export function closeAllDb() {
  for (const db of instances.values()) { try { db.close() } catch {} }
  instances.clear()
}

function initTables(db, root = '') {
  db.exec(`
    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS memories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      layer TEXT NOT NULL DEFAULT 'ltm',            -- 'stm' | 'ltm'
      kind TEXT NOT NULL DEFAULT 'knowledge',       -- knowledge/decision/mistake/preference/goal/trait/event/fact
      title TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      tags TEXT DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'active',        -- active|pending|sleeping|rejected|deleted
      strength REAL NOT NULL DEFAULT 1.0,           -- 记忆强度（0 起衰减，低于 SLEEP_THRESHOLD 沉睡）
      ease REAL NOT NULL DEFAULT 2.5,               -- SM-2 ease 因子
      interval_hours REAL NOT NULL DEFAULT 24,      -- 当前复习间隔（小时）
      due_at TEXT,                                  -- 下次应强化的时间（ISO）；过期即开始衰减
      last_review_at TEXT,
      review_count INTEGER NOT NULL DEFAULT 0,
      hits INTEGER NOT NULL DEFAULT 0,              -- 被召回命中的次数（STM 晋升依据之一）
      source TEXT DEFAULT '',                       -- auto|manual|agent|migration|promotion
      submitted_by TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      sleeping_at TEXT,
      deleted_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_mem_status ON memories(status);
    CREATE INDEX IF NOT EXISTS idx_mem_layer ON memories(layer);
    CREATE INDEX IF NOT EXISTS idx_mem_kind ON memories(kind);
    CREATE INDEX IF NOT EXISTS idx_mem_due ON memories(due_at);

    CREATE TABLE IF NOT EXISTS persona_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      summary TEXT DEFAULT '',
      trigger TEXT DEFAULT '',                      -- scheduled|manual|promotion
      memory_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS review_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      memory_id INTEGER,
      action TEXT NOT NULL,                         -- create|approve|reject|edit|delete|reinforce|sleep|awaken|promote|expire
      detail TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS memory_vectors (
      memory_id INTEGER PRIMARY KEY REFERENCES memories(id) ON DELETE CASCADE,
      model TEXT NOT NULL,
      dim INTEGER NOT NULL,
      content_hash TEXT NOT NULL,
      vector BLOB NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_memvec_model_dim ON memory_vectors(model, dim);

    -- 工作记忆：待办/承诺。不进记忆链（不参与衰减统计、不上星云），
    -- 纯正则从用户的话里认出来（参考 dsh-chain 的 working.json）：
    -- 最多 3 条、3 天没提起自动过期、说「做好了」就删掉。
    CREATE TABLE IF NOT EXISTS working (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'todo',            -- todo | promise
      created_at TEXT DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL,
      done_at TEXT
    );

    CREATE TABLE IF NOT EXISTS patrol_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT UNIQUE NOT NULL,                     -- YYYY-MM-DD（幂等锁）
      path TEXT NOT NULL,
      summary TEXT DEFAULT '',
      stats TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_working_live ON working(done_at, expires_at);
    CREATE INDEX IF NOT EXISTS idx_review_memory ON review_log(memory_id, action);
  `)
  // 轻确认（复核建议 5）：正则抽出来的待办可能是误记，默认先存成「建议」，
  // 用户确认后才注入系统提示。老库平滑升级。
  ensureColumn(db, 'working', 'suggested', 'suggested INTEGER NOT NULL DEFAULT 0')
  // 画像证据链（复核建议 3）：每次合成记录「用了哪几条记忆」，快照才能自我解释
  ensureColumn(db, 'persona_snapshots', 'evidence_ids', "evidence_ids TEXT DEFAULT '[]'")
  // 回收站恢复必须回到删除前的状态：pending/rejected 删除后再恢复不能变成 active 绕过审核。
  // 老库平滑升级：缺列时旧数据一律按「回 active / 沉睡」处理（见 store.audit.restore）。
  ensureColumn(db, 'memories', 'deleted_from_status', 'deleted_from_status TEXT')
  // 0.2.16 增量衰减锚点：sweep 写回强度时同步推进，防衰减复利（见 ebbinghaus.decayedStrength）
  ensureColumn(db, 'memories', 'last_decay_at', 'last_decay_at TEXT')
  // 0.2.16 自动捕获内容指纹（SHA-256 规范化文本）：跨轮精确去重；存量行为空不回填
  ensureColumn(db, 'memories', 'content_hash', 'content_hash TEXT')
  db.exec('CREATE INDEX IF NOT EXISTS idx_mem_content_hash ON memories(content_hash)')
  db.exec(`CREATE TABLE IF NOT EXISTS persona_exclusions (
    memory_id INTEGER PRIMARY KEY,
    created_at TEXT DEFAULT (datetime('now'))
  );`)
  scrubLegacySecrets(db, root)
}

/**
 * 一次性脱敏迁移：老库里已经落盘的敏感原文（记忆标题/正文/标签、工作记忆、
 * 人格快照、审核日志详情、自动捕获游标）在首次打开时统一替换成 [已脱敏]。
 * 迁移标记写在 config 表，失败不阻塞打开，下次启动会重试；重复执行幂等。
 */
function scrubLegacySecrets(db, root = '') {
  try {
    if (getConfig(db, 'migration_secret_scrub_v1') === '1') return
  } catch { return }
  let changed = 0
  let failed = false
  try {
    const updMem = db.prepare("UPDATE memories SET title = ?, body = ?, tags = ?, updated_at = datetime('now') WHERE id = ?")
    for (const r of db.prepare('SELECT id, title, body, tags FROM memories').all()) {
      const t = redactSensitive(r.title), b = redactSensitive(r.body)
      let tags = []
      try { tags = JSON.parse(r.tags || '[]') } catch { tags = [] }
      let tagCount = 0
      const maskedTags = (Array.isArray(tags) ? tags : []).map((x) => {
        const q = redactSensitive(String(x)); tagCount += q.count; return q.text
      })
      if (t.count + b.count + tagCount > 0) {
        updMem.run(t.text, b.text, JSON.stringify(maskedTags), r.id)
        changed++
      }
    }
    const updWorking = db.prepare('UPDATE working SET text = ? WHERE id = ?')
    for (const r of db.prepare('SELECT id, text FROM working').all()) {
      const x = redactSensitive(r.text)
      if (x.count) { updWorking.run(x.text, r.id); changed++ }
    }
    try {
      const updSnap = db.prepare('UPDATE persona_snapshots SET content = ?, summary = ? WHERE id = ?')
      for (const r of db.prepare('SELECT id, content, summary FROM persona_snapshots').all()) {
        const c = redactSensitive(r.content), s = redactSensitive(r.summary)
        if (c.count + s.count) { updSnap.run(c.text, s.text, r.id); changed++ }
      }
    } catch { failed = true }
    try {
      const updLog = db.prepare('UPDATE review_log SET detail = ? WHERE id = ?')
      for (const r of db.prepare('SELECT id, detail FROM review_log').all()) {
        const x = redactSensitive(r.detail || '')
        if (x.count) { updLog.run(x.text, r.id); changed++ }
      }
    } catch { failed = true }
    try {
      const updCursor = db.prepare("UPDATE config SET value = ?, updated_at = datetime('now') WHERE key = ?")
      for (const r of db.prepare("SELECT key, value FROM config WHERE key LIKE 'capture_cursor:%'").all()) {
        const x = redactSensitive(r.value || '')
        if (x.count) { updCursor.run(x.text, r.key); changed++ }
      }
    } catch { failed = true }
    // 旧夜巡报告文件同样可能带明文标题，一并重写（新报告在生成时已打码）。
    if (root) {
      const reportsDir = path.join(root, 'reports')
      if (existsSync(reportsDir)) {
        try {
          for (const name of readdirSync(reportsDir)) {
            if (!name.endsWith('.md')) continue
            const file = path.join(reportsDir, name)
            const raw = readFileSync(file, 'utf8')
            const masked = redactSensitive(raw)
            if (masked.count) { writeFileSync(file, masked.text, 'utf8'); changed++ }
          }
        } catch { failed = true }
      }
    }
    // 任一子步骤失败都不能置完成标记：已成功的部分幂等，下次打开会重试剩余部分。
    if (failed) return
    setConfig(db, 'migration_secret_scrub_v1', '1')
    if (changed) try { logAction(db, 0, 'scrub', `legacy-secrets=${changed}`) } catch { /* 忽略 */ }
  } catch { /* 迁移失败不阻塞插件启动，下次打开重试 */ }
}

/** 幂等加列（SQLite 没有 ADD COLUMN IF NOT EXISTS）。 */
function ensureColumn(db, table, column, ddl) {
  try {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all()
    if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`)
  } catch { /* 表还没建好时忽略，下次启动再补 */ }
}

/** 取/存 config 表（字符串值；调用方自行 JSON 序列化）。 */
export function getConfig(db, key) {
  try { return db.prepare('SELECT value FROM config WHERE key = ?').get(key)?.value ?? null } catch { return null }
}
export function setConfig(db, key, value) {
  db.prepare(`INSERT INTO config (key, value, updated_at) VALUES (?, ?, datetime('now'))
              ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`).run(key, String(value))
}

/** 审核日志（永不抛错：审计失败不影响主流程）。 */
export function logAction(db, memoryId, action, detail = '') {
  try { db.prepare('INSERT INTO review_log (memory_id, action, detail) VALUES (?, ?, ?)').run(memoryId, action, String(detail || '').slice(0, 500)) } catch {}
}

/**
 * 审核守卫：新记忆的初始 status。
 * STM 永远免审（短命草稿层，进审核中心是噪音）；LTM 按 auditMode 决定。
 */
export function initialStatus(layer, auditMode) {
  if (layer === 'stm') return 'active'
  return auditMode === 'none' ? 'active' : 'pending'
}

/**
 * 本库持久身份（0.2.16）：首次调用生成 UUID 写 config，之后稳定。
 * 备份载荷带 libraryId，导入据此区分同源（可按 id 对齐）与异源（绝不覆盖）。
 */
export function getLibraryId(db) {
  let id = getConfig(db, 'library_id')
  if (!id) {
    id = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID()
      : `lib-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    setConfig(db, 'library_id', id)
  }
  return id
}
