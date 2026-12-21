// 忆枢 · 检索评测基线
// 用法：node tools/eval-recall.mjs [--json]
// 只写入系统临时目录并在结束时清理，不修改任何已有文件或数据库。

import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDb, closeDb } from '../lib/db.js'
import * as store from '../lib/store.js'
import { clearIndexCache, warmIndex, semanticScores } from '../lib/vectors.js'
import * as embeddings from '../lib/embeddings.js'
import { indexPendingEmbeddings } from '../lib/embed-index.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const FIXTURE_DIR = path.join(HERE, 'eval-fixtures')
const CATEGORIES = ['literal', 'synonym', 'coldStart', 'timeDecay', 'duplicate']
const SEARCH_OPTS = { layers: ['ltm', 'stm'], limit: 5, minScore: 0.35 }
const MIN_MAIN_MEMORIES = 20
const MIN_QUERIES = 20
const MIN_QUERIES_PER_CATEGORY = 3
// 与 lib/vectors.js 的 MIN_DOCS 对齐：低于该语料规模时语义索引应返回 null。
const VECTOR_MIN_DOCS = 6
const SYNTHETIC_MODEL = 'synthetic-concepts'

function loadFixture(name) {
  return JSON.parse(readFileSync(path.join(FIXTURE_DIR, name), 'utf8'))
}

function loadEmbeddingConcepts() {
  const fixture = loadFixture('embedding-concepts.json')
  if (!fixture || fixture.model !== SYNTHETIC_MODEL) {
    throw new Error(`embedding concepts fixture model must be ${SYNTHETIC_MODEL}`)
  }
  if (!Array.isArray(fixture.concepts) || !fixture.concepts.length) {
    throw new Error('embedding concepts fixture must have a non-empty concepts array')
  }
  const seen = new Set()
  for (const concept of fixture.concepts) {
    if (!concept || typeof concept.id !== 'string' || !concept.id.trim()) {
      throw new Error('embedding concept missing id')
    }
    if (seen.has(concept.id)) throw new Error(`duplicate embedding concept id: ${concept.id}`)
    seen.add(concept.id)
    if (!Array.isArray(concept.phrases) || !concept.phrases.length
      || concept.phrases.some((p) => typeof p !== 'string' || !p.trim())) {
      throw new Error(`embedding concept ${concept.id} must have non-empty phrases`)
    }
  }
  return fixture.concepts
}

function syntheticConceptVector(text, concepts) {
  const content = String(text || '').toLowerCase()
  return concepts.map((concept) => (
    concept.phrases.some((phrase) => content.includes(phrase.toLowerCase())) ? 1 : 0
  ))
}

async function createSyntheticEmbeddingService(concepts) {
  const embedder = {
    id: 'synthetic-concepts-test',
    model: SYNTHETIC_MODEL,
    dim: concepts.length,
    embed: async (texts) => texts.map((text) => syntheticConceptVector(text, concepts)),
  }
  const service = await embeddings.createEmbeddingService(
    {
      embeddingEnabled: true,
      embeddingProvider: 'synthetic',
      embeddingModel: SYNTHETIC_MODEL,
      embeddingModelPath: 'synthetic://concepts',
    },
    { loadProvider: async () => ({ ok: true, embedder }) },
  )
  if (service.status !== 'ready') {
    throw new Error(`synthetic embedding service not ready: ${service.status}/${service.reason}`)
  }
  return service
}

function round(value, digits = 4) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function percentile(sorted, p) {
  if (!sorted.length) return 0
  const pos = (sorted.length - 1) * p
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

/** 连续汉字段的长度 >= 2 子串等价于其 bigram 集合；用于检查 synonym 查询与目标记忆的字面重叠。 */
function cjkBigrams(text) {
  const out = new Set()
  for (const m of String(text || '').matchAll(/[\u4e00-\u9fff]{2,}/g)) {
    const seg = m[0]
    for (let i = 0; i < seg.length - 1; i++) out.add(seg.slice(i, i + 2))
  }
  return out
}

function validateMemories(label, entries) {
  if (!Array.isArray(entries)) throw new Error(`${label} memories must be an array`)
  const byKey = new Map()
  for (const m of entries) {
    if (!m.key) throw new Error(`${label} memory fixture missing key`)
    if (byKey.has(m.key)) throw new Error(`duplicate ${label} memory key: ${m.key}`)
    if (!m.title || !m.body) throw new Error(`${label} memory ${m.key} missing title/body`)
    if (m.due !== 'past' && m.due !== 'future') throw new Error(`${label} memory ${m.key} has invalid due marker: ${m.due}`)
    byKey.set(m.key, m)
  }
  return byKey
}

function validateFixtures(memories, coldMemories, queries) {
  if (!Array.isArray(memories) || memories.length < MIN_MAIN_MEMORIES) {
    throw new Error(`fixture memories must be >= ${MIN_MAIN_MEMORIES}, got ${Array.isArray(memories) ? memories.length : 0}`)
  }
  if (!Array.isArray(coldMemories) || coldMemories.length < 1) {
    throw new Error('coldStart fixture memories must be a non-empty array')
  }
  if (coldMemories.length >= VECTOR_MIN_DOCS) {
    throw new Error(`coldStart fixture memories must be < ${VECTOR_MIN_DOCS}, got ${coldMemories.length}`)
  }
  const mainByKey = validateMemories('main', memories)
  const coldByKey = validateMemories('coldStart', coldMemories)
  for (const key of coldByKey.keys()) {
    if (mainByKey.has(key)) throw new Error(`memory key appears in both main and coldStart fixtures: ${key}`)
  }
  if (!Array.isArray(queries) || queries.length < MIN_QUERIES) {
    throw new Error(`fixture queries must be >= ${MIN_QUERIES}, got ${Array.isArray(queries) ? queries.length : 0}`)
  }
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]))
  const ids = new Set()
  for (const q of queries) {
    if (!q.id) throw new Error('query fixture missing id')
    if (ids.has(q.id)) throw new Error(`duplicate query id: ${q.id}`)
    ids.add(q.id)
    if (!CATEGORIES.includes(q.category)) throw new Error(`unknown category: ${q.category}`)
    if (typeof q.query !== 'string' || !q.query.trim() || !Array.isArray(q.expect) || !q.expect.length) {
      throw new Error(`invalid query: ${JSON.stringify(q.id)}`)
    }
    counts[q.category]++
    const pool = q.category === 'coldStart' ? coldByKey : mainByKey
    const poolName = q.category === 'coldStart' ? 'coldStart' : 'main'
    for (const k of q.expect) {
      if (!pool.has(k)) throw new Error(`query ${q.id} expects unknown ${poolName} memory key: ${k}`)
    }
    if (q.category === 'synonym') {
      if (!Array.isArray(q.distractors) || !q.distractors.length) {
        throw new Error(`synonym query ${q.id} must declare at least one same-topic distractor`)
      }
      for (const d of q.distractors) {
        if (!mainByKey.has(d)) throw new Error(`synonym query ${q.id} references unknown distractor: ${d}`)
        if (q.expect.includes(d)) throw new Error(`synonym query ${q.id} has expected key as distractor: ${d}`)
      }
      const qBigrams = cjkBigrams(q.query)
      for (const k of q.expect) {
        const m = mainByKey.get(k)
        const targetText = `${m.title} ${m.body} ${Array.isArray(m.tags) ? m.tags.join(' ') : ''}`
        const tBigrams = cjkBigrams(targetText)
        const shared = [...qBigrams].filter((b) => tBigrams.has(b))
        if (shared.length) {
          throw new Error(`synonym query ${q.id} shares CJK bigram(s) [${shared.join(', ')}] with target memory ${k}`)
        }
      }
    }
  }
  for (const c of CATEGORIES) {
    if (!counts[c]) throw new Error(`missing query category: ${c}`)
    if (counts[c] < MIN_QUERIES_PER_CATEGORY) {
      throw new Error(`category ${c} needs >= ${MIN_QUERIES_PER_CATEGORY} queries, got ${counts[c]}`)
    }
  }
  return { mainByKey, coldByKey, counts }
}

function seedDatabase(root, fixture, entries) {
  const db = getDb(root)
  const baseMs = Date.parse(fixture.timestampBase)
  if (!Number.isFinite(baseMs)) throw new Error('invalid timestampBase in memories fixture')
  const insert = db.prepare(`
    INSERT INTO memories
      (layer, kind, title, body, tags, status, strength, ease, interval_hours,
       due_at, review_count, hits, source, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const keyToId = new Map()
  entries.forEach((m, index) => {
    const dueAt = m.due === 'past' ? fixture.duePast : m.due === 'future' ? fixture.dueFuture : null
    if (!dueAt) throw new Error(`memory ${m.key} has invalid due marker: ${m.due}`)
    const createdAt = fixture.timestampBase
    const updatedAt = new Date(baseMs + index * 1000).toISOString()
    const info = insert.run(
      m.layer || 'ltm', m.kind || 'knowledge', m.title, m.body,
      JSON.stringify(Array.isArray(m.tags) ? m.tags : []), m.status || 'active',
      Number(m.strength) || 1, 2.5, 24, dueAt, 0, 0, 'manual', createdAt, updatedAt,
    )
    keyToId.set(m.key, Number(info.lastInsertRowid))
  })
  return new Map([...keyToId].map(([key, id]) => [id, key]))
}

function metricBlock(items) {
  const hits = items.filter((x) => x.hit).length
  const reciprocalSum = items.reduce((sum, x) => sum + (x.rank ? 1 / x.rank : 0), 0)
  return {
    cases: items.length,
    recallAt5: round(items.length ? hits / items.length : 0),
    mrr: round(items.length ? reciprocalSum / items.length : 0),
  }
}

function summarize(cases, latencies) {
  const byCategory = new Map(CATEGORIES.map((c) => [c, []]))
  for (const item of cases) byCategory.get(item.category).push(item)

  const perCategory = {}
  for (const category of CATEGORIES) perCategory[category] = metricBlock(byCategory.get(category))

  const sorted = [...latencies].sort((a, b) => a - b)
  return {
    caseCount: cases.length,
    overall: metricBlock(cases),
    perCategory,
    latencyMs: {
      p50: round(percentile(sorted, 0.5), 3),
      p95: round(percentile(sorted, 0.95), 3),
    },
    cases,
  }
}

function evaluate(queries, contexts, vector) {
  const cases = []
  const latencies = []
  for (const q of queries) {
    const isCold = q.category === 'coldStart'
    const ctx = isCold ? contexts.coldStart : contexts.main
    const start = process.hrtime.bigint()
    const hits = store.search(ctx.root, q.query, { ...SEARCH_OPTS, vector })
    latencies.push(Number(process.hrtime.bigint() - start) / 1e6)
    const topKeys = hits.slice(0, 5).map((h) => ctx.idToKey.get(h.id) || `#${h.id}`)
    let rank = 0
    for (let i = 0; i < topKeys.length; i++) {
      if (q.expect.includes(topKeys[i])) { rank = i + 1; break }
    }
    cases.push({
      id: q.id,
      category: q.category,
      corpus: isCold ? 'coldStart' : 'main',
      query: q.query,
      expect: q.expect,
      rank: rank || null,
      hit: rank > 0,
      topKeys,
    })
  }
  return summarize(cases, latencies)
}

async function evaluateSyntheticEmbedding(queries, contexts, { service, model, dim }) {
  const queryEmbedding = await service.embed(queries.map((q) => q.query))
  if (!queryEmbedding || queryEmbedding.ok !== true) {
    throw new Error(`synthetic query embedding failed: ${queryEmbedding?.reason || 'unknown'}`)
  }
  const cases = []
  const latencies = []
  for (let qi = 0; qi < queries.length; qi++) {
    const q = queries[qi]
    const isCold = q.category === 'coldStart'
    const ctx = isCold ? contexts.coldStart : contexts.main
    const start = process.hrtime.bigint()
    const hits = store.search(ctx.root, q.query, {
      ...SEARCH_OPTS,
      vector: true,
      embeddingVector: queryEmbedding.vectors[qi],
      embeddingModel: model,
      embeddingDim: dim,
    })
    latencies.push(Number(process.hrtime.bigint() - start) / 1e6)
    const topKeys = hits.slice(0, 5).map((h) => ctx.idToKey.get(h.id) || `#${h.id}`)
    let rank = 0
    for (let i = 0; i < topKeys.length; i++) {
      if (q.expect.includes(topKeys[i])) { rank = i + 1; break }
    }
    cases.push({
      id: q.id,
      category: q.category,
      corpus: isCold ? 'coldStart' : 'main',
      query: q.query,
      expect: q.expect,
      rank: rank || null,
      hit: rank > 0,
      topKeys,
    })
  }
  return summarize(cases, latencies)
}

async function run() {
  const jsonMode = process.argv.includes('--json')
  const memoryFixture = loadFixture('memories.json')
  const queryFixture = loadFixture('queries.json')
  const embeddingConcepts = loadEmbeddingConcepts()
  const memories = memoryFixture.memories || []
  const coldMemories = memoryFixture.coldStartMemories || []
  const queries = queryFixture.queries || []
  validateFixtures(memories, coldMemories, queries)

  const root = mkdtempSync(path.join(tmpdir(), 'memory-lattice-eval-'))
  let coldRoot = null
  try {
    coldRoot = path.join(root, 'cold-start')
    const idToKey = seedDatabase(root, memoryFixture, memories)
    const coldIdToKey = seedDatabase(coldRoot, memoryFixture, coldMemories)

    clearIndexCache()
    const index = warmIndex(root)
    if (!index) throw new Error('vector index not ready for vector:true baseline')
    const coldIndex = warmIndex(coldRoot)
    if (coldIndex !== null) {
      throw new Error(`coldStart corpus (${coldMemories.length} memories) must be below MIN_DOCS=${VECTOR_MIN_DOCS}; warmIndex returned an index`)
    }
    const coldQueries = queries.filter((q) => q.category === 'coldStart')
    const coldSemantic = semanticScores(coldRoot, coldQueries[0].query)
    if (coldSemantic !== null) throw new Error('coldStart semanticScores must be null when the vector index is unavailable')

    const contexts = {
      main: { root, idToKey },
      coldStart: { root: coldRoot, idToKey: coldIdToKey },
    }
    const categoryCounts = Object.fromEntries(CATEGORIES.map((c) => [c, queries.filter((q) => q.category === c).length]))
    const baselines = {
      'vector:false': { vector: false, ...evaluate(queries, contexts, false) },
      'vector:true': { vector: true, ...evaluate(queries, contexts, true) },
    }

    const syntheticService = await createSyntheticEmbeddingService(embeddingConcepts)
    const syntheticIndex = await indexPendingEmbeddings(root, syntheticService, {
      batchSize: 16,
      now: 1700000000000,
    })
    if (syntheticIndex.ok !== true) {
      throw new Error(`synthetic embedding index failed: ${syntheticIndex.reason || syntheticIndex.status}`)
    }
    baselines['embedding:synthetic'] = {
      vector: true,
      synthetic: true,
      ...(await evaluateSyntheticEmbedding(queries, contexts, {
        service: syntheticService,
        model: SYNTHETIC_MODEL,
        dim: embeddingConcepts.length,
      })),
    }

    const coldCasesFalse = baselines['vector:false'].cases.filter((c) => c.category === 'coldStart')
    const coldCasesTrue = baselines['vector:true'].cases.filter((c) => c.category === 'coldStart')
    const coldFalseById = new Map(coldCasesFalse.map((c) => [c.id, c]))
    const fallbackMatchesLiteral = coldCasesFalse.length === coldCasesTrue.length && coldCasesTrue.every((c) => {
      const other = coldFalseById.get(c.id)
      return Boolean(other) && other.rank === c.rank && JSON.stringify(other.topKeys) === JSON.stringify(c.topKeys)
    })
    const coldTrueMetrics = metricBlock(coldCasesTrue)
    const coldFalseMetrics = metricBlock(coldCasesFalse)
    const syntheticColdCases = baselines['embedding:synthetic'].cases.filter((c) => c.category === 'coldStart')
    const syntheticColdById = new Map(syntheticColdCases.map((c) => [c.id, c]))
    const syntheticColdMatchesLiteral = coldCasesFalse.length === syntheticColdCases.length
      && coldCasesFalse.every((c) => {
        const other = syntheticColdById.get(c.id)
        return Boolean(other) && other.rank === c.rank && JSON.stringify(other.topKeys) === JSON.stringify(c.topKeys)
      })
    const coldStart = {
      corpus: {
        memories: coldMemories.length,
        queries: coldQueries.length,
        vectorMinDocs: VECTOR_MIN_DOCS,
        belowVectorMinDocs: coldMemories.length < VECTOR_MIN_DOCS,
      },
      index: {
        ready: Boolean(coldIndex),
        warmIndexReturnedNull: coldIndex === null,
        semanticScoresAvailable: coldSemantic !== null,
      },
      fallback: {
        verified: coldIndex === null && coldSemantic === null && fallbackMatchesLiteral,
        vectorTrueMatchesLiteral: fallbackMatchesLiteral,
      },
      baselines: {
        'vector:false': { vector: false, ...coldFalseMetrics },
        'vector:true': { vector: true, literalFallback: true, ...coldTrueMetrics },
      },
      recallAt5: coldTrueMetrics.recallAt5,
      mrr: coldTrueMetrics.mrr,
      cases: coldCasesTrue,
    }

    const result = {
      ok: true,
      meta: {
        fixtureMemories: memories.length,
        fixtureQueries: queries.length,
        fixtureMemoriesTotal: memories.length + coldMemories.length,
        mainQueries: queries.length - coldQueries.length,
        coldStartMemories: coldMemories.length,
        coldStartQueries: coldQueries.length,
        categories: CATEGORIES,
        categoryCounts,
        searchOptions: SEARCH_OPTS,
        defaultBaseline: 'vector:true',
        vectorIndex: { ready: Boolean(index), docCount: index.docCount, vocabSize: index.vocabSize, dim: index.dim },
        syntheticEmbedding: {
          synthetic: true,
          model: SYNTHETIC_MODEL,
          dim: embeddingConcepts.length,
          concepts: embeddingConcepts.map((concept) => concept.id),
          indexed: syntheticIndex.indexed,
          skipped: syntheticIndex.skipped,
          total: syntheticIndex.total,
          coldStartFallback: {
            verified: coldIndex === null && coldSemantic === null && syntheticColdMatchesLiteral,
            embeddingMatchesLiteral: syntheticColdMatchesLiteral,
          },
        },
      },
      baselines,
      coldStart,
    }

    if (jsonMode) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
      return result
    }

    const lines = [
      `eval-recall: ${memories.length} main memories + ${coldMemories.length} coldStart memories x ${queries.length} queries`,
      `categories: ${CATEGORIES.map((c) => `${c}=${categoryCounts[c]}`).join(' ')}`,
    ]
    for (const [name, block] of Object.entries(baselines)) {
      lines.push(`[${name}] recall@5=${block.overall.recallAt5} mrr=${block.overall.mrr} p50=${block.latencyMs.p50}ms p95=${block.latencyMs.p95}ms`)
      for (const c of CATEGORIES) {
        const m = block.perCategory[c]
        lines.push(`  ${c}: recall@5=${m.recallAt5} mrr=${m.mrr} (${m.cases} cases)`)
      }
    }
    lines.push(`coldStart: memories=${coldMemories.length} (< minDocs=${VECTOR_MIN_DOCS}) warmIndex=${coldIndex === null ? 'null' : 'ready'} fallbackVerified=${coldStart.fallback.verified} recall@5=${coldTrueMetrics.recallAt5} mrr=${coldTrueMetrics.mrr}`)
    lines.push(`embedding:synthetic: model=${SYNTHETIC_MODEL} dim=${embeddingConcepts.length} indexed=${syntheticIndex.indexed}/${syntheticIndex.total} coldStartFallback=${syntheticColdMatchesLiteral}`)
    process.stdout.write(`${lines.join('\n')}\n`)
    return result
  } finally {
    clearIndexCache()
    try { closeDb(root) } catch {}
    if (coldRoot) try { closeDb(coldRoot) } catch {}
    rmSync(root, { recursive: true, force: true })
  }
}

try {
  await run()
} catch (err) {
  process.stderr.write(`eval-recall failed: ${err?.stack || err}\n`)
  process.exitCode = 1
}
