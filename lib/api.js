// 忆枢 · DSH webServer JSON API（/memory-lattice/api/*）
//
// 同源闸门：无鉴权的本机 API 不能让任意网页读写记忆 —— 校验 Origin/Referer 的
// host 与请求 Host 一致，不一致直接 403（与 memory-eternal 同一威胁模型）。

import { overview, list, listPage, getOne, search, writeMemory, audit, purgeDeleted, purgeRecycle, reinforceInPlace, graph, sweep, about, VISIBLE_WHERE, KINDS } from './store.js'
import { getDb } from './db.js'
import { readFileSync } from 'node:fs'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { currentPersona, personaTimeline, personaSnapshot, synthesizePersona, reaggregatePersona, compactPersona, collectMaterial, excludeFromPersona, includeInPersona, listPersonaExclusions, snapshotEvidence } from './persona.js'
import { wipeAll, storageStats, parsePolicy, parseCountPolicy } from './retention.js'
import { isCoreKind } from './ebbinghaus.js'
import { previewImport, applyImport, IMPORT_MODES, EXPORT_FORMAT } from './importer.js'
import { buildPayload, encryptPayload, readWatermark, writeWatermark, runAutoBackup, readLastAutoBackupAt, inspectBackupDir, resolveBackupDir, listBackupFiles, readBackupFile, BACKUP_FORMAT } from './backup.js'
import { routeCandidates } from './llm.js'
import { liveItems, remember, completeRelated, confirmWorking, dropWorking } from './working.js'
import { runPatrol, latestPatrol, patrolQueue } from './patrol.js'
import { parseDbTime } from './time.js'
import { maskSensitive } from './safety.js'
import { listSyncFiles, previewSyncFile, autoImportSyncFile } from './sync.js'

const MASK_FIELDS = new Set(['title', 'body', 'text', 'summary', 'content', 'label', 'detail', 'snippet', 'preview'])
const contentLangOf = (settings) => (String(settings?.uiLang || '').toLowerCase().startsWith('en') ? 'en' : 'zh-CN')
/** API 返回前兜底打码：即使旧库尚未迁移，UI/API 也不把明文密钥送出去。 */
function maskDeep(v, key = '') {
  if (typeof v === 'string') return MASK_FIELDS.has(key) || key === 'tags' ? maskSensitive(v) : v
  if (Array.isArray(v)) return v.map((x) => maskDeep(x, key))
  if (v && typeof v === 'object') {
    const out = {}
    for (const [k, x] of Object.entries(v)) out[k] = maskDeep(x, k)
    return out
  }
  return v
}

export const API_PREFIX = '/memory-lattice/api'

// 关于页版本号：优先取入口传入的 version；独立测试/CLI 时从 package.json 读兜底
const PLUGIN_VERSION = (() => {
  try { return String(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version || '') } catch { return '' }
})()

function json(res, code, obj, extraHeaders = null) {
  const body = JSON.stringify(obj)
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  if (extraHeaders) for (const [k, v] of Object.entries(extraHeaders)) headers[k] = v
  res.writeHead(code, headers)
  res.end(body)
}

// ---------- 会话能力令牌（安全复核：读接口不能只靠 Origin） ----------
//
// 背景：`Origin` / `Referer` / `Sec-Fetch-*` 只是**浏览器防跨站的信号**，不是身份凭据 ——
// 任何本机进程（curl / 另一个 app）都能伪造或干脆不带，于是 `GET /export` 会把整个
// 记忆库和人格快照送出去。
//
// 这里的做法是「进程内随机令牌 + 会话绑定」：
//   1) 插件激活时生成 24 字节随机令牌，只存在内存里，不落盘、不随重启复用；
//   2) 客户端启动先 POST /session 换令牌（同时下发 HttpOnly + SameSite=Strict 的 cookie，
//      并允许用 X-ML-Token 头回传，兼容 cookie 被拦的渲染环境）；
//   3) 除 /session 外**所有路由**都要令牌，缺了就是 401。
//
// 边界（必须写清楚，不能装作已经解决）：同用户的其他进程仍可自己 POST /session 拿令牌，
// 甚至直接读 SQLite 文件 —— 记忆数据本身就存在明文库里。**非目标：OS 级数据隔离。**
// DSH Desktop 的应用壳代理会剥掉 Origin / Referer / Sec-Fetch-*（issue #1），所以
// missingOriginProof 对「无任何来源头 + Host 为回环地址」留了兜底放行 —— 这意味着
// 本机裸 curl 也能申领令牌，门槛退回到与威胁模型一致的水平（同用户进程本就能伪造
// Origin 或直读 SQLite）；跨站网页请求必带 Origin，仍被同源闸门挡住。
// 真正的身份隔离属于宿主能力（带调用者身份的能力令牌），已记录为上游依赖。
// 适用范围：单用户、本地 profile。详见 README「威胁模型（适用 / 不适用）」。
const SESSION_COOKIE = 'ml_session'
const SESSION_HEADER = 'x-ml-token'

function readCookie(req, name) {
  const raw = String(req.headers?.cookie || '')
  for (const part of raw.split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim()
  }
  return ''
}

/** 定时安全比较（长度不同直接 false，避免抛错）。 */
function tokenEquals(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8')
  const y = Buffer.from(String(b || ''), 'utf8')
  if (!x.length || x.length !== y.length) return false
  try { return timingSafeEqual(x, y) } catch { return false }
}

function presentedToken(req) {
  const header = String(req.headers?.[SESSION_HEADER] || '').trim()
  if (header) return header
  return readCookie(req, SESSION_COOKIE)
}

/** 请求体上限（安全复核 P1-1）：记忆正文最长 20k 字，256KB 足够且能挡住灌库式攻击。
 *  导入是唯一例外（搬整个记忆库），单独给 16MB 上限。 */
const MAX_BODY_BYTES = 256 * 1024
const MAX_IMPORT_BYTES = 16 * 1024 * 1024

function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let done = false
    const fail = () => {
      if (done) return
      done = true
      chunks.length = 0
      reject(Object.assign(new Error(`请求体过大（上限 ${Math.round(limit / 1024)}KB）`), { code: 'BODY_TOO_LARGE' }))
    }
    req.on('data', (c) => {
      if (done) return
      size += c.length
      if (size > limit) { fail(); return }
      chunks.push(c)
    })
    req.on('end', () => {
      if (done) return
      done = true
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')) } catch (e) { reject(e) }
    })
    req.on('error', (e) => {
      if (done) return
      done = true
      reject(e)
    })
  })
}

/** Host 头是否为回环地址（127.0.0.0/8、localhost、[::1]，可带端口）。 */
function isLoopbackHost(hostHeader) {
  let h = String(hostHeader || '').trim().toLowerCase()
  if (h.startsWith('[')) {
    const end = h.indexOf(']')
    h = end > 0 ? h.slice(1, end) : h
  } else {
    h = h.split(':')[0]
  }
  h = h.replace(/\.$/, '')
  if (h === 'localhost' || h === '::1') return true
  const m = /^127\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h)
  return !!m && m.slice(1).every((n) => Number(n) <= 255)
}

/**
 * 写接口来源证明（安全复核 P1-1）。读接口靠同源闸门就够，写接口再收紧一档：
 * 必须能证明「这是从本应用页面发起的请求」——
 *   - Origin / Referer 与 Host 同源（含端口），或
 *   - 浏览器提供的 Sec-Fetch-Site 为 same-origin / same-site / none，
 *   - 或 DSH 应用壳协议（dsh-app://），
 *   - 或无任何来源头且 Host 为回环地址（issue #1 兜底，见下）。
 *
 * 兜底的原因：DSH Desktop 用 dsh-app:// 加载界面，应用壳把请求代理给本地 HTTP
 * 服务时会丢弃 Origin / Referer / Sec-Fetch-*，面板于是永远握不了手（403 →
 * 全接口 401 → 界面全空）。请求能到达这里且 Host 是回环地址，说明它来自本机；
 * 跨站网页请求必带 Origin（同源闸门会拦），DNS rebinding 的 Host 也不是回环
 * 地址，所以兜底不放宽网页侧的防线。代价是本机裸 curl 也能申领令牌 —— 与文件头
 * 威胁模型一致（同用户进程本就能伪造 Origin 或直读明文 SQLite）。
 * 只要请求带了来源头，就必须按上面的规则判定，兜底不参与。
 */
export function missingOriginProof(req) {
  const hostHeader = String(req.headers.host || '')
  const origin = String(req.headers.origin || req.headers.referer || '')
  const fetchSite = String(req.headers['sec-fetch-site'] || '')
  if (origin) {
    try {
      const u = new URL(origin)
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
      if (u.host === hostHeader) return null
      const uPort = u.port || (u.protocol === 'https:' ? '443' : '80')
      if (u.hostname === hostHeader.split(':')[0] && uPort === (hostHeader.includes(':') ? hostHeader.split(':').pop() : '80')) return null
      return '来源不同源（端口也需一致）'
    } catch { /* 非 URL 形状继续用 Sec-Fetch 判定 */ }
  }
  if (fetchSite === 'same-origin' || fetchSite === 'same-site' || fetchSite === 'none') return null
  // issue #1 兜底：无任何来源头（应用壳代理剥掉了）+ Host 为回环地址 → 放行。
  // 带了 Origin / Referer / Sec-Fetch-Site 的请求不走这里，仍按上面规则拒绝。
  if (!origin && !fetchSite && isLoopbackHost(hostHeader)) return null
  return '写接口要求来源证明（缺少 Origin / Referer / Sec-Fetch-Site）'
}

/** 简易写接口限流：每路由每分钟 60 次，挡住脚本狂刷（内存计数，重启归零）。 */
const writeBuckets = new Map()
function rateLimited(route) {
  const now = Date.now()
  const bucket = writeBuckets.get(route) || { start: now, count: 0 }
  if (now - bucket.start > 60_000) { bucket.start = now; bucket.count = 0 }
  bucket.count++
  writeBuckets.set(route, bucket)
  if (writeBuckets.size > 200) writeBuckets.clear()
  return bucket.count > 60
}

/**
 * 同源闸门：**主机名 + 端口**都要一致（审阅意见 ⑤）。
 *
 * 原实现只比 hostname，于是 `127.0.0.1:3000` 上的任意本地 dev server 页面
 * 都能调 `127.0.0.1:43120/memory-lattice/api/audit` 批准/改写记忆。
 * 现在：http(s) 来源必须与 Host 头逐字相等（含端口）；非 http(s) 协议
 * （DSH 的 `dsh-app://` 应用壳）不是网页能伪造的来源，放行。
 */
export function crossOriginError(req) {
  const hostHeader = String(req.headers.host || '')
  if (!hostHeader) return null
  const hostPort = hostHeader.includes(':') ? hostHeader.split(':').pop() : '80'
  for (const key of ['origin', 'referer']) {
    const raw = String(req.headers[key] || '')
    if (!raw) continue
    let u
    try { u = new URL(raw) } catch { continue }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') continue // 应用壳 / 自定义协议
    if (u.host === hostHeader) continue                            // 完全同源
    const uPort = u.port || (u.protocol === 'https:' ? '443' : '80')
    if (u.hostname === hostHeader.split(':')[0] && uPort === hostPort) continue
    return `跨站请求被拒绝（来源 ${u.host} ≠ 本机服务 ${hostHeader}）`
  }
  return null
}

/**
 * @param {object} deps {vaultDir, getSettings, getLlm, log}
 */
export function createApi(deps) {
  /**
   * 导入源：要么是客户端传上来的 payload，要么是**备份目录里的一个自家文件**
   * （跨机同步入口：把备份目录指到同步盘，另一台机器从这里挑一份导进来）。
   *
   * 文件名必须匹配自家备份命名规则 —— 路径分隔符与 `..` 根本进不来，防目录穿越。
   * @returns {{raw?:string, from?:string, error?:string}}
   */
  const resolveImportSource = (root, body) => {
    const name = String(body.file || '').trim()
    if (!name) return { raw: body.payload }
    const cfg = getSettings()
    const dir = resolveBackupDir(root, cfg.backupDir || '')
    try {
      return { raw: readBackupFile(dir, name), from: name }
    } catch (e) {
      return { error: String(e?.message || e) }
    }
  }

  const pendingBackupWatermarks = new Map() // watermark -> expiresAt（下载确认前不推进水位）
  const rememberPending = (wm) => {
    const t = Date.now()
    for (const [k, e] of pendingBackupWatermarks) if (e < t) pendingBackupWatermarks.delete(k)
    if (pendingBackupWatermarks.size > 32) pendingBackupWatermarks.delete(pendingBackupWatermarks.keys().next().value)
    pendingBackupWatermarks.set(wm, t + 10 * 60_000)
  }
  const vaultDir = deps.vaultDir
  const getSettings = deps.getSettings ?? (() => ({}))
  const getLlm = deps.getLlm ?? (() => null)
  const log = deps.log ?? (() => {})
  // 进程内令牌：优先用调用方（index.js）在激活时生成的那一个，保证热重载后仍是同一会话；
  // 独立使用时（测试/CLI）自己生成一个。
  const sessionToken = String(deps.sessionToken || '') || randomBytes(24).toString('hex')
  const pluginVersion = String(deps.version || PLUGIN_VERSION || '')

  return async function handleApi(req, res) {
    const cross = crossOriginError(req)
    if (cross) return json(res, 403, { ok: false, error: cross, code: 'CROSS_ORIGIN_BLOCKED' })
    // DNS rebinding 防线：同源闸门只比 Origin 与 Host，整条链都接受任意 Host 时，
    // 攻击者域名经 DNS 重绑定到回环地址后 Origin==Host 即可拿到会话令牌。
    // 本插件只服务本机，Host 不是回环地址一律拒绝。
    if (!isLoopbackHost(String(req.headers.host || ''))) {
      return json(res, 403, { ok: false, error: '非本机回环 Host 被拒绝（防 DNS rebinding）', code: 'NO_ORIGIN_PROOF' })
    }
    const root = vaultDir()
    const url = new URL(req.url, 'http://localhost')
    const route = url.pathname.slice(API_PREFIX.length).replace(/\/+$/, '') || '/overview'
    const q = url.searchParams
    const method = req.method || 'GET'

    // 握手：唯一不需要令牌的路由。仍然要来源证明 + 限流（回环无来源头走
    // issue #1 兜底，见 missingOriginProof 与文件头「边界」说明）。
    if (route === '/session') {
      if (method !== 'POST') return json(res, 405, { ok: false, error: '只接受 POST' })
      const noProof = missingOriginProof(req)
      if (noProof) return json(res, 403, { ok: false, error: noProof, code: 'NO_ORIGIN_PROOF' })
      if (rateLimited('/session')) return json(res, 429, { ok: false, error: '握手过于频繁', code: 'RATE_LIMITED' })
      const cookie = `${SESSION_COOKIE}=${sessionToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400`
      return json(res, 200, { ok: true, token: sessionToken }, { 'Set-Cookie': cookie })
    }

    // 其余全部路由都要令牌 —— 包括只读的 /export、/list、/persona。
    if (!tokenEquals(presentedToken(req), sessionToken)) {
      return json(res, 401, { ok: false, error: '缺少或错误的会话令牌（先 POST /session 握手）', code: 'NO_SESSION' })
    }

    // 写接口再收紧一档：来源证明 + 限流
    if (method === 'POST') {
      const noProof = missingOriginProof(req)
      if (noProof) return json(res, 403, { ok: false, error: noProof, code: 'NO_ORIGIN_PROOF' })
      if (rateLimited(route)) return json(res, 429, { ok: false, error: '写接口请求过于频繁（每分钟 60 次上限）', code: 'RATE_LIMITED' })
    }

    try {
      if (route === '/overview') return json(res, 200, { ok: true, ...overview(root) })

      if (route === '/list') {
        const page = listPage(root, {
          layer: q.get('layer') || '', status: q.get('status') || '', kind: q.get('kind') || '',
          q: q.get('q') || '', source: q.get('source') || '', sort: q.get('sort') || 'updated_desc',
          since: q.get('since') || '', limit: Number(q.get('limit')) || 60, offset: Number(q.get('offset')) || 0,
        })
        return json(res, 200, maskDeep({ ok: true, ...page }))
      }

      if (route === '/card') {
        const card = getOne(root, Number(q.get('id')))
        return card ? json(res, 200, maskDeep({ ok: true, card })) : json(res, 404, { ok: false, error: 'not found' })
      }

      if (route === '/search') {
        const query = q.get('q') || ''
        const limit = Number(q.get('limit')) || 8
        const hits = typeof deps.searchWithEmbedding === 'function'
          ? await deps.searchWithEmbedding(root, query, { limit })
          : search(root, query, { limit })
        return json(res, 200, maskDeep({ ok: true, hits: hits.map((h) => ({ id: h.id, title: h.title, layer: h.layer, kind: h.kind, tags: h.tags, strength: h.strength, score: h._score, summary: String(h.body).slice(0, 160) })) }))
      }

      if (route === '/graph') return json(res, 200, maskDeep({ ok: true, ...graph(root) }))

      if (route === '/embedding/status' && method === 'GET') {
        if (typeof deps.embeddingStatus !== 'function') {
          return json(res, 501, { ok: false, error: 'embedding status unavailable' })
        }
        try {
          const r = await deps.embeddingStatus()
          return json(res, 200, { ok: true, ...r })
        } catch {
          return json(res, 500, { ok: false, error: 'embedding status failed' })
        }
      }

      if (route === '/embedding/test' && method === 'POST') {
        if (typeof deps.embeddingTest !== 'function') {
          return json(res, 501, { ok: false, error: 'embedding test unavailable' })
        }
        try {
          const r = await deps.embeddingTest()
          return json(res, 200, { ok: true, ...r })
        } catch {
          return json(res, 500, { ok: false, error: 'embedding test failed' })
        }
      }

      if (route === '/embedding/rebuild' && method === 'POST') {
        if (typeof deps.embeddingRebuild !== 'function') {
          return json(res, 501, { ok: false, error: 'embedding rebuild unavailable' })
        }
        try {
          const r = await deps.embeddingRebuild()
          return json(res, 200, { ok: true, ...r })
        } catch {
          return json(res, 500, { ok: false, error: 'embedding rebuild failed' })
        }
      }

      if (route === '/schedule/status' && method === 'GET') {
        if (typeof deps.schedulerStatus !== 'function') {
          return json(res, 501, { ok: false, error: 'schedule status unavailable' })
        }
        try {
          const r = await deps.schedulerStatus()
          return json(res, 200, { ok: true, ...r })
        } catch {
          return json(res, 500, { ok: false, error: 'schedule status failed' })
        }
      }

      if (route === '/plugin-info') {
        return json(res, 200, {
          ok: true,
          name: 'memory-lattice',
          displayName: '忆枢（Memory Lattice）',
          version: pluginVersion,
          license: 'MIT',
          author: '澪梦 (Lumivox-wiz)',
          repository: 'https://github.com/Lumivox-wiz/memory-lattice',
          homepage: 'https://github.com/Lumivox-wiz/memory-lattice#readme',
          vaultDir: root,
          backupFormat: BACKUP_FORMAT,
        })
      }

      if (route === '/providers') {
        // 给配置页的 Provider 选择器用：列出宿主可用的 provider / model
        const listProviders = deps.listProviders
        if (typeof listProviders !== 'function') return json(res, 200, { ok: true, providers: [], note: '当前环境拿不到 llm 服务' })
        try {
          const providers = await listProviders()
          return json(res, 200, { ok: true, providers })
        } catch (e) {
          return json(res, 200, { ok: true, providers: [], note: String(e?.message || e) })
        }
      }

      if (route === '/storage') {
        return json(res, 200, { ok: true, ...storageStats(root), settings: getSettings() })
      }

      if (route === '/wipe' && method === 'POST') {
        // 整库清除（危险）：必须显式传 confirm 文案，避免误触/脚本误调
        const body = await readBody(req)
        if (String(body.confirm || '') !== 'CLEAR') {
          return json(res, 400, { ok: false, error: '需要 confirm: "CLEAR" 才能清空记忆库' })
        }
        const r = wipeAll(root)
        pendingBackupWatermarks.clear()
        log('ui', 'wipe', `整库清除：${JSON.stringify(r.removed)}`)
        return json(res, 200, { ok: true, ...r })
      }

      if (route === '/export') {
        // 数据控制权：整库导出为 JSON，用户随时可以带走自己的记忆。
        // 现在统一走 lib/backup.js（v2 结构，多了 counts/watermark；v1 文件仍可导入）。
        // 手动导出是纯读：服务端无法确认客户端真的下载并保存了文件，
        // 在这里推进水位会让后续自动备份漏掉这段历史（评审指出的数据丢失路径）。
        // 自动备份水位只由 runAutoBackup（文件落地后）和 POST /backup（文本产出后）推进。
        const { payload, stats } = buildPayload(root, { since: q.get('since') || '' })
        return json(res, 200, { ok: true, ...payload, stats })
      }

      if (route === '/backup') {
        // 加密 / 增量备份：口令只走 POST body（不进 URL、不进日志）
        if (method === 'GET') {
          const cfg = getSettings()
          const info = inspectBackupDir(root, cfg.backupDir || '')
          const dir = info.dir
          return json(res, 200, {
            ok: true,
            watermark: readWatermark(root),
            format: BACKUP_FORMAT,
            // 备份目录里可导入的文件（跨机同步的另一台机器从这里挑最新一份）
            dir,
            dirInfo: {
              ok: info.ok,
              dir: info.dir,
              requested: info.requested,
              external: info.external,
              fallback: info.fallback,
              error: info.error,
              exists: info.exists,
              writable: info.writable,
            },
            files: listBackupFiles(dir),
            auto: {
              enabled: cfg.backupAuto === true,
              intervalHours: Number(cfg.backupIntervalHours) || 24,
              dir,
              keep: Number(cfg.backupKeep) || 7,
              encrypt: cfg.backupEncrypt === true,
              lastAt: readLastAutoBackupAt(root),
            },
          })
        }
        if (method !== 'POST') return json(res, 405, { ok: false, error: '只接受 GET / POST' })
        const body = await readBody(req, MAX_IMPORT_BYTES)

        // 手动触发一次自动备份（用来验证目录 / 加密环境变量配对了没有）。
        // 走的是与定时任务完全相同的 runAutoBackup —— 口令同样只从环境变量读，
        // 所以「手动能加密成功」就等于「定时也能」，不会出现两套行为。
        if (body.autoRun === true) {
          const cfg = getSettings()
          const r = runAutoBackup(root, {
            dir: cfg.backupDir || '',
            encrypt: cfg.backupEncrypt === true,
            keep: Number(cfg.backupKeep) || 7,
          })
          if (!r.ok) {
            return json(res, 200, { ok: false, auto: true, skipped: r.skipped, dir: r.dir })
          }
          log('ui', 'backup', `手动触发自动备份 · ${r.mode} · ${r.stats.memories} 条 · ${Math.round(r.bytes / 1024)}KB · 保留 ${r.kept} 份`)
          return json(res, 200, {
            ok: true, auto: true,
            file: r.file, bytes: r.bytes, dir: r.dir, kept: r.kept, removed: r.removed,
            stats: { ...r.stats, encrypted: cfg.backupEncrypt === true },
          })
        }

        const since = body.full === true ? '' : (String(body.since || '').trim() || readWatermark(root))
        const { payload, stats } = buildPayload(root, { since })
        let text
        try {
          text = body.passphrase ? encryptPayload(payload, body.passphrase) : JSON.stringify(payload, null, 2)
        } catch (e) {
          return json(res, 400, { ok: false, error: String(e?.message || e) })
        }
        // 产出文本不立刻推进水位：客户端可能下载失败/未保存。等客户端下载后调 /backup/commit 确认，
        // 中途失败则水位不动，下一轮备份仍会包含这段历史。
        rememberPending(stats.watermark)
        const info = { ...stats, encrypted: !!body.passphrase, bytes: Buffer.byteLength(text) }
        log('ui', 'backup', `${info.mode} · ${info.memories} 条 · ${info.encrypted ? '已加密' : '明文'} · ${Math.round(info.bytes / 1024)}KB`)
        return json(res, 200, { ok: true, stats: info, watermark: stats.watermark, text })
      }

      if (route === '/backup/commit') {
        if (method !== 'POST') return json(res, 405, { ok: false, error: '只接受 POST' })
        const body = await readBody(req)
        const wm = String(body.watermark || '').trim()
        const exp = pendingBackupWatermarks.get(wm)
        if (!wm || !exp || exp < Date.now()) {
          return json(res, 400, { ok: false, error: '没有待确认的备份（或已过期），水位未推进' })
        }
        const cur = readWatermark(root)
        const curMs = parseDbTime(cur, NaN)
        const wmMs = parseDbTime(wm, NaN)
        if (Number.isFinite(curMs) && Number.isFinite(wmMs) && wmMs <= curMs) {
          pendingBackupWatermarks.delete(wm)
          return json(res, 200, { ok: true, watermark: cur, unchanged: true })
        }
        writeWatermark(root, wm)
        pendingBackupWatermarks.delete(wm)
        return json(res, 200, { ok: true, watermark: wm })
      }

      if (route === '/purge' && method === 'POST') {
        const body = await readBody(req)
        if (body.all === true) {
          if (String(body.confirm || '') !== 'PURGE') {
            return json(res, 400, { ok: false, error: '清空回收站需要显式确认（confirm="PURGE"）' })
          }
          const r = purgeRecycle(root)
          if (r.ok) log('ui', 'purge', `清空回收站：${r.purged} 条`)
          return json(res, r.ok ? 200 : 400, r)
        }
        const r = purgeDeleted(root, Number(body.id))
        if (r.ok) log('ui', 'purge', `彻底删除 #${body.id}`)
        return json(res, r.ok ? 200 : 400, r)
      }

      if (route === '/import/preview') {
        if (method !== 'POST') return json(res, 405, { ok: false, error: '只接受 POST' })
        const body = await readBody(req, MAX_IMPORT_BYTES)
        const mode = IMPORT_MODES.includes(String(body.mode)) ? String(body.mode) : 'skip'
        const src = resolveImportSource(root, body)
        if (src.error) return json(res, 400, { ok: false, error: src.error })
        return json(res, 200, previewImport(root, src.raw, { mode, passphrase: String(body.passphrase || '') }))
      }

      if (route === '/import') {
        if (method !== 'POST') return json(res, 405, { ok: false, error: '只接受 POST' })
        const body = await readBody(req, MAX_IMPORT_BYTES)
        const mode = IMPORT_MODES.includes(String(body.mode)) ? String(body.mode) : 'skip'
        const passphrase = String(body.passphrase || '')
        const src = resolveImportSource(root, body)
        if (src.error) return json(res, 400, { ok: false, error: src.error })
        if (body.dryRun === true) return json(res, 200, { ok: true, ...previewImport(root, src.raw, { mode, passphrase }) })
        const r = applyImport(root, src.raw, { mode, confirm: String(body.confirm || ''), passphrase })
        if (r.ok) {
          // 导入会清掉 lastBackupAt（下次备份做全量）；旧页面手里待确认的备份水位也必须作废，
          // 否则它随后确认时会把水位写回旧时间，导致导入的老 updated_at 条目漏出增量备份。
          pendingBackupWatermarks.clear()
          log('ui', 'import', `导入完成${src.from ? `（备份目录 ${src.from}）` : ''}：新建 ${r.created} · 跳过 ${r.skipped} · 合并 ${r.merged} · 画像 ${r.personas}${r.wiped ? ` · 先清空 ${r.wiped}` : ''}`)
        }
        return json(res, r.ok ? 200 : 400, r)
      }

      if (route === '/sync/files') {
        if (method !== 'GET') return json(res, 405, { ok: false, error: '只接受 GET' })
        const cfg = getSettings()
        const r = listSyncFiles(root, cfg.backupDir || '')
        return json(res, 200, r)
      }

      if (route === '/sync/preview') {
        if (method !== 'POST') return json(res, 405, { ok: false, error: '只接受 POST' })
        const body = await readBody(req, MAX_IMPORT_BYTES)
        const file = String(body.file || '').trim()
        if (!file) return json(res, 400, { ok: false, error: '缺少备份文件名' })
        const cfg = getSettings()
        const mode = IMPORT_MODES.includes(String(body.mode)) ? String(body.mode) : 'skip'
        const passphrase = String(body.passphrase || '')
        const r = previewSyncFile(root, cfg.backupDir || '', file, { mode, passphrase })
        if (!r || (r.ok === false && !r.file)) return json(res, 400, r && typeof r === 'object' ? r : { ok: false, error: '预览失败' })
        return json(res, 200, r)
      }

      if (route === '/sync/auto-import') {
        if (method !== 'POST') return json(res, 405, { ok: false, error: '只接受 POST' })
        const cfg = getSettings()
        if (cfg.syncAutoImport !== true) return json(res, 400, { ok: false, code: 'auto-import-disabled', error: '未开启无冲突增量自动导入' })
        const body = await readBody(req, MAX_IMPORT_BYTES)
        const file = String(body.file || '').trim()
        const passphrase = String(body.passphrase || '')
        const r = autoImportSyncFile(root, cfg.backupDir || '', file, { enabled: true, passphrase })
        if (r.ok && r.imported) {
          pendingBackupWatermarks.clear()
          log('ui', 'sync-auto-import', `自动导入 ${r.file}：新建 ${r.result?.created || 0} · 跳过 ${r.result?.skipped || 0} · 合并 ${r.result?.merged || 0} · 画像 ${r.result?.personas || 0}`)
        }
        return json(res, r.ok ? 200 : 400, r)
      }

      if (route === '/retention') {
        // 保留期限的图形化配置需要「有哪些类型 + 哪些是核心层 + 当前策略」，
        // 让前端渲染成一行行输入框，而不是让用户手写 "kind:days" 字符串。
        const policy = parsePolicy(getSettings().retentionPolicy || '')
        const map = {}
        for (const p of policy) map[p.kind] = p.days
        const counts = {}
        for (const p of parseCountPolicy(getSettings().retentionCounts || '')) counts[p.kind] = p.max
        return json(res, 200, {
          ok: true,
          kinds: KINDS.map((k) => ({ kind: k, core: isCoreKind(k), days: map[k] ?? null, max: counts[k] ?? null })),
          policyText: getSettings().retentionPolicy || '',
          countsText: getSettings().retentionCounts || '',
          stats: (() => { try { return storageStats(root) } catch { return {} } })(),
        })
      }

      if (route === '/about') {
        // 别用 q 作局部变量名：外层 q 是 URLSearchParams，const q = q.get(...) 会触发暂时性死区
        const query = q.get('q') || ''
        const limit = Number(q.get('limit')) || 5
        if (!query.trim()) return json(res, 400, { ok: false, error: '缺少查询词' })
        return json(res, 200, maskDeep({ ok: true, items: about(root, query, { limit }) }))
      }

      if (route === '/working') {
        if (method === 'GET') return json(res, 200, maskDeep({ ok: true, items: liveItems(root) }))
        if (method === 'POST') {
          const body = await readBody(req)
          if (body.action === 'complete') {
            const done = completeRelated(root, String(body.text || ''))
            return json(res, 200, { ok: true, completed: done })
          }
          if (body.action === 'confirm') return json(res, 200, { ok: confirmWorking(root, body.id) })
          if (body.action === 'drop') return json(res, 200, { ok: dropWorking(root, body.id) })
          if (!String(body.text || '').trim()) return json(res, 400, { ok: false, error: '缺少内容' })
          return json(res, 200, maskDeep({ ok: true, ...remember(root, String(body.text), body.kind === 'promise' ? 'promise' : 'todo') }))
        }
      }

      if (route === '/patrol') {
        if (method === 'GET') {
          const latest = latestPatrol(root)
          let content = ''
          if (latest?.path) { try { content = (await import('node:fs')).readFileSync(latest.path, 'utf8').slice(0, 12000) } catch { content = '' } }
          return json(res, 200, maskDeep({ ok: true, latest, content }))
        }
        if (method === 'POST') {
          const r = runPatrol(root, { force: true, lang: contentLangOf(getSettings()) })
          log('ui', 'patrol', r.summary)
          return json(res, 200, maskDeep({ ok: true, ...r }))
        }
      }

      // 夜巡可执行队列（复核建议 4：报告不该只是清单，要能直接处理）
      if (route === '/patrol/queue') {
        return json(res, 200, maskDeep({ ok: true, ...patrolQueue(root) }))
      }

      if (route === '/patrol/action' && method === 'POST') {
        const body = await readBody(req)
        const action = String(body.action || '')
        const ids = (Array.isArray(body.ids) ? body.ids : [body.id]).map(Number).filter((n) => Number.isInteger(n) && n > 0)
        if (!ids.length && action !== 'tag') return json(res, 400, { ok: false, error: '缺少目标记忆 id' })
        let result
        if (action === 'delete' || action === 'sleep' || action === 'awaken' || action === 'approve' || action === 'reject') {
          result = ids.map((id) => ({ id, ...audit[action](root, id, '夜巡队列') }))
        } else if (action === 'strengthen') {
          result = ids.map((id) => ({ id, ...(reinforceInPlace(root, id, 5) ? { ok: true } : { ok: false, error: '记忆不存在' }) }))
        } else if (action === 'tag') {
          const tag = String(body.tag || '').trim()
          if (!tag || !ids.length) return json(res, 400, { ok: false, error: '缺少标签或目标' })
          result = ids.map((id) => {
            const card = getOne(root, id)
            if (!card) return { id, ok: false, error: '记忆不存在' }
            const tags = [...new Set([...(card.tags || []), tag])].slice(0, 12)
            return { id, ...audit.edit(root, id, { tags }) }
          })
        } else if (action === 'merge') {
          // 合并 = 保留 keep，drop 软删并留痕（不改保留那条的正文，保住原文边界）
          const keep = Number(body.keep || ids[0])
          const drops = ids.filter((id) => id !== keep)
          if (!keep || !drops.length) return json(res, 400, { ok: false, error: '合并需要 keep + 至少一个 drop' })
          result = drops.map((id) => {
            const r = audit.delete(root, id, `已合并到 #${keep}`)
            return { id, keep, ...r }
          })
          log('ui', 'patrol', `merge → 保留 #${keep}，合并 ${drops.length} 条`)
        } else {
          return json(res, 400, { ok: false, error: '未知操作：' + action })
        }
        log('ui', 'patrol', `${action} ${ids.join(',')}`)
        return json(res, 200, { ok: result.every((r) => r.ok !== false), results: result })
      }

      if (route === '/write' && method === 'POST') {
        const body = await readBody(req)
        const r = writeMemory(root, {
          layer: body.layer === 'stm' ? 'stm' : 'ltm',
          kind: body.kind, title: body.title, body: body.body, tags: body.tags,
          source: 'manual', submittedBy: 'user', dedupThreshold: Number(getSettings().dedupThreshold) || 0.85,
        })
        log('ui', 'write', `${r.action} #${r.id}`)
        return json(res, 200, maskDeep({ ok: true, ...r }))
      }

      if (route === '/audit' && method === 'POST') {
        const body = await readBody(req)
        const id = Number(body.id)
        const action = String(body.action || '')
        // 只认 audit 自己的方法，别让 'constructor' / '__defineGetter__' 走原型链
        if (!Object.hasOwn(audit, action) || typeof audit[action] !== 'function') {
          return json(res, 400, { ok: false, error: '未知操作：' + action })
        }
        const fn = audit[action]
        const r = action === 'edit' ? fn(root, id, body.patch || {}) : fn(root, id, body.detail || '')
        log('ui', 'audit', `${action} #${id} → ${r.ok}`)
        return json(res, r.ok ? 200 : 400, { ok: r.ok, ...r })
      }

      if (route === '/reinforce' && method === 'POST') {
        const body = await readBody(req)
        const quality = body.quality === undefined || body.quality === null ? 5 : Number(body.quality)
        const next = reinforceInPlace(root, Number(body.id), Number.isFinite(quality) ? quality : 5)
        return next ? json(res, 200, { ok: true, ...next }) : json(res, 404, { ok: false, error: 'not found' })
      }

      if (route === '/sweep' && method === 'POST') {
        const cfg = getSettings()
        const stats = sweep(root, { stmTtlHours: Number(cfg.stmTtlHours) || 48, decayEnabled: cfg.decayEnabled !== false })
        log('ui', 'sweep', JSON.stringify(stats))
        return json(res, 200, { ok: true, stats })
      }

      if (route === '/persona') {
        const cur = currentPersona(root, contentLangOf(getSettings()))
        const excludedIds = listPersonaExclusions(root)
        const excludedEvidence = excludedIds.length
          ? getDb(root).prepare(`SELECT id, kind, title FROM memories WHERE id IN (${excludedIds.map(() => '?').join(',')})`).all(...excludedIds)
            .map((m) => ({ id: m.id, kind: m.kind, title: String(m.title).slice(0, 60) }))
          : []
        return json(res, 200, maskDeep({
          ok: true, current: cur, timeline: personaTimeline(root),
          evidence: collectMaterial(root).map((m) => ({ id: m.id, kind: m.kind, title: String(m.title).slice(0, 60), strength: Number(m.strength).toFixed(2) })),
          excludedEvidence,
          excluded: excludedIds,
        }))
      }
      if (route === '/persona/exclude' && method === 'POST') {
        const body = await readBody(req)
        const id = Number(body.id)
        if (!Number.isInteger(id) || id <= 0) return json(res, 400, { ok: false, error: '缺少记忆 id' })
        const r = body.exclude === false ? includeInPersona(root, id) : excludeFromPersona(root, id)
        let ref = null
        if (r.ok === true) ref = reaggregatePersona(root, { lang: contentLangOf(getSettings()) })
        const action = body.exclude === false ? '恢复' : '排除'
        log('ui', 'persona', r.ok
          ? `${action}证据 #${id} · 已按排除重聚合，等待下次合成`
          : `${action}证据 #${id}`)
        return json(res, 200, {
          ok: r.ok,
          refreshed: ref?.ok === true,
          temporary: ref?.temporary === true,
          trigger: ref?.trigger || '',
          snapshotId: ref?.id || 0,
          memoryCount: ref?.memoryCount ?? 0,
        })
      }
      if (route === '/persona/snapshot') {
        const snap = personaSnapshot(root, Number(q.get('id')))
        if (!snap) return json(res, 404, { ok: false, error: 'not found' })
        return json(res, 200, maskDeep({ ok: true, snapshot: snap, evidence: snapshotEvidence(root, snap.id) }))
      }
      if (route === '/persona/synthesize' && method === 'POST') {
        const st = getSettings()
        // 出站闸门（复核 Critical）：人格合成与蒸馏同一套规则 —— 必须「显式开启 + 显式 Provider」。
        // 旧实现让 routeCandidates 在没有配置时自选第一个 Provider，等于默默把画像素材发出去。
        const provider = String(st.personaProvider || '').trim()
        const wantLlm = st.personaAutoSynth === true && !!provider
        let llm = null, route = null
        if (wantLlm) {
          const client = getLlm()
          const routes = client ? await routeCandidates(client, { provider, model: st.personaModel || '' }).catch(() => []) : []
          if (client && routes[0]) { llm = client; route = routes[0] }
        }
        const r = await synthesizePersona(root, llm, route, { trigger: 'manual', lang: contentLangOf(st) })
        const degraded = r.degraded === true
        const note = degraded
          ? 'LLM 合成失败，本次回退本地聚合（降级），等待下次重试'
          : (wantLlm
              ? (route ? '' : '已开启 LLM 合成但拿不到该 Provider 的模型，本次用本地兜底')
              : '未开启 LLM 合成（配置 → 人格 → 允许 LLM 合成并指定 Provider），本次用本地兜底')
        const logNote = degraded ? `降级：LLM 失败${note ? ' · ' + note : ''}` : note
        log('ui', 'persona', r.ok ? `v${r.id} (${r.mode})${logNote ? ' · ' + logNote : ''}` : r.error)
        return json(res, r.ok ? 200 : 400, maskDeep({
          ok: r.ok, ...r, viaLlm: r.mode === 'llm', note,
          degraded, trigger: r.trigger || '',
        }))
      }

      if (route === '/config') {
        if (method === 'GET') {
          const db = getDb(root)
          const cfg = {}
          for (const r of db.prepare('SELECT key, value FROM config').all()) cfg[r.key] = maskSensitive(r.value)
          const dataTables = ['memories', 'persona_snapshots', 'working', 'review_log', 'patrol_reports', 'persona_exclusions']
          let hasData = false
          for (const t of dataTables) {
            try {
              const row = db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get()
              if (Number(row?.n || 0) > 0) { hasData = true; break }
            } catch {}
          }
          const cfgKeys = Object.keys(cfg)
          const onlyMigration = cfgKeys.every((k) => k === 'migration_secret_scrub_v1')
          const isNewInstall = !hasData && onlyMigration
          return json(res, 200, { ok: true, config: cfg, settings: getSettings(), isNewInstall })
        }
        if (method === 'POST') {
          // 白名单写配置：只放行调用方（index.js）声明的键，经 settings.update 走宿主表单服务
          const body = await readBody(req)
          const patch = body?.patch || {}
          const { applySettings, configKeys } = deps
          const allowed = new Set(configKeys || [])
          const clean = {}
          for (const k of Object.keys(patch)) if (allowed.has(k)) clean[k] = patch[k]
          if (!Object.keys(clean).length) return json(res, 400, { ok: false, error: '无可写入字段' })
          if (typeof applySettings !== 'function') return json(res, 501, { ok: false, error: '当前环境不支持写配置' })
          try {
            await applySettings(clean)
            // auditMode 不再在这里手写 SQLite —— index.js 的 settings.watch 统一负责镜像，
            // 否则重启后宿主配置会把这份「影子值」覆盖回去（复核 Required 项）。
            return json(res, 200, { ok: true, applied: Object.keys(clean) })
          } catch (e) {
            return json(res, 500, { ok: false, error: String(e?.message || e) })
          }
        }
      }

      return json(res, 404, { ok: false, error: 'unknown route: ' + route })
    } catch (e) {
      if (e?.code === 'BODY_TOO_LARGE') {
        try { req.resume() } catch { /* 排空剩余请求体 */ }
        return json(res, 413, { ok: false, error: e.message, code: 'BODY_TOO_LARGE' }, { Connection: 'close' })
      }
      return json(res, 500, { ok: false, error: String(e?.message || e) })
    }
  }
}
