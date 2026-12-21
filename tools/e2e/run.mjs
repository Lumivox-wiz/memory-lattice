#!/usr/bin/env node
// 忆枢 · 前端 E2E 布局审计（零新增依赖：仅 Node 内置 + 已有 esbuild + Edge CDP）
import { build } from 'esbuild'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const TAB_IDS = ['overview', 'list', 'review', 'persona', 'graph', 'config', 'recycle', 'about']
const TAB_INDEX = Object.fromEntries(TAB_IDS.map((id, i) => [id, i]))
const LANGS = ['zh-CN', 'en']
const THEMES = ['light', 'dark']
const SHOT_MODES = ['sample', 'all', 'fail', 'none']

const USAGE = `用法: node tools/e2e/run.mjs [选项]

选项:
  --widths <列表>      视口宽度，逗号分隔（默认 320,360,720,1080）
  --langs <列表>       语言，逗号分隔，可选 zh-CN,en（默认两者）
  --themes <列表>      主题，逗号分隔，可选 light,dark（默认两者）
  --tabs <列表>        页签，逗号分隔：overview,list,review,persona,graph,config,recycle,about
                       （默认全部 8 个）
  --screenshots <模式> sample|all|fail|none（默认 sample；失败组合始终截图，none 除外）
  --out <目录>         输出目录（默认系统临时目录 mkdtempSync）
  --height <像素>      视口高度（默认 900）
  --no-interactions    跳过交互断言
  --keep-profile       结束时保留 Edge 临时 profile 目录
  --help               打印本用法并退出 0
`

function parseList(value, name, allowed) {
  const parts = String(value).split(',').map((s) => s.trim()).filter(Boolean)
  if (!parts.length) throw new Error(`${name} 不能为空`)
  const out = []
  for (const part of parts) {
    if (allowed && !allowed.includes(part)) throw new Error(`${name} 含非法值 "${part}"，可选: ${allowed.join(',')}`)
    if (!out.includes(part)) out.push(part)
  }
  return out
}

function parsePositiveInt(value, name, max = 10000) {
  const s = String(value).trim()
  if (!/^\d+$/.test(s)) throw new Error(`${name} 必须是正整数: "${value}"`)
  const n = Number(s)
  if (!Number.isInteger(n) || n <= 0 || n > max) throw new Error(`${name} 超出范围 (1..${max}): "${value}"`)
  return n
}

function parseArgs(argv) {
  const opts = {
    widths: [320, 360, 720, 1080],
    langs: ['zh-CN', 'en'],
    themes: ['light', 'dark'],
    tabs: TAB_IDS.slice(),
    screenshots: 'sample',
    out: '',
    height: 900,
    keepProfile: false,
    noInteractions: false,
    help: false,
  }
  const needValue = (i, key) => {
    if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new Error(`选项 ${key} 缺少参数值`)
    return argv[i + 1]
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') { opts.help = true; continue }
    if (arg === '--keep-profile') { opts.keepProfile = true; continue }
    if (arg === '--no-interactions') { opts.noInteractions = true; continue }
    let key = arg
    let inlineVal = null
    if (arg.startsWith('--') && arg.includes('=')) {
      const idx = arg.indexOf('=')
      key = arg.slice(2, idx)
      inlineVal = arg.slice(idx + 1)
    } else if (arg.startsWith('--')) {
      key = arg.slice(2)
    }
    const take = () => {
      if (inlineVal !== null) return inlineVal
      const v = needValue(i, arg)
      i++
      return v
    }
    if (key === 'widths') opts.widths = parseList(take(), '--widths').map((v) => parsePositiveInt(v, '--widths'))
    else if (key === 'langs') opts.langs = parseList(take(), '--langs', LANGS)
    else if (key === 'themes') opts.themes = parseList(take(), '--themes', THEMES)
    else if (key === 'tabs') opts.tabs = parseList(take(), '--tabs', TAB_IDS)
    else if (key === 'screenshots') {
      const v = take()
      if (!SHOT_MODES.includes(v)) throw new Error(`--screenshots 只能是 ${SHOT_MODES.join('|')}: "${v}"`)
      opts.screenshots = v
    } else if (key === 'out') {
      const v = take()
      if (!String(v).trim()) throw new Error('--out 不能为空')
      opts.out = v
    } else if (key === 'height') opts.height = parsePositiveInt(take(), '--height', 20000)
    else if (key.startsWith('-')) throw new Error(`未知参数: ${arg}`)
    else throw new Error(`未知参数: ${arg}`)
  }
  return opts
}

async function buildFixture(outDir) {
  const entry = join(ROOT, 'tools', 'e2e', 'fixture.jsx')
  if (!existsSync(entry)) throw new Error(`找不到夹具入口: ${entry}`)
  const outfile = join(outDir, 'fixture.js')
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'chrome120',
    minify: false,
    logLevel: 'warning',
    define: { 'process.env.NODE_ENV': '"production"' },
    write: false,
  })
  const outFile = result.outputFiles && result.outputFiles[0]
  if (!outFile || typeof outFile.text !== 'string') throw new Error('esbuild 未返回夹具产物')
  writeFileSync(outfile, outFile.text)
  const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>memory-lattice e2e fixture</title>
<style>
  :root {
    --dsw-alias-bg-base: #f7f8fb; --dsw-alias-bg-layer-1: #ffffff;
    --dsw-alias-border-l1: #e5e7eb; --dsw-alias-border-l2: #d1d5db;
    --dsw-alias-label-primary: #1f2937; --dsw-alias-label-secondary: #6b7280;
    --dsw-alias-accent: #2563eb;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --dsw-alias-bg-base: #0f141c; --dsw-alias-bg-layer-1: #161d28;
      --dsw-alias-border-l1: #2b3543; --dsw-alias-border-l2: #3c485b;
      --dsw-alias-label-primary: #eef2f8; --dsw-alias-label-secondary: #a8b4c6;
      --dsw-alias-accent: #6ea8ff;
    }
  }
  html, body { margin: 0; padding: 0; }
  body { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
    font: 13px/1.5 -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; }
  #root { height: 100vh; min-height: 100vh; box-sizing: border-box; padding: 12px; }
</style></head>
<body><div id="root"></div>
<script src="./fixture.js"></script></body></html>`
  writeFileSync(join(outDir, 'fixture.html'), html)
}

function findEdge() {
  const candidates = [
    process.env.EDGE_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean)
  for (const p of candidates) {
    try { if (existsSync(p)) return p } catch { /* 忽略无效路径 */ }
  }
  throw new Error('找不到 Edge/Chrome 可执行文件；请设置环境变量 EDGE_PATH 指向 msedge.exe 或 chrome.exe')
}

async function launchEdge(edge, profileDir) {
  const child = spawn(edge, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    '--window-size=1280,900',
    'about:blank',
  ], { stdio: 'ignore', windowsHide: true })
  let exitInfo = null
  child.once('exit', (code, signal) => { exitInfo = { code, signal } })
  child.once('error', (err) => { exitInfo = { error: err } })
  const portFile = join(profileDir, 'DevToolsActivePort')
  const deadline = Date.now() + 15000
  while (Date.now() < deadline) {
    if (exitInfo) {
      try { child.kill() } catch { /* ignore */ }
      const why = exitInfo.error ? exitInfo.error.message : `code=${exitInfo.code} signal=${exitInfo.signal}`
      throw new Error(`Edge 启动后提前退出 (${why})`)
    }
    if (existsSync(portFile)) {
      try {
        const lines = readFileSync(portFile, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
        const port = Number(lines[0])
        if (Number.isInteger(port) && port > 0) return { child, port }
      } catch { /* 文件可能尚未写完，继续轮询 */ }
    }
    await delay(100)
  }
  try { child.kill() } catch { /* ignore */ }
  throw new Error('等待 Edge DevToolsActivePort 超时（15s）')
}

function httpGetJson(port, path, timeoutMs = 3000) {
  return new Promise((resolvePromise, reject) => {
    const req = http.get({ host: '127.0.0.1', port, path, timeout: timeoutMs }, (res) => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', (c) => { data += c })
      res.on('end', () => {
        try { resolvePromise(JSON.parse(data)) } catch (e) { reject(new Error(`解析 /json/list 失败: ${e.message}`)) }
      })
    })
    req.on('timeout', () => { req.destroy(new Error('请求超时')) })
    req.on('error', reject)
  })
}

async function getPageWsUrl(port) {
  const deadline = Date.now() + 10000
  let lastErr = null
  while (Date.now() < deadline) {
    try {
      const list = await httpGetJson(port, '/json/list')
      const page = Array.isArray(list) ? list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl) : null
      if (page) return page.webSocketDebuggerUrl
    } catch (e) { lastErr = e }
    await delay(100)
  }
  throw new Error(`无法获取页面调试目标: ${lastErr ? lastErr.message : 'empty'}`)
}

class CDP {
  constructor(ws) {
    this.ws = ws
    this.seq = 0
    this.pending = new Map()
    this.handlers = new Map()
    this.closed = false
    ws.addEventListener('message', (ev) => this.onMessage(ev))
    ws.addEventListener('close', () => {
      this.closed = true
      for (const p of this.pending.values()) {
        clearTimeout(p.timer)
        p.reject(new Error('CDP 连接已关闭'))
      }
      this.pending.clear()
    })
    ws.addEventListener('error', () => {
      for (const p of this.pending.values()) {
        clearTimeout(p.timer)
        p.reject(new Error('CDP 连接错误'))
      }
      this.pending.clear()
    })
  }

  static connect(url) {
    if (typeof globalThis.WebSocket !== 'function') {
      return Promise.reject(new Error('当前 Node 无全局 WebSocket（需要 Node 22+）'))
    }
    return new Promise((resolvePromise, reject) => {
      let ws
      try { ws = new WebSocket(url) } catch (e) { reject(new Error(`创建 CDP WebSocket 失败: ${e.message}`)); return }
      const timer = setTimeout(() => {
        try { ws.close() } catch { /* ignore */ }
        reject(new Error('CDP WebSocket 连接超时'))
      }, 10000)
      ws.addEventListener('open', () => { clearTimeout(timer); resolvePromise(new CDP(ws)) })
      ws.addEventListener('error', () => { clearTimeout(timer); reject(new Error('CDP WebSocket 连接失败')) })
    })
  }

  onMessage(ev) {
    let msg
    try {
      let raw
      if (typeof ev.data === 'string') raw = ev.data
      else if (ev.data instanceof ArrayBuffer) raw = Buffer.from(ev.data).toString('utf8')
      else if (ArrayBuffer.isView(ev.data)) raw = Buffer.from(ev.data.buffer, ev.data.byteOffset, ev.data.byteLength).toString('utf8')
      else raw = String(ev.data)
      msg = JSON.parse(raw)
    } catch { return }
    if (msg.id !== undefined) {
      const p = this.pending.get(msg.id)
      if (!p) return
      this.pending.delete(msg.id)
      clearTimeout(p.timer)
      if (msg.error) p.reject(new Error(`${p.method}: ${msg.error.message || JSON.stringify(msg.error)}`))
      else p.resolve(msg.result || {})
      return
    }
    if (msg.method) {
      const hs = this.handlers.get(msg.method) || []
      for (const h of hs) { try { h(msg.params) } catch { /* ignore */ } }
    }
  }

  on(method, handler) {
    const arr = this.handlers.get(method) || []
    arr.push(handler)
    this.handlers.set(method, arr)
  }

  send(method, params = {}, timeoutMs = 30000) {
    return new Promise((resolvePromise, reject) => {
      if (this.closed) { reject(new Error('CDP 连接已关闭')); return }
      const id = ++this.seq
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`CDP 请求超时: ${method}`))
      }, timeoutMs)
      this.pending.set(id, { resolve: resolvePromise, reject, timer, method })
      try {
        this.ws.send(JSON.stringify({ id, method, params }))
      } catch (e) {
        clearTimeout(timer)
        this.pending.delete(id)
        reject(e)
      }
    })
  }

  close() {
    try { this.ws.close() } catch { /* ignore */ }
  }
}

async function evalValue(cdp, expression, timeoutMs = 30000) {
  const res = await cdp.send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
  }, timeoutMs)
  if (res.exceptionDetails) {
    const d = res.exceptionDetails
    throw new Error('页面脚本异常: ' + (d.exception?.description || d.text || 'unknown'))
  }
  return res.result ? res.result.value : undefined
}

async function poll(fn, timeoutMs, intervalMs = 100) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const v = await fn()
      if (v) return v
    } catch { /* 继续轮询 */ }
    await delay(intervalMs)
  }
  return null
}

function pageAudit() {
  const vw = window.innerWidth
  const root = document.querySelector('.ml-root')
  const tabs = Array.from(document.querySelectorAll('.ml-tab'))
  let activeTabIndex = -1
  for (let i = 0; i < tabs.length; i++) {
    if (tabs[i].getAttribute('aria-selected') === 'true') { activeTabIndex = i; break }
  }
  const activeTab = activeTabIndex >= 0 ? tabs[activeTabIndex] : null
  const errEl = document.querySelector('.ml-conn-error')
  const paneError = errEl ? (errEl.innerText || errEl.textContent || '').trim().slice(0, 300) : ''

  const overflowElements = []
  const skipTags = new Set(['SCRIPT', 'STYLE', 'OPTION', 'NOSCRIPT', 'TEMPLATE', 'HEAD', 'META', 'LINK', 'TITLE'])
  const all = document.querySelectorAll('body *')
  for (const el of all) {
    if (overflowElements.length >= 10) break
    const tag = el.tagName ? String(el.tagName).toUpperCase() : ''
    if (skipTags.has(tag)) continue
    if (el.closest('[hidden]')) continue
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden') continue
    const r = el.getBoundingClientRect()
    if (!(r.width > 0 && r.height > 0)) continue
    if (r.right <= vw + 1 && r.left >= -1) continue
    // 跳过有意横向滚动容器内部的子项，但容器本身仍检查
    let inScroller = false
    let p = el.parentElement
    while (p && p !== document.body && p !== document.documentElement) {
      const pcs = getComputedStyle(p)
      if (/(auto|scroll)/.test(pcs.overflowX)) { inScroller = true; break }
      const inlineOx = (p.style && p.style.overflowX) || ''
      if (/(auto|scroll)/.test(inlineOx)) { inScroller = true; break }
      p = p.parentElement
    }
    if (inScroller) continue
    const cls = el.getAttribute('class') || ''
    const text = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60)
    overflowElements.push({
      tag: tag.toLowerCase(),
      cls: cls.slice(0, 80),
      left: Math.round(r.left),
      right: Math.round(r.right),
      width: Math.round(r.width),
      text,
    })
  }

  const clippedControls = []
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const controls = document.querySelectorAll('button, input, select, textarea')
  const px = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0 }
  for (const el of controls) {
    if (clippedControls.length >= 20) break
    const tag = String(el.tagName || '').toUpperCase()
    if (tag === 'TEXTAREA') continue
    if (tag === 'INPUT') {
      const type = String(el.getAttribute('type') || 'text').toLowerCase()
      if (['checkbox', 'radio', 'file', 'hidden', 'range', 'color', 'submit', 'button', 'reset', 'image'].includes(type)) continue
    }
    if (el.getAttribute('aria-hidden') === 'true' || el.closest('[aria-hidden="true"]')) continue
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue
    const r = el.getBoundingClientRect()
    if (!(r.width > 0 && r.height > 0)) continue
    let text = ''
    if (tag === 'INPUT') {
      text = String(el.value || '').trim()
      if (!text) text = String(el.getAttribute('placeholder') || '').trim()
    } else if (tag === 'SELECT') {
      const opt = el.options && el.options.length ? (el.options[el.selectedIndex] || el.options[0]) : null
      text = opt ? String(opt.text || '').trim() : ''
    } else if (tag === 'BUTTON') {
      const raw = String(el.innerText || el.textContent || '').trim()
      text = raw.split('\n').map((s) => s.trim()).find(Boolean) || ''
    } else {
      text = String(el.innerText || el.textContent || '').trim()
    }
    if (!text) continue
    const avail = el.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight) - px(cs.borderLeftWidth) - px(cs.borderRightWidth)
    if (!(avail > 0)) continue
    if (ctx) ctx.font = cs.font || `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    const measured = ctx ? ctx.measureText(text).width : 0
    const scrollClipped = el.scrollWidth > el.clientWidth + 1
    const isNativeInput = tag === 'INPUT' || tag === 'SELECT'
    const singleLine = cs.whiteSpace === 'nowrap' || cs.overflowX === 'hidden' || isNativeInput || scrollClipped
    if ((measured > avail + 1 && singleLine) || scrollClipped) {
      clippedControls.push({
        tag: tag.toLowerCase(),
        cls: (el.getAttribute('class') || '').slice(0, 80),
        text: text.slice(0, 40),
        measured: Math.round(measured),
        avail: Math.round(avail),
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      })
    }
  }

  const pageTitleEl = document.querySelector('.ml-page-title')
  const pageTitle = pageTitleEl ? (pageTitleEl.innerText || pageTitleEl.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 120) : ''
  const docEl = document.documentElement
  const body = document.body
  return {
    scrollWidth: docEl.scrollWidth,
    innerWidth: vw,
    bodyScrollWidth: body ? body.scrollWidth : 0,
    horizontalOverflow: docEl.scrollWidth > vw + 1,
    overflowElements,
    clippedControls,
    rootFound: !!root,
    activeTabText: activeTab ? String(activeTab.innerText || activeTab.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) : '',
    activeTabIndex,
    paneError,
    paneCount: document.querySelectorAll('.ml-pane').length,
    pageTitle,
    cardCount: document.querySelectorAll('.ml-card').length,
    hasCanvas: !!document.querySelector('.ml-graph-wrap canvas'),
  }
}

async function navigateAndWait(cdp, url) {
  await cdp.send('Page.navigate', { url })
  const ready = await poll(() => evalValue(cdp, "document.readyState === 'complete' && !!document.querySelector('#root .ml-root, #root .ml-pane')"), 15000, 100)
  if (!ready) throw new Error(`页面加载超时: ${url}`)
}

async function selectTab(cdp, tabId) {
  const idx = TAB_INDEX[tabId]
  const clickRes = await evalValue(cdp, `(() => { const tabs = document.querySelectorAll('.ml-tab'); const t = tabs[${idx}]; if (!t) return { ok: false, count: tabs.length }; t.click(); return { ok: true, count: tabs.length }; })()`)
  if (!clickRes || !clickRes.ok) throw new Error(`找不到页签 ${tabId}（索引 ${idx}），共 ${clickRes ? clickRes.count : 0} 个 .ml-tab`)
  const selected = await poll(() => evalValue(cdp, `(() => { const tabs = document.querySelectorAll('.ml-tab'); const t = tabs[${idx}]; if (!t || t.getAttribute('aria-selected') !== 'true') return false; return !!document.querySelector('.ml-pane'); })()`), 5000, 50)
  if (!selected) throw new Error(`切换到页签 ${tabId} 超时`)
  if (tabId === 'graph') {
    await poll(() => evalValue(cdp, "(() => { const c = document.querySelector('.ml-graph-wrap canvas'); if (!c) return false; const r = c.getBoundingClientRect(); return r.width > 0 && r.height > 0; })()"), 4000, 100)
  }
  await delay(160)
}

function auditFailures(audit, expectedIndex) {
  const reasons = []
  if (!audit) return ['无审计结果']
  if (!audit.rootFound) reasons.push('rootFound=false')
  if (audit.horizontalOverflow) reasons.push(`horizontalOverflow(${audit.scrollWidth}>${audit.innerWidth})`)
  if (Array.isArray(audit.overflowElements) && audit.overflowElements.length) reasons.push(`overflowElements=${audit.overflowElements.length}`)
  if (Array.isArray(audit.clippedControls) && audit.clippedControls.length) reasons.push(`clippedControls=${audit.clippedControls.length}`)
  if (audit.paneError) reasons.push(`paneError=${audit.paneError}`)
  if (audit.activeTabIndex !== expectedIndex) reasons.push(`activeTabIndex=${audit.activeTabIndex}!=${expectedIndex}`)
  if (!(audit.paneCount >= 1)) reasons.push('paneCount=0')
  return reasons
}

async function captureShot(cdp, filePath, warnings) {
  try {
    mkdirSync(dirname(filePath), { recursive: true })
    const res = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, 30000)
    if (!res || !res.data) throw new Error('截图返回无数据')
    writeFileSync(filePath, Buffer.from(res.data, 'base64'))
    return true
  } catch (e) {
    warnings.push(`截图失败 ${filePath}: ${e.message}`)
    return false
  }
}

async function runInteractions(cdp, lang, opts, shotsDir, warnings) {
  const results = []
  const runTest = async (name, fn) => {
    let res
    try {
      res = await fn()
    } catch (e) {
      res = { name, ok: false, detail: `异常: ${e.message}` }
    }
    if (!res || typeof res !== 'object') res = { name, ok: false, detail: '无结果' }
    const out = {
      lang,
      name: res.name || name,
      ok: !!res.ok,
      ...(res.skipped ? { skipped: true } : {}),
      detail: res.detail === undefined ? '' : String(res.detail),
    }
    results.push(out)
    if (!out.ok && opts.screenshots !== 'none') {
      await captureShot(cdp, join(shotsDir, `interaction-${lang}-${out.name}.png`), warnings)
    }
    return out
  }

  // 交互统一从 light / 1080 开始
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1080, height: Number(opts.height), deviceScaleFactor: 1, mobile: false })
  await delay(120)

  await runTest('tabs', async () => {
    return evalValue(cdp, `(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
      const wait = async (fn, timeout) => { const t0 = Date.now(); while (Date.now() - t0 < (timeout || 1500)) { if (fn()) return true; await sleep(20); } return false }
      let tabs = Array.from(document.querySelectorAll('.ml-tab'))
      if (tabs.length < 8) return { name: 'tabs', ok: false, detail: 'tab count=' + tabs.length }
      const bad = []
      for (let i = 0; i < 8; i++) {
        tabs = Array.from(document.querySelectorAll('.ml-tab'))
        tabs[i].click()
        const okSel = await wait(() => { const cur = document.querySelectorAll('.ml-tab')[i]; return !!cur && cur.getAttribute('aria-selected') === 'true' && !!document.querySelector('.ml-pane') }, 2000)
        if (!okSel) bad.push('tab ' + i + ' not active or no .ml-pane')
      }
      document.querySelectorAll('.ml-tab')[0].click()
      await wait(() => { const t = document.querySelectorAll('.ml-tab')[0]; return !!t && t.getAttribute('aria-selected') === 'true' }, 1500)
      await sleep(120)
      return { name: 'tabs', ok: bad.length === 0, detail: bad.length ? bad.join('; ') : '8 tabs switch ok' }
    })()`, 20000)
  })

  await runTest('statJump', async () => {
    return evalValue(cdp, `(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
      const wait = async (fn, timeout) => { const t0 = Date.now(); while (Date.now() - t0 < (timeout || 1500)) { if (fn()) return true; await sleep(20); } return false }
      const tabs = () => document.querySelectorAll('.ml-tab')
      tabs()[0].click()
      await wait(() => tabs()[0] && tabs()[0].getAttribute('aria-selected') === 'true', 1500)
      await wait(() => document.querySelectorAll('.ml-stat-btn').length > 0, 2500)
      const btn = document.querySelector('.ml-stat-btn')
      if (!btn) return { name: 'statJump', ok: true, skipped: true, detail: 'no .ml-stat-btn found' }
      btn.click()
      const jumped = await wait(() => { const t = document.querySelectorAll('.ml-tab')[1]; return !!t && t.getAttribute('aria-selected') === 'true' && !!document.querySelector('.ml-pane') }, 2500)
      document.querySelectorAll('.ml-tab')[0].click()
      await sleep(100)
      return { name: 'statJump', ok: jumped, detail: jumped ? 'stat card jumped to list tab' : 'stat card did not switch to list tab' }
    })()`, 15000)
  })

  await runTest('review', async () => {
    return evalValue(cdp, `(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
      const wait = async (fn, timeout) => { const t0 = Date.now(); while (Date.now() - t0 < (timeout || 1500)) { if (fn()) return true; await sleep(20); } return false }
      const tabs = document.querySelectorAll('.ml-tab')
      tabs[2].click()
      const ready = await wait(() => tabs[2].getAttribute('aria-selected') === 'true' && document.querySelector('.ml-review-summary') && document.querySelector('.ml-review-batch') && document.querySelectorAll('.ml-card-select input[type=checkbox]').length > 0, 3500)
      const fails = []
      if (!ready) fails.push('review pane/summary/batch/checkbox not ready')
      if (!document.querySelector('.ml-review-summary')) fails.push('missing .ml-review-summary')
      const batch = document.querySelector('.ml-review-batch')
      if (!batch) fails.push('missing .ml-review-batch')
      const boxes = () => Array.from(document.querySelectorAll('.ml-card-select input[type=checkbox]'))
      if (boxes().length <= 0) fails.push('no pending checkboxes')
      if (batch) {
        const btns = Array.from(batch.querySelectorAll('button'))
        const selectAll = btns.find((b) => /全选|select\\s*all/i.test((b.textContent || '') + ' ' + (b.getAttribute('aria-label') || ''))) || btns[0]
        const approve = btns.find((b) => b.classList.contains('ml-primary')) || btns.find((b) => /批准|approve/i.test(b.textContent || ''))
        if (!selectAll) fails.push('missing select-all button')
        if (!approve) fails.push('missing batch approve button')
        let checkedSelect = 0
        if (selectAll) {
          selectAll.click()
          await wait(() => boxes().some((b) => b.checked), 1500)
          checkedSelect = boxes().filter((b) => b.checked).length
          if (!(checkedSelect > 0)) fails.push('select-all did not check any item')
          if (approve && approve.disabled) fails.push('batch approve disabled after select-all')
        }
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        await wait(() => boxes().length > 0 && boxes().every((b) => !b.checked), 1500)
        const checkedEsc = boxes().filter((b) => b.checked).length
        if (checkedEsc !== 0) fails.push('Escape did not clear selection (checked=' + checkedEsc + ')')
        if (approve && !approve.disabled) fails.push('batch approve still enabled after Escape')
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true }))
        await wait(() => boxes().some((b) => b.checked), 1500)
        const checkedCtrlA = boxes().filter((b) => b.checked).length
        if (!(checkedCtrlA > 0)) fails.push('Ctrl+A did not check items')
        // 清理选择状态，不执行批准
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        await sleep(80)
        return { name: 'review', ok: fails.length === 0, detail: fails.length ? fails.join('; ') : ('checkboxes=' + boxes().length + ' selectAll=' + checkedSelect + ' esc=0 ctrlA=' + checkedCtrlA) }
      }
      return { name: 'review', ok: false, detail: fails.join('; ') || 'missing batch bar' }
    })()`, 20000)
  })

  await runTest('graph', async () => {
    return evalValue(cdp, `(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
      const wait = async (fn, timeout) => { const t0 = Date.now(); while (Date.now() - t0 < (timeout || 1500)) { if (fn()) return true; await sleep(20); } return false }
      const tabs = document.querySelectorAll('.ml-tab')
      tabs[4].click()
      await wait(() => tabs[4].getAttribute('aria-selected') === 'true' && !!document.querySelector('.ml-pane'), 2000)
      const canvasReady = await wait(() => { const c = document.querySelector('.ml-graph-wrap canvas'); if (!c) return false; const r = c.getBoundingClientRect(); return r.width > 0 && r.height > 0 }, 4500)
      const fails = []
      if (!canvasReady) fails.push('graph canvas not ready')
      const btn = Array.from(document.querySelectorAll('button')).find((b) => /放大查看|Full|Expand|Open/i.test((b.textContent || '').trim()) || /Expand|Full/i.test(b.getAttribute('aria-label') || '') || /Expand|Full/i.test(b.getAttribute('title') || ''))
      if (!btn) return { name: 'graph', ok: true, skipped: true, detail: 'expand button not found' + (fails.length ? '; ' + fails.join('; ') : '') }
      btn.click()
      const opened = await wait(() => !!document.querySelector('.ml-graph-full'), 2000)
      if (!opened) { fails.push('.ml-graph-full did not open'); return { name: 'graph', ok: false, detail: fails.join('; ') } }
      const full = document.querySelector('.ml-graph-full')
      const dialog = full.closest('[role="dialog"]') || full.closest('[aria-modal="true"]') || document.querySelector('[role="dialog"][aria-modal="true"]')
      if (!dialog) fails.push('dialog role/aria-modal missing')
      const modalCanvas = full.querySelector('canvas')
      const cr = modalCanvas ? modalCanvas.getBoundingClientRect() : null
      if (!cr || !(cr.width > 0 && cr.height > 0)) fails.push('modal canvas has no size')
      let closedBy = 'escape'
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      let closed = await wait(() => !document.querySelector('.ml-graph-full'), 1500)
      if (!closed) {
        closedBy = 'button'
        const closeBtn = dialog ? dialog.querySelector('.ml-modal-head button, button') : null
        if (closeBtn) closeBtn.click()
        else { const mask = document.querySelector('.ml-modal-mask'); if (mask) mask.click() }
        closed = await wait(() => !document.querySelector('.ml-graph-full'), 1500)
      }
      if (!closed) fails.push('fullscreen graph did not close')
      return { name: 'graph', ok: fails.length === 0, detail: fails.length ? fails.join('; ') : ('opened dialog, closedBy=' + closedBy) }
    })()`, 20000)
  })

  await runTest('config', async () => {
    return evalValue(cdp, `(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
      const wait = async (fn, timeout) => { const t0 = Date.now(); while (Date.now() - t0 < (timeout || 1500)) { if (fn()) return true; await sleep(20); } return false }
      const tabs = document.querySelectorAll('.ml-tab')
      tabs[5].click()
      await wait(() => tabs[5].getAttribute('aria-selected') === 'true' && !!document.querySelector('.ml-config') && document.querySelectorAll('.ml-cfg-sec').length >= 5, 3500)
      const fails = []
      const hasConfig = !!document.querySelector('.ml-config')
      const secCount = document.querySelectorAll('.ml-cfg-sec').length
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1
      if (!hasConfig) fails.push('missing .ml-config')
      if (secCount < 5) fails.push('.ml-cfg-sec count=' + secCount)
      if (overflow) fails.push('horizontal overflow on config tab')
      return { name: 'config', ok: fails.length === 0, detail: fails.length ? fails.join('; ') : ('sections=' + secCount + ' no overflow') }
    })()`, 15000)
  })

  return results
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    console.log(USAGE)
    return 0
  }
  if (typeof globalThis.WebSocket !== 'function') {
    throw new Error('当前 Node 无全局 WebSocket，需要 Node 22+（勿安装第三方 ws 包）')
  }

  const outDir = opts.out ? resolve(opts.out) : mkdtempSync(join(tmpdir(), 'ml-e2e-'))
  mkdirSync(outDir, { recursive: true })
  const shotsDir = join(outDir, 'screenshots')
  mkdirSync(shotsDir, { recursive: true })
  const warnings = []

  await buildFixture(outDir)
  const edge = findEdge()
  const htmlUrl = pathToFileURL(join(outDir, 'fixture.html')).href

  let cdp = null
  let child = null
  let profileDir = null
  const combos = []
  const interactions = []
  const failureMessages = []

  try {
    profileDir = mkdtempSync(join(tmpdir(), 'ml-e2e-profile-'))
    const launched = await launchEdge(edge, profileDir)
    child = launched.child
    const wsUrl = await getPageWsUrl(launched.port)
    cdp = await CDP.connect(wsUrl)
    await cdp.send('Runtime.enable')
    await cdp.send('Page.enable')

    for (const lang of opts.langs) {
      const url = `${htmlUrl}?lang=${encodeURIComponent(lang)}`
      await navigateAndWait(cdp, url)
      for (const theme of opts.themes) {
        await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] })
        for (const width of opts.widths) {
          await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: Number(opts.height), deviceScaleFactor: 1, mobile: false })
          await delay(80)
          const combo = { lang, theme, width, height: Number(opts.height), tabs: {} }
          for (const tabId of opts.tabs) {
            const expectedIndex = TAB_INDEX[tabId]
            let audit = null
            let reasons = []
            try {
              await selectTab(cdp, tabId)
              audit = await evalValue(cdp, `(${pageAudit.toString()})()`, 30000)
              reasons = auditFailures(audit, expectedIndex)
            } catch (e) {
              reasons = [`执行失败: ${e.message}`]
              audit = { rootFound: false, error: e.message, overflowElements: [], clippedControls: [] }
            }
            const failed = reasons.length > 0
            const wantShot = opts.screenshots !== 'none' && (
              opts.screenshots === 'all' ||
              (opts.screenshots === 'sample' && (tabId === 'overview' || tabId === 'graph')) ||
              failed
            )
            const entry = { ...audit, ok: !failed, failures: reasons }
            if (wantShot) {
              const name = `${lang}-${theme}-${width}-${tabId}.png`
              const okShot = await captureShot(cdp, join(shotsDir, name), warnings)
              if (okShot) entry.screenshot = `screenshots/${name}`
            }
            combo.tabs[tabId] = entry
            if (failed) {
              const msg = `[${lang} ${theme} ${width}] ${tabId}: ${reasons.join('; ')}`
              failureMessages.push(msg)
              if (audit && audit.overflowElements && audit.overflowElements.length) {
                const first = audit.overflowElements[0]
                failureMessages.push(`  overflow element: <${first.tag}.${first.cls}> left=${first.left} right=${first.right} width=${first.width} text=${JSON.stringify(first.text)}`)
              }
              if (audit && audit.clippedControls && audit.clippedControls.length) {
                const c0 = audit.clippedControls[0]
                failureMessages.push(`  clipped control: <${c0.tag}.${c0.cls}> text=${JSON.stringify(c0.text)} measured=${c0.measured} avail=${c0.avail} scroll=${c0.scrollWidth}/${c0.clientWidth}`)
              }
            }
          }
          combos.push(combo)
        }
      }

      if (!opts.noInteractions) {
        const langResults = await runInteractions(cdp, lang, opts, shotsDir, warnings)
        interactions.push(...langResults)
        for (const r of langResults) {
          if (!r.ok) failureMessages.push(`[${lang} interaction] ${r.name}: ${r.detail}`)
        }
      }
    }
  } finally {
    if (cdp) {
      try { await cdp.send('Browser.close', {}, 3000) } catch { /* 浏览器可能已关闭连接 */ }
      cdp.close()
    }
    if (child) {
      await delay(100)
      try { child.kill() } catch { /* ignore */ }
    }
    if (profileDir && !opts.keepProfile) {
      await delay(100)
      try { rmSync(profileDir, { recursive: true, force: true }) } catch { /* 清理失败不致命 */ }
    }
  }

  let audits = 0
  let failures = 0
  let clippedControls = 0
  let horizontalOverflows = 0
  const comboSummaryLines = []
  for (const combo of combos) {
    let comboFail = 0
    let comboOverflow = 0
    let comboClipped = 0
    for (const tabId of Object.keys(combo.tabs)) {
      const t = combo.tabs[tabId]
      audits++
      if (t.horizontalOverflow) { horizontalOverflows++; comboOverflow++ }
      const clipped = Array.isArray(t.clippedControls) ? t.clippedControls.length : 0
      clippedControls += clipped
      comboClipped += clipped
      if (!t.ok) { failures++; comboFail++ }
    }
    comboSummaryLines.push(`[${combo.lang} ${combo.theme} ${combo.width}] audits=${Object.keys(combo.tabs).length} failures=${comboFail} overflow=${comboOverflow} clipped=${comboClipped}`)
  }
  const interactionsPassed = interactions.filter((r) => r.ok).length
  const interactionsFailed = interactions.filter((r) => !r.ok).length
  failures += interactionsFailed

  const summary = {
    combos: combos.length,
    audits,
    failures,
    clippedControls,
    horizontalOverflows,
    interactionsPassed,
    interactionsFailed,
  }
  const report = {
    generatedAt: new Date().toISOString(),
    node: process.version,
    platform: process.platform,
    edge,
    options: {
      widths: opts.widths,
      themes: opts.themes,
      langs: opts.langs,
      tabs: opts.tabs,
      height: opts.height,
      screenshots: opts.screenshots,
    },
    summary,
    interactions,
    combos,
  }
  if (warnings.length) report.warnings = warnings
  const reportPath = join(outDir, 'report.json')
  writeFileSync(reportPath, JSON.stringify(report, null, 2))

  for (const line of comboSummaryLines) console.log(line)
  if (opts.noInteractions) {
    console.log('interactions: skipped (--no-interactions)')
  } else {
    const byLang = opts.langs.map((lang) => {
      const rs = interactions.filter((r) => r.lang === lang)
      return `${lang}: ${rs.filter((r) => r.ok).length} passed, ${rs.filter((r) => !r.ok).length} failed`
    })
    console.log(`interactions: ${byLang.join(' · ')}`)
  }
  if (failureMessages.length) {
    console.log(`failures (${failureMessages.length}, 前 20 条):`)
    for (const line of failureMessages.slice(0, 20)) console.log('  ' + line)
  }
  if (warnings.length) {
    console.log(`warnings (${warnings.length}):`)
    for (const w of warnings.slice(0, 10)) console.log('  ' + w)
  }
  console.log(`report → ${reportPath}`)
  console.log(`screenshots → ${shotsDir}`)
  return failures > 0 ? 1 : 0
}

main()
  .then((code) => { process.exitCode = code })
  .catch((e) => {
    console.error('致命错误: ' + (e && e.stack ? e.stack : e))
    process.exitCode = 1
  })
