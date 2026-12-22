// 忆枢 · 人格画像（Persona）
//
// 人格不是手写设定，是从长期记忆里「长」出来的：
//   素材 = 高强度 trait/preference/goal/decision/fact 记忆 + 上一版画像
//   合成 = LLM 重写（低频，默认 24h 一次 / 大促進事件触发）→ 存 persona_snapshots（只追加）
//   注入 = 每次会话的 systemPrompt 带最新画像的紧凑版
// 无 LLM 时降级：用确定性聚合（各类别 top 强度条目罗列）生成结构化画像，仍然可用。

import { getDb } from './db.js'
import { parseDbTime } from './time.js'

const PERSONA_KINDS = ['trait', 'preference', 'goal', 'decision', 'fact']

export const PERSONA_NON_WATERMARK_TRIGGERS = ['exclusion-refresh', 'scheduled-fallback']

/** 合成水位：排除临时重聚合与定时 LLM 失败降级快照后的最新快照时间。 */
export function personaWatermarkMs(root) {
  const db = getDb(root)
  const marks = PERSONA_NON_WATERMARK_TRIGGERS.map(() => '?').join(',')
  const row = db.prepare(`SELECT created_at FROM persona_snapshots WHERE trigger NOT IN (${marks}) ORDER BY id DESC LIMIT 1`).get(...PERSONA_NON_WATERMARK_TRIGGERS)
  return row?.created_at ? Math.max(0, parseDbTime(row.created_at)) : 0
}

function isEnglish(lang) {
  return String(lang).toLowerCase().startsWith('en')
}

/** 收集画像素材：相关类别里强度最高的条目（排除用户手动剔除的证据）。 */
export function collectMaterial(root, { limit = 40 } = {}) {
  const db = getDb(root)
  const excluded = new Set(db.prepare('SELECT memory_id FROM persona_exclusions').all().map((r) => r.memory_id))
  const rows = db.prepare(`SELECT id, kind, title, body, strength, updated_at FROM memories
                           WHERE status='active' AND layer='ltm' AND kind IN (${PERSONA_KINDS.map(() => '?').join(',')})
                           ORDER BY strength DESC, updated_at DESC, id ASC LIMIT ?`).all(...PERSONA_KINDS, limit + excluded.size)
  return rows.filter((r) => !excluded.has(r.id)).slice(0, limit)
}

function personaMaterialDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''))
  if (!m) return '日期未知'
  const y = Number(m[1]); const mo = Number(m[2]); const d = Number(m[3])
  const dt = new Date(Date.UTC(y, mo - 1, d))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return '日期未知'
  return `${m[1]}-${m[2]}-${m[3]}`
}

function comparePersonaMaterial(a, b) {
  const ds = (Number(b?.strength) || 0) - (Number(a?.strength) || 0)
  if (ds !== 0) return ds
  const ua = String(a?.updated_at || ''); const ub = String(b?.updated_at || '')
  if (ua !== ub) return ub < ua ? -1 : 1
  const ia = Number(a?.id); const ib = Number(b?.id)
  if (Number.isFinite(ia) && Number.isFinite(ib) && ia !== ib) return ia - ib
  return 0
}

export function formatPersonaMaterialText(material, { maxChars = 6000 } = {}) {
  const rawMax = Number(maxChars)
  const budget = Number.isFinite(rawMax) ? Math.max(0, Math.floor(rawMax)) : 6000
  const sorted = [...(material || [])].sort(comparePersonaMaterial)
  const lines = []
  let used = 0
  for (const m of sorted) {
    const excerpt = String(m?.body || '').replace(/\s+/g, ' ').trim().slice(0, 120)
    const line = `- [${m.kind}] ${m.title}（强度 ${m.strength}，${personaMaterialDate(m?.updated_at)}）：${excerpt}`
    const sep = lines.length ? 1 : 0
    if (used + sep + line.length > budget) {
      if (!lines.length && budget > 0) lines.push(line.slice(0, budget))
      break
    }
    lines.push(line)
    used += sep + line.length
  }
  return lines.join('\n')
}

/**
 * 一键否定某条事实对画像的影响（复核建议 3）：把记忆加入排除表，
 * 下次合成不再采用它。只影响画像，不动记忆本身的状态。
 */
export function excludeFromPersona(root, memoryId) {
  const db = getDb(root)
  db.prepare('INSERT OR IGNORE INTO persona_exclusions (memory_id) VALUES (?)').run(Number(memoryId))
  return { ok: true }
}

export function includeInPersona(root, memoryId) {
  const db = getDb(root)
  db.prepare('DELETE FROM persona_exclusions WHERE memory_id = ?').run(Number(memoryId))
  return { ok: true }
}

/**
 * 排除/恢复证据后立即重聚合一份临时本地画像（不调用 LLM、不推进合成水位），
 * 让 UI 立刻看到剔除效果，同时等待下次定时或手动合成。
 */
export function reaggregatePersona(root, { lang = 'zh-CN' } = {}) {
  const db = getDb(root)
  const material = collectMaterial(root)
  const content = buildFallbackPersona(material, lang)
  const en = isEnglish(lang)
  const summary = material.slice(0, 3).map((m) => m.title).join(en ? '; ' : '；')
  const evidenceIds = material.map((m) => m.id)
  const info = db.prepare('INSERT INTO persona_snapshots (content, summary, trigger, memory_count, evidence_ids) VALUES (?, ?, ?, ?, ?)')
    .run(content, summary.slice(0, 200), 'exclusion-refresh', material.length, JSON.stringify(evidenceIds))
  return {
    ok: true,
    id: Number(info.lastInsertRowid),
    content,
    mode: 'fallback',
    temporary: true,
    trigger: 'exclusion-refresh',
    memoryCount: material.length,
  }
}

/** 当前被排除的证据 id 列表（UI 用于显示勾选状态）。 */
export function listPersonaExclusions(root) {
  const db = getDb(root)
  return db.prepare('SELECT memory_id FROM persona_exclusions').all().map((r) => r.memory_id)
}

/** 确定性聚合画像（无 LLM 的降级路径，也作为 LLM 失败时的兜底）。 */
export function buildFallbackPersona(material, lang = 'zh-CN') {
  const byKind = {}
  for (const m of material) (byKind[m.kind] = byKind[m.kind] || []).push(m)
  const section = (label, items, n = 6) => items?.length
    ? `## ${label}\n${items.slice(0, n).map((m) => `- ${m.title}`).join('\n')}`
    : ''
  const date = new Date().toISOString().slice(0, 10)
  const labels = isEnglish(lang)
    ? {
        heading: `# User Profile (auto-aggregated @ ${date})`,
        trait: 'Traits', preference: 'Preferences', goal: 'Goals',
        decision: 'Key Decisions', fact: 'Stable Facts',
      }
    : {
        heading: `# 用户画像（自动聚合 @ ${date}）`,
        trait: '特质', preference: '偏好', goal: '目标',
        decision: '关键决策', fact: '稳定事实',
      }
  return [
    labels.heading,
    section(labels.trait, byKind.trait),
    section(labels.preference, byKind.preference),
    section(labels.goal, byKind.goal),
    section(labels.decision, byKind.decision, 8),
    section(labels.fact, byKind.fact, 8),
  ].filter(Boolean).join('\n\n')
}

export const PERSONA_SYSTEM_ZH = `你是用户画像合成器。基于「上一版画像」和「新素材」（都是记忆条目），输出一份更新后的用户画像 Markdown。
结构（保持稳定，便于跨版本对比）：
# 用户画像
## 核心特质        （3-6 条，只写有记忆证据的）
## 偏好与习惯      （工具/风格/流程偏好）
## 当前目标        （按优先级）
## 决策风格        （如何做选择、看重什么）
## 近期变化        （与上一版相比新增或变化了什么；没有就写「无明显变化」）
规则：只用素材里有的信息，不编造；与上一版冲突时以新素材为准；同主题冲突以日期新者为准，旧者写入「近期变化」；总长 ≤600 字。
输出语言：简体中文（所有标题与正文用简体中文；记忆条目标题保持原文，不翻译）`

export const PERSONA_SYSTEM_EN = `You are a user profile synthesizer. Based on the "previous profile" and "new material" (both are memory entries), output an updated user profile in Markdown.
Structure (keep stable for cross-version comparison):
# User Profile
## Core Traits        (3-6 items, only those with memory evidence)
## Preferences and Habits      (tool/style/workflow preferences)
## Current Goals        (by priority)
## Decision Style        (how choices are made, what matters)
## Recent Changes        (what was added or changed compared to the previous version; if nothing, write "No significant changes")
Rules: only use information present in the material, do not fabricate; when conflicting with the previous version, the new material takes precedence; for same-topic conflicts, prefer the newer-dated material and note the older one under "Recent Changes"; total length ≤600 words.
Output language: English (write all headings and prose in English; keep memory titles as-is)`

/**
 * 合成新画像（LLM），失败回落确定性聚合。返回 {content, summary, mode}。
 */
export async function synthesizePersona(root, llm, route, { trigger = 'scheduled', lang = 'zh-CN' } = {}) {
  const db = getDb(root)
  const material = collectMaterial(root)
  if (!material.length) return { ok: false, error: '长期记忆里还没有 trait/preference/goal/decision 素材，人格画像等记忆再长一点' }

  const en = isEnglish(lang)
  const last = db.prepare('SELECT content FROM persona_snapshots ORDER BY id DESC LIMIT 1').get()
  const materialText = formatPersonaMaterialText(material)
  let content = buildFallbackPersona(material, lang)
  let mode = 'fallback'
  let degraded = false

  if (llm && route) {
    try {
      const { callLlmJson, parseJsonLoose } = await import('./llm.js')
      const res = await callLlmJson(llm, route, {
        system: en ? PERSONA_SYSTEM_EN : PERSONA_SYSTEM_ZH,
        user: `## 上一版画像\n${last?.content || '（暂无，这是第一版）'}\n\n## 新素材\n${materialText}`,
        maxTokens: 1600, purpose: 'memory-lattice-persona',
      })
      if (res.failure) {
        degraded = true
      } else {
        const parsed = parseJsonLoose(res.text)
        const md = typeof parsed?.markdown === 'string' ? parsed.markdown : (typeof parsed === 'string' ? parsed : res.text)
        if (md && md.includes('##')) { content = md; mode = 'llm' } else degraded = true
      }
    } catch { degraded = true }
  }

  const summary = material.slice(0, 3).map((m) => m.title).join(en ? '; ' : '；')
  const evidenceIds = material.map((m) => m.id)
  const storedTrigger = mode === 'llm' ? trigger : (degraded ? `${trigger}-fallback` : trigger)
  const info = db.prepare('INSERT INTO persona_snapshots (content, summary, trigger, memory_count, evidence_ids) VALUES (?, ?, ?, ?, ?)')
    .run(content, summary.slice(0, 200), storedTrigger, material.length, JSON.stringify(evidenceIds))
  return {
    ok: true, id: Number(info.lastInsertRowid), content, mode, memoryCount: material.length,
    trigger: storedTrigger, degraded, temporary: false,
  }
}

/**
 * 某个快照的证据链：谁支撑了这版画像、多可信、谁确认过。
 * 复核建议 3：审核/画像不该只看结论，要能追到证据与来源。
 */
export function snapshotEvidence(root, snapshotId) {
  const db = getDb(root)
  const snap = db.prepare('SELECT evidence_ids FROM persona_snapshots WHERE id = ?').get(Number(snapshotId))
  if (!snap) return []
  let ids = []
  try { ids = JSON.parse(snap.evidence_ids || '[]') } catch { ids = [] }
  if (!Array.isArray(ids) || !ids.length) return []
  const rows = db.prepare(`SELECT id, kind, title, source, submitted_by, strength, hits, last_review_at, created_at
                           FROM memories WHERE id IN (${ids.map(() => '?').join(',')})`).all(...ids)
  const confirmed = new Map()
  for (const r of db.prepare(`SELECT memory_id, COUNT(*) n FROM review_log
                              WHERE action IN ('approve','edit','reinforce') AND memory_id IN (${ids.map(() => '?').join(',')})
                              GROUP BY memory_id`).all(...ids)) confirmed.set(r.memory_id, Number(r.n))
  return rows.map((r) => ({
    id: r.id, kind: r.kind, title: String(r.title).slice(0, 60),
    source: r.source || '', submittedBy: r.submitted_by || '',
    strength: Number(Number(r.strength).toFixed(2)), hits: r.hits || 0,
    confirmed: confirmed.get(r.id) || 0,
    lastReview: r.last_review_at || '', addedAt: r.created_at || '',
  }))
}

/** 当前画像（最新快照；没有就现场聚合但不落库）。 */
export function currentPersona(root, lang = 'zh-CN') {
  const db = getDb(root)
  const last = db.prepare('SELECT * FROM persona_snapshots ORDER BY id DESC LIMIT 1').get()
  if (last) {
    return {
      id: last.id, content: last.content, createdAt: last.created_at, trigger: last.trigger, exact: true,
      temporary: last.trigger === 'exclusion-refresh',
      degraded: last.trigger === 'scheduled-fallback' || last.trigger === 'manual-fallback',
    }
  }
  const material = collectMaterial(root)
  if (!material.length) return null
  return { id: 0, content: buildFallbackPersona(material, lang), createdAt: '', trigger: 'live-aggregate', exact: false }
}

/** 成长时间线：快照列表（不含正文，UI 列表用）。 */
export function personaTimeline(root) {
  const db = getDb(root)
  return db.prepare('SELECT id, summary, trigger, memory_count, created_at FROM persona_snapshots ORDER BY id DESC LIMIT 100').all()
}

export function personaSnapshot(root, id) {
  const db = getDb(root)
  return db.prepare('SELECT * FROM persona_snapshots WHERE id = ?').get(id) || null
}

/** 画像的紧凑注入版（systemPrompt 用）：截断 + 去 markdown 装饰。 */
export function compactPersona(content, maxChars = 900) {
  const text = String(content || '')
    .split('\n').filter((l) => !/^#\s/.test(l.trim())) // 去一级标题
    .join('\n').replace(/\n{2,}/g, '\n').trim()
  return text.slice(0, maxChars)
}
