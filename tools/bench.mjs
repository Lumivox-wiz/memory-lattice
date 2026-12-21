#!/usr/bin/env node
// 本机合成规模性能基准：不联网、不读真实数据、零第三方依赖。
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { performance } from 'node:perf_hooks'
import { getDb, closeDb, closeAllDb } from '../lib/db.js'
import { search, KINDS } from '../lib/store.js'
import { getIndex, queryVector, clearIndexCache } from '../lib/vectors.js'
import { createApi, API_PREFIX } from '../lib/api.js'

const USAGE = `用法: node tools/bench.mjs [选项]
  --sizes <a,b>    合成记忆条数列表（默认 5000,20000）
  --queries <n>    查询数量（默认 20，上限 100）
  --json           stdout 仅输出结果 JSON
  --out <file>     结果 JSON 输出路径（默认写入临时目录）
  --keep           保留每个规模的临时库目录以便排查
  --help           打印本帮助并退出
`

function parseArgs(argv) {
  const opts = { sizes: [5000, 20000], queries: 20, json: false, out: null, keep: false }
  const needValue = (i, flag) => {
    const v = argv[i + 1]
    if (v === undefined || v.startsWith('--')) throw new Error(`${flag} 缺少参数值`)
    return v
  }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--help' || a === '-h') { opts.help = true; continue }
    if (a === '--json') { opts.json = true; continue }
    if (a === '--keep') { opts.keep = true; continue }
    if (a === '--sizes') {
      const raw = needValue(i++, a)
      const parts = raw.split(',').map((s) => s.trim())
      if (!parts.length || parts.some((s) => !/^\d+$/.test(s) || Number(s) <= 0)) {
        throw new Error(`--sizes 必须是逗号分隔的正整数: ${raw}`)
      }
      opts.sizes = parts.map(Number)
      continue
    }
    if (a === '--queries') {
      const raw = needValue(i++, a)
      if (!/^\d+$/.test(raw) || Number(raw) <= 0) throw new Error(`--queries 必须是正整数: ${raw}`)
      opts.queries = Math.min(100, Math.max(1, Number(raw)))
      continue
    }
    if (a === '--out') {
      opts.out = path.resolve(needValue(i++, a))
      continue
    }
    throw new Error(`未知参数: ${a}`)
  }
  return opts
}

function mulberry32(seed) {
  let s = seed >>> 0
  return function next() {
    s = (s + 0x6D2B79F5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEED = 0x5EED1234

const TOPIC_PAIRS = [
  ['星云', '检索'], ['索引', '缓存'], ['插件', '重启'], ['报错', '日志'],
  ['向量', '余弦'], ['衰减', '复习'], ['标签', '图谱'], ['列表', '分页'],
  ['备份', '导入'], ['导出', '同步'], ['目录', '迁移'], ['审计', '摘要'],
  ['召回', '排序'], ['快照', '节点'], ['置信', '证据'], ['路由', '网关'],
  ['lattice', 'memory'], ['recall', 'vector'], ['cosine', 'sqlite'], ['plugin', 'refresh'],
  ['digest', 'review'], ['schema', 'graph'], ['overview', 'backup'], ['import', 'export'],
  ['session', 'bridge'], ['vault', 'folder'], ['parser', 'bundle'], ['runtime', 'worker'],
  ['cursor', 'stream'], ['format', 'render'], ['filter', 'query'], ['metric', 'sample'],
]

const FILLER_WORDS = [
  '系统', '设计', '流程', '团队', '项目', '任务', '计划', '目标', '习惯', '偏好',
  '经验', '决策', '事实', '事件', '人物', '场景', '时间', '阶段', '结果', '原因',
  '方法', '工具', '数据', '状态', '记录', '变更', '检查', '测试', '发布', '构建',
  '运行', '配置', '环境', '服务', '客户端', '窗口', '页面', '交互', '反馈', '调整',
  '优化', '稳定', '快速', '清晰', '简单', '复杂', '边界', '细节',
  'system', 'design', 'flow', 'team', 'project', 'task', 'plan', 'goal', 'habit', 'note',
  'detail', 'step', 'result', 'method', 'tool', 'data', 'state', 'record', 'change', 'check',
  'test', 'build', 'deploy', 'run', 'config', 'env', 'server', 'client', 'window', 'page',
  'feedback', 'tune', 'quick', 'clear', 'simple', 'safe', 'local', 'stable', 'target', 'focus',
]

function buildQueries(count) {
  const rng = mulberry32(SEED ^ 0x9E3779B9)
  const queries = []
  for (let i = 0; i < count; i++) {
    const pair = TOPIC_PAIRS[Math.floor(rng() * TOPIC_PAIRS.length)]
    queries.push(`基准记忆 ${pair[0]} ${pair[1]}`)
  }
  return queries
}

function pad2(n) { return String(n).padStart(2, '0') }
function iso(ms) {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`
}

function synthMemory(i, rng, now) {
  const pair = TOPIC_PAIRS[i % TOPIC_PAIRS.length]
  const kind = KINDS[i % KINDS.length]
  const wordCount = 80 + Math.floor(rng() * 71)
  const words = new Array(wordCount)
  words[0] = pair[0]
  words[1] = pair[1]
  for (let j = 2; j < wordCount; j++) {
    const r = rng()
    if (r < 0.18) words[j] = pair[rng() < 0.5 ? 0 : 1]
    else words[j] = FILLER_WORDS[Math.floor(rng() * FILLER_WORDS.length)]
  }
  const strength = Math.round((1 + rng() * 2) * 1000) / 1000
  const intervalHours = Math.round((24 + rng() * 696) * 100) / 100
  const dueAt = iso(now + (1 + rng() * 14) * 86400_000)
  return {
    layer: 'ltm',
    kind,
    title: `基准记忆 ${i} ${pair[0]} ${pair[1]}`,
    body: words.join(' '),
    tags: JSON.stringify(['bench', `topic-${i % TOPIC_PAIRS.length}`, kind]),
    status: 'active',
    strength,
    ease: 2.5,
    interval_hours: intervalHours,
    due_at: dueAt,
    last_review_at: null,
    review_count: Math.floor(rng() * 12),
    hits: Math.floor(rng() * 50),
    source: 'bench',
    submitted_by: '',
    created_at: '',
    updated_at: '',
    content_hash: null,
  }
}

function sampleMemory(peaks) {
  const m = process.memoryUsage()
  const rssMB = Math.round((m.rss / 1048576) * 10) / 10
  const heapMB = Math.round((m.heapUsed / 1048576) * 10) / 10
  if (rssMB > peaks.peakRssMB) peaks.peakRssMB = rssMB
  if (heapMB > peaks.peakHeapMB) peaks.peakHeapMB = heapMB
  return { rssMB, heapMB }
}

function buildDatabase(root, n, now) {
  const t0 = performance.now()
  const db = getDb(root)
  const rng = mulberry32(SEED)
  const stmt = db.prepare(`INSERT INTO memories
    (layer, kind, title, body, tags, status, strength, ease, interval_hours, due_at, last_review_at,
     review_count, hits, source, submitted_by, created_at, updated_at, content_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  db.exec('BEGIN')
  try {
    for (let i = 0; i < n; i++) {
      const m = synthMemory(i, rng, now)
      const frac = n > 1 ? i / (n - 1) : 1
      const createdMs = now - (30 - 29 * frac) * 86400_000
      const updatedMs = Math.min(now - 1000, createdMs + Math.floor(rng() * 12 * 3600_000))
      m.created_at = iso(createdMs)
      m.updated_at = iso(updatedMs)
      stmt.run(
        m.layer, m.kind, m.title, m.body, m.tags, m.status, m.strength, m.ease,
        m.interval_hours, m.due_at, m.last_review_at, m.review_count, m.hits,
        m.source, m.submitted_by, m.created_at, m.updated_at, m.content_hash,
      )
    }
    db.exec('COMMIT')
  } catch (e) {
    try { db.exec('ROLLBACK') } catch {}
    throw e
  }
  return Math.round((performance.now() - t0) * 100) / 100
}

function percentile(sorted, p) {
  if (!sorted.length) return 0
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))
  return sorted[idx]
}
const round2 = (v) => Math.round(v * 100) / 100

function measureBm25(root, queries, peaks) {
  for (let i = 0; i < Math.min(3, queries.length); i++) {
    search(root, queries[i], { vector: false, layers: ['ltm'], limit: 5, minScore: 0.35 })
  }
  const times = []
  let hitsTotal = 0
  const totalStart = performance.now()
  for (const q of queries) {
    const t0 = performance.now()
    const hits = search(root, q, { vector: false, layers: ['ltm'], limit: 5, minScore: 0.35 })
    times.push(performance.now() - t0)
    hitsTotal += hits.length
  }
  const totalMs = performance.now() - totalStart
  const sorted = [...times].sort((a, b) => a - b)
  sampleMemory(peaks)
  return {
    queries: queries.length,
    totalMs: round2(totalMs),
    avgMs: round2(totalMs / queries.length),
    p50Ms: round2(percentile(sorted, 0.5)),
    p95Ms: round2(percentile(sorted, 0.95)),
    hitsTotal,
  }
}

function measureVector(root, queries, peaks) {
  clearIndexCache()
  const t0 = performance.now()
  const index = getIndex(root, { rebuild: true })
  const buildMs = performance.now() - t0
  if (!index) throw new Error('本地向量索引构建返回空')
  sampleMemory(peaks)
  const rounds = 10
  const samples = []
  let total = 0
  for (let r = 0; r < rounds; r++) {
    for (const q of queries) {
      const q0 = performance.now()
      queryVector(index, q)
      const ms = performance.now() - q0
      samples.push(ms)
      total += ms
    }
  }
  const sorted = [...samples].sort((a, b) => a - b)
  sampleMemory(peaks)
  return {
    buildMs: round2(buildMs),
    docCount: index.docCount,
    vocabSize: index.vocabSize,
    dim: index.dim,
    query: {
      queries: queries.length,
      totalMs: round2(total),
      avgMs: round2(total / samples.length),
      p50Ms: round2(percentile(sorted, 0.5)),
      p95Ms: round2(percentile(sorted, 0.95)),
    },
  }
}

async function callApi(handler, route, token) {
  const req = {
    method: 'GET',
    url: `${API_PREFIX}${route}`,
    headers: {
      host: '127.0.0.1:43120',
      origin: 'http://127.0.0.1:43120',
      'sec-fetch-site': 'same-origin',
      'x-ml-token': token,
    },
    on(ev, fn) { if (ev === 'end') fn(); return req },
  }
  let code = 0
  let out = null
  const res = {
    writeHead(c) { code = c },
    end(b) { try { out = JSON.parse(b) } catch { out = b } },
  }
  const t0 = performance.now()
  await handler(req, res)
  return { ms: performance.now() - t0, code, body: out }
}

async function measureApi(root, peaks) {
  const token = 'bench-token'
  const handler = createApi({
    vaultDir: () => root,
    sessionToken: token,
    getSettings: () => ({ auditMode: 'all' }),
    configKeys: [],
    applySettings: async () => {},
  })
  const timed = async (route) => {
    const runs = []
    let last = null
    for (let i = 0; i < 3; i++) {
      const r = await callApi(handler, route, token)
      if (r.code !== 200 || !r.body?.ok) throw new Error(`API ${route} 失败: HTTP ${r.code} ${r.body?.code || ''}`)
      runs.push(r.ms)
      last = r.body
    }
    runs.sort((a, b) => a - b)
    return { ms: round2(runs[1]), body: last }
  }
  const list = await timed('/list?status=active&limit=60')
  sampleMemory(peaks)
  const graph = await timed('/graph')
  sampleMemory(peaks)
  const overview = await timed('/overview')
  sampleMemory(peaks)
  return {
    listMs: list.ms,
    listItems: Array.isArray(list.body.items) ? list.body.items.length : 0,
    graphMs: graph.ms,
    graphNodes: Array.isArray(graph.body.nodes) ? graph.body.nodes.length : 0,
    graphEdges: Array.isArray(graph.body.edges) ? graph.body.edges.length : 0,
    overviewMs: overview.ms,
    overviewTotal: Number(overview.body.totals?.all ?? 0),
  }
}

async function runSize(size, queryCount, keep) {
  const queries = buildQueries(queryCount)
  const root = mkdtempSync(path.join(tmpdir(), `ml-bench-${size}-`))
  const peaks = { peakRssMB: 0, peakHeapMB: 0 }
  const sizeStart = performance.now()
  try {
    const now = Date.now()
    const buildMs = buildDatabase(root, size, now)
    const afterBuild = sampleMemory(peaks)
    const bm25 = measureBm25(root, queries, peaks)
    const vectorIndex = measureVector(root, queries, peaks)
    const api = await measureApi(root, peaks)
    const memory = {
      afterBuildRssMB: afterBuild.rssMB,
      afterBuildHeapMB: afterBuild.heapMB,
      peakRssMB: peaks.peakRssMB,
      peakHeapMB: peaks.peakHeapMB,
    }
    const totalMs = round2(performance.now() - sizeStart)
    return {
      size,
      buildMs,
      bm25,
      vectorIndex,
      api,
      memory,
      totalMs,
    }
  } finally {
    clearIndexCache()
    closeDb(root)
    closeAllDb()
    if (!keep) rmSync(root, { recursive: true, force: true })
  }
}

function formatText(result, outFile) {
  const lines = []
  for (const s of result.sizes) {
    lines.push(`bench ${s.size}:`)
    lines.push(`  build ${s.buildMs} ms | BM25 avg ${s.bm25.avgMs} ms p95 ${s.bm25.p95Ms} ms hits ${s.bm25.hitsTotal}`)
    lines.push(`  vector build ${s.vectorIndex.buildMs} ms (docs ${s.vectorIndex.docCount}, vocab ${s.vectorIndex.vocabSize}, dim ${s.vectorIndex.dim}) | query avg ${s.vectorIndex.query.avgMs} ms p95 ${s.vectorIndex.query.p95Ms} ms`)
    lines.push(`  API list ${s.api.listMs} ms (${s.api.listItems}) | graph ${s.api.graphMs} ms (${s.api.graphNodes}n/${s.api.graphEdges}e) | overview ${s.api.overviewMs} ms`)
    lines.push(`  RSS peak ${s.memory.peakRssMB} MB / heap peak ${s.memory.peakHeapMB} MB (afterBuild RSS ${s.memory.afterBuildRssMB} MB) | total ${s.totalMs} ms`)
  }
  lines.push(`result: ${outFile}`)
  return lines.join('\n')
}

async function main() {
  let opts
  try {
    opts = parseArgs(process.argv.slice(2))
  } catch (e) {
    process.stderr.write(`参数错误: ${e.message}\n${USAGE}`)
    process.exitCode = 1
    return
  }
  if (opts.help) {
    process.stdout.write(USAGE)
    return
  }
  const notes = [
    'synthetic data generated deterministically with mulberry32 (no network, no real user data)',
    'vector index build uses existing MAX_DOCS cap, so docCount may be lower than size',
    'vector query timings are per-call samples over 10 rounds of the query set',
    'API timings are the median of 3 sequential calls via createApi without opening a socket',
    'search uses store.search with vector:false, layers:[ltm], limit:5, minScore:0.35',
  ]
  const result = {
    generatedAt: new Date().toISOString(),
    node: process.version,
    platform: process.platform,
    sizes: [],
    notes,
  }
  try {
    for (const size of opts.sizes) {
      result.sizes.push(await runSize(size, opts.queries, opts.keep))
    }
  } finally {
    closeAllDb()
  }
  let outFile
  if (opts.out) {
    outFile = opts.out
    mkdirSync(path.dirname(outFile), { recursive: true })
  } else {
    const outDir = mkdtempSync(path.join(tmpdir(), 'ml-bench-'))
    outFile = path.join(outDir, 'bench-result.json')
  }
  writeFileSync(outFile, JSON.stringify(result, null, 2), 'utf8')
  if (opts.json) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
  else process.stdout.write(`${formatText(result, outFile)}\n`)
}

main().catch((e) => {
  process.stderr.write(`bench 失败: ${e?.stack || e}\n`)
  try { closeAllDb() } catch {}
  process.exitCode = 1
})
