// 忆枢 · DSH 客户端（设置页 section + 侧栏入口弹窗）
// 跟随 DSH 原生风格：全部颜色/圆角取 --dsw-alias-* 变量，不引入自有品牌色。
// 构建由 tools/build.mjs 完成（esbuild，react/react-dom/jsx-runtime 走宿主 require）。

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { NebulaGraph } from './graph3d.jsx'
import { groupByKind } from './group.js'
import { createPager } from './pager.js'
import { curveScale, curveY } from './curve.js'

const PLUGIN_ID = 'memory-lattice'
const API = '/memory-lattice/api'

const CSS = `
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
/* 星云版：深空底色固定（画布自己画背景），玻璃图例 */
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
/* 深色信息卡里的 chip 样式：必须限定在 .ml-node-card 下，避免覆盖浅色界面的状态 chip */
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
/* 夜巡队列 */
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
/* 保留策略：按类型的「期限 + 条数」双列输入（替代 "kind:days" 手写字符串） */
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
/* 导入 / 迁移 */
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
/* 侧栏 footer 按钮：整行宽 + 图标 + 文字（footerActions 容器需要 :has() 撑行，否则被裁切） */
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
/* 弹窗内画布用绝对定位铺满 header 以下区域 —— 不依赖 vh/flex 的参与计算，不可能算矮 */
.ml-graph-modal-bg .ml-modal-head, .ml-modal-graph .ml-modal-head { background: #0a0f1f; color: #dbe3ff; border-color: rgba(120,140,220,.25); }
.ml-modal-graph { position: relative; width: min(1200px, 94vw); height: 86vh; background: #0a0f1f; border-color: rgba(120,140,220,.3); }
.ml-graph-full { position: absolute; top: 45px; left: 0; right: 0; bottom: 0;
  height: auto !important; min-height: 0 !important; border: none; border-top: 1px solid rgba(120,140,220,.25); border-radius: 0; }
`

// 会话令牌：宿主进程内随机生成，不落盘、随重启轮换（见 lib/api.js 文件头）。
// 客户端首次调用前先握手；任何一次 401 都重新握手一次再重试 —— 重启 DSH 后旧令牌会失效。
let sessionToken = ''
let sessionPromise = null
async function ensureSession(reset = false) {
  if (reset) sessionToken = ''
  if (sessionToken) return sessionToken
  if (!sessionPromise) {
    const once = () => fetch(API + '/session', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' }, body: '{}',
    })
      .then((r) => r.json())
      .then((d) => (d && d.token ? String(d.token) : ''))
      .catch(() => '')
    sessionPromise = once()
      .then((t) => (t ? t : new Promise((r) => setTimeout(r, 300)).then(once))) // 握手失败重试一次（宿主编排时序）
      .then((t) => (sessionToken = t || ''))
      .finally(() => { sessionPromise = null })
  }
  return sessionPromise
}

async function api(path, opts = {}) {
  const token = await ensureSession()
  const send = (t) => fetch(API + path, {
    credentials: 'same-origin',
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(t ? { 'X-ML-Token': t } : {}) },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  })
  // 网络层失败（服务没起来 / 代理不通）也归一成 { ok:false } —— 不能让异常
  // 冒泡成未捕获 rejection，调用方只看 d.ok 时界面会静默渲染成「空」。
  let res
  try {
    res = await send(token)
    if (res.status === 401) res = await send(await ensureSession(true))
  } catch (e) {
    return { ok: false, error: '无法连接本地服务（' + (e && e.message ? e.message : '网络错误') + '）' }
  }
  let data = null
  try { data = await res.json() } catch { data = { ok: false, error: 'HTTP ' + res.status } }
  if (!res.ok && data && !data.error) data.error = 'HTTP ' + res.status
  return data
}

const KIND_LABEL = { knowledge: '知识', decision: '决策', mistake: '踩坑', preference: '偏好', goal: '目标', trait: '特质', event: '事件', fact: '事实' }
const KIND_COLOR = { knowledge: '#3B82F6', decision: '#10B981', mistake: '#EF4444', preference: '#A855F7', goal: '#F59E0B', trait: '#EC4899', event: '#6B7280', fact: '#06B6D4' }
const STATUS_LABEL = { active: '生效', pending: '待审', sleeping: '沉睡', rejected: '已驳回', deleted: '回收站', restore: '恢复' }
const LAYER_LABEL = { ltm: '长期', stm: '短期' }
// 来源标注（复核建议 2：审核不该只看正文，要知道这条是怎么进来的）
const SOURCE_LABEL = { manual: '人工手写', agent: '助手写入', auto: '自动捕获', 'auto-fallback': '自动捕获·降级', promotion: '短期晋升', migration: '旧库迁移', import: '导入' }

const fmtDate = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d)) return String(iso).slice(0, 10)
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// 审核页「时间范围」预设 → 起始时间（按本地自然日/滚动天数计算，交给后端按 UTC 比较）
const reviewRangeSince = (range) => {
  const now = Date.now()
  if (range === 'today') {
    const d = new Date(now)
    d.setHours(0, 0, 0, 0)
    return d.toISOString()
  }
  if (range === '7d') return new Date(now - 7 * 86400_000).toISOString()
  if (range === '30d') return new Date(now - 30 * 86400_000).toISOString()
  return ''
}
const LIST_SORTS = [
  ['updated_desc', '最近更新'],
  ['created_desc', '最新创建'],
  ['created_asc', '最早创建（等待最久）'],
  ['updated_asc', '最早更新'],
  ['strength_desc', '强度由高到低'],
  ['strength_asc', '强度由低到高'],
]

// ---------- 星云选中信息卡：点击星球后展示具体信息 ----------
function NodeInfoCard({ node, neighbors, onClose }) {
  if (!node) return null
  const color = KIND_COLOR[node.kind] || '#6B7280'
  const st = Number(node.strength) || 0
  const stPct = Math.max(4, Math.min(100, (st / 4) * 100))
  const barColor = st >= 2 ? '#10B981' : st >= 0.6 ? '#F59E0B' : '#EF4444'
  return (
    <div className="ml-node-card" style={{ borderColor: color + '66' }}>
      <div className="ml-node-card-head">
        <b style={{ color }}>{node.title || node.label}</b>
        <button onClick={onClose} aria-label="关闭信息卡">×</button>
      </div>
      <div className="ml-node-card-chips">
        <em className="ml-chip" style={{ color, borderColor: color + '66' }}>{KIND_LABEL[node.kind] || node.kind}</em>
        <em className="ml-chip">{LAYER_LABEL[node.layer] || node.layer}</em>
        {node.status && <em className="ml-chip">{STATUS_LABEL[node.status] || node.status}</em>}
        {node.source && <em className="ml-chip">{SOURCE_LABEL[node.source] || node.source}</em>}
      </div>
      <div className="ml-node-card-row">
        <span>强度</span>
        <div className="ml-bar"><i style={{ width: stPct + '%', background: barColor }} /></div>
        <b>{st.toFixed(2)}</b>
      </div>
      {node.tags && node.tags.length > 0 && (
        <div className="ml-node-card-tags">{node.tags.map((t) => '#' + t).join(' ')}</div>
      )}
      <div className="ml-node-card-meta">
        {node.created_at ? <span>创建 {fmtDate(node.created_at)}</span> : null}
        {neighbors > 0 ? <span>关联 {neighbors} 条</span> : null}
        {node.id != null ? <span>#{node.id}</span> : null}
      </div>
    </div>
  )
}

// ---------- 微型 Markdown 渲染（人格画像用） ----------
function mdToHtml(md) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const lines = String(md || '').split('\n')
  const out = []
  let inList = false
  const closeList = () => { if (inList) { out.push('</ul>'); inList = false } }
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) { closeList(); continue }
    const h = /^(#{1,4})\s+(.*)$/.exec(line)
    if (h) { closeList(); out.push(`<div class="ml-h ml-h${h[1].length}">${esc(h[2])}</div>`); continue }
    const li = /^[-*]\s+(.*)$/.exec(line)
    if (li) { if (!inList) { out.push('<ul>'); inList = true } out.push(`<li>${esc(li[1]).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</li>`); continue }
    closeList()
    out.push(`<div class="ml-p">${esc(line).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</div>`)
  }
  closeList()
  return out.join('')
}

// ForceGraph 已升级为 3D 星云版 → src/graph3d.jsx（NebulaGraph）

// ---------- 遗忘曲线 SVG ----------
function CurveChart({ curve }) {
  // 曲线数据：weeks_ago → avg_strength；补画理论艾宾浩斯保留率作对照
  const W = 560, H = 180, PAD = 40
  const pts = (curve || []).filter((c) => c.weeks_ago >= 0 && c.n > 0).slice(0, 5)
  if (!pts.length) return <div className="ml-empty">还没有可画的曲线 —— 长期记忆积累后再看。</div>
  const maxW = Math.max(...pts.map((p) => p.weeks_ago), 4)
  const { maxS } = curveScale(pts)
  const x = (w) => PAD + (w / maxW) * (W - PAD * 2)
  const y = (s) => curveY(s, maxS, H, PAD)
  const actual = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.weeks_ago).toFixed(1)},${y(p.avg_strength).toFixed(1)}`).join(' ')
  const theory = []
  for (let d = 0; d <= maxW * 7; d += 2) {
    const s = Math.exp(-d / 2.5)
    theory.push(`${theory.length ? 'L' : 'M'}${x(d / 7).toFixed(1)},${y(s).toFixed(1)}`)
  }
  const midS = maxS / 2
  return (
    <div>
      <div className="ml-curve-legend" aria-hidden="true">
        <span><i />实际平均强度</span>
        <span><i className="ml-theory" />理论保留率（同轴按最大强度缩放）</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="ml-curve" role="img" aria-label="遗忘曲线：实际平均强度与理论保留率">
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="var(--dsw-alias-border-l1, #ddd)" />
        <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="var(--dsw-alias-border-l1, #ddd)" />
        <line x1={PAD} y1={y(midS)} x2={W - PAD} y2={y(midS)} stroke="var(--dsw-alias-border-l1, #ddd)" strokeDasharray="2 4" />
        <path d={theory.join(' ')} fill="none" strokeDasharray="4 3" stroke="var(--dsw-alias-border-l2, #aaa)" strokeWidth="1.2" />
        <path d={actual} fill="none" stroke="var(--dsw-alias-accent, #2563eb)" strokeWidth="2" />
        <text x={PAD - 8} y={PAD + 4} fontSize="10" textAnchor="end" fill="var(--dsw-alias-label-secondary, #888)">{Number(maxS.toFixed(1))}</text>
        <text x={PAD - 8} y={y(midS) + 4} fontSize="9" textAnchor="end" fill="var(--dsw-alias-label-secondary, #888)">{Number(midS.toFixed(1))}</text>
        <text x={PAD - 8} y={H - PAD + 4} fontSize="10" textAnchor="end" fill="var(--dsw-alias-label-secondary, #888)">0</text>
        {pts.map((p, i) => {
          const first = i === 0
          const last = !first && i === pts.length - 1 && p.weeks_ago >= maxW
          return (
            <g key={p.weeks_ago}>
              <circle cx={x(p.weeks_ago)} cy={y(p.avg_strength)} r="3.5" fill="var(--dsw-alias-accent, #2563eb)" />
              <text x={x(p.weeks_ago)} y={H - 8} fontSize="10" textAnchor="middle" fill="var(--dsw-alias-label-secondary, #888)">{p.weeks_ago}周前</text>
              <text x={x(p.weeks_ago) + (first ? 6 : last ? -6 : 0)} y={y(p.avg_strength) - 8} fontSize="10"
                textAnchor={first ? 'start' : last ? 'end' : 'middle'} fill="var(--dsw-alias-label-primary, #333)">{p.avg_strength}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ---------- 记忆卡片 ----------
function MemoryCard({ m, onAct, selectable, onPurge }) {
  const [open, setOpen] = useState(false)
  const kindColor = KIND_COLOR[m.kind] || '#6B7280'
  return (
    <div className="ml-card" data-layer={m.layer} data-status={m.status}>
      <button type="button" className="ml-card-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="ml-kind-dot" style={{ background: kindColor }} title={KIND_LABEL[m.kind] || m.kind} />
        <span className="ml-card-title" title={m.title}>{m.title}</span>
        <span className="ml-card-meta">
          {m.layer === 'stm' ? <em className="ml-chip ml-chip-stm">短期</em> : <em className="ml-chip" title={'强度 ' + m.strength}>强度 {Number(m.strength).toFixed(2)}</em>}
          {m.status !== 'active' && <em className={'ml-chip ml-chip-' + m.status}>{STATUS_LABEL[m.status] || m.status}</em>}
        </span>
      </button>
      {open && (
        <div className="ml-card-body">
          <pre className="ml-body">{m.body}</pre>
          {!!m.tags?.length && <div className="ml-tags">{m.tags.map((t) => <span key={t} className="ml-tag">{t}</span>)}</div>}
          <div className="ml-card-actions">
            {m.status === 'pending' && <><button onClick={() => onAct('approve', m)}>通过</button><button onClick={() => onAct('reject', m)}>驳回</button></>}
            {m.status === 'active' && <><button onClick={() => onAct('reinforce', m)}>强化</button><button onClick={() => onAct('sleep', m)}>沉睡</button></>}
            {m.status === 'sleeping' && <button onClick={() => onAct('awaken', m)}>唤醒</button>}
            {m.status !== 'deleted' && <button className="ml-danger" onClick={() => {
              if (!window.confirm('移到回收站？删除后仍可在「回收站」里恢复。')) return
              onAct('delete', m)
            }}>删除</button>}
            {m.status === 'deleted' && <button onClick={() => onAct('restore', m)}>恢复</button>}
            {m.status === 'deleted' && onPurge && (
              <button className="ml-danger" onClick={() => {
                if (!window.confirm('彻底删除这条记忆？删除后无法恢复。')) return
                onPurge(m)
              }}>彻底删除</button>
            )}
            <span className="ml-dim">#{m.id} · {LAYER_LABEL[m.layer]} · {KIND_LABEL[m.kind] || m.kind} · {SOURCE_LABEL[m.source] || m.source || '—'} · 复习 {m.review_count} 次 · 命中 {m.hits}
              {m.status === 'deleted' && m.deleted_at ? ` · 删除于 ${String(m.deleted_at).slice(0, 16).replace('T', ' ')}` : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- 快照 diff（行级，够用即可） ----------
function diffLines(oldText, newText) {
  const norm = (t) => String(t || '').split('\n').map((s) => s.trim()).filter((s) => s && !/^#\s/.test(s))
  const a = norm(oldText), b = norm(newText)
  const setA = new Set(a), setB = new Set(b)
  return { added: b.filter((l) => !setA.has(l)), removed: a.filter((l) => !setB.has(l)) }
}

// ---------- 主应用 ----------
// App 同时服务设置页 section / 侧栏弹窗 / 本地预览（tools/preview-graph.mjs）
export function App({ t }) {
  const [tab, setTab] = useState('overview')
  const [recycleItems, setRecycleItems] = useState([])
  const [graphFull, setGraphFull] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const [showLabels, setShowLabels] = useState(true)
  const [graphReset, setGraphReset] = useState(0)
  const [ov, setOv] = useState(null)
  const [items, setItems] = useState([])
  const [itemsTotal, setItemsTotal] = useState(0)
  const [reviewItems, setReviewItems] = useState([])
  const [reviewTotal, setReviewTotal] = useState(0)
  const [recycleTotal, setRecycleTotal] = useState(0)
  const [filter, setFilter] = useState({ layer: '', status: '', kind: '', q: '', sort: 'updated_desc' })
  const [listQDraft, setListQDraft] = useState('')
  const [reviewFilter, setReviewFilter] = useState({ layer: '', kind: '', q: '', source: '', sort: 'updated_desc', range: '' })
  const [qDraft, setQdraft] = useState('')
  const [reviewGroup, setReviewGroup] = useState('kind')
  const [graphData, setGraphData] = useState(null)
  const [persona, setPersona] = useState(null)
  const [patrol, setPatrol] = useState(null)
  const [patrolOpen, setPatrolOpen] = useState(false)
  const [queue, setQueue] = useState(null)
  const [queueOpen, setQueueOpen] = useState(false)
  const [working, setWorking] = useState([])
  const [selectedNode, setSelectedNode] = useState(null)
  const [cfg, setCfg] = useState(null)
  const [pluginInfo, setPluginInfo] = useState(null)
  const [connError, setConnError] = useState('')
  const [paneError, setPaneError] = useState('')
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  const say = useCallback((msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3000)
  }, [])
  useEffect(() => () => clearTimeout(toastTimer.current), [])
  useEffect(() => {
    if (!graphFull) return
    const onKey = (e) => { if (e.key === 'Escape') setGraphFull(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [graphFull])

  // 概览是面板的探活请求：失败必须显形（connError 横幅），不能静默成空白/空队列
  // 各 tab 的加载失败不能再静默成空状态/空队列：记下错误并在面板显示重试条
  const loadFail = useCallback((d) => {
    if (!d?.ok) setPaneError(String(d?.error || '未知错误'))
    return !!d?.ok
  }, [])
  const loadOverview = useCallback(() => api('/overview').then((d) => {
    if (d.ok) { setOv(d); setConnError('') } else setConnError(d.error || '未知错误')
  }), [])
  const loadPatrol = useCallback(() => api('/patrol').then((d) => loadFail(d) && setPatrol(d)), [loadFail])
  const loadWorking = useCallback(() => api('/working').then((d) => loadFail(d) && setWorking(d.items || [])), [loadFail])
  const loadQueue = useCallback(() => api('/patrol/queue').then((d) => loadFail(d) && setQueue(d)), [loadFail])
  const patrolAct = async (action, payload) => {
    if (action === 'delete' && !window.confirm('移到回收站？删除后仍可在「回收站」里恢复。')) return
    const r = await api('/patrol/action', { method: 'POST', body: { action, ...payload } })
    say(r.ok ? '已处理' : '失败：' + (r.error || '未知错误'))
    loadQueue(); loadOverview(); loadPatrol(); loadWorking()
  }
  // 分页 offset 走 ref 里的 pager，不进回调依赖：加载更多不触发 effect 重置第一页
  const listPager = useRef(createPager())
  const reviewPager = useRef(createPager())
  const recyclePager = useRef(createPager())
  const listSeq = useRef(0)
  const reviewSeq = useRef(0)
  const recycleSeq = useRef(0)
  const loadList = useCallback((append = false) => {
    const seq = ++listSeq.current
    const p = new URLSearchParams(Object.entries(filter).filter(([, v]) => v))
    p.set('offset', String(listPager.current.requestOffset(append)))
    api('/list?' + p).then((d) => {
      if (seq !== listSeq.current) return // 过期响应（筛选已变/后发请求已到）不覆盖新结果
      if (!loadFail(d)) return
      setPaneError('')
      listPager.current.advance(d.items.length)
      setItemsTotal(d.total ?? d.items.length)
      setItems((prev) => append ? [...prev, ...d.items] : d.items)
    })
  }, [filter, loadFail])
  const loadReview = useCallback((append = false) => {
    const seq = ++reviewSeq.current
    const p = new URLSearchParams()
    p.set('status', 'pending')
    p.set('offset', String(reviewPager.current.requestOffset(append)))
    for (const k of ['layer', 'kind', 'q', 'source', 'sort']) {
      if (reviewFilter[k]) p.set(k, reviewFilter[k])
    }
    const since = reviewRangeSince(reviewFilter.range)
    if (since) p.set('since', since)
    api('/list?' + p).then((d) => {
      if (seq !== reviewSeq.current) return
      if (!loadFail(d)) return
      setPaneError('')
      reviewPager.current.advance(d.items.length)
      setReviewTotal(d.total ?? d.items.length)
      setReviewItems((prev) => append ? [...prev, ...d.items] : d.items)
    })
  }, [reviewFilter, loadFail])
  const loadGraph = useCallback(() => api('/graph').then((d) => loadFail(d) && setGraphData(d)), [loadFail])
  const loadPersona = useCallback(() => api('/persona').then((d) => loadFail(d) && setPersona(d)), [loadFail])
  const loadCfg = useCallback(() => api('/config').then((d) => loadFail(d) && setCfg(d)), [loadFail])
  const loadPluginInfo = useCallback(() => api('/plugin-info').then((d) => loadFail(d) && setPluginInfo(d)), [loadFail])
  const loadRecycle = useCallback((append = false) => {
    const seq = ++recycleSeq.current
    const offset = recyclePager.current.requestOffset(append)
    api(`/list?status=deleted&limit=200&offset=${offset}`).then((d) => {
      if (seq !== recycleSeq.current) return
      if (!loadFail(d)) return
      setPaneError('')
      recyclePager.current.advance((d.items || []).length)
      setRecycleTotal(d.total ?? (d.items || []).length)
      setRecycleItems((prev) => append ? [...prev, ...(d.items || [])] : (d.items || []))
    })
  }, [loadFail])

  useEffect(() => { loadOverview() }, [loadOverview])
  useEffect(() => { if (tab === 'overview') { loadOverview(); loadPatrol(); loadWorking() } }, [tab, loadOverview, loadPatrol, loadWorking])
  useEffect(() => { if (tab === 'list') loadList() }, [tab, loadList])
  useEffect(() => { if (tab === 'review') loadReview() }, [tab, loadReview])
  // 记忆列表搜索防抖（与审核页一致）：输入停顿 250ms 才请求
  useEffect(() => {
    if (tab !== 'list') return
    const t = setTimeout(() => {
      const q = listQDraft.trim()
      setFilter((f) => (f.q === q ? f : { ...f, q }))
    }, 250)
    return () => clearTimeout(t)
  }, [listQDraft, tab])
  // 审核页搜索防抖：输入停顿 250ms 才请求，避免每敲一个字都打一次 /list
  useEffect(() => {
    if (tab !== 'review') return
    const t = setTimeout(() => {
      const q = qDraft.trim()
      setReviewFilter((f) => (f.q === q ? f : { ...f, q }))
    }, 250)
    return () => clearTimeout(t)
  }, [qDraft, tab])
  useEffect(() => { if (tab === 'graph') loadGraph() }, [tab, loadGraph])
  useEffect(() => { if (tab === 'persona') loadPersona() }, [tab, loadPersona])
  useEffect(() => { if (tab === 'config') loadCfg() }, [tab, loadCfg])
  useEffect(() => { if (tab === 'recycle') loadRecycle() }, [tab, loadRecycle])
  useEffect(() => { if (tab === 'about') loadPluginInfo() }, [tab, loadPluginInfo])

  const act = async (action, m) => {
    if (action === 'reinforce') return onReinforce(m) // 审核中心里的强化按钮也走这里（踩过：错走 /audit 报「未知操作」）
    const r = await api('/audit', { method: 'POST', body: { id: m.id, action } })
    say(r.ok ? `#${m.id} ${STATUS_LABEL[action] || action}完成` : `操作失败：${r.error || '未知错误'}`)
    loadList(); loadReview(); loadOverview(); loadRecycle()
  }
  const onReinforce = async (m) => {
    const r = await api('/reinforce', { method: 'POST', body: { id: m.id, quality: 5 } })
    say(r.ok ? `#${m.id} 已强化` : `强化失败：${r.error || '未知错误'}`)
    loadList(); loadReview(); loadOverview()
  }
  const purgeOne = async (m) => {
    const r = await api('/purge', { method: 'POST', body: { id: m.id } })
    say(r.ok ? `#${m.id} 已彻底删除` : `彻底删除失败：${r.error || '未知错误'}`)
    loadRecycle(); loadOverview()
  }
  const purgeAllRecycle = async () => {
    if (!window.confirm('彻底删除回收站里的全部记忆？此操作不可恢复。')) return
    const r = await api('/purge', { method: 'POST', body: { all: true, confirm: 'PURGE' } })
    say(r.ok ? `已清空回收站（${r.purged} 条）` : `清空回收站失败：${r.error || '未知错误'}`)
    loadRecycle(); loadOverview()
  }
  const runSweep = async () => {
    const r = await api('/sweep', { method: 'POST', body: {} })
    say(r.ok ? `清扫完成：衰减 ${r.stats.decayed} · 沉睡 ${r.stats.slept} · 晋升 ${r.stats.promoted} · 淘汰 ${r.stats.expired}` : '清扫失败：' + r.error)
    loadOverview()
  }
  const synthesize = async () => {
    say('正在合成人格画像…')
    const r = await api('/persona/synthesize', { method: 'POST', body: {} })
    say(r.ok
      ? `画像 v${r.id} 已生成（${r.mode === 'llm' ? '模型合成' : '本地聚合兜底'}）${r.note ? ' · ' + r.note : ''}`
      : '合成失败：' + r.error)
    loadPersona()
  }
  const saveCfg = async (patch) => {
    const r = await api('/config', { method: 'POST', body: { patch } })
    say(r.ok ? '配置已保存' : '保存失败：' + r.error)
    loadCfg()
  }

  const pendingCount = ov?.totals?.pending ?? 0
  const recycleCount = ov?.totals?.deleted ?? 0
  const jumpList = (patch) => {
    setListQDraft('')
    setFilter({ layer: '', status: '', kind: '', q: '', sort: 'updated_desc', ...patch })
    setTab('list')
  }
  const listFilterActive = !!(filter.q || filter.layer || filter.status || filter.kind || filter.sort !== 'updated_desc')
  const clearList = () => {
    setListQDraft('')
    setFilter({ layer: '', status: '', kind: '', q: '', sort: 'updated_desc' })
  }
  const applyListQuery = () => setFilter((f) => ({ ...f, q: listQDraft.trim() }))
  const reviewFilterActive = !!(reviewFilter.q || reviewFilter.layer || reviewFilter.kind || reviewFilter.source
    || reviewFilter.range || reviewFilter.sort !== 'updated_desc')
  const clearReview = () => {
    setQdraft('')
    setReviewGroup('kind')
    setReviewFilter({ layer: '', kind: '', q: '', source: '', sort: 'updated_desc', range: '' })
  }
  const applyReviewQuery = () => setReviewFilter((f) => ({ ...f, q: qDraft.trim() }))
  const TABS = [
    ['overview', '概览'], ['list', '记忆'], ['review', `审核${pendingCount ? ` (${pendingCount})` : ''}`],
    ['persona', '人格'], ['graph', '云图'], ['config', '配置'],
    ['recycle', `回收站${recycleCount ? ` (${recycleCount})` : ''}`], ['about', '关于'],
  ]

  return (
    <div className="ml-root">
      <div className="ml-tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={'ml-tab' + (tab === id ? ' ml-on' : '')} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {!!connError && (
        <div className="ml-conn-error" role="alert">
          <span>连接记忆库失败：{connError}。这不代表记忆为空 —— 数据还在，只是面板没连上本地服务；请重启 DSH 后重试。</span>
          <button onClick={loadOverview}>重试</button>
        </div>
      )}
      {!!paneError && (
        <div className="ml-conn-error" role="alert">
          <span>当前页加载失败：{paneError}。数据还在，可重试。</span>
          <button onClick={() => {
            setPaneError('')
            if (tab === 'list') loadList(); else if (tab === 'review') loadReview()
            else if (tab === 'graph') loadGraph(); else if (tab === 'persona') loadPersona()
            else if (tab === 'config') loadCfg(); else if (tab === 'recycle') loadRecycle()
            else if (tab === 'about') loadPluginInfo()
            else { loadOverview(); loadPatrol(); loadWorking() }
          }}>重试</button>
        </div>
      )}

      {tab === 'overview' && ov && (
        <div className="ml-pane">
          <div className="ml-stats">
            <button type="button" className="ml-stat ml-stat-btn" title="查看长期记忆" onClick={() => jumpList({ layer: 'ltm', status: 'active' })}><b>{ov.totals.ltmActive}</b><span>长期记忆</span></button>
            <button type="button" className="ml-stat ml-stat-btn" title="查看短期记忆" onClick={() => jumpList({ layer: 'stm', status: 'active' })}><b>{ov.totals.stmActive}</b><span>短期记忆</span></button>
            <button type="button" className="ml-stat ml-stat-btn" title="去审核中心" onClick={() => setTab('review')}><b>{ov.totals.pending}</b><span>待审核</span></button>
            <div className="ml-stat"><b>{ov.due}</b><span>待复习（到期）</span></div>
            <button type="button" className="ml-stat ml-stat-btn" title="查看沉睡记忆" onClick={() => jumpList({ status: 'sleeping' })}><b>{ov.totals.sleeping}</b><span>沉睡中</span></button>
          </div>
          <div className="ml-panel">
            <div className="ml-panel-head"><span>记忆强度分布（长期）</span><button onClick={runSweep}>立即清扫</button></div>
            <div className="ml-bars">
              <div className="ml-bar-row"><span>强 (≥2)</span><div className="ml-bar"><i style={{ width: pct(ov.strengthBuckets.high, ov.totals.ltmActive), background: '#10B981' }} /></div><b>{ov.strengthBuckets.high}</b></div>
              <div className="ml-bar-row"><span>中 (0.6–2)</span><div className="ml-bar"><i style={{ width: pct(ov.strengthBuckets.mid, ov.totals.ltmActive), background: '#F59E0B' }} /></div><b>{ov.strengthBuckets.mid}</b></div>
              <div className="ml-bar-row"><span>弱 (&lt;0.6)</span><div className="ml-bar"><i style={{ width: pct(ov.strengthBuckets.low, ov.totals.ltmActive), background: '#EF4444' }} /></div><b>{ov.strengthBuckets.low}</b></div>
            </div>
          </div>
          <div className="ml-panel">
            <div className="ml-panel-head"><span>遗忘曲线（近 30 天实际强度）</span></div>
            <CurveChart curve={ov.curve} />
          </div>
          <div className="ml-panel">
            <div className="ml-panel-head">
              <span>夜巡 · {patrol?.latest?.day || '还没有报告'}</span>
              <span className="ml-graph-tools">
                {patrol?.latest && <button onClick={() => setPatrolOpen(!patrolOpen)}>{patrolOpen ? '收起' : '查看报告'}</button>}
                <button onClick={async () => { if (!queueOpen) loadQueue(); setQueueOpen(!queueOpen) }}>{queueOpen ? '收起队列' : '处理队列'}</button>
                <button onClick={async () => { const r = await api('/patrol', { method: 'POST', body: {} }); say(r.ok ? '夜巡完成：' + r.summary : '夜巡失败'); loadPatrol(); loadOverview(); if (queueOpen) loadQueue() }}>立即夜巡</button>
              </span>
            </div>
            {patrol?.latest
              ? <>
                <div className="ml-hint">{patrol.latest.summary}</div>
                {patrolOpen && <pre className="ml-patrol">{patrol.content}</pre>}
              </>
              : <div className="ml-empty">每天 18 点后自动生成（也可以点「立即夜巡」）</div>}
          </div>
          {queueOpen && queue && (
            <div className="ml-panel">
              <div className="ml-panel-head">
                <span>夜巡队列 · 可直接处理{queue.truncated ? `（只扫最近 ${queue.scanLimit} 条）` : ''}</span>
                <button onClick={loadQueue}>刷新</button>
              </div>
              {!queue.neverHit.length && !queue.dups.length && !queue.conflicts.length && !queue.fading.length && !queue.unclassified.length
                ? <div className="ml-empty">队列是空的 ✓</div>
                : <>
                  {!!queue.neverHit.length && <>
                    <div className="ml-q-sec">久未命中（{queue.neverHit.length}）· 没被用过的记忆</div>
                    {queue.neverHit.map((it) => (
                      <div key={it.id} className="ml-q-row">
                        <span className="ml-q-id">#{it.id}</span>
                        <span className="ml-q-title" title={it.title}>{it.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('strengthen', { ids: [it.id] })}>留用·强化</button>
                          <button className="ml-danger" onClick={() => patrolAct('delete', { ids: [it.id] })}>删除</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.dups.length && <>
                    <div className="ml-q-sec">疑似重复（{queue.dups.length} 对）· 选一条保留，另一条归档</div>
                    {queue.dups.map((p) => (
                      <div key={p.a.id + '-' + p.b.id} className="ml-q-row">
                        <span className="ml-q-title" title={`#${p.a.id} ${p.a.title} ↔ #${p.b.id} ${p.b.title}`}>#{p.a.id} {p.a.title} ↔ #{p.b.id} {p.b.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('merge', { keep: p.a.id, ids: [p.a.id, p.b.id] })}>保留 A</button>
                          <button onClick={() => patrolAct('merge', { keep: p.b.id, ids: [p.a.id, p.b.id] })}>保留 B</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.conflicts.length && <>
                    <div className="ml-q-sec">矛盾候选（{queue.conflicts.length} 对）· 口径相反，选一条留下</div>
                    {queue.conflicts.map((p) => (
                      <div key={p.a.id + '-' + p.b.id} className="ml-q-row">
                        <span className="ml-q-title" title={`#${p.a.id} ${p.a.title} ↔ #${p.b.id} ${p.b.title}`}>#{p.a.id} {p.a.title} ↔ #{p.b.id} {p.b.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('delete', { ids: [p.b.id] })}>删 B</button>
                          <button onClick={() => patrolAct('delete', { ids: [p.a.id] })}>删 A</button>
                          <button onClick={() => patrolAct('sleep', { ids: [p.a.id, p.b.id] })}>都先睡</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.fading.length && <>
                    <div className="ml-q-sec">将被遗忘（{queue.fading.length}）· 强度低，快要沉睡</div>
                    {queue.fading.map((it) => (
                      <div key={it.id} className="ml-q-row">
                        <span className="ml-q-id">#{it.id}</span>
                        <span className="ml-q-title" title={it.title}>{it.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('strengthen', { ids: [it.id] })}>强化</button>
                          <button onClick={() => patrolAct('sleep', { ids: [it.id] })}>任它睡</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.unclassified.length && <>
                    <div className="ml-q-sec">未归类（{queue.unclassified.length}）· 补个标签就能进云图</div>
                    {queue.unclassified.map((it) => (
                      <div key={it.id} className="ml-q-row">
                        <span className="ml-q-id">#{it.id}</span>
                        <span className="ml-q-title" title={it.title}>{it.title}</span>
                        <span className="ml-q-actions">
                          <form className="ml-q-tag-form" onSubmit={(e) => {
                            e.preventDefault()
                            const v = String(new FormData(e.currentTarget).get('tag') || '').trim()
                            if (v) patrolAct('tag', { ids: [it.id], tag: v })
                          }}>
                            <input className="ml-q-tag" name="tag" placeholder="输入标签后回车" aria-label={'给 #' + it.id + ' 添加标签'} />
                            <button type="submit">添加</button>
                          </form>
                        </span>
                      </div>
                    ))}
                  </>}
                </>}
            </div>
          )}
          {!!working.length && (
            <div className="ml-panel">
              <div className="ml-panel-head"><span>待办 / 承诺（工作记忆）</span></div>
              {working.map((w) => (
                <div key={w.id} className="ml-working-row">
                  <span className="ml-working-main">
                    {w.suggested ? <em className="ml-chip ml-chip-pending">建议</em> : null}
                    <em className="ml-chip">{w.kind === 'promise' ? '承诺' : '待办'}</em>
                    <span>{w.text}</span>
                  </span>
                  <span className="ml-q-actions">
                    {w.suggested
                      ? <>
                          <button onClick={async () => { const r = await api('/working', { method: 'POST', body: { action: 'confirm', id: w.id } }); say(r.ok ? '已保留' : '操作失败：' + (r.error || '未知错误')); loadWorking() }}>保留</button>
                          <button className="ml-danger" onClick={async () => { const r = await api('/working', { method: 'POST', body: { action: 'drop', id: w.id } }); say(r.ok ? '已忽略' : '操作失败：' + (r.error || '未知错误')); loadWorking() }}>忽略</button>
                        </>
                      : <button onClick={async () => { const r = await api('/working', { method: 'POST', body: { action: 'complete', text: w.text } }); say(r.ok ? '已标记完成' : '操作失败：' + (r.error || '未知错误')); loadWorking() }}>完成</button>}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'list' && (
        <div className="ml-pane">
          <div className="ml-filter">
            <input
              placeholder="搜索标题或正文…" aria-label="搜索记忆"
              value={listQDraft} onChange={(e) => setListQDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') applyListQuery() }}
            />
            <select aria-label="按层次筛选" value={filter.layer} onChange={(e) => setFilter({ ...filter, layer: e.target.value })}>
              <option value="">全部层次</option><option value="ltm">长期</option><option value="stm">短期</option>
            </select>
            <select aria-label="按状态筛选" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
              <option value="">全部（不含回收站）</option><option value="active">生效</option><option value="pending">待审</option>
              <option value="sleeping">沉睡</option><option value="rejected">已驳回</option>
            </select>
            <select aria-label="按类型筛选" value={filter.kind} onChange={(e) => setFilter({ ...filter, kind: e.target.value })}>
              <option value="">全部类型</option>
              {Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select aria-label="排序方式" value={filter.sort} onChange={(e) => setFilter({ ...filter, sort: e.target.value })}>
              {LIST_SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
            <button type="button" onClick={applyListQuery}>查询</button>
            {listFilterActive && <button type="button" onClick={clearList}>清除筛选</button>}
            <span className="ml-dim">{listFilterActive ? '筛选后 ' : ''}共 {itemsTotal} 条记忆</span>
          </div>
          {items.length ? items.map((m) => (
            <MemoryCard key={m.id} m={m} selectable onAct={(a, mm) => a === 'reinforce' ? onReinforce(mm) : act(a, mm)} />
          )) : <div className="ml-empty">{listFilterActive ? '没有匹配筛选条件的记忆' : '记忆库是空的'}</div>}
          {itemsTotal > items.length && (
            <div className="ml-hint">显示 {items.length} / 共 {itemsTotal} 条（已截断）
              <button onClick={() => loadList(true)}>加载更多</button></div>
          )}
        </div>
      )}

      {tab === 'recycle' && (
        <div className="ml-pane">
          <div className="ml-recycle-head">
            <div className="ml-hint">回收站里的记忆还没被真正删掉 —— 点「恢复」会回到删除前的状态（沉睡过的回沉睡，否则回生效）；点「彻底删除」或「清空回收站」才会永久移除，无法恢复。</div>
            {(recycleItems.length > 0 || recycleTotal > 0) && (
              <button type="button" className="ml-danger" onClick={purgeAllRecycle}>清空回收站</button>
            )}
          </div>
          {recycleItems.length ? recycleItems.map((m) => (
            <MemoryCard key={m.id} m={m} onAct={act} onPurge={purgeOne} />
          )) : <div className="ml-empty">回收站是空的 ✓</div>}
          {recycleTotal > recycleItems.length && (
            <div className="ml-hint">显示 {recycleItems.length} / 共 {recycleTotal} 条（已截断）
              <button onClick={() => loadRecycle(true)}>加载更多</button></div>
          )}
        </div>
      )}

      {tab === 'review' && (
        <div className="ml-pane">
          <div className="ml-hint">长期记忆写入与晋升都要过这里：通过 → 生效参与召回；驳回 → 进已驳回（可重新提交）。</div>
          <div className="ml-filter">
            <input
              placeholder="搜索待审标题或正文…" aria-label="搜索待审记忆"
              value={qDraft} onChange={(e) => setQdraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') applyReviewQuery() }}
            />
            <select aria-label="按层次筛选" value={reviewFilter.layer} onChange={(e) => setReviewFilter({ ...reviewFilter, layer: e.target.value })}>
              <option value="">全部层次</option><option value="ltm">长期</option><option value="stm">短期</option>
            </select>
            <select aria-label="按类型筛选" value={reviewFilter.kind} onChange={(e) => setReviewFilter({ ...reviewFilter, kind: e.target.value })}>
              <option value="">全部类型</option>
              {Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select aria-label="按来源筛选" value={reviewFilter.source} onChange={(e) => setReviewFilter({ ...reviewFilter, source: e.target.value })}>
              <option value="">全部来源</option>
              {Object.entries(SOURCE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select aria-label="按提交时间范围筛选" value={reviewFilter.range} onChange={(e) => setReviewFilter({ ...reviewFilter, range: e.target.value })}>
              <option value="">全部时间</option><option value="today">今天提交</option>
              <option value="7d">近 7 天</option><option value="30d">近 30 天</option>
            </select>
            <select aria-label="排序方式" value={reviewFilter.sort} onChange={(e) => {
              const sort = e.target.value
              setReviewFilter({ ...reviewFilter, sort })
              // 选时间/强度排序时自动切到平铺，避免类别分组打散全局顺序；仍可手动切回分组
              setReviewGroup(sort === 'updated_desc' ? 'kind' : 'none')
            }}>
              {LIST_SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
            <select aria-label="列表分组方式" value={reviewGroup} onChange={(e) => setReviewGroup(e.target.value)}>
              <option value="kind">按类别分组</option>
              <option value="none">不分组（按排序平铺）</option>
            </select>
            <button type="button" onClick={applyReviewQuery}>查询</button>
            {reviewFilterActive && <button type="button" onClick={clearReview}>清除筛选</button>}
            <span className="ml-dim">{reviewFilterActive ? '筛选后 ' : ''}共 {reviewTotal} 条待审</span>
          </div>
          {reviewItems.length
            ? (reviewGroup === 'kind'
              ? groupByKind(reviewItems).map(([kind, items]) => (
                <div className="ml-kind-group" key={kind}>
                  <div className="ml-kind-group-head">
                    <span className="ml-kind-dot" style={{ background: KIND_COLOR[kind] || '#6B7280' }} />
                    <b>{KIND_LABEL[kind] || kind}</b>
                    <span>{items.length} 条待审</span>
                  </div>
                  {items.map((m) => <MemoryCard key={m.id} m={m} onAct={act} />)}
                </div>
              ))
              : (
                <div className="ml-kind-group">
                  <div className="ml-kind-group-head">
                    <span className="ml-kind-dot" style={{ background: 'var(--dsw-alias-accent, #2563eb)' }} />
                    <b>按当前排序</b>
                    <span>{reviewItems.length} 条待审</span>
                  </div>
                  {reviewItems.map((m) => <MemoryCard key={m.id} m={m} onAct={act} />)}
                </div>
              ))
            : <div className="ml-empty">{reviewFilterActive ? '没有匹配筛选条件的待审记忆' : '审核队列是空的 ✓'}</div>}
          {reviewTotal > reviewItems.length && (
            <div className="ml-hint">显示 {reviewItems.length} / 共 {reviewTotal} 条待审（已截断{reviewGroup === 'kind' ? '，分组计数为已加载部分' : ''}）
              <button onClick={() => loadReview(true)}>加载更多</button></div>
          )}
        </div>
      )}

      {tab === 'persona' && persona && (
        <div className="ml-pane">
          <div className="ml-panel-head">
            <span>当前画像 {persona.current ? (persona.current.exact ? `（快照 ${persona.current.createdAt.slice(0, 10)}）` : '（实时聚合，尚未快照）') : ''}</span>
            <button onClick={synthesize}>立即合成</button>
          </div>
          {persona.current
            ? <div className="ml-md" dangerouslySetInnerHTML={{ __html: mdToHtml(persona.current.content) }} />
            : <div className="ml-empty">还没有画像 —— 等长期记忆里出现特质/偏好/目标类内容后合成。</div>}
          {(!!persona.evidence?.length || !!persona.excludedEvidence?.length) && (
            <div className="ml-panel">
              <div className="ml-panel-head"><span>画像证据（{persona.evidence?.length || 0} 条在用）</span></div>
              {(persona.evidence || []).map((e) => (
                <div key={e.id} className="ml-q-row">
                  <span className="ml-q-id">#{e.id}</span>
                  <span className="ml-q-title">{e.title}</span>
                  <span className="ml-q-meta">{KIND_LABEL[e.kind] || e.kind} · 强度 {Number(e.strength).toFixed(2)}</span>
                  <span className="ml-q-actions">
                    <button onClick={async () => {
                      const r = await api('/persona/exclude', { method: 'POST', body: { id: e.id } })
                      say(r.ok ? '已从画像排除' : '操作失败：' + (r.error || '未知错误')); loadPersona()
                    }}>否定这条</button>
                  </span>
                </div>
              ))}
              {!!persona.excludedEvidence?.length && (
                <>
                  <div className="ml-q-sec">已排除（{persona.excludedEvidence.length}）· 不参与下次合成</div>
                  {persona.excludedEvidence.map((e) => (
                    <div key={e.id} className="ml-q-row">
                      <span className="ml-q-id">#{e.id}</span>
                      <span className="ml-q-title">{e.title}</span>
                      <span className="ml-q-actions">
                        <button onClick={async () => {
                          const r = await api('/persona/exclude', { method: 'POST', body: { id: e.id, exclude: false } })
                          say(r.ok ? '已恢复' : '操作失败：' + (r.error || '未知错误')); loadPersona()
                        }}>恢复</button>
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
          {!!persona.timeline?.length && (
            <>
              <div className="ml-panel-head" style={{ marginTop: 14 }}><span>成长时间线（{persona.timeline.length} 版）</span></div>
              <div className="ml-timeline">
                {persona.timeline.map((s) => (
                  <div key={s.id} className="ml-snap" role="button" tabIndex={0} onClick={async () => {
                    const d = await api('/persona/snapshot?id=' + s.id)
                    if (d.ok) setPersona((p) => ({ ...p, viewing: d.snapshot, viewingEvidence: d.evidence || [] }))
                    else say('打开快照失败：' + (d.error || '未知错误'))
                  }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }}>
                    <b>v{persona.timeline.length - persona.timeline.indexOf(s)} · {s.created_at.slice(0, 16).replace('T', ' ')}</b>
                    <span>{s.trigger} · 素材 {s.memory_count} 条 · {s.summary.slice(0, 40)}…</span>
                  </div>
                ))}
              </div>
              {persona.viewing && (
                <div className="ml-md ml-snap-view">
                  <div className="ml-panel-head"><span>历史快照 #{persona.viewing.id}</span><button onClick={() => setPersona((p) => ({ ...p, viewing: null }))}>关闭</button></div>
                  {persona.current && (() => {
                    const d = diffLines(persona.viewing.content, persona.current.content)
                    return (
                      <div className="ml-diff">
                        <div>与当前版本的差异：新增 {d.added.length} 行 · 消失 {d.removed.length} 行</div>
                        {d.added.slice(0, 5).map((l, i) => <div key={'a' + i} className="ml-diff-add">+ {l}</div>)}
                        {d.removed.slice(0, 5).map((l, i) => <div key={'r' + i} className="ml-diff-del">− {l}</div>)}
                      </div>
                    )
                  })()}
                  {!!persona.viewingEvidence?.length && (
                    <div className="ml-evidence">
                      <div className="ml-q-sec">这版画像的证据链（{persona.viewingEvidence.length} 条）</div>
                      {persona.viewingEvidence.map((e) => (
                        <div key={e.id} className="ml-q-row">
                          <span className="ml-q-id">#{e.id}</span>
                          <span className="ml-q-title">{e.title}</span>
                          <span className="ml-q-meta">
                            {KIND_LABEL[e.kind] || e.kind} · {SOURCE_LABEL[e.source] || e.source || '—'} · 强度 {Number(e.strength).toFixed(2)}
                            {' · '}命中 {e.hits} · 确认 {e.confirmed} 次{e.lastReview ? ` · 复习于 ${String(e.lastReview).slice(0, 10)}` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div dangerouslySetInnerHTML={{ __html: mdToHtml(persona.viewing.content) }} />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'graph' && (
        <div className="ml-pane">
          <div className="ml-panel-head">
            <span>记忆星云 · {graphData?.nodes?.length ?? 0} 节点{graphData?.truncated ? `（共 ${graphData.totalNodes} 条，仅显示强度最高的 ${graphData.nodes.length} 条）` : ''}</span>
            <span className="ml-graph-tools">
              <button className={autoRotate ? 'ml-tgl-on' : ''} onClick={() => setAutoRotate(!autoRotate)}>{autoRotate ? '◉ 自转' : '○ 自转'}</button>
              <button className={showLabels ? 'ml-tgl-on' : ''} onClick={() => setShowLabels(!showLabels)}>{showLabels ? '◉ 标签' : '○ 标签'}</button>
              <button type="button" onClick={() => setGraphReset((n) => n + 1)} title="回到默认视角与缩放（也可双击画布空白处）">重置视角</button>
              <button onClick={() => setGraphFull(true)}>放大查看</button>
            </span>
          </div>
          <div className="ml-graph-wrap ml-graph-nebula" style={{ height: 500 }} role="region" aria-label="记忆星云图（下方提供节点列表键盘入口）">
            <NebulaGraph data={graphData} onSelect={setSelectedNode} selectedId={selectedNode?.id} autoRotate={autoRotate} showLabels={showLabels} paused={graphFull} resetSignal={graphReset} />
            {selectedNode && (
              <NodeInfoCard
                node={selectedNode}
                neighbors={graphData?.edges ? graphData.edges.filter((e) => e.a === selectedNode.id || e.b === selectedNode.id).length : 0}
                onClose={() => setSelectedNode(null)}
              />
            )}
          </div>
          {!!graphData?.nodes?.length && (
            <details className="ml-panel" style={{ marginTop: 8 }}>
              <summary>节点列表（键盘 / 无障碍入口，共 {graphData.nodes.length} 个）</summary>
              <div className="ml-tags" style={{ marginTop: 8 }}>
                {graphData.nodes.map((n) => (
                  <button key={n.id} type="button" className="ml-tab" onClick={() => setSelectedNode(n)} aria-pressed={selectedNode?.id === n.id}>
                    #{n.id} {n.label || n.title}
                  </button>
                ))}
              </div>
            </details>
          )}
          {graphFull && createPortal(
            <div className="ml-modal-mask" onClick={(e) => { if (e.target === e.currentTarget) setGraphFull(false) }}>
              <div className="ml-modal ml-modal-graph" role="dialog" aria-modal="true" aria-label="记忆星云全屏视图" data-windows-titlebar>
                <div className="ml-modal-head">
                  <span>记忆星云</span>
                  <button autoFocus aria-label="关闭全屏星云" onClick={() => setGraphFull(false)}>×</button>
                </div>
                <div className="ml-graph-wrap ml-graph-full ml-graph-nebula">
                  <NebulaGraph data={graphData} onSelect={setSelectedNode} selectedId={selectedNode?.id} autoRotate={autoRotate} showLabels={showLabels} resetSignal={graphReset} />
                  {selectedNode && (
                    <NodeInfoCard
                      node={selectedNode}
                      neighbors={graphData?.edges ? graphData.edges.filter((e) => e.a === selectedNode.id || e.b === selectedNode.id).length : 0}
                      onClose={() => setSelectedNode(null)}
                    />
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )}
        </div>
      )}

      {tab === 'config' && cfg && <ConfigForm cfg={cfg} onSave={saveCfg} onImported={() => { loadOverview(); loadList(); loadReview(); loadRecycle(); loadCfg() }} />}

      {tab === 'about' && (
        <div className="ml-pane ml-about">
          {pluginInfo ? (
            <>
              <div className="ml-about-hero">
                <div className="ml-about-logo" aria-hidden="true">🧠</div>
                <div>
                  <div className="ml-about-title">
                    <b>忆枢 · Memory Lattice</b>
                    <em className="ml-chip ml-chip-stm">{pluginInfo.version ? 'v' + pluginInfo.version : '版本未知'}</em>
                  </div>
                  <p>带艾宾浩斯遗忘曲线的 DSH 本地记忆插件：短期记忆会过期，长期记忆按 SM-2 复习，久不用会沉睡可复活，新记忆先过审核中心，人格画像从记忆里长出来。</p>
                </div>
              </div>
              <div className="ml-about-grid">
                <div className="ml-about-card"><b>记忆生命周期</b><span>短期 / 长期双层，艾宾浩斯衰减、SM-2 复习、沉睡与唤醒，强弱变化可在遗忘曲线中查看。</span></div>
                <div className="ml-about-card"><b>审核与可控</b><span>长期写入先过审核中心，来源与状态可追溯；审核模式只由宿主设置同步，导入文件不能改写。</span></div>
                <div className="ml-about-card"><b>遗忘曲线与星云</b><span>近 30 天平均强度曲线，加上可交互的 3D 记忆星云，按类别聚簇、按强度点亮。</span></div>
                <div className="ml-about-card"><b>本地向量召回</b><span>分布论向量在本机计算，零出站补足「换个说法、字面不沾边」的检索死角。</span></div>
                <div className="ml-about-card"><b>备份与迁移</b><span>全量 / 增量备份、口令加密、跨机同步与多格式导入预览，调度状态一起搬。</span></div>
                <div className="ml-about-card"><b>画像与夜巡</b><span>从长期记忆持续合成人格画像，每日夜巡生成报告并提供可直接处理的队列。</span></div>
              </div>
              <div className="ml-panel">
                <div className="ml-panel-head"><span>数据与隐私</span></div>
                <ul className="ml-about-list">
                  <li>无需账号、无遥测、默认零出站；只有显式开启蒸馏或 LLM 人格合成并选择 Provider 后，对应文本才会发给该 Provider。</li>
                  <li>全部记忆保存在本机 SQLite 记忆库：<code className="ml-about-path">{pluginInfo.vaultDir || '（由环境变量指定）'}</code></li>
                  <li>备份支持口令加密；口令只从环境变量读取，不写入配置、日志或导出文件。</li>
                </ul>
              </div>
              <div className="ml-panel ml-about-meta">
                <span>许可：{pluginInfo.license || 'MIT'}</span>
                <span>作者：{pluginInfo.author || '澪梦 (Lumivox-wiz)'}</span>
                <span>备份格式：{pluginInfo.backupFormat || 'memory-lattice-export/v3'}</span>
                <a href={pluginInfo.repository || 'https://github.com/Lumivox-wiz/memory-lattice'} target="_blank" rel="noopener noreferrer">项目主页 ↗</a>
              </div>
            </>
          ) : paneError
            ? <div className="ml-empty">暂时读不到插件信息，请点上方「重试」。</div>
            : <div className="ml-empty">正在读取插件信息…</div>}
        </div>
      )}

      {toast && <div className="ml-toast" role="status" aria-live="polite">{toast}</div>}
    </div>
  )
}

function pct(v, total) { return total ? Math.min(100, Math.round(v / total * 100)) + '%' : '0%' }

function ConfigForm({ cfg, onSave, onImported }) {
  const s = cfg.settings || {}
  const [form, setForm] = useState({
    autoCapture: s.autoCapture !== false,
    autoRecall: s.autoRecall !== false,
    distillEnabled: s.distillEnabled === true,
    decayEnabled: s.decayEnabled !== false,
    personaEnabled: s.personaEnabled !== false,
    auditMode: s.auditMode === 'none' ? 'none' : 'all',
    captureProvider: s.captureProvider || '',
    captureModel: s.captureModel || '',
    stmTtlHours: String(s.stmTtlHours ?? 48),
    maxPerDay: String(s.maxPerDay ?? 80),
    captureMinChars: String(s.captureMinChars ?? 200),
    dedupThreshold: String(s.dedupThreshold ?? 0.85),
    recallLimit: String(s.recallLimit ?? 5),
    personaIntervalHours: String(s.personaIntervalHours ?? 24),
    personaAutoSynth: s.personaAutoSynth === true,
    personaProvider: s.personaProvider || '',
    personaModel: s.personaModel || '',
    retentionPolicy: s.retentionPolicy ?? 'event:90,knowledge:365',
    retentionCounts: s.retentionCounts ?? '',
    maxMemories: String(s.maxMemories ?? 20000),
    conflictAutoResolve: s.conflictAutoResolve === true,
    semanticRecall: s.semanticRecall === true,
    vectorRecall: s.vectorRecall !== false,
    backupAuto: s.backupAuto === true,
    backupEncrypt: s.backupEncrypt === true,
    backupIntervalHours: String(s.backupIntervalHours ?? 24),
    backupKeep: String(s.backupKeep ?? 7),
    backupDir: s.backupDir || '',
  })
  const [numErr, setNumErr] = useState('')
  // 与 index.js Config schema 对齐的范围（前端先拦，不等保存 500）
  const NUM_RULES = {
    stmTtlHours: [1, 720, '短期记忆生命期需在 1–720 小时之间'],
    maxPerDay: [1, 100000, '每日写入上限需为 ≥1 的整数'],
    captureMinChars: [0, 100000, '捕获最小字数需 ≥0'],
    dedupThreshold: [0.05, 1, '去重阈值需在 0.05–1 之间（0 会让所有长期记忆都被判重）'],
    recallLimit: [1, 20, '召回条数上限需在 1–20 之间'],
    personaIntervalHours: [6, 168, '人格合成间隔需在 6–168 小时之间'],
    maxMemories: [0, 10000000, '容量上限需 ≥0（0 = 不限）'],
    backupIntervalHours: [1, 720, '自动备份间隔需在 1–720 小时之间'],
    backupKeep: [1, 120, '自动备份保留份数需在 1–120 之间'],
  }
  const save = () => {
    const patch = { ...form }
    for (const [k, [lo, hi, msg]] of Object.entries(NUM_RULES)) {
      const raw = String(form[k] ?? '').trim()
      const n = Number(raw)
      if (raw === '' || !Number.isFinite(n) || n < lo || n > hi) { setNumErr(msg); return }
      patch[k] = n
    }
    setNumErr('')
    onSave(patch)
  }
  // Provider 列表（蒸馏出站必须让用户显式选择；拿不到 llm 服务就只剩「未选择」）
  const [providers, setProviders] = useState([])
  const [providerNote, setProviderNote] = useState('')
  useEffect(() => {
    api('/providers').then((d) => {
      if (d.ok) { setProviders(d.providers || []); setProviderNote(d.note || (d.providers?.length ? '' : '宿主没有可用的模型 Provider')) }
    })
  }, [])
  const models = providers.find((p) => p.id === form.captureProvider)?.models || []
  const personaModels = providers.find((p) => p.id === form.personaProvider)?.models || []
  const num = (k, label, hint) => {
    const [lo, hi] = NUM_RULES[k] || [0, 1e9]
    const step = k === 'dedupThreshold' ? '0.01' : '1'
    return (
      <label className="ml-field">
        <span>{label}</span>
        <input type="number" min={lo} max={hi} step={step} value={form[k]}
          onChange={(e) => { setForm({ ...form, [k]: e.target.value }); setNumErr('') }} />
        {hint && <small>{hint}</small>}
      </label>
    )
  }
  const bool = (k, label, hint) => (
    <label className="ml-field ml-field-check">
      <input type="checkbox" checked={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />
      <span>{label}</span>
      {hint && <small>{hint}</small>}
    </label>
  )
  return (
    <div className="ml-pane ml-config">
      <section className="ml-cfg-sec">
        <div className="ml-sec-title"><span>审核与捕获</span><span className="ml-dim">默认设置即可满足多数场景</span></div>
        <div className="ml-cfg-grid">
          <label className="ml-field ml-span-2">
            <span>审核模式</span>
            <select value={form.auditMode} onChange={(e) => setForm({ ...form, auditMode: e.target.value })}>
              <option value="all">all —— 长期记忆全部进审核中心（推荐）</option>
              <option value="none">none —— 全部免审直达</option>
            </select>
            <small>短期记忆永远免审（48h 生命期的草稿层）</small>
          </label>
          {bool('autoCapture', '自动捕获', '每轮对话结束把值得记的内容写进短期记忆（本地，不出网）')}
          {bool('distillEnabled', 'LLM 蒸馏（会出站）', '开启后每轮把最多 12,000 字对话发给你指定的模型 Provider 做压缩；默认关闭')}
          <label className="ml-field">
            <span>蒸馏 Provider</span>
            <select
              value={form.captureProvider}
              disabled={!form.distillEnabled}
              onChange={(e) => setForm({ ...form, captureProvider: e.target.value, captureModel: '' })}
            >
              <option value="">（未选择 · 不出站）</option>
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <small>{providerNote || '开启蒸馏后必须选一个；未选时插件不会发出任何请求'}</small>
          </label>
          <label className="ml-field">
            <span>蒸馏模型（可选）</span>
            <select
              value={form.captureModel}
              disabled={!form.distillEnabled || !models.length}
              onChange={(e) => setForm({ ...form, captureModel: e.target.value })}
            >
              <option value="">（用该 Provider 的默认模型）</option>
              {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <div className="ml-hint ml-span-2">
            隐私边界：自动捕获的原文只留在本地短期层，不会自动拼进系统提示；只有经你在审核中心批准的长期记忆才会被注入（免审模式下也会排除自动来源）。
            蒸馏关闭时零出站；开启但未选 Provider 时同样不出站。
          </div>
        </div>
      </section>
      <section className="ml-cfg-sec">
        <div className="ml-sec-title"><span>召回与遗忘</span></div>
        <div className="ml-cfg-grid">
          {bool('autoRecall', '自动召回注入', 'systemPrompt 注入记忆规则、待办与人格画像（仅可信记忆）')}
          {bool('decayEnabled', '遗忘衰减', '关闭后记忆不再沉睡（不推荐，就没有「遗忘」了）')}
          {bool('personaEnabled', '人格画像', '从长期记忆持续合成用户画像并注入会话')}
          {num('stmTtlHours', '短期记忆生命期（小时）')}
          {num('maxPerDay', '每日写入上限')}
          {num('captureMinChars', '捕获最小对话字数')}
          {num('dedupThreshold', '去重阈值 (0-1)', '与已有记忆相似度超过它就追加而不是新建')}
          {num('recallLimit', '召回条数上限')}
          {num('personaIntervalHours', '人格合成间隔（小时）')}
          {bool('personaAutoSynth', 'LLM 合成人格（会出站）', '开启后按间隔把画像素材发给你下面指定的 Provider；默认关 —— 关着时只跑本地规则兜底，零出站')}
          <label className="ml-field">
            <span>人格 Provider</span>
            <select
              value={form.personaProvider}
              disabled={!form.personaAutoSynth}
              onChange={(e) => setForm({ ...form, personaProvider: e.target.value, personaModel: '' })}
            >
              <option value="">（未选择 · 只跑本地兜底）</option>
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <small>{form.personaAutoSynth ? '必须选一个，否则每次合成都退回本地兜底' : '未开启 LLM 合成，此项不生效'}</small>
          </label>
          <label className="ml-field">
            <span>人格模型（可选）</span>
            <select
              value={form.personaModel}
              disabled={!form.personaAutoSynth || !personaModels.length}
              onChange={(e) => setForm({ ...form, personaModel: e.target.value })}
            >
              <option value="">（用该 Provider 的默认模型）</option>
              {personaModels.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
        </div>
      </section>
      <section className="ml-cfg-sec">
        <div className="ml-sec-title"><span>保留与容量</span></div>
        <div className="ml-cfg-grid">
          <div className="ml-span-2">
            <RetentionGrid
              daysText={form.retentionPolicy} countsText={form.retentionCounts}
              onChangeDays={(v) => setForm({ ...form, retentionPolicy: v })}
              onChangeCounts={(v) => setForm({ ...form, retentionCounts: v })}
            />
          </div>
          {num('maxMemories', '记忆库容量上限', '超过后从「最弱且没被用过」的开始淘汰（核心层豁免）；0 = 不限')}
          {bool('conflictAutoResolve', '矛盾自动裁决', '夜巡时把「0 命中且强度 < 1」的矛盾一方置为沉睡（可唤醒）；默认关')}
          {bool('vectorRecall', '本地向量语义召回', '分布论向量（本地计算、零出站）：补「换个说法、字面不沾边」的召回死角')}
          {bool('semanticRecall', '模型扩写召回（会出站）', 'memory_recall 结果不足时用模型改写查询；需先选 Provider，默认关')}
        </div>
      </section>
      <section className="ml-cfg-sec">
        <div className="ml-sec-title"><span>自动定时备份</span><span className="ml-dim">默认关闭；加密口令只从环境变量读取</span></div>
        <div className="ml-cfg-grid">
          {bool('backupAuto', '开启自动定时备份', '开启后按间隔把增量备份写进库内目录；默认关')}
          {bool('backupEncrypt', '自动备份加密', '需要设置环境变量 MEMORY_LATTICE_BACKUP_PASSPHRASE；缺失时跳过且不降级为明文')}
          {num('backupIntervalHours', '自动备份间隔（小时）')}
          {num('backupKeep', '保留份数（1–120）')}
          <label className="ml-field ml-span-2">
            <span>备份目录（记忆库内相对路径）</span>
            <input value={form.backupDir} placeholder="backups"
              onChange={(e) => setForm({ ...form, backupDir: e.target.value })} />
            <small>相对记忆库目录；留空使用 backups/，越界路径会自动回落到 backups/</small>
          </label>
        </div>
      </section>
      <section className="ml-cfg-sec">
        <div className="ml-sec-title"><span>备份、导出与导入</span></div>
        <BackupPanel cfg={cfg} />
        <ImportPanel onDone={onImported} />
      </section>
      <div className="ml-save-bar">
        {numErr && <span className="ml-note-err">配置未保存：{numErr}</span>}
        <div className="ml-actions">
          <button type="button" className="ml-primary" onClick={save}>保存配置</button>
          <button type="button" className="ml-danger" onClick={async () => {
            if (!window.confirm('将硬删除全部记忆、人格快照、待办与审计日志，且不可恢复。确定清空？')) return
            const r = await api('/wipe', { method: 'POST', body: { confirm: 'CLEAR' } })
            alert(r.ok ? `已清空：记忆 ${r.removed.memories} 条 · 画像快照 ${r.removed.personas} 条` : '清空失败：' + r.error)
            if (r.ok) onImported?.()
          }}>清空记忆库</button>
        </div>
      </div>
    </div>
  )
}

// ---------- 保留期限：按类型的图形化配置 ----------
// 之前是一行 "event:90,knowledge:365" 文本 —— 用户得记住类型名和格式，写错就静默不生效。
// 现在每个类型一个输入框：留空 = 不设期限；核心层（特质/偏好/目标）物理上不可设期限
// （它们在遗忘引擎里本来就不衰减，给个能填的框只会让人误以为能设）。
const RETENTION_KINDS = [
  { kind: 'knowledge', label: '知识' },
  { kind: 'decision', label: '决策' },
  { kind: 'mistake', label: '踩坑' },
  { kind: 'event', label: '事件' },
  { kind: 'fact', label: '事实' },
  { kind: 'preference', label: '偏好', core: true },
  { kind: 'goal', label: '目标', core: true },
  { kind: 'trait', label: '特质', core: true },
]
const parsePolicyMap = (text) => {
  const out = {}
  for (const part of String(text || '').split(',')) {
    const [k, d] = part.split(':').map((s) => String(s || '').trim())
    const n = Number(d)
    if (k && Number.isFinite(n) && n > 0) out[k] = Math.round(n)
  }
  return out
}
const formatPolicyMap = (map) => Object.entries(map)
  .filter(([k, d]) => d > 0 && !RETENTION_KINDS.some((x) => x.kind === k && x.core))
  .map(([k, d]) => `${k}:${d}`).join(',')

function RetentionGrid({ daysText, countsText, onChangeDays, onChangeCounts }) {
  const days = parsePolicyMap(daysText)
  const maxes = parsePolicyMap(countsText)
  const setOne = (map, kind, raw, emit) => {
    const next = { ...map }
    const n = Math.round(Number(raw))
    if (!raw || !Number.isFinite(n) || n <= 0) delete next[kind]
    else next[kind] = n
    emit(formatPolicyMap(next))
  }
  return (
    <div className="ml-field">
      <span>保留策略（按类型）</span>
      <div className="ml-retention-head">
        <span>类型</span><span>期限（天）</span><span>条数上限</span>
      </div>
      <div className="ml-retention-grid">
        {RETENTION_KINDS.map((k) => (
          <div key={k.kind} className={'ml-retention-cell' + (k.core ? ' ml-retention-core' : '')}>
            <span className="ml-retention-kind">{k.label}</span>
            {k.core ? (
              <em title="核心层永不衰减、也不设条数上限">无期限 · 不限条数</em>
            ) : (
              <>
                <input
                  type="number" min="1" placeholder="不限" title="超过这么多天且从没被召回 → 淘汰"
                  value={days[k.kind] ?? ''}
                  onChange={(e) => setOne(days, k.kind, e.target.value, onChangeDays)}
                />
                <input
                  type="number" min="1" placeholder="不限" title="这一类最多保留多少条，超出先淘汰最弱/最久未用的"
                  value={maxes[k.kind] ?? ''}
                  onChange={(e) => setOne(maxes, k.kind, e.target.value, onChangeCounts)}
                />
              </>
            )}
          </div>
        ))}
      </div>
      <small>
        期限：只淘汰「从没被召回」且超过天数的条目。条数：这一类超过上限时，按「命中次数 → 强度 → 最后更新」从弱到强淘汰。
        两者均为软删除（进回收站），留空 = 不限。核心层（特质 / 偏好 / 目标）永不淘汰。
      </small>
    </div>
  )
}

// ---------- 备份（加密 / 增量） ----------
// 全量适合「换机器」；增量适合「每天一次」：只带上次之后变过的条目 + 一份删除清单。
// 口令只在 POST body 里传一次，服务端 scrypt→AES-256-GCM 加密后回文本，这里直接存文件。
function BackupPanel({ cfg }) {
  const [mode, setMode] = useState('full')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [info, setInfo] = useState(null)
  const [err, setErr] = useState('')
  const [statusErr, setStatusErr] = useState('')
  const [watermark, setWatermark] = useState('')
  const [auto, setAuto] = useState(null)
  const [files, setFiles] = useState([])
  const [autoBusy, setAutoBusy] = useState(false)
  const [autoRes, setAutoRes] = useState(null)
  const [statusBusy, setStatusBusy] = useState(false)
  const loadStatus = useCallback(async (manual = false) => {
    if (manual) { setStatusBusy(true); setStatusErr('') }
    const d = await api('/backup')
    if (manual) setStatusBusy(false)
    if (!d.ok) { setStatusErr('读取备份状态失败：' + (d.error || '未知错误')); return }
    setStatusErr('')
    setWatermark(d.watermark || '')
    if (d.auto) setAuto(d.auto)
    setFiles(Array.isArray(d.files) ? d.files : [])
  }, [])
  // 保存配置后 cfg 会换新对象：顺带刷新自动备份状态（开关/间隔/目录可能刚改过）
  useEffect(() => { loadStatus() }, [loadStatus, cfg])
  const runAuto = async () => {
    setAutoBusy(true); setAutoRes(null)
    const r = await api('/backup', { method: 'POST', body: { autoRun: true } })
    setAutoBusy(false)
    setAutoRes(r)
    if (r.ok) await loadStatus()
  }
  const run = async () => {
    if (pass && pass.length < 8) { setErr('口令至少 8 个字符'); return }
    setBusy(true); setErr(''); setInfo(null)
    const r = await api('/backup', { method: 'POST', body: { full: mode === 'full', passphrase: pass } })
    setBusy(false)
    if (!r.ok) { setErr(r.error || '备份失败'); return }
    // 文件名跟随服务端实际模式：选了增量但还没有水位时服务端会按全量产出
    const actualMode = r.stats?.mode === 'incremental' ? 'delta' : 'full'
    const now = new Date()
    const p2 = (x) => String(x).padStart(2, '0')
    const stamp = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}_${p2(now.getHours())}${p2(now.getMinutes())}`
    const name = `memory-lattice-${actualMode}-${stamp}${pass ? '.enc' : ''}.json`
    const blob = new Blob([r.text], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = name
    // 部分浏览器要求锚点在 DOM 中才会触发下载
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    setInfo({ ...r.stats, name })
    // 下载触发后再确认水位：产出文本本身不推进，下载失败/中断不会让这段历史漏出下次增量
    const c = await api('/backup/commit', { method: 'POST', body: { watermark: r.watermark } })
    if (c.ok) setWatermark(c.watermark || r.watermark)
    else setErr('备份已生成，但水位确认失败：' + (c.error || '未知错误'))
    setPass('')
  }
  const latestFile = files[0]
  return (
    <div className="ml-field ml-import">
      <span>手动备份 / 导出</span>
      <div className="ml-import-row">
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="full">全量 —— 全部记忆与画像快照</option>
          <option value="incremental">增量 —— 只导出上次备份之后的变化{watermark ? '' : '（还没有备份记录，首次等同全量）'}</option>
        </select>
        <input
          type="password" placeholder="口令（可选，≥8 字符）" value={pass}
          onChange={(e) => setPass(e.target.value)} autoComplete="new-password"
        />
        <button className="ml-primary" disabled={busy} onClick={run}>{busy ? '生成中…' : '生成并下载'}</button>
      </div>
      <small>导出为 JSON 文件，可用于换机恢复或归档；填写口令后使用 AES-256-GCM 加密，恢复时需要同一口令。</small>
      {watermark && <small>上次备份水位：{watermark.replace('T', ' ').slice(0, 19)}（增量从这个时间点之后取）</small>}
      {info && (
        <div className="ml-import-preview">
          <div>
            {info.mode === 'incremental' ? '增量' : '全量'} · 记忆 <b>{info.memories}</b> 条
            {info.personas ? ` · 画像快照 ${info.personas}` : ''}
            {info.deletions ? ` · 删除记录 ${info.deletions}` : ''}
            {' · '}<b>{Math.max(1, Math.round(info.bytes / 1024))}KB</b>{info.encrypted ? ' · 已加密' : ' · 明文'}
          </div>
          <div className="ml-dim">{info.name}</div>
        </div>
      )}
      {err && <small className="ml-note-err">{err}</small>}

      <div className="ml-field" style={{ marginTop: 10 }}>
        <span>自动定时备份</span>
        {auto && (
          <div className="ml-dim">
            {auto.enabled
              ? `已开启 · 每 ${auto.intervalHours} 小时 · 保留 ${auto.keep} 份 · ${auto.encrypt ? '加密' : '明文'}`
              : '已关闭 —— 可在上方「自动定时备份」设置里开启'}
            {auto.lastAt ? ` · 上次 ${auto.lastAt.replace('T', ' ').slice(0, 19)}` : ''}
            <div>目录：{auto.dir}</div>
          </div>
        )}
        {latestFile && (
          <div className="ml-dim" title={latestFile.name}>
            目录里有 {files.length} 份可导入备份，最新：{latestFile.name}（{Math.max(1, Math.round(latestFile.size / 1024))}KB · {new Date(latestFile.mtime).toLocaleString('zh-CN')}）
          </div>
        )}
        <div className="ml-import-row">
          <button disabled={autoBusy} onClick={runAuto}>{autoBusy ? '执行中…' : '立即备份一次'}</button>
          <button type="button" disabled={statusBusy} onClick={() => loadStatus(true)}>{statusBusy ? '刷新中…' : '刷新状态'}</button>
        </div>
        {statusErr && <small className="ml-note-err">{statusErr}</small>}
        {autoRes && autoRes.ok && (
          <small className="ml-note-ok">
            已写入 <span title={autoRes.file}>{String(autoRes.file || '').split(/[\\/]/).pop()}</span>（{Math.max(1, Math.round(autoRes.bytes / 1024))}KB · 保留 {autoRes.kept} 份
            {autoRes.removed?.length ? ` · 清理旧备份 ${autoRes.removed.length} 份` : ''}）
          </small>
        )}
        {autoRes && !autoRes.ok && (
          <small className="ml-note-err">
            {autoRes.skipped === 'passphrase-missing'
              ? <>已开启加密，但环境变量 <code>MEMORY_LATTICE_BACKUP_PASSPHRASE</code> 未设置 —— 本次没有写任何文件，也不会退化成明文。设好环境变量后需重启 DSH 才会生效。</>
              : <>备份未执行：{autoRes.error || autoRes.skipped || '未知原因'}</>}
          </small>
        )}
        <small>
          自动备份的开关、间隔、份数、加密与目录在上方「自动定时备份」里设置；备份写在库内目录（越界路径会回落到 <code>backups/</code>）。
          开启加密时口令只从上述环境变量读取，不落配置、不进日志。
        </small>
      </div>

      <small>
        加密用 scrypt 派生 + AES-256-GCM 认证加密；口令不落盘、不进日志（忘了就无法恢复）。
        增量备份会带「对端已删除」清单，恢复时同步删除，不会越恢复越多。
      </small>
    </div>
  )
}

// ---------- 导入 / 迁移 ----------
// 流程刻意分两步：先解析预览（会发生什么），确认后才写库。
// 整库替换要求手输 REPLACE —— 和「清空记忆库」同级危险，不能只点一下。
function ImportPanel({ onDone }) {
  const [payload, setPayload] = useState('')
  const [fileName, setFileName] = useState('')
  const [mode, setMode] = useState('skip')
  const [preview, setPreview] = useState(null)
  const [confirmText, setConfirmText] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [src, setSrc] = useState({ kind: 'local', name: '' })
  const [dirFiles, setDirFiles] = useState([])
  const [dirPath, setDirPath] = useState('')

  const pick = async (file) => {
    if (!file) return
    setBusy(true); setMsg(''); setPreview(null)
    try {
      const text = await file.text()
      setPayload(text); setFileName(file.name); setSrc({ kind: 'local', name: file.name })
      const r = await api('/import/preview', { method: 'POST', body: { payload: text, mode, passphrase: pass } })
      if (r.ok) setPreview(r)
      else setMsg('解析失败：' + (r.error || '未知错误'))
    } catch (e) { setMsg('读取文件失败：' + String(e?.message || e)) }
    setBusy(false)
  }
  // 跨机同步入口：从备份目录里挑一份自家备份文件（目录通常指到同步盘）
  const loadDir = async () => {
    const r = await api('/backup')
    if (!r.ok) { setMsg('读不到备份目录：' + (r.error || '')); return }
    setDirFiles(r.files || []); setDirPath(r.dir || '')
    if (!r.files?.length) setMsg('备份目录里还没有备份文件（先点「立即备份一次」，或等定时任务跑一轮）')
  }
  const pickDir = async (name) => {
    if (!name) return
    setBusy(true); setMsg(''); setPreview(null); setPayload(''); setFileName('')
    setSrc({ kind: 'dir', name })
    const r = await api('/import/preview', { method: 'POST', body: { file: name, mode, passphrase: pass } })
    if (r.ok) setPreview(r)
    else setMsg('解析失败：' + (r.error || '未知错误'))
    setBusy(false)
  }
  const reqBody = (extra) => (src.kind === 'dir' ? { file: src.name, ...extra } : { payload, ...extra })
  const rePreview = async (nextMode) => {
    setMode(nextMode); setPreview(null)
    if (!payload && src.kind !== 'dir') return
    const r = await api('/import/preview', { method: 'POST', body: reqBody({ mode: nextMode, passphrase: pass }) })
    if (r.ok) setPreview(r); else setMsg('解析失败：' + (r.error || ''))
  }
  const run = async () => {
    if (mode === 'replace' && confirmText !== 'REPLACE') { setMsg('整库替换需要输入 REPLACE 确认'); return }
    setBusy(true); setMsg('')
    const r = await api('/import', { method: 'POST', body: reqBody({ mode, confirm: confirmText, passphrase: pass }) })
    setBusy(false)
    if (r.ok) {
      setMsg(`导入完成：新建 ${r.created} · 跳过 ${r.skipped} · 合并 ${r.merged} · 画像快照 ${r.personas}${r.wiped ? ` · 先清空 ${r.wiped}` : ''}`)
      setPreview(null); setPayload(''); setFileName(''); setConfirmText(''); setSrc({ kind: 'local', name: '' })
      onDone?.()
    } else setMsg('导入失败：' + (r.error || '未知错误'))
  }

  return (
    <div className="ml-field ml-import">
      <span>导入 / 迁移</span>
      <div className="ml-import-row">
        <input type="file" accept=".json,application/json" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
        {fileName && <span className="ml-dim">{fileName}</span>}
      </div>
      <div className="ml-import-row">
        <button onClick={loadDir}>从备份目录导入…</button>
        {dirFiles.length > 0 && (
          <select value={src.kind === 'dir' ? src.name : ''} onChange={(e) => pickDir(e.target.value)}>
            <option value="">选择备份文件…</option>
            {dirFiles.map((f) => (
              <option key={f.name} value={f.name}>
                {f.name} · {new Date(f.mtime).toLocaleString('zh-CN')} · {Math.round(f.size / 1024)}KB
              </option>
            ))}
          </select>
        )}
        {dirPath && <span className="ml-dim" title="备份目录">目录：{dirPath}</span>}
      </div>
      <div className="ml-import-row">
        <input type="password" placeholder="加密备份口令（明文文件留空）" value={pass} autoComplete="off"
          onChange={(e) => setPass(e.target.value)} onBlur={() => { if (payload || src.kind === 'dir') rePreview(mode) }} />
      </div>
      <div className="ml-import-row">
        <select value={mode} onChange={(e) => rePreview(e.target.value)}>
          <option value="skip">skip —— 同内容跳过，其余新建（推荐，可重复执行）</option>
          <option value="merge">merge —— 近似重复改为强化已有条目</option>
          <option value="new">new —— 全部新建（允许重复）</option>
          <option value="replace">replace —— 先清空再导入（危险）</option>
        </select>
      </div>
      {preview && (
        <div className="ml-import-preview">
          <div>共 <b>{preview.total}</b> 条 → 新建 <b>{preview.create}</b> · 跳过 <b>{preview.skip}</b> · 合并 <b>{preview.merge}</b>
            {preview.update ? <> · 更新 <b>{preview.update}</b></> : null}
            {preview.deleted ? ` · 同步删除 ${preview.deleted}` : ''}
            {preview.conflict ? ` · 同ID冲突 ${preview.conflict}（不覆盖本地）` : ''}
            {preview.sameSource === false && preview.total ? ' · 来源不同/未知，按新条目导入' : ''}
            {preview.personaTotal ? ` · 画像快照 ${preview.personaNew}/${preview.personaTotal} 新增` : ''}
            {preview.encrypted ? ' · 已解密' : ''}</div>
          <div className="ml-dim">
            {Object.entries(preview.byKind || {}).map(([k, n]) => `${KIND_LABEL[k] || k} ${n}`).join(' · ')}
          </div>
          {(preview.issues || []).length > 0 && <div className="ml-dim">提示：{preview.issues.join('；')}</div>}
          {mode === 'replace' && (
            <div className="ml-import-row">
              <input placeholder="输入 REPLACE 确认整库替换" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            </div>
          )}
          <div className="ml-import-row">
            <button className={mode === 'replace' ? 'ml-danger' : 'ml-primary'} disabled={busy} onClick={run}>
              {busy ? '导入中…' : mode === 'replace' ? '清空并导入' : '执行导入'}
            </button>
          </div>
        </div>
      )}
      {msg && <small className={/失败|错误|读不到|需要输入/.test(msg) ? 'ml-note-err' : 'ml-note-ok'}>{msg}</small>}
      <small>从本插件导出的 JSON 或别的工具的记忆 JSON 都能导入；调度状态（强度 / 间隔 / 复习次数）一起搬，导入后遗忘曲线接着走。<br />
        「从备份目录导入」走的是备份目录里的自家备份文件 —— 把该目录指到网盘/同步盘目录，就是<b>单向跨机同步</b>的入口（另一台机器点一下导入即可）。</small>
    </div>
  )
}

// ---------- 侧栏入口（弹窗） ----------
// 按钮样式对齐 memory-eternal 的 footer 模式：footerActions 是纵向 wrap 容器，
// 必须 :has() 把容器撑成整行，否则按钮被裁成一条缝（lesson from me-footer issue #2）。
function SidebarButton() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <button className="ml-footer-btn" title="忆枢 · 记忆库" onClick={() => setOpen(true)}>
        <span className="ml-footer-ico">🧠</span>
        <span className="ml-footer-label">忆枢记忆</span>
      </button>
      {open && createPortal(
        <div className="ml-modal-mask" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
          <div className="ml-modal" role="dialog" aria-modal="true" aria-label="忆枢记忆库" data-windows-titlebar>
            <div className="ml-modal-head">
              <span>忆枢 · 记忆库</span>
              <button autoFocus aria-label="关闭记忆库弹窗" onClick={() => setOpen(false)}>×</button>
            </div>
            <div className="ml-modal-body"><App /></div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

// ---------- 注册 ----------
export const inject = ['slots', 'locale']

export function apply(ctx) {
  ctx.effect(() => {
    const el = document.createElement('style')
    el.id = PLUGIN_ID + '-style'
    el.textContent = CSS
    document.head.appendChild(el)
    return () => el.remove()
  }, PLUGIN_ID + ': styles')

  ctx.effect(() => ctx.slots.inject('settings.section', () =>
    ctx.slots.register({
      name: 'settings.section', id: PLUGIN_ID, order: 26,
      label: () => '忆枢记忆', locale: PLUGIN_ID, inject: () => ({}),
    }, () => <App />),
  ), PLUGIN_ID + ': settings section')

  ctx.effect(() => ctx.slots.inject('sidebar.footer.action', () =>
    ctx.slots.register({
      name: 'sidebar.footer.action', id: PLUGIN_ID + ':footer', order: 101,
      label: () => '忆枢记忆', locale: PLUGIN_ID, inject: () => ({}),
    }, () => <SidebarButton />),
  ), PLUGIN_ID + ': sidebar entry')
}
