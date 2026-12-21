// 忆枢 · 会话捕获：turn-stopping 事件 → 短期记忆（可选 LLM 蒸馏）
//
// 与 memory-eternal 的差异：
// - 默认目标是 **STM**（原始事件层，48h 生命期），不是直接蒸馏成 LTM 卡——
//   LTM 必须经过「命中/晋升 → 审核」才入主库，这是长期记忆质量的闸门。
// - 蒸馏（LLM 压缩成结构化条目）是可选加速：关闭或模型不可用时，落原始事件摘要进 STM，
//   照样参与召回与晋升判定（零 LLM 消耗的降级路径）。

import { createHash } from 'node:crypto'
import { writeMemory, tokenize, diceSimilarity } from './store.js'
import { getDb, getConfig, setConfig } from './db.js'

/** 规范化文本指纹（0.2.16）：空白折叠后 SHA-256，跨轮精确去重。 */
export function contentHash(text) {
  const norm = String(text || '').replace(/\s+/g, ' ').trim()
  return createHash('sha256').update(norm).digest('hex')
}

/** 近 7 天自动捕获里已有同指纹 → 重复。存量行 content_hash 为空不参与（不回填）。 */
function fingerprintSeen(root, hash, now = Date.now()) {
  try {
    const since = new Date(now - 7 * 86400_000).toISOString()
    const row = getDb(root).prepare(
      `SELECT id FROM memories WHERE content_hash = ? AND source LIKE 'auto%'
       AND datetime(created_at) >= datetime(?) LIMIT 1`).get(hash, since)
    return !!row
  } catch { return false }
}

/** 近 48h STM 原文近重复（Dice ≥0.92）：快照式事件每轮近乎相同文本的兜底抑制。 */
function nearDuplicateRaw(root, title, body, now = Date.now()) {
  try {
    const since = new Date(now - 48 * 3600_000).toISOString()
    const rows = getDb(root).prepare(
      `SELECT title, body FROM memories WHERE layer='stm' AND source LIKE 'auto%'
       AND deleted_at IS NULL AND datetime(created_at) >= datetime(?) ORDER BY id DESC LIMIT 200`).all(since)
    const q = tokenize(`${title} ${body}`)
    return rows.some((r) => diceSimilarity(q, tokenize(`${r.title} ${r.body}`)) >= 0.92)
  } catch { return false }
}

/**
 * 增量游标（0.2.16）：按 session 记住上次捕获的全文；本次以它为前缀时只取后缀，
 * 全等则无增量。宿主给单轮事件时文本不互为前缀，原样返回，靠指纹/近重复兜底。
 * 游标存 config 表（与记忆同库，不外传），每 session 一条、上限截断。
 */
/** 游标键：sessionId 做哈希，避免截断 80 字符导致长 ID/共同前缀互相覆盖。 */
export function cursorKey(sessionId) {
  return `capture_cursor:${createHash('sha256').update(String(sessionId)).digest('hex').slice(0, 32)}`
}
/** 清理 7 天未更新的捕获游标（长期运行不在 config 表里无限堆积）。 */
export function pruneCaptureCursors(root, now = Date.now()) {
  try {
    const cutoff = new Date(now - 7 * 86400_000).toISOString()
    return Number(getDb(root).prepare(
      "DELETE FROM config WHERE key LIKE 'capture_cursor:%' AND datetime(updated_at) < datetime(?)").run(cutoff).changes) || 0
  } catch { return 0 }
}
/** 只读增量，不推进游标（审查修复）：短增量要与后续累计，失败要能重试。 */
function incrementalText(root, sessionId, text) {
  if (!sessionId) return text
  try {
    const prev = getConfig(getDb(root), cursorKey(sessionId)) || ''
    if (prev && text === prev) return ''
    if (prev && text.startsWith(prev)) return text.slice(prev.length).trim()
    return text
  } catch { return text }
}
/** 增量成功处理（落库或确认重复跳过）后才推进游标到本次全文。 */
function commitCursor(root, sessionId, text) {
  if (!sessionId) return
  try { setConfig(getDb(root), cursorKey(sessionId), text) } catch { /* 推进失败下轮靠指纹去重兜底 */ }
}

/** 事件 → 会话文本（沿用 memory-eternal 验证过的事件形状）。 */
export function eventsToText(events, { maxChars = Infinity } = {}) {
  const lines = []
  const push = (role, raw) => {
    const text = String(raw || '').replace(/\s+/g, ' ').trim()
    if (text) lines.push(`${role}：${text}`)
  }
  const pushMessage = (data, roleHint) => {
    const message = data?.message || data || {}
    // DSH 0.3 的 user/message 是 data.content + data.source.kind，没有
    // data.message.role —— 只看 role 会把用户消息误标成「助手」，连带
    // turn-stopping 的最新用户消息提取失效。事件类型是最可靠的角色来源。
    const role = roleHint || (message.role === 'user' ? '用户' : '助手')
    const content = message.content
    if (Array.isArray(content)) {
      for (const block of content) if (block.type === 'text' && block.text) push(role, block.text)
    } else if (typeof content === 'string' && content) push(role, content)
  }
  for (const event of events || []) {
    const type = event?.type
    const data = event?.data || event
    if (type === 'user/message' || (type === 'message' && data?.role === 'user')) pushMessage(data, '用户')
    else if (type === 'assistant/message') pushMessage(data, '助手')
    else if (type === 'assistant/chunk' && data?.chunk?.content) {
      const c = data.chunk.content
      if (typeof c === 'string') push('助手', c)
      else if (Array.isArray(c)) for (const block of c) if (block.type === 'text' && block.text) push('助手', block.text)
    }
  }
  return lines.join('\n').slice(0, maxChars).trim()
}

function isEnglish(lang) {
  return String(lang || '').toLowerCase().startsWith('en')
}

export const DISTILL_SYSTEM_ZH = `你是记忆蒸馏器。从对话片段中提取「值得记住的条目」。输出 JSON：
{"items":[{"title":"≤30字标题","body":"≤300字要点","kind":"knowledge|decision|mistake|preference|goal|trait|event|fact","tags":["标签"],"layer":"stm|ltm"}]}
规则：
- 只提取有复用价值的信息（决策及理由、踩坑、用户偏好、目标、事实）；寒暄/过程性内容输出空 items。
- layer 判断：确定长期有效的用户偏好/目标/项目决策用 "ltm"；仅近期上下文相关用 "stm"。
- preference/trait/goal 三类必须是「关于用户或项目」的稳定事实，不是本次对话的临时内容。
- 最多 5 条；没有值得记的就输出 {"items":[]}。
输出语言：简体中文（title/body/tags 默认使用简体中文；专有名词、原文引用保持原样，不翻译）`

export const DISTILL_SYSTEM_EN = `You are a memory distiller. Extract "entries worth remembering" from the conversation snippet. Output JSON:
{"items":[{"title":"<=30-char title","body":"<=300-char key points","kind":"knowledge|decision|mistake|preference|goal|trait|event|fact","tags":["tag"],"layer":"stm|ltm"}]}
Rules:
- Only extract reusable information (decisions and rationale, pitfalls, user preferences, goals, facts); greeting or process-only content yields empty items.
- Layer: use "ltm" for durable user preferences/goals/project decisions; use "stm" for recent-context-only items.
- preference/trait/goal must be stable facts about the user or project, not temporary content from this conversation.
- At most 5 items; if nothing is worth remembering, output {"items":[]}.
Output language: English (write title/body/tags in English unless a proper name or quote is already in another language; keep proper nouns as-is)`

export const DISTILL_SYSTEM = DISTILL_SYSTEM_ZH

/**
 * 截断但保住结论：长对话的结论永远在**最后**，直接 slice(0, N) 会把它切掉
 * （审阅意见 ⑦）。保留头部 35% + 尾部 65%，中间用标记省略。
 */
export function takeHeadTail(text, maxChars = 12000, headRatio = 0.35) {
  const s = String(text || '')
  if (s.length <= maxChars) return s
  const headLen = Math.floor(maxChars * headRatio)
  const tailLen = maxChars - headLen
  return `${s.slice(0, headLen)}\n……（中间省略 ${s.length - maxChars} 字）……\n${s.slice(-tailLen)}`
}

// ---------- 无 LLM 原始捕获：确定性清洗（纯函数，不调用模型） ----------
const ZERO_WIDTH_RE = /[\u200B-\u200D\u2060\uFEFF\u00AD]/g
const ROLE_PREFIX_RE = /^(用户|助手|User|Assistant)\s*[:：]\s*/
const ROLE_ONLY_RE = /^(用户|助手|User|Assistant)\s*[:：]\s*$/
const RAW_FENCE_RE = /^\s*(`{3,}|~{3,})/
const HAS_SUBSTANCE_RE = /[\p{L}\p{N}]/u

function isDecorationRule(s) {
  return /^([-*_]\s*){3,}$/.test(s)
}

/** 折叠同一行开头重复堆叠的角色前缀（用户：用户：xxx → 用户：xxx）。 */
function collapseRolePrefixes(s) {
  if (!ROLE_PREFIX_RE.test(s)) return s
  let prefix = ''
  let lastLabel = ''
  let rest = s
  for (;;) {
    const m = ROLE_PREFIX_RE.exec(rest)
    if (!m) break
    const label = m[1]
    if (label.toLowerCase() !== lastLabel.toLowerCase()) {
      prefix += m[0]
      lastLabel = label
    }
    rest = rest.slice(m[0].length)
  }
  return prefix + rest
}

/** 清洗单行非代码文本：去 Markdown 装饰/空角色行，保留正文与数字。 */
function stripRawLine(line) {
  let s = line.trim()
  if (isDecorationRule(s)) return ''
  for (;;) {
    const before = s
    s = s.replace(/^>\s*/, '')
    s = s.replace(/^#{1,6}(?=\s|$|[\u4e00-\u9fff])\s*/, '')
    s = s.replace(/^[-*+]\s+/, '')
    s = s.replace(/^\d+[.)]\s+/, '')
    s = s.replace(/^\[[ xX]\]\s*/, '')
    s = s.trimStart()
    if (isDecorationRule(s)) return ''
    if (s === before) break
  }
  s = s.replace(/\*\*(?=\S)(.*?\S)\*\*/g, '$1')
  s = s.replace(/`([^`\n]+)`/g, '$1').trim()
  if (!s || isDecorationRule(s)) return ''
  s = collapseRolePrefixes(s)
  if (ROLE_ONLY_RE.test(s)) return ''
  if (!HAS_SUBSTANCE_RE.test(s)) return ''
  return s
}

/**
 * 原始捕获文本的保守确定性清洗（幂等）：
 * - 统一换行、去零宽字符与行尾空白、折叠多余空行
 * - 代码块（围栏内）内容原样保留
 * - 去 Markdown 标题/引用/列表/分隔线/加粗/行内代码装饰
 * - 去空角色行与重复堆叠的角色前缀；不以字母/数字结尾的纯装饰行丢弃
 */
export function cleanRawTurn(text) {
  const normalized = String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(ZERO_WIDTH_RE, '')
  const out = []
  let inCode = false
  let fenceChar = ''
  let pendingBlank = false
  for (const rawLine of normalized.split('\n')) {
    const line = rawLine.replace(/[ \t]+$/, '')
    const fence = RAW_FENCE_RE.exec(line)
    if (fence) {
      const ch = fence[1][0]
      if (!inCode) {
        if (pendingBlank && out.length) out.push('')
        pendingBlank = false
        inCode = true
        fenceChar = ch
        out.push(line.trim())
      } else if (ch === fenceChar) {
        out.push(line.trim())
        inCode = false
        fenceChar = ''
      } else {
        out.push(line)
      }
      continue
    }
    if (inCode) {
      out.push(line)
      continue
    }
    if (!line.trim()) {
      if (out.length) pendingBlank = true
      continue
    }
    const cleaned = stripRawLine(line)
    if (!cleaned) continue
    if (pendingBlank) {
      out.push('')
      pendingBlank = false
    }
    out.push(cleaned)
  }
  return out.join('\n').trim()
}

function rawTitleFromCleaned(cleaned, maxLen = 60) {
  for (const line of String(cleaned || '').split('\n')) {
    const t = line.trim()
    if (!t || RAW_FENCE_RE.test(t) || !HAS_SUBSTANCE_RE.test(t)) continue
    return `[原始捕获] ${t.replace(/\s+/g, ' ').trim().slice(0, maxLen)}`
  }
  return ''
}

/** 标题 = “[原始捕获] ” + 首个有效内容行（去装饰、压缩空白、截断）；无有效内容返回空串。 */
export function rawTitle(text, maxLen = 60) {
  return rawTitleFromCleaned(cleanRawTurn(text), maxLen)
}

/**
 * 蒸馏一轮对话 → 记忆条目。
 * @returns {Promise<Array<{title,body,kind,tags,layer}>>} 空数组 = 没东西可存 / 蒸馏失败
 */
export async function distillTurn(llm, route, turnText, { maxTokens = 1500, lang = 'zh-CN' } = {}) {
  const { callLlmJson, parseJsonLoose } = await import('./llm.js')
  const res = await callLlmJson(llm, route, {
    system: isEnglish(lang) ? DISTILL_SYSTEM_EN : DISTILL_SYSTEM_ZH,
    user: takeHeadTail(turnText, 12000),
    maxTokens, purpose: 'memory-lattice-distill',
  })
  if (res.failure) throw Object.assign(new Error(res.failure.message), { code: res.failure.code })
  const parsed = parseJsonLoose(res.text)
  // 解析失败 / 结构非法要和「模型明确输出 {"items":[]}」区分开：前者必须抛错走原文降级，
  // 否则会当成「无内容成功」推进游标，这一轮对话永久丢失
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.items)) {
    throw new Error('蒸馏输出不是合法 JSON / 缺少 items 数组')
  }
  return parsed.items
    .filter((it) => it && typeof it.title === 'string' && it.title.trim())
    .slice(0, 5)
    .map((it) => ({
      title: String(it.title).slice(0, 120),
      body: String(it.body || '').slice(0, 2000),
      kind: ['knowledge', 'decision', 'mistake', 'preference', 'goal', 'trait', 'event', 'fact'].includes(it.kind) ? it.kind : 'knowledge',
      tags: Array.isArray(it.tags) ? it.tags : [],
      layer: it.layer === 'ltm' ? 'ltm' : 'stm',
    }))
}

/**
 * 把一轮对话写进记忆库（蒸馏 + 落库 + 配额由调用方控制）。
 * 0.2.16 三层去重：增量游标（快照只取后缀）→ 内容指纹（近7天精确）→
 * 近重复 Dice≥0.92（近48h STM 原文）。written 只计真实新建，重复计 skippedDuplicate。
 * @param {object} opts {root, llm?, route?, turnText, sessionId?, captureMinChars, distillEnabled, dedupThreshold, submittedBy}
 * @returns {Promise<{mode:'distilled'|'raw'|'skipped', written:number, skippedDuplicate:number, error?:string}>}
 */
export async function captureTurn({ root, llm, route, turnText, sessionId = '', captureMinChars = 200, distillEnabled = true, dedupThreshold = 0.85, submittedBy = 'deepseek-harness', lang = 'zh-CN' }) {
  const full = String(turnText || '').trim()
  if (full.length < captureMinChars) return { mode: 'skipped', written: 0, skippedDuplicate: 0 }
  const text = incrementalText(root, sessionId, full)
  if (!text) { commitCursor(root, sessionId, full); return { mode: 'skipped', written: 0, skippedDuplicate: 1 } }
  // 短增量不推进游标：与后续增量累计，达门槛后一并捕获
  if (text.length < captureMinChars) return { mode: 'skipped', written: 0, skippedDuplicate: 0 }
  const hash = contentHash(text)
  if (fingerprintSeen(root, hash)) { commitCursor(root, sessionId, full); return { mode: 'skipped', written: 0, skippedDuplicate: 1 } }

  const writeRaw = (source) => {
    const cleaned = cleanRawTurn(text)
    const title = rawTitleFromCleaned(cleaned)
    if (!title) return 0
    const body = takeHeadTail(cleaned, 6000)
    if (nearDuplicateRaw(root, title, body)) return 0
    const r = writeMemory(root, {
      layer: 'stm', kind: 'event', title, body,
      tags: ['raw'], source, submittedBy, dedupThreshold, contentHash: hash,
    })
    return r.action === 'created' ? 1 : 0
  }

  if (distillEnabled && llm && route) {
    try {
      const items = await distillTurn(llm, route, text, { lang })
      let written = 0, skippedDuplicate = 0
      for (const it of items) {
        const itemHash = contentHash(`${it.title}\n${it.body}`)
        if (fingerprintSeen(root, itemHash)) { skippedDuplicate++; continue }
        const r = writeMemory(root, { ...it, source: 'auto', submittedBy, dedupThreshold, contentHash: itemHash })
        if (r.action === 'created') written++; else skippedDuplicate++
      }
      commitCursor(root, sessionId, full)
      if (written > 0) return { mode: 'distilled', written, skippedDuplicate }
      return { mode: 'skipped', written: 0, skippedDuplicate }
    } catch (e) {
      // 蒸馏失败降级原文；降级落库也抛错时游标不推进，下轮重试同一增量
      const written = writeRaw('auto-fallback')
      commitCursor(root, sessionId, full)
      return { mode: written ? 'raw' : 'skipped', written, skippedDuplicate: written ? 0 : 1, error: String(e?.message || e) }
    }
  }

  const written = writeRaw('auto')
  commitCursor(root, sessionId, full)
  return { mode: written ? 'raw' : 'skipped', written, skippedDuplicate: written ? 0 : 1 }
}
