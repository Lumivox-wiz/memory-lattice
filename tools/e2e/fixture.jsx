// E2E 预览夹具：独立入口（不依赖 preview-entry），stub fetch 提供全页签 mock 数据
import React from 'react'
import { createRoot } from 'react-dom/client'
import { App, apply } from '../../src/client.jsx'

const params = new URLSearchParams(location.search)
const lang = params.get('lang') === 'en' ? 'en' : 'zh-CN'
const now = Date.now()
const iso = (daysAgo) => new Date(now - daysAgo * 86400_000).toISOString()

const TAGS = ['dsh', '记忆', 'Hermes', 'QQ', '游戏', '网络']
const KINDS = ['knowledge', 'decision', 'mistake', 'preference', 'goal', 'trait', 'event', 'fact']
const TITLES = [
  '短期记忆默认 48 小时过期', 'LTM 写入必须先过审核', '插件热重载要重启 DSH', '打包必须导出 ./client',
  '记忆库放本机别放同步盘', '会话令牌只存内存不落盘', '自动备份口令只读环境变量', '增量备份带对端删除清单',
  '导入后旧备份水位要作废', '备份水位只在文件落地后推进', '回收站只允许恢复或彻底删除', '彻底删除要清理关联记录',
  '遗忘曲线按最大强度定标', '短期记忆亮度比长期暗一档', '强度越高星球越大越亮', '云图按类别分簇并自动适配画布',
  '聚焦节点时高亮所属类别云团', '节点标题按矩形避让防重叠', '审核页支持时间范围与排序', '非默认排序自动切平铺视图',
  '列表搜索对 % 和 _ 做转义', '向量召回只做候选不替代 BM25', '人格画像从长期记忆低频合成', '人格快照保留证据链可回看',
  '否定项不进入下版人格画像', '配置改动需保存后重启宿主', '夜巡报告幂等锁防重复生成', '未归类队列补标签后可进云图',
  '查询词至少一项承担主信号', '自动注入只计命中不强化', '已很强且短时重复命中会折扣', '软删除不是终态可回到原状',
  '本地优先零出站零遥测', '审核模式只由宿主单向镜像',
]
// 24 条：13 active / 4 pending / 2 sleeping / 2 rejected / 3 deleted
const STATUS_BY_INDEX = [
  'active', 'active', 'active', 'pending', 'active', 'active', 'sleeping', 'active',
  'rejected', 'deleted', 'active', 'pending', 'active', 'active', 'pending', 'active',
  'sleeping', 'active', 'deleted', 'active', 'pending', 'active', 'rejected', 'deleted',
]
const STM_INDEXES = new Set([4, 12, 14])
const SOURCES = ['manual', 'agent', 'auto', 'import', 'promotion']

const memories = TITLES.slice(0, 24).map((title, i) => {
  const status = STATUS_BY_INDEX[i]
  const layer = STM_INDEXES.has(i) ? 'stm' : 'ltm'
  const strength = +(0.35 + (i % 7) * 0.55).toFixed(2)
  const dueOffsetDays = i % 3 === 0 ? -2 : 2 + (i % 5)
  const history = [{ action: 'create', at: iso(i + 2) }]
  if (status !== 'active') history.push({ action: status === 'pending' ? 'capture' : status, at: iso(1 + (i % 3)) })
  return {
    id: i + 1,
    title,
    body: `${title}。${i % 2 === 0 ? '这条记忆用于验证前端布局与交互夹具在多种宽度和语言下的表现。' : '保留可读的正文长度，方便检查卡片展开与长文本换行。'}`,
    tags: [TAGS[i % TAGS.length], TAGS[(i + 2) % TAGS.length], TAGS[(i + 4) % TAGS.length]],
    strength,
    ease: +(1.3 + (i % 5) * 0.3).toFixed(2),
    interval_hours: [1, 6, 12, 24, 48, 72, 168][i % 7],
    due_at: new Date(now + dueOffsetDays * 86400_000).toISOString(),
    created_at: iso(i + 2),
    updated_at: iso(i % 7),
    status,
    layer,
    kind: KINDS[i % KINDS.length],
    source: SOURCES[i % SOURCES.length],
    status_history: history,
    review_count: i % 5,
    hits: i % 9,
    deleted_at: status === 'deleted' ? iso(1 + (i % 4)) : null,
  }
})

const nonDeleted = memories.filter((m) => m.status !== 'deleted')
const countBy = (arr, key) => arr.reduce((acc, x) => { acc[x[key]] = (acc[x[key]] || 0) + 1; return acc }, {})

const totals = {
  all: memories.length,
  ltmActive: memories.filter((m) => m.status === 'active' && m.layer === 'ltm').length,
  stmActive: memories.filter((m) => m.status === 'active' && m.layer === 'stm').length,
  pending: memories.filter((m) => m.status === 'pending').length,
  sleeping: memories.filter((m) => m.status === 'sleeping').length,
  rejected: memories.filter((m) => m.status === 'rejected').length,
  deleted: memories.filter((m) => m.status === 'deleted').length,
}
const due = memories.filter((m) => m.status === 'active' && new Date(m.due_at).getTime() <= now).length
const strengthBuckets = { low: 0, mid: 0, high: 0 }
for (const m of nonDeleted) {
  const s = Number(m.strength) || 0
  if (s < 0.6) strengthBuckets.low++
  else if (s < 2) strengthBuckets.mid++
  else strengthBuckets.high++
}
const overview = {
  ok: true,
  totals,
  due,
  strengthBuckets,
  kinds: countBy(nonDeleted, 'kind'),
  byLayer: countBy(nonDeleted, 'layer'),
  curve: [0, 1, 2, 3, 4].map((w) => ({ weeks_ago: w, avg_strength: +(1.9 - w * 0.27).toFixed(2), n: 7 + w })),
}

const graphNodes = nonDeleted.map((m) => ({
  id: m.id, label: m.title, title: m.title, layer: m.layer, kind: m.kind,
  strength: m.strength, tags: m.tags, status: m.status, source: m.source, created_at: m.created_at,
}))
const graphEdges = []
for (let i = 0; i < graphNodes.length; i++) {
  for (let j = i + 1; j < graphNodes.length; j++) {
    const shared = graphNodes[i].tags.filter((t) => graphNodes[j].tags.includes(t))
    if (shared.length) graphEdges.push({ a: graphNodes[i].id, b: graphNodes[j].id, w: Math.min(shared.length, 3), kind: 'tag' })
  }
}
const graph = { ok: true, nodes: graphNodes, edges: graphEdges, truncated: false, totalNodes: graphNodes.length }

const patrolQueue = {
  ok: true,
  generatedAt: new Date().toISOString(),
  truncated: false,
  totalRows: memories.length,
  scanLimit: 1500,
  neverHit: [
    { id: 12, title: TITLES[11], kind: 'knowledge', layer: 'ltm', strength: 1, hits: 0, status: 'active', tags: [] },
    { id: 18, title: TITLES[17], kind: 'event', layer: 'ltm', strength: 0.8, hits: 0, status: 'active', tags: [] },
  ],
  dups: [{ a: { id: 21, title: TITLES[20], strength: 1.2, hits: 3 }, b: { id: 22, title: TITLES[21], strength: 1.1, hits: 2 } }],
  conflicts: [{ a: { id: 25, title: TITLES[4], strength: 1.5, hits: 4 }, b: { id: 26, title: TITLES[5], strength: 1.2, hits: 1 } }],
  fading: [{ id: 30, title: TITLES[29], strength: 0.42, hits: 1 }],
  unclassified: [{ id: 33, title: TITLES[32], strength: 1.0, hits: 2 }],
  working: [],
}
const patrol = {
  ok: true,
  latest: { day: '2026-11-02', summary: '久未命中 2 · 疑似重复 1 · 矛盾 1 · 将被遗忘 1 · 未归类 1' },
  content: '# 忆枢夜巡报告\n\n## ① 久未命中（2）\n- #12 会话令牌只存内存不落盘\n- #18 节点标题按矩形避让防重叠',
}
const working = {
  ok: true,
  items: [
    { id: 1, kind: 'todo', text: '记得明天把设计稿发给老王', suggested: 1 },
    { id: 2, kind: 'promise', text: '答应过把夜巡报告加按钮', suggested: 0 },
  ],
}
const providers = {
  ok: true,
  providers: [
    { id: 'deepseek-account', name: 'DeepSeek（账号）', models: [{ id: 'deepseek-chat', name: 'deepseek-chat' }, { id: 'deepseek-reasoner', name: 'deepseek-reasoner' }] },
    { id: 'llm-local', name: '本地 Ollama', models: [{ id: 'qwen2.5:7b', name: 'qwen2.5:7b' }] },
  ],
}

const personaContent = lang === 'en'
  ? '# User Persona\n\n## Communication\n- Prefers concise, direct replies\n- Likes plain-language summaries\n\n## Technical Preferences\n- Keeps projects dependency-free\n- Verifies changes by running them'
  : '# 用户画像\n\n## 沟通风格\n- 偏好简洁直接的中文回复\n- 习惯用通俗语言确认方案\n\n## 技术偏好\n- 项目坚持零新增依赖\n- 修改后习惯实际运行验证'
const persona = {
  ok: true,
  current: { id: 1, exact: true, content: personaContent, createdAt: iso(2) },
  timeline: [
    { id: 2, created_at: iso(6), trigger: 'scheduled', memory_count: 18, summary: lang === 'en' ? 'Earlier persona snapshot' : '上一版人格快照', content: personaContent },
    { id: 1, created_at: iso(2), trigger: 'manual', memory_count: nonDeleted.length, summary: lang === 'en' ? 'Current persona snapshot' : '当前人格快照', content: personaContent },
  ],
  evidence: [
    { id: 1, title: TITLES[0], kind: 'knowledge', strength: 1.9 },
    { id: 2, title: TITLES[1], kind: 'decision', strength: 2.55 },
    { id: 4, title: TITLES[3], kind: 'preference', strength: 3.1 },
    { id: 12, title: TITLES[11], kind: 'mistake', strength: 1.45 },
  ],
  excludedEvidence: [{ id: 19, title: TITLES[18], kind: 'event' }, { id: 23, title: TITLES[22], kind: 'fact' }],
  excluded: [],
  viewing: null,
}

const backupDir = 'C:/Users/demo/.dsh/memory/backups'
const backupStatus = {
  ok: true,
  watermark: '2026-11-01 18:00:00',
  format: 'memory-lattice-export/v3',
  auto: { enabled: false, intervalHours: 24, keep: 7, encrypt: false, dir: backupDir, lastAt: null },
  files: [
    { name: 'memory-lattice-backup-2026-11-02T02-00-00Z.json', size: 18432, mtime: '2026-11-02T02:00:00.000Z' },
    { name: 'memory-lattice-backup-2026-11-01T02-00-00Z.json', size: 17620, mtime: '2026-11-01T02:00:00.000Z' },
  ],
  dirInfo: { dir: backupDir, external: false, writable: true, ok: true, fallback: false },
}
const retention = {
  ok: true,
  kinds: [
    { kind: 'knowledge', core: false, days: 365, max: 5000 }, { kind: 'decision', core: false, days: null, max: null },
    { kind: 'mistake', core: false, days: null, max: null }, { kind: 'event', core: false, days: 90, max: 500 },
    { kind: 'fact', core: false, days: null, max: null }, { kind: 'preference', core: true, days: null, max: null },
    { kind: 'goal', core: true, days: null, max: null }, { kind: 'trait', core: true, days: null, max: null },
  ],
  policyText: 'event:90,knowledge:365',
}
const scheduleStatus = {
  ok: true,
  checkedAt: new Date().toISOString(),
  patrol: { enabled: true, hour: 3, lastAt: null, lastDay: '2026-11-02', nextRunAt: '2026-12-22T03:00:00.000Z', overdue: false },
  backup: { enabled: false, intervalHours: 24, lastAt: null, nextRunAt: null, overdue: false },
  persona: { enabled: true, intervalHours: 24, lastAt: null, nextRunAt: '2026-12-22T00:00:00.000Z', overdue: false },
}
const embeddingStatus = {
  ok: true,
  enabled: false,
  status: 'disabled',
  reason: 'disabled',
  model: '',
  dim: 0,
  index: { indexed: 0, total: nonDeleted.length, pending: 0, stale: 0 },
}
const syncFiles = {
  ok: true,
  files: [
    { name: 'memory-lattice-backup-2026-11-02T02-00-00Z.json', size: 18432, mtime: '2026-11-02T02:00:00.000Z' },
    { name: 'memory-lattice-backup-2026-11-01T02-00-00Z.json', size: 17620, mtime: '2026-11-01T02:00:00.000Z' },
  ],
  total: 2,
  truncated: false,
  dirInfo: { dir: backupDir, external: false, writable: true, ok: true, fallback: false },
}
const importPreview = {
  ok: true, total: 32, create: 27, skip: 5, merge: 0,
  byKind: { knowledge: 14, decision: 9, mistake: 5, preference: 4 },
  byLayer: { ltm: 30, stm: 2 },
  byStatus: { active: 30, pending: 2 },
  personaTotal: 3, personaNew: 2,
  samples: [{ title: TITLES[3], action: 'skip' }, { title: TITLES[4], action: 'create' }],
  issues: [],
}
const pluginInfo = {
  ok: true,
  name: 'memory-lattice',
  version: '0.2.21',
  vaultDir: 'C:/Users/demo/.dsh/memory-lattice',
  license: 'MIT',
  author: '澪梦 (Lumivox-wiz)',
  backupFormat: 'memory-lattice-export/v3',
  repository: 'https://github.com/Lumivox-wiz/memory-lattice',
}

const settings = {
  uiLang: lang,
  onboardingDone: true,
  auditMode: 'all',
  autoCapture: true,
  autoRecall: true,
  distillEnabled: false,
  decayEnabled: true,
  personaEnabled: true,
  vectorRecall: true,
  semanticRecall: false,
  embeddingEnabled: false,
  embeddingProvider: '',
  embeddingModel: '',
  embeddingModelPath: '',
  backupAuto: false,
  backupEncrypt: false,
  backupIntervalHours: 24,
  backupKeep: 7,
  backupDir: '',
  syncAutoImport: false,
  personaAutoSynth: false,
  retentionPolicy: 'event:90,knowledge:365',
  retentionCounts: '',
  stmTtlHours: 48,
  maxPerDay: 80,
  captureMinChars: 200,
  dedupThreshold: 0.85,
  recallLimit: 5,
  personaIntervalHours: 24,
  maxMemories: 20000,
  conflictAutoResolve: false,
}

function listResponse(qs) {
  let arr = memories.slice()
  const status = qs.get('status')
  if (status && status !== 'all') arr = arr.filter((m) => m.status === status)
  else arr = arr.filter((m) => m.status !== 'deleted')
  const layer = qs.get('layer')
  if (layer) arr = arr.filter((m) => m.layer === layer)
  const kind = qs.get('kind')
  if (kind) arr = arr.filter((m) => m.kind === kind)
  const source = qs.get('source')
  if (source) arr = arr.filter((m) => m.source === source)
  const q = (qs.get('q') || '').trim().toLowerCase()
  if (q) arr = arr.filter((m) => (m.title + ' ' + m.body + ' ' + m.tags.join(' ')).toLowerCase().includes(q))
  const since = qs.get('since')
  if (since) {
    const t = new Date(since).getTime()
    if (Number.isFinite(t)) arr = arr.filter((m) => new Date(m.updated_at).getTime() >= t)
  }
  const sort = qs.get('sort') || 'updated_desc'
  const by = {
    updated_desc: (a, b) => new Date(b.updated_at) - new Date(a.updated_at),
    updated_asc: (a, b) => new Date(a.updated_at) - new Date(b.updated_at),
    created_desc: (a, b) => new Date(b.created_at) - new Date(a.created_at),
    created_asc: (a, b) => new Date(a.created_at) - new Date(b.created_at),
    strength_desc: (a, b) => b.strength - a.strength,
    strength_asc: (a, b) => a.strength - b.strength,
  }[sort] || ((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
  arr.sort(by)
  const total = arr.length
  return { ok: true, items: arr, total, hasMore: false }
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'Content-Type': 'application/json' },
})

window.fetch = async (url, opts = {}) => {
  const method = String((opts && opts.method) || 'GET').toUpperCase()
  const raw = String(url)
  let u
  try { u = new URL(raw, 'http://fixture.local') } catch { u = new URL('http://fixture.local' + (raw.startsWith('/') ? raw : '/' + raw)) }
  const path = u.pathname
  const qs = u.searchParams
  const has = (s) => path.includes(s)

  if (has('/session')) return json({ ok: true, token: 'preview-token' })
  if (has('/config')) {
    if (method === 'POST') {
      try {
        const body = JSON.parse((opts && opts.body) || '{}')
        if (body && body.patch && typeof body.patch === 'object') Object.assign(settings, body.patch)
      } catch { /* 忽略非法 body */ }
    }
    return json({ ok: true, config: {}, settings, isNewInstall: false })
  }
  if (has('/overview')) return json(overview)
  if (has('/list')) return json(listResponse(qs))
  if (has('/graph')) return json(graph)
  if (has('/patrol/queue')) return json(patrolQueue)
  if (has('/patrol/action')) return json({ ok: true })
  if (has('/patrol')) {
    if (method === 'POST') return json({ ok: true, summary: '久未命中 2 · 疑似重复 1 · 矛盾 1 · 将被遗忘 1 · 未归类 1' })
    return json(patrol)
  }
  if (has('/working')) {
    if (method === 'POST') return json({ ok: true })
    return json(working)
  }
  if (has('/providers')) return json(providers)
  if (has('/persona/synthesize')) return json({ ok: true, id: 2, mode: 'fallback', note: '' })
  if (has('/persona/exclude')) return json({ ok: true })
  if (has('/persona/snapshot')) return json({ ok: true, snapshot: persona.current, evidence: persona.evidence })
  if (has('/persona')) return json(persona)
  if (has('/backup/commit')) return json({ ok: true, watermark: backupStatus.watermark })
  if (has('/backup')) {
    if (method === 'POST') {
      let body = {}
      try { body = JSON.parse((opts && opts.body) || '{}') } catch { body = {} }
      if (body && body.autoRun) return json({ ok: true, file: backupDir + '/auto.json', bytes: 18432, kept: 7, removed: [] })
      return json({
        ok: true,
        stats: { mode: body && body.full === false ? 'incremental' : 'full', memories: nonDeleted.length, personas: 2, deletions: 3, bytes: 18432, encrypted: false, watermark: backupStatus.watermark },
        watermark: backupStatus.watermark,
        text: '{"format":"memory-lattice-export/v3"}',
      })
    }
    return json(backupStatus)
  }
  if (has('/retention')) return json(retention)
  if (has('/schedule/status')) return json(scheduleStatus)
  if (has('/embedding/status')) return json(embeddingStatus)
  if (has('/embedding/test')) return json({ ok: false, error: 'embedding-disabled' })
  if (has('/embedding/rebuild')) return json({ ok: false, error: 'embedding-disabled' })
  if (has('/sync/files')) return json(syncFiles)
  if (has('/sync/preview')) return json(importPreview)
  if (has('/sync/auto-import')) return json({ ok: true, imported: false, preview: importPreview })
  if (has('/import/preview')) return json(importPreview)
  if (has('/import')) return json({ ok: true, created: 0, skipped: 0, merged: 0, personas: 0 })
  if (has('/plugin-info')) return json(pluginInfo)
  if (has('/audit') || has('/reinforce') || has('/purge')) return json({ ok: true, purged: 0 })
  if (has('/sweep')) return json({ ok: true, stats: { decayed: 0, slept: 0, promoted: 0, expired: 0 } })
  if (has('/wipe')) return json({ ok: true, removed: { memories: 0, personas: 0 } })
  return json({ ok: true })
}

// 假 ctx：只为跑 apply 里的样式注入与 section 渲染
let sectionEl = null
const fakeCtx = {
  get: () => undefined,
  on: () => () => {},
  off: () => {},
  effect(fn) { try { return fn() } catch { return undefined } },
  inject() {},
  systemPrompt: { section: () => () => {} },
  slots: {
    inject(name, fn) { try { fn() } catch { /* 无 slots 环境忽略 */ } },
    register(opts, render) { if (opts?.name === 'settings.section') sectionEl = render(); return null },
  },
  fiber: { entry: { options: { id: 'memory-lattice' } } },
}
apply(fakeCtx)

const root = createRoot(document.getElementById('root'))
root.render(sectionEl || <App />)

// 可选初始 hash 自动切页签（按固定顺序索引，不依赖文案）
const TAB_IDS = ['overview', 'list', 'review', 'persona', 'graph', 'config', 'recycle', 'about']
const hashId = location.hash.replace(/^#/, '')
const hashIndex = TAB_IDS.indexOf(hashId)
if (hashIndex >= 0) {
  setTimeout(() => {
    const tabs = document.querySelectorAll('.ml-tab')
    if (tabs[hashIndex]) tabs[hashIndex].click()
  }, 300)
}
