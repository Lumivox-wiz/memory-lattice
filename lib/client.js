window.__ModuleLoader__.load({ id: "memory-lattice", factory: (require) => {
var __module = { exports: {} };
var __origExports = __module.exports;
(function (module, exports) {

var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.jsx
var client_exports = {};
__export(client_exports, {
  App: () => App,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);
var import_react2 = __toESM(require("react"), 1);
var import_client = require("react-dom/client");
var import_react_dom = require("react-dom");

// src/graph3d.jsx
var import_react = __toESM(require("react"), 1);

// src/starlight.js
function starBrightness(strength, layer) {
  const s = Number(strength) || 0;
  const base = Math.max(0.3, Math.min(1, 0.3 + s * 0.17));
  return layer === "stm" ? base * 0.62 : base;
}
function starHalo(strength) {
  const s = Number(strength) || 0;
  return Math.max(0.4, Math.min(1, 0.45 + Math.min(s, 4) / 4 * 0.45));
}
function starRadiusFactor(strength) {
  return 4 + Math.min(Number(strength) || 0, 5) * 2.1;
}

// src/nebula.js
var CAM_F = 900;
function project3(x, y, z, view, cx, cy) {
  const cyw = Math.cos(view.yaw), syw = Math.sin(view.yaw);
  const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
  const x1 = x * cyw - z * syw;
  const z1 = x * syw + z * cyw;
  const y1 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;
  const denom = Math.max(60, CAM_F + z2 + 420);
  const s = Math.max(1e-4, CAM_F / denom * view.zoom);
  return { sx: cx + x1 * s, sy: cy + y1 * s, s, z: z2 };
}

// src/graph3d.jsx
var import_jsx_runtime = require("react/jsx-runtime");
function hexA(hex, a) {
  const h = (hex || "#8b95b0").replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function rr(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}
var KIND_LABEL = { knowledge: "\u77E5\u8BC6", decision: "\u51B3\u7B56", mistake: "\u8E29\u5751", preference: "\u504F\u597D", goal: "\u76EE\u6807", trait: "\u7279\u8D28", event: "\u4E8B\u4EF6", fact: "\u4E8B\u5B9E" };
var KIND_COLOR = { knowledge: "#4f7dff", decision: "#2dd4a7", mistake: "#ff5d6c", preference: "#b06cff", goal: "#ffb02e", trait: "#ff6bb0", event: "#8b95b0", fact: "#22c8e6" };
var VIEW0 = { yaw: 0.55, pitch: 0.24, zoom: 1 };
function NebulaGraph({ data, onSelect, selectedId, autoRotate = true, showLabels = true, paused = false, resetSignal = 0 }) {
  const canvasRef = (0, import_react.useRef)(null);
  const optsRef = (0, import_react.useRef)({ selectedId, autoRotate, showLabels, paused, resetSignal });
  (0, import_react.useEffect)(() => {
    optsRef.current = { selectedId, autoRotate, showLabels, paused, resetSignal };
  }, [selectedId, autoRotate, showLabels, paused, resetSignal]);
  (0, import_react.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data?.nodes?.length) return;
    const parent = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    const rnd = mulberry32(1374496523);
    const kinds = [...new Set(data.nodes.map((n) => n.kind))];
    const clusterOf = new Map(data.nodes.map((n) => [n.kind, kinds.indexOf(n.kind)]));
    const centers = kinds.length === 1 ? [{ x: 0, y: 0, z: 0 }] : kinds.map((_, k) => {
      const a = k / kinds.length * Math.PI * 2;
      return { x: Math.cos(a) * 430, y: (k % 3 - 1) * 30, z: Math.sin(a) * 170 };
    });
    const nodes = data.nodes.map((n) => {
      const c = centers[clusterOf.get(n.kind)] || centers[0];
      const a = rnd() * Math.PI * 2, rad = 40 + rnd() * 60;
      return {
        ...n,
        x: c.x + Math.cos(a) * rad,
        y: c.y + (rnd() - 0.5) * 70,
        z: c.z + Math.sin(a) * rad,
        vx: 0,
        vy: 0,
        vz: 0,
        pin: false
      };
    });
    const idx = new Map(nodes.map((n) => [n.id, n]));
    const edges = data.edges.filter((e) => idx.has(e.a) && idx.has(e.b));
    const neighbors = /* @__PURE__ */ new Map();
    for (const e of edges) {
      for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) {
        if (!neighbors.has(a)) neighbors.set(a, /* @__PURE__ */ new Set());
        neighbors.get(a).add(b);
      }
    }
    const focusSetNow = () => {
      const sid = optsRef.current.selectedId;
      return sid ? /* @__PURE__ */ new Set([sid, ...neighbors.get(sid) || []]) : null;
    };
    const stars = Array.from({ length: 260 }, () => {
      const a = rnd() * Math.PI * 2, b = Math.acos(2 * rnd() - 1), r = 1150 + rnd() * 600;
      return {
        x: r * Math.sin(b) * Math.cos(a),
        y: r * Math.cos(b),
        z: r * Math.sin(b) * Math.sin(a),
        s: 0.7 + rnd() * 1.5,
        ph: rnd() * Math.PI * 2,
        sp: 0.35 + rnd() * 0.85,
        tone: rnd() < 0.18 ? "#ffe6c2" : rnd() < 0.36 ? "#b8d4ff" : "#dce4ff"
      };
    });
    const wisps = kinds.map((_, k) => Array.from({ length: 5 }, (_2, j) => {
      const a = j / 4 * Math.PI * 2 + k * 1.31;
      const off = j === 0 ? 0 : 0.34 + rnd() * 0.26;
      return {
        ox: Math.cos(a) * off,
        oy: (rnd() - 0.5) * 0.34,
        rad: j === 0 ? 1 : 0.6 + rnd() * 0.3,
        alpha: j === 0 ? 0.15 : 0.095 + rnd() * 0.055
      };
    }));
    const motes = kinds.map(() => Array.from({ length: 20 }, () => {
      const a = rnd() * Math.PI * 2, d = Math.pow(rnd(), 0.55);
      return { a, d, y: (rnd() - 0.5) * 0.5, s: 0.7 + rnd() * 1.5, al: 0.1 + rnd() * 0.3, white: rnd() < 0.22 };
    }));
    const view = { ...VIEW0 };
    let W = 0, H = 0, started = false;
    let raf = 0, rafBoot = 0, lastFrame = 0, spin = 0, lastReset = optsRef.current.resetSignal;
    let drag = null, hoverId = null;
    const REPULSE = 5200, SPRING = 65e-4, SPRING_LEN = 82, CLUSTER = 6e-4, DAMP = 0.78;
    const relax = (ticks) => {
      for (let t = 0; t < ticks; t++) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            if (clusterOf.get(a.kind) !== clusterOf.get(b.kind)) continue;
            let dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
            let d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < 1) {
              dx = rnd() - 0.5;
              dy = rnd() - 0.5;
              dz = rnd() - 0.5;
              d2 = 3;
            }
            const f = Math.min(0.05, REPULSE / d2 / Math.sqrt(d2 + 100));
            a.vx += dx * f;
            a.vy += dy * f;
            a.vz += dz * f;
            b.vx -= dx * f;
            b.vy -= dy * f;
            b.vz -= dz * f;
          }
          if (!a.pin) {
            const c = centers[clusterOf.get(a.kind)] || centers[0];
            a.vx -= (a.x - c.x) * CLUSTER;
            a.vy -= (a.y - c.y) * CLUSTER;
            a.vz -= (a.z - c.z) * CLUSTER;
          }
        }
        for (const e of edges) {
          const a = idx.get(e.a), b = idx.get(e.b);
          if (clusterOf.get(a.kind) !== clusterOf.get(b.kind)) continue;
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          const f = (d - SPRING_LEN) * SPRING * (e.kind === "link" ? 2.1 : 1);
          if (!a.pin) {
            a.vx += dx / d * f;
            a.vy += dy / d * f;
            a.vz += dz / d * f;
          }
          if (!b.pin) {
            b.vx -= dx / d * f;
            b.vy -= dy / d * f;
            b.vz -= dz / d * f;
          }
        }
        for (const n of nodes) {
          if (n.pin) {
            n.vx = n.vy = n.vz = 0;
            continue;
          }
          n.vx *= DAMP;
          n.vy *= DAMP;
          n.vz *= DAMP;
          n.x += Math.max(-9, Math.min(9, n.vx));
          n.y += Math.max(-9, Math.min(9, n.vy));
          n.z += Math.max(-9, Math.min(9, n.vz));
        }
      }
    };
    const resize = () => {
      const nw = parent.clientWidth, nh = parent.clientHeight;
      if (!nw || !nh) return;
      W = nw;
      H = nh;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };
    const draw = () => {
      const opts = optsRef.current;
      const focusSet = focusSetNow();
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#070b18");
      bg.addColorStop(0.52, "#0c1530");
      bg.addColorStop(1, "#070a17");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      const wash = ctx.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.46, Math.max(W, H) * 0.62);
      wash.addColorStop(0, "rgba(74,104,220,0.16)");
      wash.addColorStop(0.42, "rgba(104,70,190,0.075)");
      wash.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;
      ctx.globalCompositeOperation = "lighter";
      for (const st of stars) {
        const p = project3(st.x, st.y, st.z, view, cx, cy);
        if (p.s <= 0) continue;
        ctx.globalAlpha = (0.34 + 0.5 * Math.abs(Math.sin(st.ph + spin * st.sp))) * 0.85;
        ctx.fillStyle = st.tone;
        ctx.fillRect(p.sx, p.sy, st.s, st.s);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      const proj = nodes.map((n) => ({ n, ...project3(n.x, n.y, n.z, view, cx, cy) })).filter((p) => p.s > 0);
      proj.sort((a, b) => b.z - a.z);
      const edgeById = new Map(proj.map((p) => [p.n.id, p]));
      const members = new Map(kinds.map((k) => [k, []]));
      for (const p of proj) members.get(p.n.kind)?.push(p);
      const focusKind = focusSet && opts.selectedId ? idx.get(opts.selectedId)?.kind : null;
      const clouds = [];
      for (let k = 0; k < kinds.length; k++) {
        const list = members.get(kinds[k]);
        if (!list?.length) continue;
        let wx = 0, wy = 0, wz = 0;
        for (const p of list) {
          wx += p.n.x;
          wy += p.n.y;
          wz += p.n.z;
        }
        const wc = project3(wx / list.length, wy / list.length, wz / list.length, view, cx, cy);
        if (wc.s <= 0) continue;
        clouds.push({ k, color: KIND_COLOR[kinds[k]] || "#8b95b0", x: wc.sx, y: wc.sy, s: wc.s, z: wc.z });
      }
      clouds.sort((a, b) => b.z - a.z);
      ctx.globalCompositeOperation = "lighter";
      for (const c of clouds) {
        const R = 118 * c.s;
        const ca = focusKind ? kinds[c.k] === focusKind ? 1 : 0.2 : 1;
        const core = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, R * 0.62);
        core.addColorStop(0, hexA(c.color, 0.12 * ca));
        core.addColorStop(1, hexA(c.color, 0));
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R * 0.62, 0, Math.PI * 2);
        ctx.fill();
        for (const w of wisps[c.k] || []) {
          const bx = c.x + w.ox * R * 0.8, by = c.y + w.oy * R * 0.8, br = R * w.rad;
          const g = ctx.createRadialGradient(bx, by, br * 0.08, bx, by, br);
          g.addColorStop(0, hexA(c.color, w.alpha * ca));
          g.addColorStop(0.55, hexA(c.color, w.alpha * 0.42 * ca));
          g.addColorStop(1, hexA(c.color, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
        for (const m of motes[c.k] || []) {
          const mx = c.x + Math.cos(m.a) * m.d * R * 1.05;
          const my = c.y + (Math.sin(m.a) * m.d + m.y) * R * 0.72;
          ctx.globalAlpha = m.al * ca;
          ctx.fillStyle = m.white ? "#ffffff" : c.color;
          ctx.beginPath();
          ctx.arc(mx, my, m.s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = "source-over";
      for (const e of edges) {
        const a = edgeById.get(e.a), b = edgeById.get(e.b);
        if (!a || !b) continue;
        const related = focusSet && (focusSet.has(e.a) && focusSet.has(e.b));
        const cross = a.n.kind !== b.n.kind;
        const depthA = Math.max(0.16, Math.min(0.78, 0.52 - (a.z + b.z) / 1e4));
        ctx.strokeStyle = e.kind === "link" ? "rgba(126,168,255,0.85)" : "rgba(150,170,235,0.55)";
        ctx.globalAlpha = depthA * (focusSet ? related ? 0.95 : 0.05 : cross ? 0.32 : 0.82);
        ctx.lineWidth = (e.kind === "link" ? 1.6 : 0.75) * ((a.s + b.s) / 2) * (cross ? 0.85 : 1);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        if (cross) {
          const dx = b.sx - a.sx, dy = b.sy - a.sy, len = Math.hypot(dx, dy) || 1;
          const bend = Math.min(46, len * 0.1) * ((e.a + e.b) % 2 ? 1 : -1);
          ctx.quadraticCurveTo((a.sx + b.sx) / 2 - dy / len * bend, (a.sy + b.sy) / 2 + dx / len * bend, b.sx, b.sy);
        } else ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const topLabels = new Set([...proj].sort((a, b) => (Number(b.n.strength) || 0) - (Number(a.n.strength) || 0)).slice(0, 6).map((p) => p.n.id));
      const dim = (n) => focusSet && !focusSet.has(n.id) ? 0.1 : 1;
      const nodeLabels = [];
      for (const p of proj) {
        const n = p.n;
        const r = starRadiusFactor(n.strength) * p.s * 1.25;
        const color = KIND_COLOR[n.kind] || "#8b95b0";
        const a = starBrightness(n.strength, n.layer) * dim(n);
        if (a <= 0.02) continue;
        const haloR = r * (2.7 + 0.55 * Math.min(n.strength, 4) / 4);
        const halo = ctx.createRadialGradient(p.sx, p.sy, r * 0.25, p.sx, p.sy, haloR);
        halo.addColorStop(0, hexA(color, 0.62));
        halo.addColorStop(0.5, hexA(color, 0.2));
        halo.addColorStop(1, hexA(color, 0));
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a * starHalo(n.strength) * 0.9;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = a;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        if (r >= 2.4) {
          ctx.globalAlpha = a * 0.5;
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(p.sx - r * 0.3, p.sy - r * 0.3, Math.max(0.8, r * 0.3), 0, Math.PI * 2);
          ctx.fill();
        }
        if (n.strength >= 2) {
          ctx.globalAlpha = a * Math.min(0.9, (n.strength - 2) * 0.4 + 0.3);
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, Math.max(1, r * 0.36), 0, Math.PI * 2);
          ctx.fill();
        }
        if (n.pin) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + 2, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (opts.selectedId === n.id) {
          const pulse = 0.72 + 0.28 * Math.abs(Math.sin(spin * 1.9));
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = "rgba(235,241,255,0.95)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + 5, 0, Math.PI * 2);
          ctx.stroke();
        } else if (n.id === hoverId) {
          ctx.globalAlpha = 0.8;
          ctx.strokeStyle = "rgba(235,241,255,0.75)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        const wantLabel = n.id === opts.selectedId || n.id === hoverId || opts.showLabels && (focusSet ? focusSet.has(n.id) : topLabels.has(n.id) || proj.length <= 16 || p.s > 1.2);
        if (wantLabel && a > 0.3) {
          nodeLabels.push({
            x: p.sx,
            y: p.sy + r + 14,
            text: String(n.label || "").slice(0, 14),
            strong: n.id === opts.selectedId || n.id === hoverId
          });
        }
        ctx.globalAlpha = 1;
      }
      const taken = [];
      if (opts.showLabels && !focusSet) {
        const labels = [];
        for (const c of clouds) {
          const list = members.get(kinds[c.k]) || [];
          if (!list.length) continue;
          let minX = Infinity, maxX = -Infinity, minY = Infinity;
          for (const p of list) {
            if (p.sx < minX) minX = p.sx;
            if (p.sx > maxX) maxX = p.sx;
            if (p.sy < minY) minY = p.sy;
          }
          const text = `${KIND_LABEL[kinds[c.k]] || kinds[c.k]} \xB7 ${list.length}`;
          ctx.font = "600 12px sans-serif";
          const tw = ctx.measureText(text).width;
          const w = tw + 28, h = 22;
          let x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, (minX + maxX) / 2));
          let y = Math.max(18, minY - 28);
          for (let tries = 0; tries < 6; tries++) {
            const hit2 = labels.some((l) => Math.abs(l.x - x) < (l.w + w) / 2 + 4 && Math.abs(l.y - y) < h + 4);
            if (!hit2 || y > H - 18) break;
            y += h + 6;
          }
          labels.push({ x, y, w, text, color: c.color });
        }
        for (const l of labels) {
          ctx.globalAlpha = 0.94;
          rr(ctx, l.x - l.w / 2, l.y - 11, l.w, 22, 11);
          ctx.fillStyle = "rgba(8,13,30,0.8)";
          ctx.fill();
          ctx.strokeStyle = "rgba(126,144,220,0.38)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.fillStyle = l.color;
          ctx.beginPath();
          ctx.arc(l.x - l.w / 2 + 12, l.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#e6ecff";
          ctx.font = "600 12px sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(l.text, l.x - l.w / 2 + 20, l.y + 4.2);
          taken.push({ x1: l.x - l.w / 2, y1: l.y - 11, x2: l.x + l.w / 2, y2: l.y + 11 });
        }
      }
      for (const nl of nodeLabels) {
        ctx.font = `${nl.strong ? "600 12px" : "11px"} sans-serif`;
        const tw = ctx.measureText(nl.text).width;
        const w = tw + 8, h = 17;
        let y = nl.y;
        for (let tries = 0; tries < 4; tries++) {
          const box = { x1: nl.x - w / 2, y1: y - h / 2, x2: nl.x + w / 2, y2: y + h / 2 };
          const clash = taken.some((t) => !(box.x2 < t.x1 || box.x1 > t.x2 || box.y2 < t.y1 || box.y1 > t.y2));
          if (!clash) {
            taken.push(box);
            break;
          }
          y += h + 2;
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.lineJoin = "round";
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "rgba(5,9,22,0.9)";
        ctx.strokeText(nl.text, nl.x, y);
        ctx.fillStyle = nl.strong ? "rgba(242,246,255,0.98)" : "rgba(220,229,255,0.92)";
        ctx.fillText(nl.text, nl.x, y);
      }
    };
    const computeFit = () => {
      if (!W || !H) return 1;
      const tmp = { ...VIEW0, zoom: 1 };
      let ex = 0, ey = 0;
      for (const n of nodes) {
        const p = project3(n.x, n.y, n.z, tmp, W / 2, H / 2);
        if (p.s <= 0) continue;
        const r = starRadiusFactor(n.strength) * p.s + 28;
        ex = Math.max(ex, (Math.abs(p.sx - W / 2) + r) / Math.max(120, W / 2 - 26));
        ey = Math.max(ey, (Math.abs(p.sy - H / 2) + r) / Math.max(100, H / 2 - 26));
      }
      return Math.max(0.42, Math.min(1.35, 0.9 / Math.max(ex, ey, 1e-3)));
    };
    const resetView = () => {
      view.yaw = VIEW0.yaw;
      view.pitch = VIEW0.pitch;
      view.zoom = computeFit();
    };
    const tick = (ts) => {
      raf = requestAnimationFrame(tick);
      if (optsRef.current.resetSignal !== lastReset) {
        lastReset = optsRef.current.resetSignal;
        resetView();
        if (started) draw();
      }
      if (document.hidden || started !== true || optsRef.current.paused) return;
      if (ts - lastFrame < 33) return;
      lastFrame = ts;
      if (optsRef.current.autoRotate && !drag) view.yaw += 21e-4;
      spin += 0.02;
      draw();
    };
    const place = () => {
      let i = 0;
      for (const n of nodes) {
        const c = centers[clusterOf.get(n.kind)] || centers[0];
        const a = i * 2.399963 % (Math.PI * 2);
        const rad = 40 + i * 37 % 60;
        n.x = c.x + Math.cos(a) * rad;
        n.y = c.y + (i * 53 % 70 - 35);
        n.z = c.z + Math.sin(a) * rad;
        n.vx = n.vy = n.vz = 0;
        i++;
      }
    };
    const boot = () => {
      resize();
      if (W > 0 && H > 0 && !started) {
        place();
        relax(320);
        view.zoom = computeFit();
        started = true;
        draw();
        return;
      }
      if (started) draw();
    };
    boot();
    if (!started) rafBoot = requestAnimationFrame(boot);
    raf = requestAnimationFrame(tick);
    const ro = new ResizeObserver(() => {
      const bw = W, bh = H;
      resize();
      if (W !== bw || H !== bh) {
        if (!started && W > 0 && H > 0) {
          place();
          relax(320);
          view.zoom = computeFit();
          started = true;
        } else if (started) {
          const dx = (W - bw) / 2, dy = (H - bh) / 2;
          for (const n of nodes) {
            n.x += dx;
            n.y += dy;
          }
        }
        draw();
      }
    });
    ro.observe(parent);
    const hit = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width / 2, cy = rect.height / 2;
      const mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
      let best = null, bestZ = 1e9;
      for (const n of nodes) {
        const p = project3(n.x, n.y, n.z, view, cx, cy);
        if (p.s <= 0) continue;
        const r = starRadiusFactor(n.strength) * p.s * 1.25 + 4;
        const d = (p.sx - mx) ** 2 + (p.sy - my) ** 2;
        if (d <= r * r && p.z < bestZ) {
          best = n;
          bestZ = p.z;
        }
      }
      return best;
    };
    const onDown = (ev) => {
      const n = hit(ev);
      if (n) {
        n.pin = true;
        drag = { mode: "node", node: n, bx: n.x, by: n.y, bz: n.z, sx: ev.clientX, sy: ev.clientY, moved: false };
      } else {
        drag = { mode: "orbit", lx: ev.clientX, ly: ev.clientY, sx: ev.clientX, sy: ev.clientY, moved: false };
      }
      canvas.style.cursor = "grabbing";
    };
    const onMove = (ev) => {
      if (!drag) {
        const n = hit(ev);
        const id = n ? n.id : null;
        if (id !== hoverId) {
          hoverId = id;
          draw();
        }
        canvas.style.cursor = n ? "pointer" : "grab";
        return;
      }
      if (drag.mode === "node") {
        const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        const rect = canvas.getBoundingClientRect();
        const p = project3(drag.node.x, drag.node.y, drag.node.z, view, rect.width / 2, rect.height / 2);
        if (p.s <= 0) return;
        const k = 1 / Math.max(p.s, 0.25);
        const cyw = Math.cos(view.yaw), syw = Math.sin(view.yaw);
        const cp = Math.cos(view.pitch);
        drag.node.x = drag.bx + dx * k * cyw;
        drag.node.z = drag.bz - dx * k * syw;
        drag.node.y = drag.by + dy * k / Math.max(cp, 0.4);
        relax(3);
        draw();
      } else {
        view.yaw += (ev.clientX - drag.lx) * 5e-3;
        view.pitch = Math.max(-1.2, Math.min(1.2, view.pitch + (ev.clientY - drag.ly) * 4e-3));
        drag.lx = ev.clientX;
        drag.ly = ev.clientY;
        if (Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) > 4) drag.moved = true;
        draw();
      }
    };
    const onUp = () => {
      if (drag) {
        if (drag.mode === "node") {
          drag.node.pin = false;
          if (!drag.moved) onSelect?.(drag.node);
        }
        drag = null;
      }
      canvas.style.cursor = "grab";
    };
    const onWheel = (ev) => {
      ev.preventDefault();
      view.zoom = Math.max(0.35, Math.min(3, view.zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12)));
      draw();
    };
    const onLeave = () => {
      hoverId = null;
      canvas.style.cursor = "grab";
      if (started) draw();
    };
    const onDblClick = (ev) => {
      if (hit(ev)) return;
      resetView();
      draw();
    };
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("dblclick", onDblClick);
    canvas.style.cursor = "grab";
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rafBoot);
      ro.disconnect();
      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("mouseleave", onLeave);
      canvas.removeEventListener("dblclick", onDblClick);
    };
  }, [data]);
  if (!data?.nodes?.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ml-empty ml-empty-dark", children: "\u8BB0\u5FC6\u8FD8\u592A\u5C11\uFF0C\u753B\u4E0D\u51FA\u661F\u4E91 \u2014\u2014 \u804A\u51E0\u8F6E\u5929\u518D\u6765\u3002" });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ml-graph-inner", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", { ref: canvasRef, className: "ml-graph-canvas" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ml-graph-legend", children: [
      Object.entries(KIND_COLOR).map(([k, c]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { background: c } }),
        KIND_LABEL[k] || k
      ] }, k)),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ml-dim", children: "\u62D6\u7A7A\u767D\u65CB\u8F6C \xB7 \u62D6\u8282\u70B9\u6574\u7406 \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 \u5355\u51FB\u805A\u7126" })
    ] })
  ] });
}

// src/group.js
var KIND_ORDER = ["knowledge", "decision", "mistake", "preference", "goal", "trait", "event", "fact"];
function groupByKind(items) {
  const map = /* @__PURE__ */ new Map();
  for (const m of items) {
    const k = m.kind || "unknown";
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(m);
  }
  const rank = (k) => {
    const i = KIND_ORDER.indexOf(k);
    return i < 0 ? KIND_ORDER.length : i;
  };
  return [...map.entries()].sort((a, b) => rank(a[0]) - rank(b[0]));
}

// src/pager.js
function createPager() {
  let offset = 0;
  return {
    /** 本次请求用的 offset：append 沿用当前值，否则归零重查第一页。 */
    requestOffset(append) {
      if (!append) offset = 0;
      return offset;
    },
    /** 请求成功后按实际返回条数推进。 */
    advance(count) {
      offset += Math.max(0, Number(count) || 0);
      return offset;
    },
    get offset() {
      return offset;
    }
  };
}

// src/curve.js
function curveScale(pts) {
  const vals = (pts || []).map((p) => Number(p?.avg_strength) || 0);
  const maxS = Math.max(2, ...vals);
  return { minS: 0, maxS };
}
function curveY(s, maxS, H, PAD) {
  const m = Math.max(1e-9, Number(maxS) || 2);
  const v = Math.max(0, Math.min(m, Number(s) || 0));
  return H - PAD - v / m * (H - PAD * 2);
}

// src/client.jsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var PLUGIN_ID = "memory-lattice";
var API = "/memory-lattice/api";
var CSS = `
.ml-root { color: var(--dsw-alias-label-primary, #1f2937); font-size: 13px; }
.ml-root, .ml-root *, .ml-root *::before, .ml-root *::after { box-sizing: border-box; }
.ml-tabs { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 12px; }
.ml-tab { border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: transparent; color: inherit;
  border-radius: 8px; padding: 5px 12px; font-size: 12px; cursor: pointer; }
.ml-tab.ml-on { background: var(--dsw-alias-accent, #2563eb) !important; color: #fff !important; border-color: transparent; }
.ml-pane { display: flex; flex-direction: column; gap: 10px; }
.ml-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; }
.ml-stat { text-align: center; background: linear-gradient(145deg, var(--dsw-alias-bg-layer-1, #fff), var(--dsw-alias-bg-base, #f4f6fb));
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 12px; padding: 10px 4px;
  font: inherit; color: inherit; transition: transform .15s ease, box-shadow .15s ease; }
.ml-stat-btn { cursor: pointer; }
.ml-stat-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(30,50,120,.1);
  border-color: var(--dsw-alias-accent, #2563eb); }
.ml-stat-btn:focus-visible { outline: 2px solid var(--dsw-alias-accent, #2563eb); outline-offset: 2px; }
.ml-stat b { display: block; font-size: 20px; line-height: 1.3; }
.ml-stat span { font-size: 11px; opacity: .65; }
.ml-panel { background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 10px; padding: 12px 14px; }
.ml-panel-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; font-weight: 600; }
.ml-bars { display: flex; flex-direction: column; gap: 6px; }
.ml-bar-row { display: grid; grid-template-columns: 84px 1fr 32px; align-items: center; gap: 8px; font-size: 12px; }
.ml-bar { height: 12px; background: var(--dsw-alias-bg-base, #f3f4f6); border-radius: 6px; overflow: hidden; }
.ml-bar i { display: block; height: 100%; border-radius: 6px; transition: width .3s; }
.ml-curve { display: block; width: 100%; max-width: 640px; height: auto; }
.ml-curve-legend { display: flex; flex-wrap: wrap; gap: 12px; font-size: 11px; margin: 2px 0 4px;
  color: var(--dsw-alias-label-secondary, #6b7280); }
.ml-curve-legend span { display: inline-flex; align-items: center; gap: 5px; }
.ml-curve-legend i { display: inline-block; width: 18px; height: 0; border-top: 2px solid var(--dsw-alias-accent, #2563eb); }
.ml-curve-legend i.ml-theory { border-top: 1.5px dashed #9ca3af; }
.ml-filter { display: flex; gap: 6px; flex-wrap: wrap; }
.ml-filter input[type=text], .ml-filter input:not([type]) { flex: 1; min-width: 140px; padding: 6px 10px;
  border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2, #d1d5db);
  background: var(--dsw-alias-bg-base, #f9fafb); color: inherit; font-size: 12px; }
.ml-filter select { padding: 5px 6px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2, #d1d5db);
  background: var(--dsw-alias-bg-base, #f9fafb); color: inherit; font-size: 12px; }
.ml-card { background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 10px; padding: 8px 12px; transition: border-color .15s, box-shadow .15s; }
.ml-card:hover { border-color: var(--dsw-alias-accent, #2563eb); box-shadow: 0 3px 14px rgba(30,50,120,.08); }
.ml-card[data-status=pending] { border-left: 3px solid #F59E0B; }
.ml-card[data-status=sleeping] { border-left: 3px solid #6B7280; }
.ml-card[data-status=sleeping] .ml-card-title { opacity: .65; }
.ml-card[data-status=rejected] { border-left: 3px solid #9CA3AF; }
.ml-card[data-status=rejected] .ml-card-title { opacity: .55; }
.ml-card[data-status=deleted] { border-left: 3px solid #9CA3AF; }
.ml-card[data-status=deleted] .ml-card-title { opacity: .6; }
.ml-card-head { display: flex; align-items: center; gap: 8px; cursor: pointer; width: 100%; border: none; background: transparent;
  color: inherit; font: inherit; padding: 0; text-align: left; }
.ml-card-head:focus-visible, .ml-snap:focus-visible { outline: 2px solid var(--dsw-alias-accent, #2563eb); outline-offset: 2px; }
.ml-card-title { flex: 1; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ml-kind-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.ml-kind-group { display: flex; flex-direction: column; gap: 8px; }
.ml-kind-group-head { display: flex; align-items: center; gap: 8px; padding-bottom: 6px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb); font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b7280); }
.ml-kind-group-head b { font-size: 13px; color: var(--dsw-alias-label-primary, #111827); }
.ml-card-meta { display: flex; gap: 4px; flex: none; }
.ml-chip { font-size: 10px; font-style: normal; padding: 1px 7px; border-radius: 999px;
  background: rgba(127,127,127,.14); color: var(--dsw-alias-label-secondary, #555); }
.ml-chip-stm { background: rgba(6,182,212,.15); color: #0891b2; }
.ml-chip-pending { background: rgba(245,158,11,.18); color: #b45309; }
.ml-chip-sleeping { background: rgba(107,114,128,.18); }
.ml-card-body { margin-top: 8px; border-top: 1px dashed var(--dsw-alias-border-l1, #e5e7eb); padding-top: 8px; }
.ml-body { white-space: pre-wrap; word-break: break-word; font: inherit; font-size: 12px; margin: 0 0 6px;
  max-height: 220px; overflow: auto; }
.ml-tags { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px; }
.ml-tag { font-size: 10px; padding: 1px 7px; border-radius: 999px; background: rgba(59,130,246,.12); color: var(--dsw-alias-accent, #2563eb); }
.ml-card-actions { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.ml-card-actions button, .ml-panel-head button, .ml-filter button, .ml-actions button, .ml-node-card button, .ml-modal-head button {
  border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: transparent; color: inherit;
  border-radius: 7px; padding: 4px 10px; font-size: 11px; cursor: pointer; }
.ml-card-actions button:hover, .ml-panel-head button:hover, .ml-filter button:hover { opacity: .8; }
.ml-danger { color: #dc2626 !important; border-color: rgba(220,38,38,.4) !important; }
.ml-primary { background: var(--dsw-alias-accent, #2563eb) !important; color: #fff !important; }
.ml-empty { text-align: center; padding: 26px 10px; opacity: .55; font-size: 12px; }
.ml-hint { font-size: 11px; opacity: .6; background: var(--dsw-alias-bg-base, #f9fafb);
  border-radius: 8px; padding: 7px 10px; }
.ml-hint button { margin-left: 8px; border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: transparent; color: inherit;
  border-radius: 7px; padding: 2px 8px; font-size: 11px; cursor: pointer; }
.ml-hint button:hover { opacity: .8; }
.ml-conn-error { font-size: 12px; color: #dc2626; background: rgba(220,38,38,.08);
  border: 1px solid rgba(220,38,38,.35); border-radius: 8px; padding: 10px 12px;
  display: flex; gap: 10px; align-items: center; justify-content: space-between; }
.ml-conn-error button { flex: none; border: 1px solid rgba(220,38,38,.45); background: transparent;
  color: inherit; border-radius: 7px; padding: 4px 10px; font-size: 11px; cursor: pointer; }
.ml-dim { opacity: .5; font-size: 11px; margin-left: auto; }
.ml-md { background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 10px; padding: 12px 16px; line-height: 1.65; font-size: 12.5px; }
.ml-md .ml-h { font-weight: 700; margin: 10px 0 4px; }
.ml-md .ml-h:first-child { margin-top: 0; }
.ml-md .ml-h2, .ml-md .ml-h3 { font-size: 13px; border-left: 3px solid var(--dsw-alias-accent, #2563eb); padding-left: 8px; }
.ml-md ul { margin: 4px 0; padding-left: 18px; }
.ml-timeline { display: flex; flex-direction: column; gap: 6px; }
.ml-snap { display: flex; flex-direction: column; gap: 2px; background: var(--dsw-alias-bg-layer-1, #fff);
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 8px; padding: 8px 12px; cursor: pointer; font-size: 12px;
  width: 100%; color: inherit; font-family: inherit; text-align: left; }
.ml-snap:hover { border-color: var(--dsw-alias-accent, #2563eb); }
.ml-snap span { opacity: .6; font-size: 11px; }
.ml-snap-view { border-color: var(--dsw-alias-accent, #2563eb); }
.ml-graph-wrap { position: relative; min-height: 320px; height: 420px; background: var(--dsw-alias-bg-layer-1, #fff);
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 12px; overflow: hidden; }
.ml-graph-inner { position: relative; width: 100%; height: 100%; }
.ml-graph-wrap canvas { display: block; width: 100%; height: 100%; }
/* \u661F\u4E91\u7248\uFF1A\u6DF1\u7A7A\u5E95\u8272\u56FA\u5B9A\uFF08\u753B\u5E03\u81EA\u5DF1\u753B\u80CC\u666F\uFF09\uFF0C\u73BB\u7483\u56FE\u4F8B */
.ml-graph-nebula { background: #0a0f1f; border-color: rgba(120,140,220,.25); }
.ml-graph-legend { position: absolute; left: 12px; bottom: 10px; display: flex; gap: 10px; flex-wrap: wrap;
  align-items: center; font-size: 11px; pointer-events: none; color: #b8c3e8;
  background: rgba(10,16,34,.62); backdrop-filter: blur(6px); padding: 5px 12px; border-radius: 8px;
  border: 1px solid rgba(120,140,220,.22); }
.ml-graph-legend i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px;
  box-shadow: 0 0 6px currentColor; }
.ml-node-card { position: absolute; top: 12px; right: 12px; width: min(280px, 72%);
  display: flex; flex-direction: column; gap: 8px;
  background: rgba(10,16,34,.82); backdrop-filter: blur(10px); border: 1px solid rgba(120,140,220,.3);
  border-radius: 12px; padding: 12px 14px; font-size: 12px; color: #dbe3ff;
  box-shadow: 0 8px 30px rgba(0,0,0,.5); }
.ml-node-card-head { display: flex; align-items: flex-start; gap: 8px; }
.ml-node-card-head b { flex: 1; line-height: 1.4; word-break: break-word; font-size: 13px; }
.ml-node-card-head button { flex: none; color: #dbe3ff !important; border-color: rgba(120,140,220,.4) !important;
  background: transparent !important; width: 22px; height: 22px; padding: 0; line-height: 1; border-radius: 6px; }
.ml-node-card-chips { display: flex; flex-wrap: wrap; gap: 5px; }
/* \u6DF1\u8272\u4FE1\u606F\u5361\u91CC\u7684 chip \u6837\u5F0F\uFF1A\u5FC5\u987B\u9650\u5B9A\u5728 .ml-node-card \u4E0B\uFF0C\u907F\u514D\u8986\u76D6\u6D45\u8272\u754C\u9762\u7684\u72B6\u6001 chip */
.ml-node-card .ml-chip { font-size: 10px; padding: 1px 8px; border-radius: 999px; border: 1px solid rgba(150,165,220,.35);
  background: transparent; color: #b9c4ee; font-style: normal; white-space: nowrap; }
.ml-node-card-row { display: flex; align-items: center; gap: 8px; }
.ml-node-card-row > span { opacity: .7; flex: none; }
.ml-node-card-row .ml-bar { flex: 1; height: 6px; border-radius: 999px; background: rgba(255,255,255,.12); overflow: hidden; }
.ml-node-card-row .ml-bar i { display: block; height: 100%; border-radius: 999px; }
.ml-node-card-row b { flex: none; font-variant-numeric: tabular-nums; }
.ml-node-card-tags { font-size: 11px; opacity: .7; word-break: break-word; line-height: 1.5; }
.ml-node-card-meta { display: flex; flex-wrap: wrap; gap: 10px; font-size: 10px; opacity: .55; }
.ml-graph-tools { display: flex; gap: 6px; }
.ml-graph-tools button { border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: transparent; color: inherit;
  border-radius: 7px; padding: 4px 10px; font-size: 11px; cursor: pointer; }
.ml-graph-tools button:hover { opacity: .85; }
.ml-graph-tools .ml-tgl-on { background: var(--dsw-alias-accent, #2563eb) !important; color: #fff !important; border-color: transparent !important; }
.ml-empty-dark { color: #8b95b0; }
.ml-patrol { white-space: pre-wrap; word-break: break-word; font: 11px/1.6 ui-monospace, monospace; margin: 8px 0 0;
  max-height: 320px; overflow: auto; background: var(--dsw-alias-bg-base, #f9fafb); border-radius: 8px; padding: 10px 12px;
  color: var(--dsw-alias-label-secondary, #555); }
.ml-recycle-head { display: flex; gap: 8px; align-items: flex-start; flex-wrap: wrap; }
.ml-recycle-head .ml-hint { flex: 1 1 280px; }
.ml-recycle-head button { flex: none; border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: transparent;
  color: inherit; border-radius: 7px; padding: 5px 10px; font-size: 11px; cursor: pointer; }
.ml-recycle-head button:hover { opacity: .8; }
.ml-working-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0;
  border-bottom: 1px dashed var(--dsw-alias-border-l1, #e5e7eb); font-size: 12px; }
.ml-working-main { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; }
.ml-working-main .ml-chip { flex: none; }
.ml-working-row:last-child { border-bottom: none; }
.ml-working-row button { border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: transparent; color: inherit;
  border-radius: 7px; padding: 3px 10px; font-size: 11px; cursor: pointer; }
/* \u591C\u5DE1\u961F\u5217 */
.ml-q-sec { font-size: 11px; font-weight: 600; opacity: .7; margin: 10px 0 4px; }
.ml-q-row { display: flex; align-items: center; gap: 8px; padding: 4px 0; font-size: 12px;
  border-bottom: 1px dashed var(--dsw-alias-border-l1, #e5e7eb); }
.ml-q-row:last-child { border-bottom: none; }
.ml-q-id { opacity: .5; font-variant-numeric: tabular-nums; flex: none; }
.ml-q-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ml-q-meta { opacity: .55; font-size: 11px; flex: none; }
.ml-q-actions { display: flex; gap: 5px; flex: none; align-items: center; }
.ml-q-actions button { border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: transparent; color: inherit;
  border-radius: 7px; padding: 3px 9px; font-size: 11px; cursor: pointer; }
.ml-q-actions button:hover { opacity: .8; }
.ml-q-tag { width: 90px; padding: 3px 8px; border-radius: 7px; font-size: 11px; color: inherit;
  border: 1px solid var(--dsw-alias-border-l2, #d1d5db); background: var(--dsw-alias-bg-base, #f9fafb); }
.ml-diff { font-size: 11.5px; margin: 6px 0 10px; padding: 8px 10px; border-radius: 8px;
  background: var(--dsw-alias-bg-base, #f9fafb); }
.ml-diff-add { color: #0f7b3f; }
.ml-diff-del { color: #b42318; }
.ml-field { display: flex; flex-direction: column; gap: 3px; margin-bottom: 10px; max-width: 560px; }
.ml-field > span { font-size: 12px; font-weight: 500; }
.ml-field input, .ml-field select { padding: 6px 10px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2, #d1d5db);
  background: var(--dsw-alias-bg-base, #f9fafb); color: inherit; font-size: 12px; }
.ml-field small { opacity: .6; font-size: 11px; line-height: 1.45; }
.ml-field-check { flex-direction: row; align-items: flex-start; gap: 4px 8px; flex-wrap: wrap; max-width: none; }
.ml-field-check input { margin-top: 2px; flex: none; }
.ml-field-check > span { white-space: nowrap; flex: none; }
.ml-field-check small { margin-left: 22px; flex: 0 0 calc(100% - 22px); min-width: 0; }
.ml-actions { margin-top: 10px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ml-config .ml-cfg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 0 18px; align-items: start; }
.ml-config .ml-field, .ml-config .ml-import { max-width: none; }
.ml-config .ml-import { margin-bottom: 10px; }
.ml-config .ml-import + .ml-import { padding-top: 10px; border-top: 1px dashed var(--dsw-alias-border-l1, #e5e7eb); }
.ml-cfg-sec { background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 12px; padding: 12px 14px 4px; }
.ml-sec-title { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
  font-size: 13px; font-weight: 600; margin-bottom: 10px; padding-bottom: 6px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb); }
.ml-sec-title .ml-dim { font-weight: 400; }
.ml-panel summary { cursor: pointer; font-weight: 600; }
.ml-span-2 { grid-column: 1 / -1; }
.ml-save-bar { position: sticky; bottom: -1px; z-index: 5; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 10px 12px; background: var(--dsw-alias-bg-base, #f9fafb);
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 10px; box-shadow: 0 -4px 14px rgba(15,23,42,.06); }
.ml-save-bar .ml-actions { margin-top: 0; }
.ml-note-err { color: #dc2626; font-size: 11.5px; }
.ml-note-ok { color: #0f7b3f; font-size: 11.5px; }
button:disabled { opacity: .5; cursor: not-allowed; }
/* \u4FDD\u7559\u7B56\u7565\uFF1A\u6309\u7C7B\u578B\u7684\u300C\u671F\u9650 + \u6761\u6570\u300D\u53CC\u5217\u8F93\u5165\uFF08\u66FF\u4EE3 "kind:days" \u624B\u5199\u5B57\u7B26\u4E32\uFF09 */
.ml-retention-head { display: grid; grid-template-columns: 68px 1fr 1fr; gap: 6px; font-size: 11px; opacity: .55; padding: 0 8px; }
.ml-retention-head span:not(:first-child) { text-align: right; }
.ml-retention-grid { display: flex; flex-direction: column; gap: 5px; width: 100%; }
.ml-retention-cell { display: grid; grid-template-columns: 68px 1fr 1fr; align-items: center; gap: 6px;
  padding: 4px 8px; font-size: 12px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, #fff); }
.ml-retention-kind { opacity: .8; }
.ml-retention-cell input { width: 100%; min-width: 0; padding: 3px 6px; font-size: 12px; text-align: right;
  border: 1px solid var(--dsw-alias-border-l2, #d1d5db); border-radius: 6px;
  background: var(--dsw-alias-bg-base, #f9fafb); color: inherit; }
.ml-retention-core { opacity: .6; }
.ml-retention-core em { grid-column: 2 / 4; font-style: normal; font-size: 11px; text-align: right; }
/* \u5BFC\u5165 / \u8FC1\u79FB */
.ml-import-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 4px 0; }
.ml-import-row input[type="file"] { font-size: 12px; max-width: 100%; }
.ml-import-row select, .ml-import-row input[type="text"], .ml-import-row input[type="password"], .ml-import-row input:not([type]) {
  font-size: 12px; padding: 5px 8px; border-radius: 7px; max-width: 100%;
  border: 1px solid var(--dsw-alias-border-l2, #d1d5db);
  background: var(--dsw-alias-bg-layer-1, #fff); color: inherit; }
.ml-q-tag-form { display: flex; gap: 5px; align-items: center; margin: 0; }
.ml-q-tag-form .ml-q-tag { width: 118px; }
.ml-import-preview { border: 1px dashed var(--dsw-alias-border-l2, #d1d5db); border-radius: 8px;
  padding: 8px 10px; margin: 6px 0; font-size: 12px; display: flex; flex-direction: column; gap: 4px; }
.ml-toast { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 99999;
  background: rgba(15,20,40,.85); backdrop-filter: blur(8px); color: #e7ecff;
  padding: 8px 18px; border-radius: 999px; font-size: 12px; box-shadow: 0 4px 16px rgba(0,0,0,.35);
  border: 1px solid rgba(120,140,220,.3); }
.ml-sidebar-btn { font-size: 15px; line-height: 1; border: none; background: transparent; cursor: pointer; opacity: .75; padding: 4px; }
.ml-sidebar-btn:hover { opacity: 1; }
/* \u4FA7\u680F footer \u6309\u94AE\uFF1A\u6574\u884C\u5BBD + \u56FE\u6807 + \u6587\u5B57\uFF08footerActions \u5BB9\u5668\u9700\u8981 :has() \u6491\u884C\uFF0C\u5426\u5219\u88AB\u88C1\u5207\uFF09 */
[class*="footerActions"]:has(.ml-footer-btn), :has(> .ml-footer-btn) { width: 100%; }
[class*="footerActions"]:has(.ml-footer-btn) { flex-wrap: wrap; }
.ml-footer-btn { display: flex; align-items: center; gap: 9px; width: 100%; flex: 0 0 auto; min-width: 0;
  padding: 7px 10px; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.14));
  background: var(--dsw-alias-bg-layer-1, rgba(255,255,255,.04)); color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit; font-size: 13.5px; line-height: 18px; border-radius: 8px; cursor: pointer; text-align: left; }
.ml-footer-btn:hover { background: var(--dsw-alias-bg-layer-1, rgba(255,255,255,.06)); color: var(--dsw-alias-label-primary, #111); }
.ml-footer-btn:active { transform: translateY(.5px); }
.ml-footer-ico { display: inline-flex; flex: none; width: 18px; height: 18px; align-items: center; justify-content: center; font-size: 14px; }
.ml-footer-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ml-modal-mask { position: fixed; inset: 0; background: rgba(8,10,22,.45); backdrop-filter: blur(6px); z-index: 9998;
  display: flex; align-items: flex-start; justify-content: center; padding: 48px 16px 16px; }
.ml-modal { width: min(860px, 96vw); max-height: 86vh; display: flex; flex-direction: column;
  background: var(--dsw-alias-bg-base, #f9fafb); border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 16px; box-shadow: 0 18px 60px rgba(0,0,0,.35); overflow: hidden; }
.ml-modal-head { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px;
  font-weight: 600; border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb); background: var(--dsw-alias-bg-layer-1, #fff); }
.ml-modal-head button { border: none; background: transparent; font-size: 18px; cursor: pointer; color: inherit; }
.ml-modal-body { padding: 14px 16px; overflow: auto; }
.ml-about-hero { display: flex; gap: 14px; align-items: flex-start; padding: 16px;
  background: linear-gradient(135deg, var(--dsw-alias-bg-layer-1, #fff), var(--dsw-alias-bg-base, #f4f6fb));
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 14px; }
.ml-about-logo { width: 44px; height: 44px; border-radius: 12px; flex: none; display: flex; align-items: center;
  justify-content: center; font-size: 24px; background: rgba(59,130,246,.12); }
.ml-about-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ml-about-title b { font-size: 16px; }
.ml-about-hero p { margin: 6px 0 0; font-size: 12px; line-height: 1.65; color: var(--dsw-alias-label-secondary, #4b5563); }
.ml-about-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
.ml-about-card { background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 10px; padding: 12px 14px; }
.ml-about-card b { display: block; font-size: 12.5px; margin-bottom: 4px; }
.ml-about-card span { display: block; font-size: 11.5px; line-height: 1.6; opacity: .7; }
.ml-about-list { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.75; color: var(--dsw-alias-label-secondary, #4b5563); }
.ml-about-list li + li { margin-top: 4px; }
.ml-about-path { word-break: break-all; font-family: ui-monospace, monospace; font-size: 11px; padding: 1px 5px;
  border-radius: 5px; background: var(--dsw-alias-bg-base, #f3f4f6); }
.ml-about-meta { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; font-size: 11.5px;
  color: var(--dsw-alias-label-secondary, #6b7280); padding: 10px 14px; }
.ml-about-meta a { color: var(--dsw-alias-accent, #2563eb); text-decoration: none; }
.ml-about-meta a:hover { text-decoration: underline; }
/* \u5F39\u7A97\u5185\u753B\u5E03\u7528\u7EDD\u5BF9\u5B9A\u4F4D\u94FA\u6EE1 header \u4EE5\u4E0B\u533A\u57DF \u2014\u2014 \u4E0D\u4F9D\u8D56 vh/flex \u7684\u53C2\u4E0E\u8BA1\u7B97\uFF0C\u4E0D\u53EF\u80FD\u7B97\u77EE */
.ml-graph-modal-bg .ml-modal-head, .ml-modal-graph .ml-modal-head { background: #0a0f1f; color: #dbe3ff; border-color: rgba(120,140,220,.25); }
.ml-modal-graph { position: relative; width: min(1200px, 94vw); height: 86vh; background: #0a0f1f; border-color: rgba(120,140,220,.3); }
.ml-graph-full { position: absolute; top: 45px; left: 0; right: 0; bottom: 0;
  height: auto !important; min-height: 0 !important; border: none; border-top: 1px solid rgba(120,140,220,.25); border-radius: 0; }
`;
var sessionToken = "";
var sessionPromise = null;
async function ensureSession(reset = false) {
  if (reset) sessionToken = "";
  if (sessionToken) return sessionToken;
  if (!sessionPromise) {
    const once = () => fetch(API + "/session", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).then((r) => r.json()).then((d) => d && d.token ? String(d.token) : "").catch(() => "");
    sessionPromise = once().then((t) => t ? t : new Promise((r) => setTimeout(r, 300)).then(once)).then((t) => sessionToken = t || "").finally(() => {
      sessionPromise = null;
    });
  }
  return sessionPromise;
}
async function api(path, opts = {}) {
  const token = await ensureSession();
  const send = (t) => fetch(API + path, {
    credentials: "same-origin",
    ...opts,
    headers: { "Content-Type": "application/json", ...t ? { "X-ML-Token": t } : {} },
    body: opts.body !== void 0 ? JSON.stringify(opts.body) : void 0
  });
  let res;
  try {
    res = await send(token);
    if (res.status === 401) res = await send(await ensureSession(true));
  } catch (e) {
    return { ok: false, error: "\u65E0\u6CD5\u8FDE\u63A5\u672C\u5730\u670D\u52A1\uFF08" + (e && e.message ? e.message : "\u7F51\u7EDC\u9519\u8BEF") + "\uFF09" };
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = { ok: false, error: "HTTP " + res.status };
  }
  if (!res.ok && data && !data.error) data.error = "HTTP " + res.status;
  return data;
}
var KIND_LABEL2 = { knowledge: "\u77E5\u8BC6", decision: "\u51B3\u7B56", mistake: "\u8E29\u5751", preference: "\u504F\u597D", goal: "\u76EE\u6807", trait: "\u7279\u8D28", event: "\u4E8B\u4EF6", fact: "\u4E8B\u5B9E" };
var KIND_COLOR2 = { knowledge: "#3B82F6", decision: "#10B981", mistake: "#EF4444", preference: "#A855F7", goal: "#F59E0B", trait: "#EC4899", event: "#6B7280", fact: "#06B6D4" };
var STATUS_LABEL = { active: "\u751F\u6548", pending: "\u5F85\u5BA1", sleeping: "\u6C89\u7761", rejected: "\u5DF2\u9A73\u56DE", deleted: "\u56DE\u6536\u7AD9", restore: "\u6062\u590D" };
var LAYER_LABEL = { ltm: "\u957F\u671F", stm: "\u77ED\u671F" };
var SOURCE_LABEL = { manual: "\u4EBA\u5DE5\u624B\u5199", agent: "\u52A9\u624B\u5199\u5165", auto: "\u81EA\u52A8\u6355\u83B7", "auto-fallback": "\u81EA\u52A8\u6355\u83B7\xB7\u964D\u7EA7", promotion: "\u77ED\u671F\u664B\u5347", migration: "\u65E7\u5E93\u8FC1\u79FB", import: "\u5BFC\u5165" };
var fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return String(iso).slice(0, 10);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
var reviewRangeSince = (range) => {
  const now = Date.now();
  if (range === "today") {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }
  if (range === "7d") return new Date(now - 7 * 864e5).toISOString();
  if (range === "30d") return new Date(now - 30 * 864e5).toISOString();
  return "";
};
var LIST_SORTS = [
  ["updated_desc", "\u6700\u8FD1\u66F4\u65B0"],
  ["created_desc", "\u6700\u65B0\u521B\u5EFA"],
  ["created_asc", "\u6700\u65E9\u521B\u5EFA\uFF08\u7B49\u5F85\u6700\u4E45\uFF09"],
  ["updated_asc", "\u6700\u65E9\u66F4\u65B0"],
  ["strength_desc", "\u5F3A\u5EA6\u7531\u9AD8\u5230\u4F4E"],
  ["strength_asc", "\u5F3A\u5EA6\u7531\u4F4E\u5230\u9AD8"]
];
function NodeInfoCard({ node, neighbors, onClose }) {
  if (!node) return null;
  const color = KIND_COLOR2[node.kind] || "#6B7280";
  const st = Number(node.strength) || 0;
  const stPct = Math.max(4, Math.min(100, st / 4 * 100));
  const barColor = st >= 2 ? "#10B981" : st >= 0.6 ? "#F59E0B" : "#EF4444";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card", style: { borderColor: color + "66" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { style: { color }, children: node.title || node.label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: onClose, "aria-label": "\u5173\u95ED\u4FE1\u606F\u5361", children: "\xD7" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-chips", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", style: { color, borderColor: color + "66" }, children: KIND_LABEL2[node.kind] || node.kind }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", children: LAYER_LABEL[node.layer] || node.layer }),
      node.status && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", children: STATUS_LABEL[node.status] || node.status }),
      node.source && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", children: SOURCE_LABEL[node.source] || node.source })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5F3A\u5EA6" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-bar", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { width: stPct + "%", background: barColor } }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: st.toFixed(2) })
    ] }),
    node.tags && node.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-node-card-tags", children: node.tags.map((t) => "#" + t).join(" ") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-meta", children: [
      node.created_at ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        "\u521B\u5EFA ",
        fmtDate(node.created_at)
      ] }) : null,
      neighbors > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        "\u5173\u8054 ",
        neighbors,
        " \u6761"
      ] }) : null,
      node.id != null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        "#",
        node.id
      ] }) : null
    ] })
  ] });
}
function mdToHtml(md) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = String(md || "").split("\n");
  const out = [];
  let inList = false;
  const closeList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      closeList();
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      closeList();
      out.push(`<div class="ml-h ml-h${h[1].length}">${esc(h[2])}</div>`);
      continue;
    }
    const li = /^[-*]\s+(.*)$/.exec(line);
    if (li) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${esc(li[1]).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</li>`);
      continue;
    }
    closeList();
    out.push(`<div class="ml-p">${esc(line).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</div>`);
  }
  closeList();
  return out.join("");
}
function CurveChart({ curve }) {
  const W = 560, H = 180, PAD = 40;
  const pts = (curve || []).filter((c) => c.weeks_ago >= 0 && c.n > 0).slice(0, 5);
  if (!pts.length) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: "\u8FD8\u6CA1\u6709\u53EF\u753B\u7684\u66F2\u7EBF \u2014\u2014 \u957F\u671F\u8BB0\u5FC6\u79EF\u7D2F\u540E\u518D\u770B\u3002" });
  const maxW = Math.max(...pts.map((p) => p.weeks_ago), 4);
  const { maxS } = curveScale(pts);
  const x = (w) => PAD + w / maxW * (W - PAD * 2);
  const y = (s) => curveY(s, maxS, H, PAD);
  const actual = pts.map((p, i) => `${i ? "L" : "M"}${x(p.weeks_ago).toFixed(1)},${y(p.avg_strength).toFixed(1)}`).join(" ");
  const theory = [];
  for (let d = 0; d <= maxW * 7; d += 2) {
    const s = Math.exp(-d / 2.5);
    theory.push(`${theory.length ? "L" : "M"}${x(d / 7).toFixed(1)},${y(s).toFixed(1)}`);
  }
  const midS = maxS / 2;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-curve-legend", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
        "\u5B9E\u9645\u5E73\u5747\u5F3A\u5EA6"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "ml-theory" }),
        "\u7406\u8BBA\u4FDD\u7559\u7387\uFF08\u540C\u8F74\u6309\u6700\u5927\u5F3A\u5EA6\u7F29\u653E\uFF09"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: `0 0 ${W} ${H}`, className: "ml-curve", role: "img", "aria-label": "\u9057\u5FD8\u66F2\u7EBF\uFF1A\u5B9E\u9645\u5E73\u5747\u5F3A\u5EA6\u4E0E\u7406\u8BBA\u4FDD\u7559\u7387", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: PAD, y1: H - PAD, x2: W - PAD, y2: H - PAD, stroke: "var(--dsw-alias-border-l1, #ddd)" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: PAD, y1: PAD, x2: PAD, y2: H - PAD, stroke: "var(--dsw-alias-border-l1, #ddd)" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: PAD, y1: y(midS), x2: W - PAD, y2: y(midS), stroke: "var(--dsw-alias-border-l1, #ddd)", strokeDasharray: "2 4" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: theory.join(" "), fill: "none", strokeDasharray: "4 3", stroke: "var(--dsw-alias-border-l2, #aaa)", strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: actual, fill: "none", stroke: "var(--dsw-alias-accent, #2563eb)", strokeWidth: "2" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { x: PAD - 8, y: PAD + 4, fontSize: "10", textAnchor: "end", fill: "var(--dsw-alias-label-secondary, #888)", children: Number(maxS.toFixed(1)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { x: PAD - 8, y: y(midS) + 4, fontSize: "9", textAnchor: "end", fill: "var(--dsw-alias-label-secondary, #888)", children: Number(midS.toFixed(1)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { x: PAD - 8, y: H - PAD + 4, fontSize: "10", textAnchor: "end", fill: "var(--dsw-alias-label-secondary, #888)", children: "0" }),
      pts.map((p, i) => {
        const first = i === 0;
        const last = !first && i === pts.length - 1 && p.weeks_ago >= maxW;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: x(p.weeks_ago), cy: y(p.avg_strength), r: "3.5", fill: "var(--dsw-alias-accent, #2563eb)" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("text", { x: x(p.weeks_ago), y: H - 8, fontSize: "10", textAnchor: "middle", fill: "var(--dsw-alias-label-secondary, #888)", children: [
            p.weeks_ago,
            "\u5468\u524D"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "text",
            {
              x: x(p.weeks_ago) + (first ? 6 : last ? -6 : 0),
              y: y(p.avg_strength) - 8,
              fontSize: "10",
              textAnchor: first ? "start" : last ? "end" : "middle",
              fill: "var(--dsw-alias-label-primary, #333)",
              children: p.avg_strength
            }
          )
        ] }, p.weeks_ago);
      })
    ] })
  ] });
}
function MemoryCard({ m, onAct, selectable, onPurge }) {
  const [open, setOpen] = (0, import_react2.useState)(false);
  const kindColor = KIND_COLOR2[m.kind] || "#6B7280";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card", "data-layer": m.layer, "data-status": m.status, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-card-head", "aria-expanded": open, onClick: () => setOpen(!open), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-dot", style: { background: kindColor }, title: KIND_LABEL2[m.kind] || m.kind }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-card-title", title: m.title, children: m.title }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-card-meta", children: [
        m.layer === "stm" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-stm", children: "\u77ED\u671F" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("em", { className: "ml-chip", title: "\u5F3A\u5EA6 " + m.strength, children: [
          "\u5F3A\u5EA6 ",
          Number(m.strength).toFixed(2)
        ] }),
        m.status !== "active" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-" + m.status, children: STATUS_LABEL[m.status] || m.status })
      ] })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card-body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { className: "ml-body", children: m.body }),
      !!m.tags?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-tags", children: m.tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-tag", children: t }, t)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card-actions", children: [
        m.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("approve", m), children: "\u901A\u8FC7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("reject", m), children: "\u9A73\u56DE" })
        ] }),
        m.status === "active" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("reinforce", m), children: "\u5F3A\u5316" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("sleep", m), children: "\u6C89\u7761" })
        ] }),
        m.status === "sleeping" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("awaken", m), children: "\u5524\u9192" }),
        m.status !== "deleted" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: () => {
          if (!window.confirm("\u79FB\u5230\u56DE\u6536\u7AD9\uFF1F\u5220\u9664\u540E\u4ECD\u53EF\u5728\u300C\u56DE\u6536\u7AD9\u300D\u91CC\u6062\u590D\u3002")) return;
          onAct("delete", m);
        }, children: "\u5220\u9664" }),
        m.status === "deleted" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("restore", m), children: "\u6062\u590D" }),
        m.status === "deleted" && onPurge && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: () => {
          if (!window.confirm("\u5F7B\u5E95\u5220\u9664\u8FD9\u6761\u8BB0\u5FC6\uFF1F\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\u3002")) return;
          onPurge(m);
        }, children: "\u5F7B\u5E95\u5220\u9664" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-dim", children: [
          "#",
          m.id,
          " \xB7 ",
          LAYER_LABEL[m.layer],
          " \xB7 ",
          KIND_LABEL2[m.kind] || m.kind,
          " \xB7 ",
          SOURCE_LABEL[m.source] || m.source || "\u2014",
          " \xB7 \u590D\u4E60 ",
          m.review_count,
          " \u6B21 \xB7 \u547D\u4E2D ",
          m.hits,
          m.status === "deleted" && m.deleted_at ? ` \xB7 \u5220\u9664\u4E8E ${String(m.deleted_at).slice(0, 16).replace("T", " ")}` : ""
        ] })
      ] })
    ] })
  ] });
}
function diffLines(oldText, newText) {
  const norm = (t) => String(t || "").split("\n").map((s) => s.trim()).filter((s) => s && !/^#\s/.test(s));
  const a = norm(oldText), b = norm(newText);
  const setA = new Set(a), setB = new Set(b);
  return { added: b.filter((l) => !setA.has(l)), removed: a.filter((l) => !setB.has(l)) };
}
function App({ t }) {
  const [tab, setTab] = (0, import_react2.useState)("overview");
  const [recycleItems, setRecycleItems] = (0, import_react2.useState)([]);
  const [graphFull, setGraphFull] = (0, import_react2.useState)(false);
  const [autoRotate, setAutoRotate] = (0, import_react2.useState)(true);
  const [showLabels, setShowLabels] = (0, import_react2.useState)(true);
  const [graphReset, setGraphReset] = (0, import_react2.useState)(0);
  const [ov, setOv] = (0, import_react2.useState)(null);
  const [items, setItems] = (0, import_react2.useState)([]);
  const [itemsTotal, setItemsTotal] = (0, import_react2.useState)(0);
  const [reviewItems, setReviewItems] = (0, import_react2.useState)([]);
  const [reviewTotal, setReviewTotal] = (0, import_react2.useState)(0);
  const [recycleTotal, setRecycleTotal] = (0, import_react2.useState)(0);
  const [filter, setFilter] = (0, import_react2.useState)({ layer: "", status: "", kind: "", q: "", sort: "updated_desc" });
  const [listQDraft, setListQDraft] = (0, import_react2.useState)("");
  const [reviewFilter, setReviewFilter] = (0, import_react2.useState)({ layer: "", kind: "", q: "", source: "", sort: "updated_desc", range: "" });
  const [qDraft, setQdraft] = (0, import_react2.useState)("");
  const [reviewGroup, setReviewGroup] = (0, import_react2.useState)("kind");
  const [graphData, setGraphData] = (0, import_react2.useState)(null);
  const [persona, setPersona] = (0, import_react2.useState)(null);
  const [patrol, setPatrol] = (0, import_react2.useState)(null);
  const [patrolOpen, setPatrolOpen] = (0, import_react2.useState)(false);
  const [queue, setQueue] = (0, import_react2.useState)(null);
  const [queueOpen, setQueueOpen] = (0, import_react2.useState)(false);
  const [working, setWorking] = (0, import_react2.useState)([]);
  const [selectedNode, setSelectedNode] = (0, import_react2.useState)(null);
  const [cfg, setCfg] = (0, import_react2.useState)(null);
  const [pluginInfo, setPluginInfo] = (0, import_react2.useState)(null);
  const [connError, setConnError] = (0, import_react2.useState)("");
  const [paneError, setPaneError] = (0, import_react2.useState)("");
  const [toast, setToast] = (0, import_react2.useState)("");
  const toastTimer = (0, import_react2.useRef)(null);
  const say = (0, import_react2.useCallback)((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3e3);
  }, []);
  (0, import_react2.useEffect)(() => () => clearTimeout(toastTimer.current), []);
  (0, import_react2.useEffect)(() => {
    if (!graphFull) return;
    const onKey = (e) => {
      if (e.key === "Escape") setGraphFull(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [graphFull]);
  const loadFail = (0, import_react2.useCallback)((d) => {
    if (!d?.ok) setPaneError(String(d?.error || "\u672A\u77E5\u9519\u8BEF"));
    return !!d?.ok;
  }, []);
  const loadOverview = (0, import_react2.useCallback)(() => api("/overview").then((d) => {
    if (d.ok) {
      setOv(d);
      setConnError("");
    } else setConnError(d.error || "\u672A\u77E5\u9519\u8BEF");
  }), []);
  const loadPatrol = (0, import_react2.useCallback)(() => api("/patrol").then((d) => loadFail(d) && setPatrol(d)), [loadFail]);
  const loadWorking = (0, import_react2.useCallback)(() => api("/working").then((d) => loadFail(d) && setWorking(d.items || [])), [loadFail]);
  const loadQueue = (0, import_react2.useCallback)(() => api("/patrol/queue").then((d) => loadFail(d) && setQueue(d)), [loadFail]);
  const patrolAct = async (action, payload) => {
    if (action === "delete" && !window.confirm("\u79FB\u5230\u56DE\u6536\u7AD9\uFF1F\u5220\u9664\u540E\u4ECD\u53EF\u5728\u300C\u56DE\u6536\u7AD9\u300D\u91CC\u6062\u590D\u3002")) return;
    const r = await api("/patrol/action", { method: "POST", body: { action, ...payload } });
    say(r.ok ? "\u5DF2\u5904\u7406" : "\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
    loadQueue();
    loadOverview();
    loadPatrol();
    loadWorking();
  };
  const listPager = (0, import_react2.useRef)(createPager());
  const reviewPager = (0, import_react2.useRef)(createPager());
  const recyclePager = (0, import_react2.useRef)(createPager());
  const listSeq = (0, import_react2.useRef)(0);
  const reviewSeq = (0, import_react2.useRef)(0);
  const recycleSeq = (0, import_react2.useRef)(0);
  const loadList = (0, import_react2.useCallback)((append = false) => {
    const seq = ++listSeq.current;
    const p = new URLSearchParams(Object.entries(filter).filter(([, v]) => v));
    p.set("offset", String(listPager.current.requestOffset(append)));
    api("/list?" + p).then((d) => {
      if (seq !== listSeq.current) return;
      if (!loadFail(d)) return;
      setPaneError("");
      listPager.current.advance(d.items.length);
      setItemsTotal(d.total ?? d.items.length);
      setItems((prev) => append ? [...prev, ...d.items] : d.items);
    });
  }, [filter, loadFail]);
  const loadReview = (0, import_react2.useCallback)((append = false) => {
    const seq = ++reviewSeq.current;
    const p = new URLSearchParams();
    p.set("status", "pending");
    p.set("offset", String(reviewPager.current.requestOffset(append)));
    for (const k of ["layer", "kind", "q", "source", "sort"]) {
      if (reviewFilter[k]) p.set(k, reviewFilter[k]);
    }
    const since = reviewRangeSince(reviewFilter.range);
    if (since) p.set("since", since);
    api("/list?" + p).then((d) => {
      if (seq !== reviewSeq.current) return;
      if (!loadFail(d)) return;
      setPaneError("");
      reviewPager.current.advance(d.items.length);
      setReviewTotal(d.total ?? d.items.length);
      setReviewItems((prev) => append ? [...prev, ...d.items] : d.items);
    });
  }, [reviewFilter, loadFail]);
  const loadGraph = (0, import_react2.useCallback)(() => api("/graph").then((d) => loadFail(d) && setGraphData(d)), [loadFail]);
  const loadPersona = (0, import_react2.useCallback)(() => api("/persona").then((d) => loadFail(d) && setPersona(d)), [loadFail]);
  const loadCfg = (0, import_react2.useCallback)(() => api("/config").then((d) => loadFail(d) && setCfg(d)), [loadFail]);
  const loadPluginInfo = (0, import_react2.useCallback)(() => api("/plugin-info").then((d) => loadFail(d) && setPluginInfo(d)), [loadFail]);
  const loadRecycle = (0, import_react2.useCallback)((append = false) => {
    const seq = ++recycleSeq.current;
    const offset = recyclePager.current.requestOffset(append);
    api(`/list?status=deleted&limit=200&offset=${offset}`).then((d) => {
      if (seq !== recycleSeq.current) return;
      if (!loadFail(d)) return;
      setPaneError("");
      recyclePager.current.advance((d.items || []).length);
      setRecycleTotal(d.total ?? (d.items || []).length);
      setRecycleItems((prev) => append ? [...prev, ...d.items || []] : d.items || []);
    });
  }, [loadFail]);
  (0, import_react2.useEffect)(() => {
    loadOverview();
  }, [loadOverview]);
  (0, import_react2.useEffect)(() => {
    if (tab === "overview") {
      loadOverview();
      loadPatrol();
      loadWorking();
    }
  }, [tab, loadOverview, loadPatrol, loadWorking]);
  (0, import_react2.useEffect)(() => {
    if (tab === "list") loadList();
  }, [tab, loadList]);
  (0, import_react2.useEffect)(() => {
    if (tab === "review") loadReview();
  }, [tab, loadReview]);
  (0, import_react2.useEffect)(() => {
    if (tab !== "list") return;
    const t2 = setTimeout(() => {
      const q = listQDraft.trim();
      setFilter((f) => f.q === q ? f : { ...f, q });
    }, 250);
    return () => clearTimeout(t2);
  }, [listQDraft, tab]);
  (0, import_react2.useEffect)(() => {
    if (tab !== "review") return;
    const t2 = setTimeout(() => {
      const q = qDraft.trim();
      setReviewFilter((f) => f.q === q ? f : { ...f, q });
    }, 250);
    return () => clearTimeout(t2);
  }, [qDraft, tab]);
  (0, import_react2.useEffect)(() => {
    if (tab === "graph") loadGraph();
  }, [tab, loadGraph]);
  (0, import_react2.useEffect)(() => {
    if (tab === "persona") loadPersona();
  }, [tab, loadPersona]);
  (0, import_react2.useEffect)(() => {
    if (tab === "config") loadCfg();
  }, [tab, loadCfg]);
  (0, import_react2.useEffect)(() => {
    if (tab === "recycle") loadRecycle();
  }, [tab, loadRecycle]);
  (0, import_react2.useEffect)(() => {
    if (tab === "about") loadPluginInfo();
  }, [tab, loadPluginInfo]);
  const act = async (action, m) => {
    if (action === "reinforce") return onReinforce(m);
    const r = await api("/audit", { method: "POST", body: { id: m.id, action } });
    say(r.ok ? `#${m.id} ${STATUS_LABEL[action] || action}\u5B8C\u6210` : `\u64CD\u4F5C\u5931\u8D25\uFF1A${r.error || "\u672A\u77E5\u9519\u8BEF"}`);
    loadList();
    loadReview();
    loadOverview();
    loadRecycle();
  };
  const onReinforce = async (m) => {
    const r = await api("/reinforce", { method: "POST", body: { id: m.id, quality: 5 } });
    say(r.ok ? `#${m.id} \u5DF2\u5F3A\u5316` : `\u5F3A\u5316\u5931\u8D25\uFF1A${r.error || "\u672A\u77E5\u9519\u8BEF"}`);
    loadList();
    loadReview();
    loadOverview();
  };
  const purgeOne = async (m) => {
    const r = await api("/purge", { method: "POST", body: { id: m.id } });
    say(r.ok ? `#${m.id} \u5DF2\u5F7B\u5E95\u5220\u9664` : `\u5F7B\u5E95\u5220\u9664\u5931\u8D25\uFF1A${r.error || "\u672A\u77E5\u9519\u8BEF"}`);
    loadRecycle();
    loadOverview();
  };
  const purgeAllRecycle = async () => {
    if (!window.confirm("\u5F7B\u5E95\u5220\u9664\u56DE\u6536\u7AD9\u91CC\u7684\u5168\u90E8\u8BB0\u5FC6\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002")) return;
    const r = await api("/purge", { method: "POST", body: { all: true, confirm: "PURGE" } });
    say(r.ok ? `\u5DF2\u6E05\u7A7A\u56DE\u6536\u7AD9\uFF08${r.purged} \u6761\uFF09` : `\u6E05\u7A7A\u56DE\u6536\u7AD9\u5931\u8D25\uFF1A${r.error || "\u672A\u77E5\u9519\u8BEF"}`);
    loadRecycle();
    loadOverview();
  };
  const runSweep = async () => {
    const r = await api("/sweep", { method: "POST", body: {} });
    say(r.ok ? `\u6E05\u626B\u5B8C\u6210\uFF1A\u8870\u51CF ${r.stats.decayed} \xB7 \u6C89\u7761 ${r.stats.slept} \xB7 \u664B\u5347 ${r.stats.promoted} \xB7 \u6DD8\u6C70 ${r.stats.expired}` : "\u6E05\u626B\u5931\u8D25\uFF1A" + r.error);
    loadOverview();
  };
  const synthesize = async () => {
    say("\u6B63\u5728\u5408\u6210\u4EBA\u683C\u753B\u50CF\u2026");
    const r = await api("/persona/synthesize", { method: "POST", body: {} });
    say(r.ok ? `\u753B\u50CF v${r.id} \u5DF2\u751F\u6210\uFF08${r.mode === "llm" ? "\u6A21\u578B\u5408\u6210" : "\u672C\u5730\u805A\u5408\u515C\u5E95"}\uFF09${r.note ? " \xB7 " + r.note : ""}` : "\u5408\u6210\u5931\u8D25\uFF1A" + r.error);
    loadPersona();
  };
  const saveCfg = async (patch) => {
    const r = await api("/config", { method: "POST", body: { patch } });
    say(r.ok ? "\u914D\u7F6E\u5DF2\u4FDD\u5B58" : "\u4FDD\u5B58\u5931\u8D25\uFF1A" + r.error);
    loadCfg();
  };
  const pendingCount = ov?.totals?.pending ?? 0;
  const recycleCount = ov?.totals?.deleted ?? 0;
  const jumpList = (patch) => {
    setListQDraft("");
    setFilter({ layer: "", status: "", kind: "", q: "", sort: "updated_desc", ...patch });
    setTab("list");
  };
  const listFilterActive = !!(filter.q || filter.layer || filter.status || filter.kind || filter.sort !== "updated_desc");
  const clearList = () => {
    setListQDraft("");
    setFilter({ layer: "", status: "", kind: "", q: "", sort: "updated_desc" });
  };
  const applyListQuery = () => setFilter((f) => ({ ...f, q: listQDraft.trim() }));
  const reviewFilterActive = !!(reviewFilter.q || reviewFilter.layer || reviewFilter.kind || reviewFilter.source || reviewFilter.range || reviewFilter.sort !== "updated_desc");
  const clearReview = () => {
    setQdraft("");
    setReviewGroup("kind");
    setReviewFilter({ layer: "", kind: "", q: "", source: "", sort: "updated_desc", range: "" });
  };
  const applyReviewQuery = () => setReviewFilter((f) => ({ ...f, q: qDraft.trim() }));
  const TABS = [
    ["overview", "\u6982\u89C8"],
    ["list", "\u8BB0\u5FC6"],
    ["review", `\u5BA1\u6838${pendingCount ? ` (${pendingCount})` : ""}`],
    ["persona", "\u4EBA\u683C"],
    ["graph", "\u4E91\u56FE"],
    ["config", "\u914D\u7F6E"],
    ["recycle", `\u56DE\u6536\u7AD9${recycleCount ? ` (${recycleCount})` : ""}`],
    ["about", "\u5173\u4E8E"]
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-tabs", children: TABS.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-tab" + (tab === id ? " ml-on" : ""), onClick: () => setTab(id), children: label }, id)) }),
    !!connError && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-conn-error", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        "\u8FDE\u63A5\u8BB0\u5FC6\u5E93\u5931\u8D25\uFF1A",
        connError,
        "\u3002\u8FD9\u4E0D\u4EE3\u8868\u8BB0\u5FC6\u4E3A\u7A7A \u2014\u2014 \u6570\u636E\u8FD8\u5728\uFF0C\u53EA\u662F\u9762\u677F\u6CA1\u8FDE\u4E0A\u672C\u5730\u670D\u52A1\uFF1B\u8BF7\u91CD\u542F DSH \u540E\u91CD\u8BD5\u3002"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: loadOverview, children: "\u91CD\u8BD5" })
    ] }),
    !!paneError && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-conn-error", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        "\u5F53\u524D\u9875\u52A0\u8F7D\u5931\u8D25\uFF1A",
        paneError,
        "\u3002\u6570\u636E\u8FD8\u5728\uFF0C\u53EF\u91CD\u8BD5\u3002"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => {
        setPaneError("");
        if (tab === "list") loadList();
        else if (tab === "review") loadReview();
        else if (tab === "graph") loadGraph();
        else if (tab === "persona") loadPersona();
        else if (tab === "config") loadCfg();
        else if (tab === "recycle") loadRecycle();
        else if (tab === "about") loadPluginInfo();
        else {
          loadOverview();
          loadPatrol();
          loadWorking();
        }
      }, children: "\u91CD\u8BD5" })
    ] }),
    tab === "overview" && ov && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-stats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: "\u67E5\u770B\u957F\u671F\u8BB0\u5FC6", onClick: () => jumpList({ layer: "ltm", status: "active" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.totals.ltmActive }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u957F\u671F\u8BB0\u5FC6" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: "\u67E5\u770B\u77ED\u671F\u8BB0\u5FC6", onClick: () => jumpList({ layer: "stm", status: "active" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.totals.stmActive }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u77ED\u671F\u8BB0\u5FC6" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: "\u53BB\u5BA1\u6838\u4E2D\u5FC3", onClick: () => setTab("review"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.totals.pending }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5F85\u5BA1\u6838" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.due }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5F85\u590D\u4E60\uFF08\u5230\u671F\uFF09" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: "\u67E5\u770B\u6C89\u7761\u8BB0\u5FC6", onClick: () => jumpList({ status: "sleeping" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.totals.sleeping }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u6C89\u7761\u4E2D" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u8BB0\u5FC6\u5F3A\u5EA6\u5206\u5E03\uFF08\u957F\u671F\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: runSweep, children: "\u7ACB\u5373\u6E05\u626B" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-bars", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-bar-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5F3A (\u22652)" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-bar", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { width: pct(ov.strengthBuckets.high, ov.totals.ltmActive), background: "#10B981" } }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.strengthBuckets.high })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-bar-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u4E2D (0.6\u20132)" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-bar", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { width: pct(ov.strengthBuckets.mid, ov.totals.ltmActive), background: "#F59E0B" } }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.strengthBuckets.mid })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-bar-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5F31 (<0.6)" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-bar", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { width: pct(ov.strengthBuckets.low, ov.totals.ltmActive), background: "#EF4444" } }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: ov.strengthBuckets.low })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-panel-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u9057\u5FD8\u66F2\u7EBF\uFF08\u8FD1 30 \u5929\u5B9E\u9645\u5F3A\u5EA6\uFF09" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CurveChart, { curve: ov.curve })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "\u591C\u5DE1 \xB7 ",
            patrol?.latest?.day || "\u8FD8\u6CA1\u6709\u62A5\u544A"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-graph-tools", children: [
            patrol?.latest && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => setPatrolOpen(!patrolOpen), children: patrolOpen ? "\u6536\u8D77" : "\u67E5\u770B\u62A5\u544A" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
              if (!queueOpen) loadQueue();
              setQueueOpen(!queueOpen);
            }, children: queueOpen ? "\u6536\u8D77\u961F\u5217" : "\u5904\u7406\u961F\u5217" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
              const r = await api("/patrol", { method: "POST", body: {} });
              say(r.ok ? "\u591C\u5DE1\u5B8C\u6210\uFF1A" + r.summary : "\u591C\u5DE1\u5931\u8D25");
              loadPatrol();
              loadOverview();
              if (queueOpen) loadQueue();
            }, children: "\u7ACB\u5373\u591C\u5DE1" })
          ] })
        ] }),
        patrol?.latest ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint", children: patrol.latest.summary }),
          patrolOpen && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { className: "ml-patrol", children: patrol.content })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: "\u6BCF\u5929 18 \u70B9\u540E\u81EA\u52A8\u751F\u6210\uFF08\u4E5F\u53EF\u4EE5\u70B9\u300C\u7ACB\u5373\u591C\u5DE1\u300D\uFF09" })
      ] }),
      queueOpen && queue && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "\u591C\u5DE1\u961F\u5217 \xB7 \u53EF\u76F4\u63A5\u5904\u7406",
            queue.truncated ? `\uFF08\u53EA\u626B\u6700\u8FD1 ${queue.scanLimit} \u6761\uFF09` : ""
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: loadQueue, children: "\u5237\u65B0" })
        ] }),
        !queue.neverHit.length && !queue.dups.length && !queue.conflicts.length && !queue.fading.length && !queue.unclassified.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: "\u961F\u5217\u662F\u7A7A\u7684 \u2713" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          !!queue.neverHit.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-sec", children: [
              "\u4E45\u672A\u547D\u4E2D\uFF08",
              queue.neverHit.length,
              "\uFF09\xB7 \u6CA1\u88AB\u7528\u8FC7\u7684\u8BB0\u5FC6"
            ] }),
            queue.neverHit.map((it) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                "#",
                it.id
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", title: it.title, children: it.title }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("strengthen", { ids: [it.id] }), children: "\u7559\u7528\xB7\u5F3A\u5316" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: () => patrolAct("delete", { ids: [it.id] }), children: "\u5220\u9664" })
              ] })
            ] }, it.id))
          ] }),
          !!queue.dups.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-sec", children: [
              "\u7591\u4F3C\u91CD\u590D\uFF08",
              queue.dups.length,
              " \u5BF9\uFF09\xB7 \u9009\u4E00\u6761\u4FDD\u7559\uFF0C\u53E6\u4E00\u6761\u5F52\u6863"
            ] }),
            queue.dups.map((p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-title", title: `#${p.a.id} ${p.a.title} \u2194 #${p.b.id} ${p.b.title}`, children: [
                "#",
                p.a.id,
                " ",
                p.a.title,
                " \u2194 #",
                p.b.id,
                " ",
                p.b.title
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("merge", { keep: p.a.id, ids: [p.a.id, p.b.id] }), children: "\u4FDD\u7559 A" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("merge", { keep: p.b.id, ids: [p.a.id, p.b.id] }), children: "\u4FDD\u7559 B" })
              ] })
            ] }, p.a.id + "-" + p.b.id))
          ] }),
          !!queue.conflicts.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-sec", children: [
              "\u77DB\u76FE\u5019\u9009\uFF08",
              queue.conflicts.length,
              " \u5BF9\uFF09\xB7 \u53E3\u5F84\u76F8\u53CD\uFF0C\u9009\u4E00\u6761\u7559\u4E0B"
            ] }),
            queue.conflicts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-title", title: `#${p.a.id} ${p.a.title} \u2194 #${p.b.id} ${p.b.title}`, children: [
                "#",
                p.a.id,
                " ",
                p.a.title,
                " \u2194 #",
                p.b.id,
                " ",
                p.b.title
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("delete", { ids: [p.b.id] }), children: "\u5220 B" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("delete", { ids: [p.a.id] }), children: "\u5220 A" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("sleep", { ids: [p.a.id, p.b.id] }), children: "\u90FD\u5148\u7761" })
              ] })
            ] }, p.a.id + "-" + p.b.id))
          ] }),
          !!queue.fading.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-sec", children: [
              "\u5C06\u88AB\u9057\u5FD8\uFF08",
              queue.fading.length,
              "\uFF09\xB7 \u5F3A\u5EA6\u4F4E\uFF0C\u5FEB\u8981\u6C89\u7761"
            ] }),
            queue.fading.map((it) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                "#",
                it.id
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", title: it.title, children: it.title }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("strengthen", { ids: [it.id] }), children: "\u5F3A\u5316" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("sleep", { ids: [it.id] }), children: "\u4EFB\u5B83\u7761" })
              ] })
            ] }, it.id))
          ] }),
          !!queue.unclassified.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-sec", children: [
              "\u672A\u5F52\u7C7B\uFF08",
              queue.unclassified.length,
              "\uFF09\xB7 \u8865\u4E2A\u6807\u7B7E\u5C31\u80FD\u8FDB\u4E91\u56FE"
            ] }),
            queue.unclassified.map((it) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                "#",
                it.id
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", title: it.title, children: it.title }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("form", { className: "ml-q-tag-form", onSubmit: (e) => {
                e.preventDefault();
                const v = String(new FormData(e.currentTarget).get("tag") || "").trim();
                if (v) patrolAct("tag", { ids: [it.id], tag: v });
              }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { className: "ml-q-tag", name: "tag", placeholder: "\u8F93\u5165\u6807\u7B7E\u540E\u56DE\u8F66", "aria-label": "\u7ED9 #" + it.id + " \u6DFB\u52A0\u6807\u7B7E" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "submit", children: "\u6DFB\u52A0" })
              ] }) })
            ] }, it.id))
          ] })
        ] })
      ] }),
      !!working.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-panel-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5F85\u529E / \u627F\u8BFA\uFF08\u5DE5\u4F5C\u8BB0\u5FC6\uFF09" }) }),
        working.map((w) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-working-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-working-main", children: [
            w.suggested ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-pending", children: "\u5EFA\u8BAE" }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", children: w.kind === "promise" ? "\u627F\u8BFA" : "\u5F85\u529E" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: w.text })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-actions", children: w.suggested ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
              const r = await api("/working", { method: "POST", body: { action: "confirm", id: w.id } });
              say(r.ok ? "\u5DF2\u4FDD\u7559" : "\u64CD\u4F5C\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
              loadWorking();
            }, children: "\u4FDD\u7559" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: async () => {
              const r = await api("/working", { method: "POST", body: { action: "drop", id: w.id } });
              say(r.ok ? "\u5DF2\u5FFD\u7565" : "\u64CD\u4F5C\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
              loadWorking();
            }, children: "\u5FFD\u7565" })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
            const r = await api("/working", { method: "POST", body: { action: "complete", text: w.text } });
            say(r.ok ? "\u5DF2\u6807\u8BB0\u5B8C\u6210" : "\u64CD\u4F5C\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
            loadWorking();
          }, children: "\u5B8C\u6210" }) })
        ] }, w.id))
      ] })
    ] }),
    tab === "list" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-filter", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            placeholder: "\u641C\u7D22\u6807\u9898\u6216\u6B63\u6587\u2026",
            "aria-label": "\u641C\u7D22\u8BB0\u5FC6",
            value: listQDraft,
            onChange: (e) => setListQDraft(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") applyListQuery();
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u6309\u5C42\u6B21\u7B5B\u9009", value: filter.layer, onChange: (e) => setFilter({ ...filter, layer: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u5168\u90E8\u5C42\u6B21" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "ltm", children: "\u957F\u671F" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "stm", children: "\u77ED\u671F" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u6309\u72B6\u6001\u7B5B\u9009", value: filter.status, onChange: (e) => setFilter({ ...filter, status: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u5168\u90E8\uFF08\u4E0D\u542B\u56DE\u6536\u7AD9\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "active", children: "\u751F\u6548" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "pending", children: "\u5F85\u5BA1" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "sleeping", children: "\u6C89\u7761" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "rejected", children: "\u5DF2\u9A73\u56DE" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u6309\u7C7B\u578B\u7B5B\u9009", value: filter.kind, onChange: (e) => setFilter({ ...filter, kind: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u5168\u90E8\u7C7B\u578B" }),
          Object.entries(KIND_LABEL2).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: v }, k))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("select", { "aria-label": "\u6392\u5E8F\u65B9\u5F0F", value: filter.sort, onChange: (e) => setFilter({ ...filter, sort: e.target.value }), children: LIST_SORTS.map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: label }, k)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: applyListQuery, children: "\u67E5\u8BE2" }),
        listFilterActive && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: clearList, children: "\u6E05\u9664\u7B5B\u9009" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-dim", children: [
          listFilterActive ? "\u7B5B\u9009\u540E " : "",
          "\u5171 ",
          itemsTotal,
          " \u6761\u8BB0\u5FC6"
        ] })
      ] }),
      items.length ? items.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, selectable: true, onAct: (a, mm) => a === "reinforce" ? onReinforce(mm) : act(a, mm) }, m.id)) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: listFilterActive ? "\u6CA1\u6709\u5339\u914D\u7B5B\u9009\u6761\u4EF6\u7684\u8BB0\u5FC6" : "\u8BB0\u5FC6\u5E93\u662F\u7A7A\u7684" }),
      itemsTotal > items.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-hint", children: [
        "\u663E\u793A ",
        items.length,
        " / \u5171 ",
        itemsTotal,
        " \u6761\uFF08\u5DF2\u622A\u65AD\uFF09",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => loadList(true), children: "\u52A0\u8F7D\u66F4\u591A" })
      ] })
    ] }),
    tab === "recycle" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-recycle-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint", children: "\u56DE\u6536\u7AD9\u91CC\u7684\u8BB0\u5FC6\u8FD8\u6CA1\u88AB\u771F\u6B63\u5220\u6389 \u2014\u2014 \u70B9\u300C\u6062\u590D\u300D\u4F1A\u56DE\u5230\u5220\u9664\u524D\u7684\u72B6\u6001\uFF08\u6C89\u7761\u8FC7\u7684\u56DE\u6C89\u7761\uFF0C\u5426\u5219\u56DE\u751F\u6548\uFF09\uFF1B\u70B9\u300C\u5F7B\u5E95\u5220\u9664\u300D\u6216\u300C\u6E05\u7A7A\u56DE\u6536\u7AD9\u300D\u624D\u4F1A\u6C38\u4E45\u79FB\u9664\uFF0C\u65E0\u6CD5\u6062\u590D\u3002" }),
        (recycleItems.length > 0 || recycleTotal > 0) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-danger", onClick: purgeAllRecycle, children: "\u6E05\u7A7A\u56DE\u6536\u7AD9" })
      ] }),
      recycleItems.length ? recycleItems.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, onAct: act, onPurge: purgeOne }, m.id)) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: "\u56DE\u6536\u7AD9\u662F\u7A7A\u7684 \u2713" }),
      recycleTotal > recycleItems.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-hint", children: [
        "\u663E\u793A ",
        recycleItems.length,
        " / \u5171 ",
        recycleTotal,
        " \u6761\uFF08\u5DF2\u622A\u65AD\uFF09",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => loadRecycle(true), children: "\u52A0\u8F7D\u66F4\u591A" })
      ] })
    ] }),
    tab === "review" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint", children: "\u957F\u671F\u8BB0\u5FC6\u5199\u5165\u4E0E\u664B\u5347\u90FD\u8981\u8FC7\u8FD9\u91CC\uFF1A\u901A\u8FC7 \u2192 \u751F\u6548\u53C2\u4E0E\u53EC\u56DE\uFF1B\u9A73\u56DE \u2192 \u8FDB\u5DF2\u9A73\u56DE\uFF08\u53EF\u91CD\u65B0\u63D0\u4EA4\uFF09\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-filter", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            placeholder: "\u641C\u7D22\u5F85\u5BA1\u6807\u9898\u6216\u6B63\u6587\u2026",
            "aria-label": "\u641C\u7D22\u5F85\u5BA1\u8BB0\u5FC6",
            value: qDraft,
            onChange: (e) => setQdraft(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") applyReviewQuery();
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u6309\u5C42\u6B21\u7B5B\u9009", value: reviewFilter.layer, onChange: (e) => setReviewFilter({ ...reviewFilter, layer: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u5168\u90E8\u5C42\u6B21" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "ltm", children: "\u957F\u671F" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "stm", children: "\u77ED\u671F" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u6309\u7C7B\u578B\u7B5B\u9009", value: reviewFilter.kind, onChange: (e) => setReviewFilter({ ...reviewFilter, kind: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u5168\u90E8\u7C7B\u578B" }),
          Object.entries(KIND_LABEL2).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: v }, k))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u6309\u6765\u6E90\u7B5B\u9009", value: reviewFilter.source, onChange: (e) => setReviewFilter({ ...reviewFilter, source: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u5168\u90E8\u6765\u6E90" }),
          Object.entries(SOURCE_LABEL).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: v }, k))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u6309\u63D0\u4EA4\u65F6\u95F4\u8303\u56F4\u7B5B\u9009", value: reviewFilter.range, onChange: (e) => setReviewFilter({ ...reviewFilter, range: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u5168\u90E8\u65F6\u95F4" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "today", children: "\u4ECA\u5929\u63D0\u4EA4" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "7d", children: "\u8FD1 7 \u5929" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "30d", children: "\u8FD1 30 \u5929" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("select", { "aria-label": "\u6392\u5E8F\u65B9\u5F0F", value: reviewFilter.sort, onChange: (e) => {
          const sort = e.target.value;
          setReviewFilter({ ...reviewFilter, sort });
          setReviewGroup(sort === "updated_desc" ? "kind" : "none");
        }, children: LIST_SORTS.map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: label }, k)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": "\u5217\u8868\u5206\u7EC4\u65B9\u5F0F", value: reviewGroup, onChange: (e) => setReviewGroup(e.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "kind", children: "\u6309\u7C7B\u522B\u5206\u7EC4" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "none", children: "\u4E0D\u5206\u7EC4\uFF08\u6309\u6392\u5E8F\u5E73\u94FA\uFF09" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: applyReviewQuery, children: "\u67E5\u8BE2" }),
        reviewFilterActive && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: clearReview, children: "\u6E05\u9664\u7B5B\u9009" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-dim", children: [
          reviewFilterActive ? "\u7B5B\u9009\u540E " : "",
          "\u5171 ",
          reviewTotal,
          " \u6761\u5F85\u5BA1"
        ] })
      ] }),
      reviewItems.length ? reviewGroup === "kind" ? groupByKind(reviewItems).map(([kind, items2]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-kind-group", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-kind-group-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-dot", style: { background: KIND_COLOR2[kind] || "#6B7280" } }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: KIND_LABEL2[kind] || kind }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            items2.length,
            " \u6761\u5F85\u5BA1"
          ] })
        ] }),
        items2.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, onAct: act }, m.id))
      ] }, kind)) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-kind-group", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-kind-group-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-dot", style: { background: "var(--dsw-alias-accent, #2563eb)" } }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u6309\u5F53\u524D\u6392\u5E8F" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            reviewItems.length,
            " \u6761\u5F85\u5BA1"
          ] })
        ] }),
        reviewItems.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, onAct: act }, m.id))
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: reviewFilterActive ? "\u6CA1\u6709\u5339\u914D\u7B5B\u9009\u6761\u4EF6\u7684\u5F85\u5BA1\u8BB0\u5FC6" : "\u5BA1\u6838\u961F\u5217\u662F\u7A7A\u7684 \u2713" }),
      reviewTotal > reviewItems.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-hint", children: [
        "\u663E\u793A ",
        reviewItems.length,
        " / \u5171 ",
        reviewTotal,
        " \u6761\u5F85\u5BA1\uFF08\u5DF2\u622A\u65AD",
        reviewGroup === "kind" ? "\uFF0C\u5206\u7EC4\u8BA1\u6570\u4E3A\u5DF2\u52A0\u8F7D\u90E8\u5206" : "",
        "\uFF09",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => loadReview(true), children: "\u52A0\u8F7D\u66F4\u591A" })
      ] })
    ] }),
    tab === "persona" && persona && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u5F53\u524D\u753B\u50CF ",
          persona.current ? persona.current.exact ? `\uFF08\u5FEB\u7167 ${persona.current.createdAt.slice(0, 10)}\uFF09` : "\uFF08\u5B9E\u65F6\u805A\u5408\uFF0C\u5C1A\u672A\u5FEB\u7167\uFF09" : ""
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: synthesize, children: "\u7ACB\u5373\u5408\u6210" })
      ] }),
      persona.current ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-md", dangerouslySetInnerHTML: { __html: mdToHtml(persona.current.content) } }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: "\u8FD8\u6CA1\u6709\u753B\u50CF \u2014\u2014 \u7B49\u957F\u671F\u8BB0\u5FC6\u91CC\u51FA\u73B0\u7279\u8D28/\u504F\u597D/\u76EE\u6807\u7C7B\u5185\u5BB9\u540E\u5408\u6210\u3002" }),
      (!!persona.evidence?.length || !!persona.excludedEvidence?.length) && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-panel-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u753B\u50CF\u8BC1\u636E\uFF08",
          persona.evidence?.length || 0,
          " \u6761\u5728\u7528\uFF09"
        ] }) }),
        (persona.evidence || []).map((e) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
            "#",
            e.id
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", children: e.title }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-meta", children: [
            KIND_LABEL2[e.kind] || e.kind,
            " \xB7 \u5F3A\u5EA6 ",
            Number(e.strength).toFixed(2)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
            const r = await api("/persona/exclude", { method: "POST", body: { id: e.id } });
            say(r.ok ? "\u5DF2\u4ECE\u753B\u50CF\u6392\u9664" : "\u64CD\u4F5C\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
            loadPersona();
          }, children: "\u5426\u5B9A\u8FD9\u6761" }) })
        ] }, e.id)),
        !!persona.excludedEvidence?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-sec", children: [
            "\u5DF2\u6392\u9664\uFF08",
            persona.excludedEvidence.length,
            "\uFF09\xB7 \u4E0D\u53C2\u4E0E\u4E0B\u6B21\u5408\u6210"
          ] }),
          persona.excludedEvidence.map((e) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
              "#",
              e.id
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", children: e.title }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
              const r = await api("/persona/exclude", { method: "POST", body: { id: e.id, exclude: false } });
              say(r.ok ? "\u5DF2\u6062\u590D" : "\u64CD\u4F5C\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
              loadPersona();
            }, children: "\u6062\u590D" }) })
          ] }, e.id))
        ] })
      ] }),
      !!persona.timeline?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-panel-head", style: { marginTop: 14 }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u6210\u957F\u65F6\u95F4\u7EBF\uFF08",
          persona.timeline.length,
          " \u7248\uFF09"
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-timeline", children: persona.timeline.map((s) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-snap", role: "button", tabIndex: 0, onClick: async () => {
          const d = await api("/persona/snapshot?id=" + s.id);
          if (d.ok) setPersona((p) => ({ ...p, viewing: d.snapshot, viewingEvidence: d.evidence || [] }));
          else say("\u6253\u5F00\u5FEB\u7167\u5931\u8D25\uFF1A" + (d.error || "\u672A\u77E5\u9519\u8BEF"));
        }, onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.currentTarget.click();
          }
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("b", { children: [
            "v",
            persona.timeline.length - persona.timeline.indexOf(s),
            " \xB7 ",
            s.created_at.slice(0, 16).replace("T", " ")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            s.trigger,
            " \xB7 \u7D20\u6750 ",
            s.memory_count,
            " \u6761 \xB7 ",
            s.summary.slice(0, 40),
            "\u2026"
          ] })
        ] }, s.id)) }),
        persona.viewing && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-md ml-snap-view", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
              "\u5386\u53F2\u5FEB\u7167 #",
              persona.viewing.id
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => setPersona((p) => ({ ...p, viewing: null })), children: "\u5173\u95ED" })
          ] }),
          persona.current && (() => {
            const d = diffLines(persona.viewing.content, persona.current.content);
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-diff", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
                "\u4E0E\u5F53\u524D\u7248\u672C\u7684\u5DEE\u5F02\uFF1A\u65B0\u589E ",
                d.added.length,
                " \u884C \xB7 \u6D88\u5931 ",
                d.removed.length,
                " \u884C"
              ] }),
              d.added.slice(0, 5).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-diff-add", children: [
                "+ ",
                l
              ] }, "a" + i)),
              d.removed.slice(0, 5).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-diff-del", children: [
                "\u2212 ",
                l
              ] }, "r" + i))
            ] });
          })(),
          !!persona.viewingEvidence?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-evidence", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-sec", children: [
              "\u8FD9\u7248\u753B\u50CF\u7684\u8BC1\u636E\u94FE\uFF08",
              persona.viewingEvidence.length,
              " \u6761\uFF09"
            ] }),
            persona.viewingEvidence.map((e) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                "#",
                e.id
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", children: e.title }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-meta", children: [
                KIND_LABEL2[e.kind] || e.kind,
                " \xB7 ",
                SOURCE_LABEL[e.source] || e.source || "\u2014",
                " \xB7 \u5F3A\u5EA6 ",
                Number(e.strength).toFixed(2),
                " \xB7 ",
                "\u547D\u4E2D ",
                e.hits,
                " \xB7 \u786E\u8BA4 ",
                e.confirmed,
                " \u6B21",
                e.lastReview ? ` \xB7 \u590D\u4E60\u4E8E ${String(e.lastReview).slice(0, 10)}` : ""
              ] })
            ] }, e.id))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { dangerouslySetInnerHTML: { __html: mdToHtml(persona.viewing.content) } })
        ] })
      ] })
    ] }),
    tab === "graph" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u8BB0\u5FC6\u661F\u4E91 \xB7 ",
          graphData?.nodes?.length ?? 0,
          " \u8282\u70B9",
          graphData?.truncated ? `\uFF08\u5171 ${graphData.totalNodes} \u6761\uFF0C\u4EC5\u663E\u793A\u5F3A\u5EA6\u6700\u9AD8\u7684 ${graphData.nodes.length} \u6761\uFF09` : ""
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-graph-tools", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: autoRotate ? "ml-tgl-on" : "", onClick: () => setAutoRotate(!autoRotate), children: autoRotate ? "\u25C9 \u81EA\u8F6C" : "\u25CB \u81EA\u8F6C" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: showLabels ? "ml-tgl-on" : "", onClick: () => setShowLabels(!showLabels), children: showLabels ? "\u25C9 \u6807\u7B7E" : "\u25CB \u6807\u7B7E" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => setGraphReset((n) => n + 1), title: "\u56DE\u5230\u9ED8\u8BA4\u89C6\u89D2\u4E0E\u7F29\u653E\uFF08\u4E5F\u53EF\u53CC\u51FB\u753B\u5E03\u7A7A\u767D\u5904\uFF09", children: "\u91CD\u7F6E\u89C6\u89D2" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => setGraphFull(true), children: "\u653E\u5927\u67E5\u770B" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-wrap ml-graph-nebula", style: { height: 500 }, role: "region", "aria-label": "\u8BB0\u5FC6\u661F\u4E91\u56FE\uFF08\u4E0B\u65B9\u63D0\u4F9B\u8282\u70B9\u5217\u8868\u952E\u76D8\u5165\u53E3\uFF09", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(NebulaGraph, { data: graphData, onSelect: setSelectedNode, selectedId: selectedNode?.id, autoRotate, showLabels, paused: graphFull, resetSignal: graphReset }),
        selectedNode && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          NodeInfoCard,
          {
            node: selectedNode,
            neighbors: graphData?.edges ? graphData.edges.filter((e) => e.a === selectedNode.id || e.b === selectedNode.id).length : 0,
            onClose: () => setSelectedNode(null)
          }
        )
      ] }),
      !!graphData?.nodes?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { className: "ml-panel", style: { marginTop: 8 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("summary", { children: [
          "\u8282\u70B9\u5217\u8868\uFF08\u952E\u76D8 / \u65E0\u969C\u788D\u5165\u53E3\uFF0C\u5171 ",
          graphData.nodes.length,
          " \u4E2A\uFF09"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-tags", style: { marginTop: 8 }, children: graphData.nodes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-tab", onClick: () => setSelectedNode(n), "aria-pressed": selectedNode?.id === n.id, children: [
          "#",
          n.id,
          " ",
          n.label || n.title
        ] }, n.id)) })
      ] }),
      graphFull && (0, import_react_dom.createPortal)(
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-modal-mask", onClick: (e) => {
          if (e.target === e.currentTarget) setGraphFull(false);
        }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal ml-modal-graph", role: "dialog", "aria-modal": "true", "aria-label": "\u8BB0\u5FC6\u661F\u4E91\u5168\u5C4F\u89C6\u56FE", "data-windows-titlebar": true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u8BB0\u5FC6\u661F\u4E91" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { autoFocus: true, "aria-label": "\u5173\u95ED\u5168\u5C4F\u661F\u4E91", onClick: () => setGraphFull(false), children: "\xD7" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-wrap ml-graph-full ml-graph-nebula", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(NebulaGraph, { data: graphData, onSelect: setSelectedNode, selectedId: selectedNode?.id, autoRotate, showLabels, resetSignal: graphReset }),
            selectedNode && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              NodeInfoCard,
              {
                node: selectedNode,
                neighbors: graphData?.edges ? graphData.edges.filter((e) => e.a === selectedNode.id || e.b === selectedNode.id).length : 0,
                onClose: () => setSelectedNode(null)
              }
            )
          ] })
        ] }) }),
        document.body
      )
    ] }),
    tab === "config" && cfg && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ConfigForm, { cfg, onSave: saveCfg, onImported: () => {
      loadOverview();
      loadList();
      loadReview();
      loadRecycle();
      loadCfg();
    } }),
    tab === "about" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-pane ml-about", children: pluginInfo ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-hero", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-about-logo", "aria-hidden": "true", children: "\u{1F9E0}" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u5FC6\u67A2 \xB7 Memory Lattice" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-stm", children: pluginInfo.version ? "v" + pluginInfo.version : "\u7248\u672C\u672A\u77E5" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: "\u5E26\u827E\u5BBE\u6D69\u65AF\u9057\u5FD8\u66F2\u7EBF\u7684 DSH \u672C\u5730\u8BB0\u5FC6\u63D2\u4EF6\uFF1A\u77ED\u671F\u8BB0\u5FC6\u4F1A\u8FC7\u671F\uFF0C\u957F\u671F\u8BB0\u5FC6\u6309 SM-2 \u590D\u4E60\uFF0C\u4E45\u4E0D\u7528\u4F1A\u6C89\u7761\u53EF\u590D\u6D3B\uFF0C\u65B0\u8BB0\u5FC6\u5148\u8FC7\u5BA1\u6838\u4E2D\u5FC3\uFF0C\u4EBA\u683C\u753B\u50CF\u4ECE\u8BB0\u5FC6\u91CC\u957F\u51FA\u6765\u3002" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u8BB0\u5FC6\u751F\u547D\u5468\u671F" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u77ED\u671F / \u957F\u671F\u53CC\u5C42\uFF0C\u827E\u5BBE\u6D69\u65AF\u8870\u51CF\u3001SM-2 \u590D\u4E60\u3001\u6C89\u7761\u4E0E\u5524\u9192\uFF0C\u5F3A\u5F31\u53D8\u5316\u53EF\u5728\u9057\u5FD8\u66F2\u7EBF\u4E2D\u67E5\u770B\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u5BA1\u6838\u4E0E\u53EF\u63A7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u957F\u671F\u5199\u5165\u5148\u8FC7\u5BA1\u6838\u4E2D\u5FC3\uFF0C\u6765\u6E90\u4E0E\u72B6\u6001\u53EF\u8FFD\u6EAF\uFF1B\u5BA1\u6838\u6A21\u5F0F\u53EA\u7531\u5BBF\u4E3B\u8BBE\u7F6E\u540C\u6B65\uFF0C\u5BFC\u5165\u6587\u4EF6\u4E0D\u80FD\u6539\u5199\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u9057\u5FD8\u66F2\u7EBF\u4E0E\u661F\u4E91" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u8FD1 30 \u5929\u5E73\u5747\u5F3A\u5EA6\u66F2\u7EBF\uFF0C\u52A0\u4E0A\u53EF\u4EA4\u4E92\u7684 3D \u8BB0\u5FC6\u661F\u4E91\uFF0C\u6309\u7C7B\u522B\u805A\u7C07\u3001\u6309\u5F3A\u5EA6\u70B9\u4EAE\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u672C\u5730\u5411\u91CF\u53EC\u56DE" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5206\u5E03\u8BBA\u5411\u91CF\u5728\u672C\u673A\u8BA1\u7B97\uFF0C\u96F6\u51FA\u7AD9\u8865\u8DB3\u300C\u6362\u4E2A\u8BF4\u6CD5\u3001\u5B57\u9762\u4E0D\u6CBE\u8FB9\u300D\u7684\u68C0\u7D22\u6B7B\u89D2\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u5907\u4EFD\u4E0E\u8FC1\u79FB" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5168\u91CF / \u589E\u91CF\u5907\u4EFD\u3001\u53E3\u4EE4\u52A0\u5BC6\u3001\u8DE8\u673A\u540C\u6B65\u4E0E\u591A\u683C\u5F0F\u5BFC\u5165\u9884\u89C8\uFF0C\u8C03\u5EA6\u72B6\u6001\u4E00\u8D77\u642C\u3002" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u753B\u50CF\u4E0E\u591C\u5DE1" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u4ECE\u957F\u671F\u8BB0\u5FC6\u6301\u7EED\u5408\u6210\u4EBA\u683C\u753B\u50CF\uFF0C\u6BCF\u65E5\u591C\u5DE1\u751F\u6210\u62A5\u544A\u5E76\u63D0\u4F9B\u53EF\u76F4\u63A5\u5904\u7406\u7684\u961F\u5217\u3002" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-panel-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u6570\u636E\u4E0E\u9690\u79C1" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("ul", { className: "ml-about-list", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: "\u65E0\u9700\u8D26\u53F7\u3001\u65E0\u9065\u6D4B\u3001\u9ED8\u8BA4\u96F6\u51FA\u7AD9\uFF1B\u53EA\u6709\u663E\u5F0F\u5F00\u542F\u84B8\u998F\u6216 LLM \u4EBA\u683C\u5408\u6210\u5E76\u9009\u62E9 Provider \u540E\uFF0C\u5BF9\u5E94\u6587\u672C\u624D\u4F1A\u53D1\u7ED9\u8BE5 Provider\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { children: [
            "\u5168\u90E8\u8BB0\u5FC6\u4FDD\u5B58\u5728\u672C\u673A SQLite \u8BB0\u5FC6\u5E93\uFF1A",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { className: "ml-about-path", children: pluginInfo.vaultDir || "\uFF08\u7531\u73AF\u5883\u53D8\u91CF\u6307\u5B9A\uFF09" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: "\u5907\u4EFD\u652F\u6301\u53E3\u4EE4\u52A0\u5BC6\uFF1B\u53E3\u4EE4\u53EA\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\uFF0C\u4E0D\u5199\u5165\u914D\u7F6E\u3001\u65E5\u5FD7\u6216\u5BFC\u51FA\u6587\u4EF6\u3002" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-about-meta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u8BB8\u53EF\uFF1A",
          pluginInfo.license || "MIT"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u4F5C\u8005\uFF1A",
          pluginInfo.author || "\u6FAA\u68A6 (Lumivox-wiz)"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u5907\u4EFD\u683C\u5F0F\uFF1A",
          pluginInfo.backupFormat || "memory-lattice-export/v3"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("a", { href: pluginInfo.repository || "https://github.com/Lumivox-wiz/memory-lattice", target: "_blank", rel: "noopener noreferrer", children: "\u9879\u76EE\u4E3B\u9875 \u2197" })
      ] })
    ] }) : paneError ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: "\u6682\u65F6\u8BFB\u4E0D\u5230\u63D2\u4EF6\u4FE1\u606F\uFF0C\u8BF7\u70B9\u4E0A\u65B9\u300C\u91CD\u8BD5\u300D\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty", children: "\u6B63\u5728\u8BFB\u53D6\u63D2\u4EF6\u4FE1\u606F\u2026" }) }),
    toast && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-toast", role: "status", "aria-live": "polite", children: toast })
  ] });
}
function pct(v, total) {
  return total ? Math.min(100, Math.round(v / total * 100)) + "%" : "0%";
}
function ConfigForm({ cfg, onSave, onImported }) {
  const s = cfg.settings || {};
  const [form, setForm] = (0, import_react2.useState)({
    autoCapture: s.autoCapture !== false,
    autoRecall: s.autoRecall !== false,
    distillEnabled: s.distillEnabled === true,
    decayEnabled: s.decayEnabled !== false,
    personaEnabled: s.personaEnabled !== false,
    auditMode: s.auditMode === "none" ? "none" : "all",
    captureProvider: s.captureProvider || "",
    captureModel: s.captureModel || "",
    stmTtlHours: String(s.stmTtlHours ?? 48),
    maxPerDay: String(s.maxPerDay ?? 80),
    captureMinChars: String(s.captureMinChars ?? 200),
    dedupThreshold: String(s.dedupThreshold ?? 0.85),
    recallLimit: String(s.recallLimit ?? 5),
    personaIntervalHours: String(s.personaIntervalHours ?? 24),
    personaAutoSynth: s.personaAutoSynth === true,
    personaProvider: s.personaProvider || "",
    personaModel: s.personaModel || "",
    retentionPolicy: s.retentionPolicy ?? "event:90,knowledge:365",
    retentionCounts: s.retentionCounts ?? "",
    maxMemories: String(s.maxMemories ?? 2e4),
    conflictAutoResolve: s.conflictAutoResolve === true,
    semanticRecall: s.semanticRecall === true,
    vectorRecall: s.vectorRecall !== false,
    backupAuto: s.backupAuto === true,
    backupEncrypt: s.backupEncrypt === true,
    backupIntervalHours: String(s.backupIntervalHours ?? 24),
    backupKeep: String(s.backupKeep ?? 7),
    backupDir: s.backupDir || ""
  });
  const [numErr, setNumErr] = (0, import_react2.useState)("");
  const NUM_RULES = {
    stmTtlHours: [1, 720, "\u77ED\u671F\u8BB0\u5FC6\u751F\u547D\u671F\u9700\u5728 1\u2013720 \u5C0F\u65F6\u4E4B\u95F4"],
    maxPerDay: [1, 1e5, "\u6BCF\u65E5\u5199\u5165\u4E0A\u9650\u9700\u4E3A \u22651 \u7684\u6574\u6570"],
    captureMinChars: [0, 1e5, "\u6355\u83B7\u6700\u5C0F\u5B57\u6570\u9700 \u22650"],
    dedupThreshold: [0.05, 1, "\u53BB\u91CD\u9608\u503C\u9700\u5728 0.05\u20131 \u4E4B\u95F4\uFF080 \u4F1A\u8BA9\u6240\u6709\u957F\u671F\u8BB0\u5FC6\u90FD\u88AB\u5224\u91CD\uFF09"],
    recallLimit: [1, 20, "\u53EC\u56DE\u6761\u6570\u4E0A\u9650\u9700\u5728 1\u201320 \u4E4B\u95F4"],
    personaIntervalHours: [6, 168, "\u4EBA\u683C\u5408\u6210\u95F4\u9694\u9700\u5728 6\u2013168 \u5C0F\u65F6\u4E4B\u95F4"],
    maxMemories: [0, 1e7, "\u5BB9\u91CF\u4E0A\u9650\u9700 \u22650\uFF080 = \u4E0D\u9650\uFF09"],
    backupIntervalHours: [1, 720, "\u81EA\u52A8\u5907\u4EFD\u95F4\u9694\u9700\u5728 1\u2013720 \u5C0F\u65F6\u4E4B\u95F4"],
    backupKeep: [1, 120, "\u81EA\u52A8\u5907\u4EFD\u4FDD\u7559\u4EFD\u6570\u9700\u5728 1\u2013120 \u4E4B\u95F4"]
  };
  const save = () => {
    const patch = { ...form };
    for (const [k, [lo, hi, msg]] of Object.entries(NUM_RULES)) {
      const raw = String(form[k] ?? "").trim();
      const n = Number(raw);
      if (raw === "" || !Number.isFinite(n) || n < lo || n > hi) {
        setNumErr(msg);
        return;
      }
      patch[k] = n;
    }
    setNumErr("");
    onSave(patch);
  };
  const [providers, setProviders] = (0, import_react2.useState)([]);
  const [providerNote, setProviderNote] = (0, import_react2.useState)("");
  (0, import_react2.useEffect)(() => {
    api("/providers").then((d) => {
      if (d.ok) {
        setProviders(d.providers || []);
        setProviderNote(d.note || (d.providers?.length ? "" : "\u5BBF\u4E3B\u6CA1\u6709\u53EF\u7528\u7684\u6A21\u578B Provider"));
      }
    });
  }, []);
  const models = providers.find((p) => p.id === form.captureProvider)?.models || [];
  const personaModels = providers.find((p) => p.id === form.personaProvider)?.models || [];
  const num = (k, label, hint) => {
    const [lo, hi] = NUM_RULES[k] || [0, 1e9];
    const step = k === "dedupThreshold" ? "0.01" : "1";
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "input",
        {
          type: "number",
          min: lo,
          max: hi,
          step,
          value: form[k],
          onChange: (e) => {
            setForm({ ...form, [k]: e.target.value });
            setNumErr("");
          }
        }
      ),
      hint && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: hint })
    ] });
  };
  const bool = (k, label, hint) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field ml-field-check", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.checked }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: label }),
    hint && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: hint })
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane ml-config", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-sec-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5BA1\u6838\u4E0E\u6355\u83B7" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: "\u9ED8\u8BA4\u8BBE\u7F6E\u5373\u53EF\u6EE1\u8DB3\u591A\u6570\u573A\u666F" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field ml-span-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5BA1\u6838\u6A21\u5F0F" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: form.auditMode, onChange: (e) => setForm({ ...form, auditMode: e.target.value }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "all", children: "all \u2014\u2014 \u957F\u671F\u8BB0\u5FC6\u5168\u90E8\u8FDB\u5BA1\u6838\u4E2D\u5FC3\uFF08\u63A8\u8350\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "none", children: "none \u2014\u2014 \u5168\u90E8\u514D\u5BA1\u76F4\u8FBE" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: "\u77ED\u671F\u8BB0\u5FC6\u6C38\u8FDC\u514D\u5BA1\uFF0848h \u751F\u547D\u671F\u7684\u8349\u7A3F\u5C42\uFF09" })
        ] }),
        bool("autoCapture", "\u81EA\u52A8\u6355\u83B7", "\u6BCF\u8F6E\u5BF9\u8BDD\u7ED3\u675F\u628A\u503C\u5F97\u8BB0\u7684\u5185\u5BB9\u5199\u8FDB\u77ED\u671F\u8BB0\u5FC6\uFF08\u672C\u5730\uFF0C\u4E0D\u51FA\u7F51\uFF09"),
        bool("distillEnabled", "LLM \u84B8\u998F\uFF08\u4F1A\u51FA\u7AD9\uFF09", "\u5F00\u542F\u540E\u6BCF\u8F6E\u628A\u6700\u591A 12,000 \u5B57\u5BF9\u8BDD\u53D1\u7ED9\u4F60\u6307\u5B9A\u7684\u6A21\u578B Provider \u505A\u538B\u7F29\uFF1B\u9ED8\u8BA4\u5173\u95ED"),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u84B8\u998F Provider" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.captureProvider,
              disabled: !form.distillEnabled,
              onChange: (e) => setForm({ ...form, captureProvider: e.target.value, captureModel: "" }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\uFF08\u672A\u9009\u62E9 \xB7 \u4E0D\u51FA\u7AD9\uFF09" }),
                providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: p.id, children: p.name }, p.id))
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: providerNote || "\u5F00\u542F\u84B8\u998F\u540E\u5FC5\u987B\u9009\u4E00\u4E2A\uFF1B\u672A\u9009\u65F6\u63D2\u4EF6\u4E0D\u4F1A\u53D1\u51FA\u4EFB\u4F55\u8BF7\u6C42" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u84B8\u998F\u6A21\u578B\uFF08\u53EF\u9009\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.captureModel,
              disabled: !form.distillEnabled || !models.length,
              onChange: (e) => setForm({ ...form, captureModel: e.target.value }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\uFF08\u7528\u8BE5 Provider \u7684\u9ED8\u8BA4\u6A21\u578B\uFF09" }),
                models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: m.id, children: m.name }, m.id))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint ml-span-2", children: "\u9690\u79C1\u8FB9\u754C\uFF1A\u81EA\u52A8\u6355\u83B7\u7684\u539F\u6587\u53EA\u7559\u5728\u672C\u5730\u77ED\u671F\u5C42\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u62FC\u8FDB\u7CFB\u7EDF\u63D0\u793A\uFF1B\u53EA\u6709\u7ECF\u4F60\u5728\u5BA1\u6838\u4E2D\u5FC3\u6279\u51C6\u7684\u957F\u671F\u8BB0\u5FC6\u624D\u4F1A\u88AB\u6CE8\u5165\uFF08\u514D\u5BA1\u6A21\u5F0F\u4E0B\u4E5F\u4F1A\u6392\u9664\u81EA\u52A8\u6765\u6E90\uFF09\u3002 \u84B8\u998F\u5173\u95ED\u65F6\u96F6\u51FA\u7AD9\uFF1B\u5F00\u542F\u4F46\u672A\u9009 Provider \u65F6\u540C\u6837\u4E0D\u51FA\u7AD9\u3002" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-sec-title", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u53EC\u56DE\u4E0E\u9057\u5FD8" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        bool("autoRecall", "\u81EA\u52A8\u53EC\u56DE\u6CE8\u5165", "systemPrompt \u6CE8\u5165\u8BB0\u5FC6\u89C4\u5219\u3001\u5F85\u529E\u4E0E\u4EBA\u683C\u753B\u50CF\uFF08\u4EC5\u53EF\u4FE1\u8BB0\u5FC6\uFF09"),
        bool("decayEnabled", "\u9057\u5FD8\u8870\u51CF", "\u5173\u95ED\u540E\u8BB0\u5FC6\u4E0D\u518D\u6C89\u7761\uFF08\u4E0D\u63A8\u8350\uFF0C\u5C31\u6CA1\u6709\u300C\u9057\u5FD8\u300D\u4E86\uFF09"),
        bool("personaEnabled", "\u4EBA\u683C\u753B\u50CF", "\u4ECE\u957F\u671F\u8BB0\u5FC6\u6301\u7EED\u5408\u6210\u7528\u6237\u753B\u50CF\u5E76\u6CE8\u5165\u4F1A\u8BDD"),
        num("stmTtlHours", "\u77ED\u671F\u8BB0\u5FC6\u751F\u547D\u671F\uFF08\u5C0F\u65F6\uFF09"),
        num("maxPerDay", "\u6BCF\u65E5\u5199\u5165\u4E0A\u9650"),
        num("captureMinChars", "\u6355\u83B7\u6700\u5C0F\u5BF9\u8BDD\u5B57\u6570"),
        num("dedupThreshold", "\u53BB\u91CD\u9608\u503C (0-1)", "\u4E0E\u5DF2\u6709\u8BB0\u5FC6\u76F8\u4F3C\u5EA6\u8D85\u8FC7\u5B83\u5C31\u8FFD\u52A0\u800C\u4E0D\u662F\u65B0\u5EFA"),
        num("recallLimit", "\u53EC\u56DE\u6761\u6570\u4E0A\u9650"),
        num("personaIntervalHours", "\u4EBA\u683C\u5408\u6210\u95F4\u9694\uFF08\u5C0F\u65F6\uFF09"),
        bool("personaAutoSynth", "LLM \u5408\u6210\u4EBA\u683C\uFF08\u4F1A\u51FA\u7AD9\uFF09", "\u5F00\u542F\u540E\u6309\u95F4\u9694\u628A\u753B\u50CF\u7D20\u6750\u53D1\u7ED9\u4F60\u4E0B\u9762\u6307\u5B9A\u7684 Provider\uFF1B\u9ED8\u8BA4\u5173 \u2014\u2014 \u5173\u7740\u65F6\u53EA\u8DD1\u672C\u5730\u89C4\u5219\u515C\u5E95\uFF0C\u96F6\u51FA\u7AD9"),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u4EBA\u683C Provider" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.personaProvider,
              disabled: !form.personaAutoSynth,
              onChange: (e) => setForm({ ...form, personaProvider: e.target.value, personaModel: "" }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\uFF08\u672A\u9009\u62E9 \xB7 \u53EA\u8DD1\u672C\u5730\u515C\u5E95\uFF09" }),
                providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: p.id, children: p.name }, p.id))
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: form.personaAutoSynth ? "\u5FC5\u987B\u9009\u4E00\u4E2A\uFF0C\u5426\u5219\u6BCF\u6B21\u5408\u6210\u90FD\u9000\u56DE\u672C\u5730\u515C\u5E95" : "\u672A\u5F00\u542F LLM \u5408\u6210\uFF0C\u6B64\u9879\u4E0D\u751F\u6548" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u4EBA\u683C\u6A21\u578B\uFF08\u53EF\u9009\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.personaModel,
              disabled: !form.personaAutoSynth || !personaModels.length,
              onChange: (e) => setForm({ ...form, personaModel: e.target.value }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\uFF08\u7528\u8BE5 Provider \u7684\u9ED8\u8BA4\u6A21\u578B\uFF09" }),
                personaModels.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: m.id, children: m.name }, m.id))
              ]
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-sec-title", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u4FDD\u7559\u4E0E\u5BB9\u91CF" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-span-2", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          RetentionGrid,
          {
            daysText: form.retentionPolicy,
            countsText: form.retentionCounts,
            onChangeDays: (v) => setForm({ ...form, retentionPolicy: v }),
            onChangeCounts: (v) => setForm({ ...form, retentionCounts: v })
          }
        ) }),
        num("maxMemories", "\u8BB0\u5FC6\u5E93\u5BB9\u91CF\u4E0A\u9650", "\u8D85\u8FC7\u540E\u4ECE\u300C\u6700\u5F31\u4E14\u6CA1\u88AB\u7528\u8FC7\u300D\u7684\u5F00\u59CB\u6DD8\u6C70\uFF08\u6838\u5FC3\u5C42\u8C41\u514D\uFF09\uFF1B0 = \u4E0D\u9650"),
        bool("conflictAutoResolve", "\u77DB\u76FE\u81EA\u52A8\u88C1\u51B3", "\u591C\u5DE1\u65F6\u628A\u300C0 \u547D\u4E2D\u4E14\u5F3A\u5EA6 < 1\u300D\u7684\u77DB\u76FE\u4E00\u65B9\u7F6E\u4E3A\u6C89\u7761\uFF08\u53EF\u5524\u9192\uFF09\uFF1B\u9ED8\u8BA4\u5173"),
        bool("vectorRecall", "\u672C\u5730\u5411\u91CF\u8BED\u4E49\u53EC\u56DE", "\u5206\u5E03\u8BBA\u5411\u91CF\uFF08\u672C\u5730\u8BA1\u7B97\u3001\u96F6\u51FA\u7AD9\uFF09\uFF1A\u8865\u300C\u6362\u4E2A\u8BF4\u6CD5\u3001\u5B57\u9762\u4E0D\u6CBE\u8FB9\u300D\u7684\u53EC\u56DE\u6B7B\u89D2"),
        bool("semanticRecall", "\u6A21\u578B\u6269\u5199\u53EC\u56DE\uFF08\u4F1A\u51FA\u7AD9\uFF09", "memory_recall \u7ED3\u679C\u4E0D\u8DB3\u65F6\u7528\u6A21\u578B\u6539\u5199\u67E5\u8BE2\uFF1B\u9700\u5148\u9009 Provider\uFF0C\u9ED8\u8BA4\u5173")
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-sec-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: "\u9ED8\u8BA4\u5173\u95ED\uFF1B\u52A0\u5BC6\u53E3\u4EE4\u53EA\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        bool("backupAuto", "\u5F00\u542F\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD", "\u5F00\u542F\u540E\u6309\u95F4\u9694\u628A\u589E\u91CF\u5907\u4EFD\u5199\u8FDB\u5E93\u5185\u76EE\u5F55\uFF1B\u9ED8\u8BA4\u5173"),
        bool("backupEncrypt", "\u81EA\u52A8\u5907\u4EFD\u52A0\u5BC6", "\u9700\u8981\u8BBE\u7F6E\u73AF\u5883\u53D8\u91CF MEMORY_LATTICE_BACKUP_PASSPHRASE\uFF1B\u7F3A\u5931\u65F6\u8DF3\u8FC7\u4E14\u4E0D\u964D\u7EA7\u4E3A\u660E\u6587"),
        num("backupIntervalHours", "\u81EA\u52A8\u5907\u4EFD\u95F4\u9694\uFF08\u5C0F\u65F6\uFF09"),
        num("backupKeep", "\u4FDD\u7559\u4EFD\u6570\uFF081\u2013120\uFF09"),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field ml-span-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5907\u4EFD\u76EE\u5F55\uFF08\u8BB0\u5FC6\u5E93\u5185\u76F8\u5BF9\u8DEF\u5F84\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              value: form.backupDir,
              placeholder: "backups",
              onChange: (e) => setForm({ ...form, backupDir: e.target.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: "\u76F8\u5BF9\u8BB0\u5FC6\u5E93\u76EE\u5F55\uFF1B\u7559\u7A7A\u4F7F\u7528 backups/\uFF0C\u8D8A\u754C\u8DEF\u5F84\u4F1A\u81EA\u52A8\u56DE\u843D\u5230 backups/" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-sec-title", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5907\u4EFD\u3001\u5BFC\u51FA\u4E0E\u5BFC\u5165" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BackupPanel, { cfg }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ImportPanel, { onDone: onImported })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-save-bar", children: [
      numErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-note-err", children: [
        "\u914D\u7F6E\u672A\u4FDD\u5B58\uFF1A",
        numErr
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-primary", onClick: save, children: "\u4FDD\u5B58\u914D\u7F6E" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-danger", onClick: async () => {
          if (!window.confirm("\u5C06\u786C\u5220\u9664\u5168\u90E8\u8BB0\u5FC6\u3001\u4EBA\u683C\u5FEB\u7167\u3001\u5F85\u529E\u4E0E\u5BA1\u8BA1\u65E5\u5FD7\uFF0C\u4E14\u4E0D\u53EF\u6062\u590D\u3002\u786E\u5B9A\u6E05\u7A7A\uFF1F")) return;
          const r = await api("/wipe", { method: "POST", body: { confirm: "CLEAR" } });
          alert(r.ok ? `\u5DF2\u6E05\u7A7A\uFF1A\u8BB0\u5FC6 ${r.removed.memories} \u6761 \xB7 \u753B\u50CF\u5FEB\u7167 ${r.removed.personas} \u6761` : "\u6E05\u7A7A\u5931\u8D25\uFF1A" + r.error);
          if (r.ok) onImported?.();
        }, children: "\u6E05\u7A7A\u8BB0\u5FC6\u5E93" })
      ] })
    ] })
  ] });
}
var RETENTION_KINDS = [
  { kind: "knowledge", label: "\u77E5\u8BC6" },
  { kind: "decision", label: "\u51B3\u7B56" },
  { kind: "mistake", label: "\u8E29\u5751" },
  { kind: "event", label: "\u4E8B\u4EF6" },
  { kind: "fact", label: "\u4E8B\u5B9E" },
  { kind: "preference", label: "\u504F\u597D", core: true },
  { kind: "goal", label: "\u76EE\u6807", core: true },
  { kind: "trait", label: "\u7279\u8D28", core: true }
];
var parsePolicyMap = (text) => {
  const out = {};
  for (const part of String(text || "").split(",")) {
    const [k, d] = part.split(":").map((s) => String(s || "").trim());
    const n = Number(d);
    if (k && Number.isFinite(n) && n > 0) out[k] = Math.round(n);
  }
  return out;
};
var formatPolicyMap = (map) => Object.entries(map).filter(([k, d]) => d > 0 && !RETENTION_KINDS.some((x) => x.kind === k && x.core)).map(([k, d]) => `${k}:${d}`).join(",");
function RetentionGrid({ daysText, countsText, onChangeDays, onChangeCounts }) {
  const days = parsePolicyMap(daysText);
  const maxes = parsePolicyMap(countsText);
  const setOne = (map, kind, raw, emit) => {
    const next = { ...map };
    const n = Math.round(Number(raw));
    if (!raw || !Number.isFinite(n) || n <= 0) delete next[kind];
    else next[kind] = n;
    emit(formatPolicyMap(next));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-field", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u4FDD\u7559\u7B56\u7565\uFF08\u6309\u7C7B\u578B\uFF09" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-retention-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u7C7B\u578B" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u671F\u9650\uFF08\u5929\uFF09" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u6761\u6570\u4E0A\u9650" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-retention-grid", children: RETENTION_KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-retention-cell" + (k.core ? " ml-retention-core" : ""), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-retention-kind", children: k.label }),
      k.core ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { title: "\u6838\u5FC3\u5C42\u6C38\u4E0D\u8870\u51CF\u3001\u4E5F\u4E0D\u8BBE\u6761\u6570\u4E0A\u9650", children: "\u65E0\u671F\u9650 \xB7 \u4E0D\u9650\u6761\u6570" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            type: "number",
            min: "1",
            placeholder: "\u4E0D\u9650",
            title: "\u8D85\u8FC7\u8FD9\u4E48\u591A\u5929\u4E14\u4ECE\u6CA1\u88AB\u53EC\u56DE \u2192 \u6DD8\u6C70",
            value: days[k.kind] ?? "",
            onChange: (e) => setOne(days, k.kind, e.target.value, onChangeDays)
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            type: "number",
            min: "1",
            placeholder: "\u4E0D\u9650",
            title: "\u8FD9\u4E00\u7C7B\u6700\u591A\u4FDD\u7559\u591A\u5C11\u6761\uFF0C\u8D85\u51FA\u5148\u6DD8\u6C70\u6700\u5F31/\u6700\u4E45\u672A\u7528\u7684",
            value: maxes[k.kind] ?? "",
            onChange: (e) => setOne(maxes, k.kind, e.target.value, onChangeCounts)
          }
        )
      ] })
    ] }, k.kind)) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: "\u671F\u9650\uFF1A\u53EA\u6DD8\u6C70\u300C\u4ECE\u6CA1\u88AB\u53EC\u56DE\u300D\u4E14\u8D85\u8FC7\u5929\u6570\u7684\u6761\u76EE\u3002\u6761\u6570\uFF1A\u8FD9\u4E00\u7C7B\u8D85\u8FC7\u4E0A\u9650\u65F6\uFF0C\u6309\u300C\u547D\u4E2D\u6B21\u6570 \u2192 \u5F3A\u5EA6 \u2192 \u6700\u540E\u66F4\u65B0\u300D\u4ECE\u5F31\u5230\u5F3A\u6DD8\u6C70\u3002 \u4E24\u8005\u5747\u4E3A\u8F6F\u5220\u9664\uFF08\u8FDB\u56DE\u6536\u7AD9\uFF09\uFF0C\u7559\u7A7A = \u4E0D\u9650\u3002\u6838\u5FC3\u5C42\uFF08\u7279\u8D28 / \u504F\u597D / \u76EE\u6807\uFF09\u6C38\u4E0D\u6DD8\u6C70\u3002" })
  ] });
}
function BackupPanel({ cfg }) {
  const [mode, setMode] = (0, import_react2.useState)("full");
  const [pass, setPass] = (0, import_react2.useState)("");
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [info, setInfo] = (0, import_react2.useState)(null);
  const [err, setErr] = (0, import_react2.useState)("");
  const [statusErr, setStatusErr] = (0, import_react2.useState)("");
  const [watermark, setWatermark] = (0, import_react2.useState)("");
  const [auto, setAuto] = (0, import_react2.useState)(null);
  const [files, setFiles] = (0, import_react2.useState)([]);
  const [autoBusy, setAutoBusy] = (0, import_react2.useState)(false);
  const [autoRes, setAutoRes] = (0, import_react2.useState)(null);
  const [statusBusy, setStatusBusy] = (0, import_react2.useState)(false);
  const loadStatus = (0, import_react2.useCallback)(async (manual = false) => {
    if (manual) {
      setStatusBusy(true);
      setStatusErr("");
    }
    const d = await api("/backup");
    if (manual) setStatusBusy(false);
    if (!d.ok) {
      setStatusErr("\u8BFB\u53D6\u5907\u4EFD\u72B6\u6001\u5931\u8D25\uFF1A" + (d.error || "\u672A\u77E5\u9519\u8BEF"));
      return;
    }
    setStatusErr("");
    setWatermark(d.watermark || "");
    if (d.auto) setAuto(d.auto);
    setFiles(Array.isArray(d.files) ? d.files : []);
  }, []);
  (0, import_react2.useEffect)(() => {
    loadStatus();
  }, [loadStatus, cfg]);
  const runAuto = async () => {
    setAutoBusy(true);
    setAutoRes(null);
    const r = await api("/backup", { method: "POST", body: { autoRun: true } });
    setAutoBusy(false);
    setAutoRes(r);
    if (r.ok) await loadStatus();
  };
  const run = async () => {
    if (pass && pass.length < 8) {
      setErr("\u53E3\u4EE4\u81F3\u5C11 8 \u4E2A\u5B57\u7B26");
      return;
    }
    setBusy(true);
    setErr("");
    setInfo(null);
    const r = await api("/backup", { method: "POST", body: { full: mode === "full", passphrase: pass } });
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || "\u5907\u4EFD\u5931\u8D25");
      return;
    }
    const actualMode = r.stats?.mode === "incremental" ? "delta" : "full";
    const now = /* @__PURE__ */ new Date();
    const p2 = (x) => String(x).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}_${p2(now.getHours())}${p2(now.getMinutes())}`;
    const name = `memory-lattice-${actualMode}-${stamp}${pass ? ".enc" : ""}.json`;
    const blob = new Blob([r.text], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
    setInfo({ ...r.stats, name });
    const c = await api("/backup/commit", { method: "POST", body: { watermark: r.watermark } });
    if (c.ok) setWatermark(c.watermark || r.watermark);
    else setErr("\u5907\u4EFD\u5DF2\u751F\u6210\uFF0C\u4F46\u6C34\u4F4D\u786E\u8BA4\u5931\u8D25\uFF1A" + (c.error || "\u672A\u77E5\u9519\u8BEF"));
    setPass("");
  };
  const latestFile = files[0];
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-field ml-import", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u624B\u52A8\u5907\u4EFD / \u5BFC\u51FA" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: mode, onChange: (e) => setMode(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "full", children: "\u5168\u91CF \u2014\u2014 \u5168\u90E8\u8BB0\u5FC6\u4E0E\u753B\u50CF\u5FEB\u7167" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: "incremental", children: [
          "\u589E\u91CF \u2014\u2014 \u53EA\u5BFC\u51FA\u4E0A\u6B21\u5907\u4EFD\u4E4B\u540E\u7684\u53D8\u5316",
          watermark ? "" : "\uFF08\u8FD8\u6CA1\u6709\u5907\u4EFD\u8BB0\u5F55\uFF0C\u9996\u6B21\u7B49\u540C\u5168\u91CF\uFF09"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "input",
        {
          type: "password",
          placeholder: "\u53E3\u4EE4\uFF08\u53EF\u9009\uFF0C\u22658 \u5B57\u7B26\uFF09",
          value: pass,
          onChange: (e) => setPass(e.target.value),
          autoComplete: "new-password"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-primary", disabled: busy, onClick: run, children: busy ? "\u751F\u6210\u4E2D\u2026" : "\u751F\u6210\u5E76\u4E0B\u8F7D" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: "\u5BFC\u51FA\u4E3A JSON \u6587\u4EF6\uFF0C\u53EF\u7528\u4E8E\u6362\u673A\u6062\u590D\u6216\u5F52\u6863\uFF1B\u586B\u5199\u53E3\u4EE4\u540E\u4F7F\u7528 AES-256-GCM \u52A0\u5BC6\uFF0C\u6062\u590D\u65F6\u9700\u8981\u540C\u4E00\u53E3\u4EE4\u3002" }),
    watermark && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
      "\u4E0A\u6B21\u5907\u4EFD\u6C34\u4F4D\uFF1A",
      watermark.replace("T", " ").slice(0, 19),
      "\uFF08\u589E\u91CF\u4ECE\u8FD9\u4E2A\u65F6\u95F4\u70B9\u4E4B\u540E\u53D6\uFF09"
    ] }),
    info && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-preview", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        info.mode === "incremental" ? "\u589E\u91CF" : "\u5168\u91CF",
        " \xB7 \u8BB0\u5FC6 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: info.memories }),
        " \u6761",
        info.personas ? ` \xB7 \u753B\u50CF\u5FEB\u7167 ${info.personas}` : "",
        info.deletions ? ` \xB7 \u5220\u9664\u8BB0\u5F55 ${info.deletions}` : "",
        " \xB7 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("b", { children: [
          Math.max(1, Math.round(info.bytes / 1024)),
          "KB"
        ] }),
        info.encrypted ? " \xB7 \u5DF2\u52A0\u5BC6" : " \xB7 \u660E\u6587"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", children: info.name })
    ] }),
    err && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: err }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-field", style: { marginTop: 10 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD" }),
      auto && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-dim", children: [
        auto.enabled ? `\u5DF2\u5F00\u542F \xB7 \u6BCF ${auto.intervalHours} \u5C0F\u65F6 \xB7 \u4FDD\u7559 ${auto.keep} \u4EFD \xB7 ${auto.encrypt ? "\u52A0\u5BC6" : "\u660E\u6587"}` : "\u5DF2\u5173\u95ED \u2014\u2014 \u53EF\u5728\u4E0A\u65B9\u300C\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD\u300D\u8BBE\u7F6E\u91CC\u5F00\u542F",
        auto.lastAt ? ` \xB7 \u4E0A\u6B21 ${auto.lastAt.replace("T", " ").slice(0, 19)}` : "",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
          "\u76EE\u5F55\uFF1A",
          auto.dir
        ] })
      ] }),
      latestFile && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-dim", title: latestFile.name, children: [
        "\u76EE\u5F55\u91CC\u6709 ",
        files.length,
        " \u4EFD\u53EF\u5BFC\u5165\u5907\u4EFD\uFF0C\u6700\u65B0\uFF1A",
        latestFile.name,
        "\uFF08",
        Math.max(1, Math.round(latestFile.size / 1024)),
        "KB \xB7 ",
        new Date(latestFile.mtime).toLocaleString("zh-CN"),
        "\uFF09"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { disabled: autoBusy, onClick: runAuto, children: autoBusy ? "\u6267\u884C\u4E2D\u2026" : "\u7ACB\u5373\u5907\u4EFD\u4E00\u6B21" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: statusBusy, onClick: () => loadStatus(true), children: statusBusy ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u72B6\u6001" })
      ] }),
      statusErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: statusErr }),
      autoRes && autoRes.ok && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { className: "ml-note-ok", children: [
        "\u5DF2\u5199\u5165 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { title: autoRes.file, children: String(autoRes.file || "").split(/[\\/]/).pop() }),
        "\uFF08",
        Math.max(1, Math.round(autoRes.bytes / 1024)),
        "KB \xB7 \u4FDD\u7559 ",
        autoRes.kept,
        " \u4EFD",
        autoRes.removed?.length ? ` \xB7 \u6E05\u7406\u65E7\u5907\u4EFD ${autoRes.removed.length} \u4EFD` : "",
        "\uFF09"
      ] }),
      autoRes && !autoRes.ok && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: autoRes.skipped === "passphrase-missing" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        "\u5DF2\u5F00\u542F\u52A0\u5BC6\uFF0C\u4F46\u73AF\u5883\u53D8\u91CF ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: "MEMORY_LATTICE_BACKUP_PASSPHRASE" }),
        " \u672A\u8BBE\u7F6E \u2014\u2014 \u672C\u6B21\u6CA1\u6709\u5199\u4EFB\u4F55\u6587\u4EF6\uFF0C\u4E5F\u4E0D\u4F1A\u9000\u5316\u6210\u660E\u6587\u3002\u8BBE\u597D\u73AF\u5883\u53D8\u91CF\u540E\u9700\u91CD\u542F DSH \u624D\u4F1A\u751F\u6548\u3002"
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        "\u5907\u4EFD\u672A\u6267\u884C\uFF1A",
        autoRes.error || autoRes.skipped || "\u672A\u77E5\u539F\u56E0"
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
        "\u81EA\u52A8\u5907\u4EFD\u7684\u5F00\u5173\u3001\u95F4\u9694\u3001\u4EFD\u6570\u3001\u52A0\u5BC6\u4E0E\u76EE\u5F55\u5728\u4E0A\u65B9\u300C\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD\u300D\u91CC\u8BBE\u7F6E\uFF1B\u5907\u4EFD\u5199\u5728\u5E93\u5185\u76EE\u5F55\uFF08\u8D8A\u754C\u8DEF\u5F84\u4F1A\u56DE\u843D\u5230 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: "backups/" }),
        "\uFF09\u3002 \u5F00\u542F\u52A0\u5BC6\u65F6\u53E3\u4EE4\u53EA\u4ECE\u4E0A\u8FF0\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\uFF0C\u4E0D\u843D\u914D\u7F6E\u3001\u4E0D\u8FDB\u65E5\u5FD7\u3002"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: "\u52A0\u5BC6\u7528 scrypt \u6D3E\u751F + AES-256-GCM \u8BA4\u8BC1\u52A0\u5BC6\uFF1B\u53E3\u4EE4\u4E0D\u843D\u76D8\u3001\u4E0D\u8FDB\u65E5\u5FD7\uFF08\u5FD8\u4E86\u5C31\u65E0\u6CD5\u6062\u590D\uFF09\u3002 \u589E\u91CF\u5907\u4EFD\u4F1A\u5E26\u300C\u5BF9\u7AEF\u5DF2\u5220\u9664\u300D\u6E05\u5355\uFF0C\u6062\u590D\u65F6\u540C\u6B65\u5220\u9664\uFF0C\u4E0D\u4F1A\u8D8A\u6062\u590D\u8D8A\u591A\u3002" })
  ] });
}
function ImportPanel({ onDone }) {
  const [payload, setPayload] = (0, import_react2.useState)("");
  const [fileName, setFileName] = (0, import_react2.useState)("");
  const [mode, setMode] = (0, import_react2.useState)("skip");
  const [preview, setPreview] = (0, import_react2.useState)(null);
  const [confirmText, setConfirmText] = (0, import_react2.useState)("");
  const [pass, setPass] = (0, import_react2.useState)("");
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [msg, setMsg] = (0, import_react2.useState)("");
  const [src, setSrc] = (0, import_react2.useState)({ kind: "local", name: "" });
  const [dirFiles, setDirFiles] = (0, import_react2.useState)([]);
  const [dirPath, setDirPath] = (0, import_react2.useState)("");
  const pick = async (file) => {
    if (!file) return;
    setBusy(true);
    setMsg("");
    setPreview(null);
    try {
      const text = await file.text();
      setPayload(text);
      setFileName(file.name);
      setSrc({ kind: "local", name: file.name });
      const r = await api("/import/preview", { method: "POST", body: { payload: text, mode, passphrase: pass } });
      if (r.ok) setPreview(r);
      else setMsg("\u89E3\u6790\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
    } catch (e) {
      setMsg("\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25\uFF1A" + String(e?.message || e));
    }
    setBusy(false);
  };
  const loadDir = async () => {
    const r = await api("/backup");
    if (!r.ok) {
      setMsg("\u8BFB\u4E0D\u5230\u5907\u4EFD\u76EE\u5F55\uFF1A" + (r.error || ""));
      return;
    }
    setDirFiles(r.files || []);
    setDirPath(r.dir || "");
    if (!r.files?.length) setMsg("\u5907\u4EFD\u76EE\u5F55\u91CC\u8FD8\u6CA1\u6709\u5907\u4EFD\u6587\u4EF6\uFF08\u5148\u70B9\u300C\u7ACB\u5373\u5907\u4EFD\u4E00\u6B21\u300D\uFF0C\u6216\u7B49\u5B9A\u65F6\u4EFB\u52A1\u8DD1\u4E00\u8F6E\uFF09");
  };
  const pickDir = async (name) => {
    if (!name) return;
    setBusy(true);
    setMsg("");
    setPreview(null);
    setPayload("");
    setFileName("");
    setSrc({ kind: "dir", name });
    const r = await api("/import/preview", { method: "POST", body: { file: name, mode, passphrase: pass } });
    if (r.ok) setPreview(r);
    else setMsg("\u89E3\u6790\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
    setBusy(false);
  };
  const reqBody = (extra) => src.kind === "dir" ? { file: src.name, ...extra } : { payload, ...extra };
  const rePreview = async (nextMode) => {
    setMode(nextMode);
    setPreview(null);
    if (!payload && src.kind !== "dir") return;
    const r = await api("/import/preview", { method: "POST", body: reqBody({ mode: nextMode, passphrase: pass }) });
    if (r.ok) setPreview(r);
    else setMsg("\u89E3\u6790\u5931\u8D25\uFF1A" + (r.error || ""));
  };
  const run = async () => {
    if (mode === "replace" && confirmText !== "REPLACE") {
      setMsg("\u6574\u5E93\u66FF\u6362\u9700\u8981\u8F93\u5165 REPLACE \u786E\u8BA4");
      return;
    }
    setBusy(true);
    setMsg("");
    const r = await api("/import", { method: "POST", body: reqBody({ mode, confirm: confirmText, passphrase: pass }) });
    setBusy(false);
    if (r.ok) {
      setMsg(`\u5BFC\u5165\u5B8C\u6210\uFF1A\u65B0\u5EFA ${r.created} \xB7 \u8DF3\u8FC7 ${r.skipped} \xB7 \u5408\u5E76 ${r.merged} \xB7 \u753B\u50CF\u5FEB\u7167 ${r.personas}${r.wiped ? ` \xB7 \u5148\u6E05\u7A7A ${r.wiped}` : ""}`);
      setPreview(null);
      setPayload("");
      setFileName("");
      setConfirmText("");
      setSrc({ kind: "local", name: "" });
      onDone?.();
    } else setMsg("\u5BFC\u5165\u5931\u8D25\uFF1A" + (r.error || "\u672A\u77E5\u9519\u8BEF"));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-field ml-import", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5BFC\u5165 / \u8FC1\u79FB" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "file", accept: ".json,application/json", onChange: (e) => {
        pick(e.target.files?.[0]);
        e.target.value = "";
      } }),
      fileName && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: fileName })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: loadDir, children: "\u4ECE\u5907\u4EFD\u76EE\u5F55\u5BFC\u5165\u2026" }),
      dirFiles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: src.kind === "dir" ? src.name : "", onChange: (e) => pickDir(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u9009\u62E9\u5907\u4EFD\u6587\u4EF6\u2026" }),
        dirFiles.map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: f.name, children: [
          f.name,
          " \xB7 ",
          new Date(f.mtime).toLocaleString("zh-CN"),
          " \xB7 ",
          Math.round(f.size / 1024),
          "KB"
        ] }, f.name))
      ] }),
      dirPath && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-dim", title: "\u5907\u4EFD\u76EE\u5F55", children: [
        "\u76EE\u5F55\uFF1A",
        dirPath
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "input",
      {
        type: "password",
        placeholder: "\u52A0\u5BC6\u5907\u4EFD\u53E3\u4EE4\uFF08\u660E\u6587\u6587\u4EF6\u7559\u7A7A\uFF09",
        value: pass,
        autoComplete: "off",
        onChange: (e) => setPass(e.target.value),
        onBlur: () => {
          if (payload || src.kind === "dir") rePreview(mode);
        }
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: mode, onChange: (e) => rePreview(e.target.value), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "skip", children: "skip \u2014\u2014 \u540C\u5185\u5BB9\u8DF3\u8FC7\uFF0C\u5176\u4F59\u65B0\u5EFA\uFF08\u63A8\u8350\uFF0C\u53EF\u91CD\u590D\u6267\u884C\uFF09" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "merge", children: "merge \u2014\u2014 \u8FD1\u4F3C\u91CD\u590D\u6539\u4E3A\u5F3A\u5316\u5DF2\u6709\u6761\u76EE" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "new", children: "new \u2014\u2014 \u5168\u90E8\u65B0\u5EFA\uFF08\u5141\u8BB8\u91CD\u590D\uFF09" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "replace", children: "replace \u2014\u2014 \u5148\u6E05\u7A7A\u518D\u5BFC\u5165\uFF08\u5371\u9669\uFF09" })
    ] }) }),
    preview && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-preview", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        "\u5171 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: preview.total }),
        " \u6761 \u2192 \u65B0\u5EFA ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: preview.create }),
        " \xB7 \u8DF3\u8FC7 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: preview.skip }),
        " \xB7 \u5408\u5E76 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: preview.merge }),
        preview.update ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          " \xB7 \u66F4\u65B0 ",
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: preview.update })
        ] }) : null,
        preview.deleted ? ` \xB7 \u540C\u6B65\u5220\u9664 ${preview.deleted}` : "",
        preview.conflict ? ` \xB7 \u540CID\u51B2\u7A81 ${preview.conflict}\uFF08\u4E0D\u8986\u76D6\u672C\u5730\uFF09` : "",
        preview.sameSource === false && preview.total ? " \xB7 \u6765\u6E90\u4E0D\u540C/\u672A\u77E5\uFF0C\u6309\u65B0\u6761\u76EE\u5BFC\u5165" : "",
        preview.personaTotal ? ` \xB7 \u753B\u50CF\u5FEB\u7167 ${preview.personaNew}/${preview.personaTotal} \u65B0\u589E` : "",
        preview.encrypted ? " \xB7 \u5DF2\u89E3\u5BC6" : ""
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", children: Object.entries(preview.byKind || {}).map(([k, n]) => `${KIND_LABEL2[k] || k} ${n}`).join(" \xB7 ") }),
      (preview.issues || []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-dim", children: [
        "\u63D0\u793A\uFF1A",
        preview.issues.join("\uFF1B")
      ] }),
      mode === "replace" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { placeholder: "\u8F93\u5165 REPLACE \u786E\u8BA4\u6574\u5E93\u66FF\u6362", value: confirmText, onChange: (e) => setConfirmText(e.target.value) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: mode === "replace" ? "ml-danger" : "ml-primary", disabled: busy, onClick: run, children: busy ? "\u5BFC\u5165\u4E2D\u2026" : mode === "replace" ? "\u6E05\u7A7A\u5E76\u5BFC\u5165" : "\u6267\u884C\u5BFC\u5165" }) })
    ] }),
    msg && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: /失败|错误|读不到|需要输入/.test(msg) ? "ml-note-err" : "ml-note-ok", children: msg }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
      "\u4ECE\u672C\u63D2\u4EF6\u5BFC\u51FA\u7684 JSON \u6216\u522B\u7684\u5DE5\u5177\u7684\u8BB0\u5FC6 JSON \u90FD\u80FD\u5BFC\u5165\uFF1B\u8C03\u5EA6\u72B6\u6001\uFF08\u5F3A\u5EA6 / \u95F4\u9694 / \u590D\u4E60\u6B21\u6570\uFF09\u4E00\u8D77\u642C\uFF0C\u5BFC\u5165\u540E\u9057\u5FD8\u66F2\u7EBF\u63A5\u7740\u8D70\u3002",
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("br", {}),
      "\u300C\u4ECE\u5907\u4EFD\u76EE\u5F55\u5BFC\u5165\u300D\u8D70\u7684\u662F\u5907\u4EFD\u76EE\u5F55\u91CC\u7684\u81EA\u5BB6\u5907\u4EFD\u6587\u4EF6 \u2014\u2014 \u628A\u8BE5\u76EE\u5F55\u6307\u5230\u7F51\u76D8/\u540C\u6B65\u76D8\u76EE\u5F55\uFF0C\u5C31\u662F",
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "\u5355\u5411\u8DE8\u673A\u540C\u6B65" }),
      "\u7684\u5165\u53E3\uFF08\u53E6\u4E00\u53F0\u673A\u5668\u70B9\u4E00\u4E0B\u5BFC\u5165\u5373\u53EF\uFF09\u3002"
    ] })
  ] });
}
function SidebarButton() {
  const [open, setOpen] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "ml-footer-btn", title: "\u5FC6\u67A2 \xB7 \u8BB0\u5FC6\u5E93", onClick: () => setOpen(true), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-footer-ico", children: "\u{1F9E0}" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-footer-label", children: "\u5FC6\u67A2\u8BB0\u5FC6" })
    ] }),
    open && (0, import_react_dom.createPortal)(
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-modal-mask", onClick: (e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal", role: "dialog", "aria-modal": "true", "aria-label": "\u5FC6\u67A2\u8BB0\u5FC6\u5E93", "data-windows-titlebar": true, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5FC6\u67A2 \xB7 \u8BB0\u5FC6\u5E93" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { autoFocus: true, "aria-label": "\u5173\u95ED\u8BB0\u5FC6\u5E93\u5F39\u7A97", onClick: () => setOpen(false), children: "\xD7" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-modal-body", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(App, {}) })
      ] }) }),
      document.body
    )
  ] });
}
var inject = ["slots", "locale"];
function apply(ctx) {
  ctx.effect(() => {
    const el = document.createElement("style");
    el.id = PLUGIN_ID + "-style";
    el.textContent = CSS;
    document.head.appendChild(el);
    return () => el.remove();
  }, PLUGIN_ID + ": styles");
  ctx.effect(() => ctx.slots.inject(
    "settings.section",
    () => ctx.slots.register({
      name: "settings.section",
      id: PLUGIN_ID,
      order: 26,
      label: () => "\u5FC6\u67A2\u8BB0\u5FC6",
      locale: PLUGIN_ID,
      inject: () => ({})
    }, () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(App, {}))
  ), PLUGIN_ID + ": settings section");
  ctx.effect(() => ctx.slots.inject(
    "sidebar.footer.action",
    () => ctx.slots.register({
      name: "sidebar.footer.action",
      id: PLUGIN_ID + ":footer",
      order: 101,
      label: () => "\u5FC6\u67A2\u8BB0\u5FC6",
      locale: PLUGIN_ID,
      inject: () => ({})
    }, () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SidebarButton, {}))
  ), PLUGIN_ID + ": sidebar entry");
}

})(__module, __module.exports);
return __module.exports;
} });

