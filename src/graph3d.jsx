// 记忆星云 · 3D 力导向 canvas（深空星幕 / 类别星云 / 透视 / 慢速自转 / 深度发光）
// 交互：拖空白=旋转视角（双击空白重置）/ 拖节点=整理布局 / 滚轮=缩放 / 单击节点=聚焦 / 悬停高亮
// 性能：30fps 帧率上限；页面隐藏暂停；发光用径向渐变（不用 shadowBlur 高成本路径）
import React, { useState, useEffect, useRef, useCallback } from 'react'
import { starBrightness, starHalo, starRadiusFactor } from './starlight.js'
import { project3 } from './nebula.js'
import { DEFAULT_LANGUAGE, translate } from './i18n.js'

// #rrggbb + alpha(0..1) → rgba()，用于类别云团 / 光晕的半透明径向渐变
function hexA(hex, a) {
  const h = (hex || '#8b95b0').replace('#', '')
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`
}

// 固定种子 PRNG：同一份数据每次打开布局/星空一致，不会因为重渲染变成另一张图
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function rr(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + q, y)
  ctx.arcTo(x + w, y, x + w, y + h, q)
  ctx.arcTo(x + w, y + h, x, y + h, q)
  ctx.arcTo(x, y + h, x, y, q)
  ctx.arcTo(x, y, x + w, y, q)
  ctx.closePath()
}

const KIND_LABEL = { knowledge: 'kind.knowledge', decision: 'kind.decision', mistake: 'kind.mistake', preference: 'kind.preference', goal: 'kind.goal', trait: 'kind.trait', event: 'kind.event', fact: 'kind.fact' }
const KIND_COLOR = { knowledge: '#4f7dff', decision: '#2dd4a7', mistake: '#ff5d6c', preference: '#b06cff', goal: '#ffb02e', trait: '#ff6bb0', event: '#8b95b0', fact: '#22c8e6' }

const VIEW0 = { yaw: 0.55, pitch: 0.24, zoom: 1 }

export function NebulaGraph({ data, onSelect, selectedId, autoRotate = true, showLabels = true, paused = false, resetSignal = 0, t }) {
  const canvasRef = useRef(null)
  const tRef = useRef(t || ((key) => translate(DEFAULT_LANGUAGE, key)))
  useEffect(() => { tRef.current = t || ((key) => translate(DEFAULT_LANGUAGE, key)) }, [t])
  // 选中/开关/暂停/重置走 ref：主 effect 只在 data 变化时重建布局，点星球或切开关不重置视角
  const optsRef = useRef({ selectedId, autoRotate, showLabels, paused, resetSignal })
  useEffect(() => { optsRef.current = { selectedId, autoRotate, showLabels, paused, resetSignal } }, [selectedId, autoRotate, showLabels, paused, resetSignal])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !data?.nodes?.length) return
    const parent = canvas.parentElement
    const dpr = window.devicePixelRatio || 1
    const rnd = mulberry32(0x51ed270b)

    const kinds = [...new Set(data.nodes.map((n) => n.kind))]
    const clusterOf = new Map(data.nodes.map((n) => [n.kind, kinds.indexOf(n.kind)]))
    // 单类别放在原点；多类别围成一圈并在高度上错落，避免全挤在一个平面
    const centers = kinds.length === 1
      ? [{ x: 0, y: 0, z: 0 }]
      : kinds.map((_, k) => {
        const a = (k / kinds.length) * Math.PI * 2
        return { x: Math.cos(a) * 430, y: (k % 3 - 1) * 30, z: Math.sin(a) * 170 }
      })

    const nodes = data.nodes.map((n) => {
      const c = centers[clusterOf.get(n.kind)] || centers[0]
      const a = rnd() * Math.PI * 2, rad = 40 + rnd() * 60
      return {
        ...n,
        x: c.x + Math.cos(a) * rad, y: c.y + (rnd() - 0.5) * 70, z: c.z + Math.sin(a) * rad,
        vx: 0, vy: 0, vz: 0, pin: false,
      }
    })
    const idx = new Map(nodes.map((n) => [n.id, n]))
    const edges = data.edges.filter((e) => idx.has(e.a) && idx.has(e.b))
    const neighbors = new Map()
    for (const e of edges) {
      for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) {
        if (!neighbors.has(a)) neighbors.set(a, new Set())
        neighbors.get(a).add(b)
      }
    }
    const focusSetNow = () => {
      const sid = optsRef.current.selectedId
      return sid ? new Set([sid, ...(neighbors.get(sid) || [])]) : null
    }

    // 远景星幕：三层厚度/大小/色温各异的星点，带独立闪烁相位
    const stars = Array.from({ length: 260 }, () => {
      const a = rnd() * Math.PI * 2, b = Math.acos(2 * rnd() - 1), r = 1150 + rnd() * 600
      return {
        x: r * Math.sin(b) * Math.cos(a), y: r * Math.cos(b), z: r * Math.sin(b) * Math.sin(a),
        s: 0.7 + rnd() * 1.5, ph: rnd() * Math.PI * 2, sp: 0.35 + rnd() * 0.85,
        tone: rnd() < 0.18 ? '#ffe6c2' : rnd() < 0.36 ? '#b8d4ff' : '#dce4ff',
      }
    })

    // 每个类别由中心主云 + 4 片偏移云絮组成，叠出有明暗层次的星云而不是一块平涂圆斑
    const wisps = kinds.map((_, k) => Array.from({ length: 5 }, (_, j) => {
      const a = (j / 4) * Math.PI * 2 + k * 1.31
      const off = j === 0 ? 0 : 0.34 + rnd() * 0.26
      return {
        ox: Math.cos(a) * off, oy: (rnd() - 0.5) * 0.34,
        rad: j === 0 ? 1 : 0.6 + rnd() * 0.3,
        alpha: j === 0 ? 0.15 : 0.095 + rnd() * 0.055,
      }
    }))

    // 星云尘屑：每类 20 颗围绕云心散开的微光点，让云团有颗粒质感而不是纯色渐变
    const motes = kinds.map(() => Array.from({ length: 20 }, () => {
      const a = rnd() * Math.PI * 2, d = Math.pow(rnd(), 0.55)
      return { a, d, y: (rnd() - 0.5) * 0.5, s: 0.7 + rnd() * 1.5, al: 0.1 + rnd() * 0.3, white: rnd() < 0.22 }
    }))

    const view = { ...VIEW0 }
    let W = 0, H = 0, started = false
    let raf = 0, rafBoot = 0, lastFrame = 0, spin = 0, lastReset = optsRef.current.resetSignal
    let drag = null, hoverId = null

    const REPULSE = 5200, SPRING = 0.0065, SPRING_LEN = 82, CLUSTER = 0.0006, DAMP = 0.78

    const relax = (ticks) => {
      for (let t = 0; t < ticks; t++) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i]
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j]
            // 排斥只作用于同簇内部：簇与簇之间由各自中心锚定，跨簇排斥会把整个环向外推散
            if (clusterOf.get(a.kind) !== clusterOf.get(b.kind)) continue
            let dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z
            let d2 = dx * dx + dy * dy + dz * dz
            if (d2 < 1) { dx = rnd() - 0.5; dy = rnd() - 0.5; dz = rnd() - 0.5; d2 = 3 }
            const f = Math.min(0.05, REPULSE / d2 / Math.sqrt(d2 + 100))
            a.vx += dx * f; a.vy += dy * f; a.vz += dz * f
            b.vx -= dx * f; b.vy -= dy * f; b.vz -= dz * f
          }
          if (!a.pin) {
            const c = centers[clusterOf.get(a.kind)] || centers[0]
            a.vx -= (a.x - c.x) * CLUSTER; a.vy -= (a.y - c.y) * CLUSTER; a.vz -= (a.z - c.z) * CLUSTER
          }
        }
        for (const e of edges) {
          const a = idx.get(e.a), b = idx.get(e.b)
          // 跨类别连线只画不参与布局拉拽，否则所有簇会被共同标签拽回中心挤成一团
          if (clusterOf.get(a.kind) !== clusterOf.get(b.kind)) continue
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1
          const f = (d - SPRING_LEN) * SPRING * (e.kind === 'link' ? 2.1 : 1)
          if (!a.pin) { a.vx += dx / d * f; a.vy += dy / d * f; a.vz += dz / d * f }
          if (!b.pin) { b.vx -= dx / d * f; b.vy -= dy / d * f; b.vz -= dz / d * f }
        }
        for (const n of nodes) {
          if (n.pin) { n.vx = n.vy = n.vz = 0; continue }
          n.vx *= DAMP; n.vy *= DAMP; n.vz *= DAMP
          n.x += Math.max(-9, Math.min(9, n.vx)); n.y += Math.max(-9, Math.min(9, n.vy)); n.z += Math.max(-9, Math.min(9, n.vz))
        }
      }
    }

    const resize = () => {
      const nw = parent.clientWidth, nh = parent.clientHeight
      if (!nw || !nh) return
      W = nw; H = nh
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
    }

    const draw = () => {
      const opts = optsRef.current
      const focusSet = focusSetNow()
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // 1. 深空底 + 中央淡蓝紫光晕，四角自然压暗
      const bg = ctx.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#070b18'); bg.addColorStop(0.52, '#0c1530'); bg.addColorStop(1, '#070a17')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)
      const wash = ctx.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.46, Math.max(W, H) * 0.62)
      wash.addColorStop(0, 'rgba(74,104,220,0.16)'); wash.addColorStop(0.42, 'rgba(104,70,190,0.075)'); wash.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = wash
      ctx.fillRect(0, 0, W, H)

      const cx = W / 2, cy = H / 2

      // 2. 星幕（加色叠加，明暗有层次）
      ctx.globalCompositeOperation = 'lighter'
      for (const st of stars) {
        const p = project3(st.x, st.y, st.z, view, cx, cy)
        if (p.s <= 0) continue
        ctx.globalAlpha = (0.34 + 0.5 * Math.abs(Math.sin(st.ph + spin * st.sp))) * 0.85
        ctx.fillStyle = st.tone
        ctx.fillRect(p.sx, p.sy, st.s, st.s)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1

      // 3. 投影 + 深度排序（远→近）
      const proj = nodes.map((n) => ({ n, ...project3(n.x, n.y, n.z, view, cx, cy) })).filter((p) => p.s > 0)
      proj.sort((a, b) => b.z - a.z)
      const edgeById = new Map(proj.map((p) => [p.n.id, p]))

      // 4. 类别云团：按成员实际位置取中心，主云 + 云絮 + 尘屑叠出层次
      const members = new Map(kinds.map((k) => [k, []]))
      for (const p of proj) members.get(p.n.kind)?.push(p)
      const focusKind = focusSet && opts.selectedId ? idx.get(opts.selectedId)?.kind : null
      const clouds = []
      for (let k = 0; k < kinds.length; k++) {
        const list = members.get(kinds[k])
        if (!list?.length) continue
        let wx = 0, wy = 0, wz = 0
        for (const p of list) { wx += p.n.x; wy += p.n.y; wz += p.n.z }
        const wc = project3(wx / list.length, wy / list.length, wz / list.length, view, cx, cy)
        if (wc.s <= 0) continue
        clouds.push({ k, color: KIND_COLOR[kinds[k]] || '#8b95b0', x: wc.sx, y: wc.sy, s: wc.s, z: wc.z })
      }
      clouds.sort((a, b) => b.z - a.z)
      ctx.globalCompositeOperation = 'lighter'
      for (const c of clouds) {
        const R = 118 * c.s
        // 聚焦某个节点时：它所属类别的云团保持亮，其余类别淡出
        const ca = focusKind ? (kinds[c.k] === focusKind ? 1 : 0.2) : 1
        const core = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, R * 0.62)
        core.addColorStop(0, hexA(c.color, 0.12 * ca)); core.addColorStop(1, hexA(c.color, 0))
        ctx.fillStyle = core
        ctx.beginPath(); ctx.arc(c.x, c.y, R * 0.62, 0, Math.PI * 2); ctx.fill()
        for (const w of wisps[c.k] || []) {
          const bx = c.x + w.ox * R * 0.8, by = c.y + w.oy * R * 0.8, br = R * w.rad
          const g = ctx.createRadialGradient(bx, by, br * 0.08, bx, by, br)
          g.addColorStop(0, hexA(c.color, w.alpha * ca))
          g.addColorStop(0.55, hexA(c.color, w.alpha * 0.42 * ca))
          g.addColorStop(1, hexA(c.color, 0))
          ctx.fillStyle = g
          ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill()
        }
        for (const m of motes[c.k] || []) {
          const mx = c.x + Math.cos(m.a) * m.d * R * 1.05
          const my = c.y + (Math.sin(m.a) * m.d + m.y) * R * 0.72
          ctx.globalAlpha = m.al * ca
          ctx.fillStyle = m.white ? '#ffffff' : c.color
          ctx.beginPath(); ctx.arc(mx, my, m.s, 0, Math.PI * 2); ctx.fill()
        }
        ctx.globalAlpha = 1
      }
      ctx.globalCompositeOperation = 'source-over'

      // 5. 连线：同簇直连；跨簇画成低透明度弧线，既保留关联又不糊成一张网
      for (const e of edges) {
        const a = edgeById.get(e.a), b = edgeById.get(e.b)
        if (!a || !b) continue
        const related = focusSet && (focusSet.has(e.a) && focusSet.has(e.b))
        const cross = a.n.kind !== b.n.kind
        const depthA = Math.max(0.16, Math.min(0.78, 0.52 - (a.z + b.z) / 10000))
        ctx.strokeStyle = e.kind === 'link' ? 'rgba(126,168,255,0.85)' : 'rgba(150,170,235,0.55)'
        ctx.globalAlpha = depthA * (focusSet ? (related ? 0.95 : 0.05) : (cross ? 0.32 : 0.82))
        ctx.lineWidth = (e.kind === 'link' ? 1.6 : 0.75) * ((a.s + b.s) / 2) * (cross ? 0.85 : 1)
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy)
        if (cross) {
          const dx = b.sx - a.sx, dy = b.sy - a.sy, len = Math.hypot(dx, dy) || 1
          const bend = Math.min(46, len * 0.1) * ((e.a + e.b) % 2 ? 1 : -1)
          ctx.quadraticCurveTo((a.sx + b.sx) / 2 - dy / len * bend, (a.sy + b.sy) / 2 + dx / len * bend, b.sx, b.sy)
        } else ctx.lineTo(b.sx, b.sy)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // 6. 星球（默认只给最强的 6 个标题打标，其余靠悬停/聚焦/放大后显示；标题统一最后画并避让）
      const topLabels = new Set([...proj].sort((a, b) => (Number(b.n.strength) || 0) - (Number(a.n.strength) || 0)).slice(0, 6).map((p) => p.n.id))
      const dim = (n) => focusSet && !focusSet.has(n.id) ? 0.1 : 1
      const nodeLabels = []
      for (const p of proj) {
        const n = p.n
        const r = starRadiusFactor(n.strength) * p.s * 1.25
        const color = KIND_COLOR[n.kind] || '#8b95b0'
        const a = starBrightness(n.strength, n.layer) * dim(n)
        if (a <= 0.02) continue
        // 光晕：高光—中间—透明三段渐变，强度越高越实越大
        const haloR = r * (2.7 + 0.55 * Math.min(n.strength, 4) / 4)
        const halo = ctx.createRadialGradient(p.sx, p.sy, r * 0.25, p.sx, p.sy, haloR)
        halo.addColorStop(0, hexA(color, 0.62)); halo.addColorStop(0.5, hexA(color, 0.2)); halo.addColorStop(1, hexA(color, 0))
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = a * starHalo(n.strength) * 0.9
        ctx.fillStyle = halo
        ctx.beginPath(); ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2); ctx.fill()
        ctx.globalCompositeOperation = 'source-over'
        // 本体 + 一点左上高光，让星球有体积感
        ctx.globalAlpha = a
        ctx.fillStyle = color
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2); ctx.fill()
        if (r >= 2.4) {
          ctx.globalAlpha = a * 0.5
          ctx.fillStyle = '#fff'
          ctx.beginPath(); ctx.arc(p.sx - r * 0.3, p.sy - r * 0.3, Math.max(0.8, r * 0.3), 0, Math.PI * 2); ctx.fill()
        }
        // 强记忆：近白内核，强化「亮」
        if (n.strength >= 2) {
          ctx.globalAlpha = a * Math.min(0.9, (n.strength - 2) * 0.4 + 0.3)
          ctx.fillStyle = '#fff'
          ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(1, r * 0.36), 0, Math.PI * 2); ctx.fill()
        }
        if (n.pin) { ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 2, 0, Math.PI * 2); ctx.stroke() }
        if (opts.selectedId === n.id) {
          const pulse = 0.72 + 0.28 * Math.abs(Math.sin(spin * 1.9))
          ctx.globalAlpha = pulse
          ctx.strokeStyle = 'rgba(235,241,255,0.95)'; ctx.lineWidth = 1.6
          ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 5, 0, Math.PI * 2); ctx.stroke()
        } else if (n.id === hoverId) {
          ctx.globalAlpha = 0.8
          ctx.strokeStyle = 'rgba(235,241,255,0.75)'; ctx.lineWidth = 1.1
          ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 3, 0, Math.PI * 2); ctx.stroke()
        }
        // 标签：默认只给选中/悬停/邻接或小图显示，避免 34 个标题挤成一团；放大后再逐步显示
        const wantLabel = n.id === opts.selectedId || n.id === hoverId
          || (opts.showLabels && (focusSet ? focusSet.has(n.id) : (topLabels.has(n.id) || proj.length <= 16 || p.s > 1.2)))
        if (wantLabel && a > 0.3) {
          nodeLabels.push({
            x: p.sx, y: p.sy + r + 14, text: String(n.label || '').slice(0, 14),
            strong: n.id === opts.selectedId || n.id === hoverId,
          })
        }
        ctx.globalAlpha = 1
      }

      const taken = []
      // 7. 类别标签：贴在簇顶部的玻璃药丸，带类别色点和数量，自动避让防重叠
      if (opts.showLabels && !focusSet) {
        const labels = []
        for (const c of clouds) {
          const list = members.get(kinds[c.k]) || []
          if (!list.length) continue
          let minX = Infinity, maxX = -Infinity, minY = Infinity
          for (const p of list) { if (p.sx < minX) minX = p.sx; if (p.sx > maxX) maxX = p.sx; if (p.sy < minY) minY = p.sy }
          const kindKey = KIND_LABEL[kinds[c.k]]
          const text = `${kindKey ? tRef.current(kindKey) : kinds[c.k]} · ${list.length}`
          ctx.font = '600 12px sans-serif'
          const tw = ctx.measureText(text).width
          const w = tw + 28, h = 22
          let x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, (minX + maxX) / 2))
          let y = Math.max(18, minY - 28)
          for (let tries = 0; tries < 6; tries++) {
            const hit = labels.some((l) => Math.abs(l.x - x) < (l.w + w) / 2 + 4 && Math.abs(l.y - y) < h + 4)
            if (!hit || y > H - 18) break
            y += h + 6
          }
          labels.push({ x, y, w, text, color: c.color })
        }
        for (const l of labels) {
          ctx.globalAlpha = 0.94
          rr(ctx, l.x - l.w / 2, l.y - 11, l.w, 22, 11)
          ctx.fillStyle = 'rgba(8,13,30,0.8)'; ctx.fill()
          ctx.strokeStyle = 'rgba(126,144,220,0.38)'; ctx.lineWidth = 1; ctx.stroke()
          ctx.globalAlpha = 1
          ctx.fillStyle = l.color
          ctx.beginPath(); ctx.arc(l.x - l.w / 2 + 12, l.y, 3.5, 0, Math.PI * 2); ctx.fill()
          ctx.fillStyle = '#e6ecff'
          ctx.font = '600 12px sans-serif'; ctx.textAlign = 'left'
          ctx.fillText(l.text, l.x - l.w / 2 + 20, l.y + 4.2)
          taken.push({ x1: l.x - l.w / 2, y1: l.y - 11, x2: l.x + l.w / 2, y2: l.y + 11 })
        }
      }

      // 8. 节点标题：药丸之后绘制并按矩形避让，长标题不再互相压字
      for (const nl of nodeLabels) {
        ctx.font = `${nl.strong ? '600 12px' : '11px'} sans-serif`
        const tw = ctx.measureText(nl.text).width
        const w = tw + 8, h = 17
        let y = nl.y
        for (let tries = 0; tries < 4; tries++) {
          const box = { x1: nl.x - w / 2, y1: y - h / 2, x2: nl.x + w / 2, y2: y + h / 2 }
          const clash = taken.some((t) => !(box.x2 < t.x1 || box.x1 > t.x2 || box.y2 < t.y1 || box.y1 > t.y2))
          if (!clash) { taken.push(box); break }
          y += h + 2
        }
        ctx.globalAlpha = 1
        ctx.textAlign = 'center'
        ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(5,9,22,0.9)'
        ctx.strokeText(nl.text, nl.x, y)
        ctx.fillStyle = nl.strong ? 'rgba(242,246,255,0.98)' : 'rgba(220,229,255,0.92)'
        ctx.fillText(nl.text, nl.x, y)
      }
    }

    // 自动缩放：按当前画布尺寸把所有簇/标签收进留白内（透视按 zoom 线性缩放，先按 zoom=1 试算比例）
    const computeFit = () => {
      if (!W || !H) return 1
      const tmp = { ...VIEW0, zoom: 1 }
      let ex = 0, ey = 0
      for (const n of nodes) {
        const p = project3(n.x, n.y, n.z, tmp, W / 2, H / 2)
        if (p.s <= 0) continue
        const r = starRadiusFactor(n.strength) * p.s + 28
        ex = Math.max(ex, (Math.abs(p.sx - W / 2) + r) / Math.max(120, W / 2 - 26))
        ey = Math.max(ey, (Math.abs(p.sy - H / 2) + r) / Math.max(100, H / 2 - 26))
      }
      return Math.max(0.42, Math.min(1.35, 0.9 / Math.max(ex, ey, 0.001)))
    }

    const resetView = () => {
      view.yaw = VIEW0.yaw; view.pitch = VIEW0.pitch; view.zoom = computeFit()
    }

    const tick = (ts) => {
      raf = requestAnimationFrame(tick)
      if (optsRef.current.resetSignal !== lastReset) {
        lastReset = optsRef.current.resetSignal
        resetView()
        if (started) draw()
      }
      if (document.hidden || started !== true || optsRef.current.paused) return
      if (ts - lastFrame < 33) return // 30fps 上限
      lastFrame = ts
      if (optsRef.current.autoRotate && !drag) view.yaw += 0.0021
      spin += 0.02
      draw()
    }

    const place = () => {
      let i = 0
      for (const n of nodes) {
        const c = centers[clusterOf.get(n.kind)] || centers[0]
        const a = ((i * 2.399963) % (Math.PI * 2))
        const rad = 40 + ((i * 37) % 60)
        n.x = c.x + Math.cos(a) * rad; n.y = c.y + (((i * 53) % 70) - 35); n.z = c.z + Math.sin(a) * rad
        n.vx = n.vy = n.vz = 0
        i++
      }
    }

    // 启动三重保险：同步首绘 → rAF 校正 → RO 兜底（弹窗时序不稳，单靠 rAF 可能永不初始化）
    const boot = () => {
      resize()
      if (W > 0 && H > 0 && !started) { place(); relax(320); view.zoom = computeFit(); started = true; draw(); return }
      if (started) draw()
    }
    boot()
    if (!started) rafBoot = requestAnimationFrame(boot)
    raf = requestAnimationFrame(tick)

    const ro = new ResizeObserver(() => {
      const bw = W, bh = H
      resize()
      if (W !== bw || H !== bh) {
        if (!started && W > 0 && H > 0) { place(); relax(320); view.zoom = computeFit(); started = true }
        else if (started) {
          const dx = (W - bw) / 2, dy = (H - bh) / 2
          for (const n of nodes) { n.x += dx; n.y += dy }
        }
        draw()
      }
    })
    ro.observe(parent)

    // ---- 交互 ----
    const hit = (ev) => {
      const rect = canvas.getBoundingClientRect()
      const cx = rect.width / 2, cy = rect.height / 2
      const mx = ev.clientX - rect.left, my = ev.clientY - rect.top
      let best = null, bestZ = 1e9
      for (const n of nodes) {
        const p = project3(n.x, n.y, n.z, view, cx, cy)
        if (p.s <= 0) continue
        const r = starRadiusFactor(n.strength) * p.s * 1.25 + 4
        const d = (p.sx - mx) ** 2 + (p.sy - my) ** 2
        if (d <= r * r && p.z < bestZ) { best = n; bestZ = p.z }
      }
      return best
    }
    const onDown = (ev) => {
      const n = hit(ev)
      if (n) {
        n.pin = true
        drag = { mode: 'node', node: n, bx: n.x, by: n.y, bz: n.z, sx: ev.clientX, sy: ev.clientY, moved: false }
      } else {
        drag = { mode: 'orbit', lx: ev.clientX, ly: ev.clientY, sx: ev.clientX, sy: ev.clientY, moved: false }
      }
      canvas.style.cursor = 'grabbing'
    }
    const onMove = (ev) => {
      if (!drag) {
        const n = hit(ev)
        const id = n ? n.id : null
        if (id !== hoverId) { hoverId = id; draw() }
        canvas.style.cursor = n ? 'pointer' : 'grab'
        return
      }
      if (drag.mode === 'node') {
        const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true
        const rect = canvas.getBoundingClientRect()
        const p = project3(drag.node.x, drag.node.y, drag.node.z, view, rect.width / 2, rect.height / 2)
        if (p.s <= 0) return
        const k = 1 / Math.max(p.s, 0.25)
        const cyw = Math.cos(view.yaw), syw = Math.sin(view.yaw)
        const cp = Math.cos(view.pitch)
        // 相机平面近似：屏幕右 → 世界 (cyw,0,-syw)；屏幕下 → 世界 y 分量为主
        drag.node.x = drag.bx + dx * k * cyw
        drag.node.z = drag.bz - dx * k * syw
        drag.node.y = drag.by + dy * k / Math.max(cp, 0.4)
        relax(3)
        draw()
      } else {
        view.yaw += (ev.clientX - drag.lx) * 0.005
        view.pitch = Math.max(-1.2, Math.min(1.2, view.pitch + (ev.clientY - drag.ly) * 0.004))
        drag.lx = ev.clientX; drag.ly = ev.clientY
        if (Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) > 4) drag.moved = true
        draw()
      }
    }
    const onUp = () => {
      if (drag) {
        if (drag.mode === 'node') {
          drag.node.pin = false
          if (!drag.moved) onSelect?.(drag.node)
        }
        drag = null
      }
      canvas.style.cursor = 'grab'
    }
    const onWheel = (ev) => {
      ev.preventDefault()
      view.zoom = Math.max(0.35, Math.min(3, view.zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12)))
      draw()
    }
    const onLeave = () => {
      hoverId = null
      canvas.style.cursor = 'grab'
      if (started) draw()
    }
    const onDblClick = (ev) => {
      if (hit(ev)) return
      resetView()
      draw()
    }

    canvas.addEventListener('mousedown', onDown)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    canvas.addEventListener('wheel', onWheel, { passive: false })
    canvas.addEventListener('mouseleave', onLeave)
    canvas.addEventListener('dblclick', onDblClick)
    canvas.style.cursor = 'grab'

    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(rafBoot)
      ro.disconnect()
      canvas.removeEventListener('mousedown', onDown)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('mouseleave', onLeave)
      canvas.removeEventListener('dblclick', onDblClick)
    }
  }, [data])

  if (!data?.nodes?.length) return <div className="ml-empty ml-empty-dark">{(t || ((key) => translate(DEFAULT_LANGUAGE, key)))('graph.tooFew')}</div>
  // 内层无高度（100% 填满调用方给的 wrap）—— 踩过双层 .ml-graph-wrap 嵌套把画布卡死在 420 的坑
  // 图例与操作提示由外围面板渲染（画布只负责深空星云本身，不叠玻璃条遮挡星球）
  return (
    <div className="ml-graph-inner">
      <canvas ref={canvasRef} className="ml-graph-canvas" />
    </div>
  )
}
