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
.ml-root, .ml-modal-mask, .ml-footer-btn, .ml-sidebar-btn {
  --ml-bg: var(--dsw-alias-bg-base, #f6f7f9);
  --ml-surface: var(--dsw-alias-bg-layer-1, #ffffff);
  --ml-surface-subtle: color-mix(in srgb, var(--ml-surface) 78%, var(--ml-bg));
  --ml-surface-hover: color-mix(in srgb, var(--ml-surface) 86%, var(--ml-accent));
  --ml-border: var(--dsw-alias-border-l1, #e2e5ea);
  --ml-border-strong: var(--dsw-alias-border-l2, #cbd2dc);
  --ml-text: var(--dsw-alias-label-primary, #1f2937);
  --ml-text-2: var(--dsw-alias-label-secondary, #5b6472);
  --ml-accent: var(--dsw-alias-accent, #2563eb);
  --ml-accent-fill: color-mix(in srgb, var(--ml-accent) 60%, #0b1b33);
  --ml-accent-text: color-mix(in srgb, var(--ml-accent) 78%, var(--ml-text));
  --ml-accent-soft: color-mix(in srgb, var(--ml-accent) 11%, transparent);
  --ml-accent-soft-strong: color-mix(in srgb, var(--ml-accent) 18%, transparent);
  --ml-ok: color-mix(in srgb, var(--ml-text) 42%, #15803d);
  --ml-ok-soft: color-mix(in srgb, var(--ml-ok) 13%, transparent);
  --ml-warn: color-mix(in srgb, var(--ml-text) 45%, #b45309);
  --ml-warn-soft: color-mix(in srgb, var(--ml-warn) 15%, transparent);
  --ml-danger: color-mix(in srgb, var(--ml-text) 38%, #b91c1c);
  --ml-danger-soft: color-mix(in srgb, var(--ml-danger) 11%, transparent);
  --ml-info: color-mix(in srgb, var(--ml-text) 40%, #0369a1);
  --ml-info-soft: color-mix(in srgb, var(--ml-info) 13%, transparent);
  --ml-shadow-sm: 0 1px 2px rgba(15,23,42,.05);
  --ml-shadow-md: 0 4px 12px rgba(15,23,42,.08);
  --ml-radius-sm: 6px;
  --ml-radius-md: 8px;
  --ml-radius-lg: 10px;
  --ml-radius-pill: 999px;
}
@media (prefers-color-scheme: dark) {
  .ml-root, .ml-modal-mask, .ml-footer-btn, .ml-sidebar-btn {
    --ml-bg: var(--dsw-alias-bg-base, #0f141c);
    --ml-surface: var(--dsw-alias-bg-layer-1, #161d28);
    --ml-border: var(--dsw-alias-border-l1, #2b3543);
    --ml-border-strong: var(--dsw-alias-border-l2, #3c485b);
    --ml-text: var(--dsw-alias-label-primary, #eef2f8);
    --ml-text-2: var(--dsw-alias-label-secondary, #a8b4c6);
    --ml-accent: var(--dsw-alias-accent, #6ea8ff);
  }
}
.ml-root { color: var(--ml-text); font-size: 13px; line-height: 1.5; }
.ml-root, .ml-root *, .ml-root *::before, .ml-root *::after { box-sizing: border-box; }
.ml-modal-mask, .ml-modal-mask *, .ml-footer-btn, .ml-sidebar-btn { box-sizing: border-box; }
.ml-root button, .ml-root input, .ml-root select, .ml-root textarea, .ml-modal-mask button { font-family: inherit; }
.ml-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
.ml-tab { display: inline-flex; align-items: center; gap: 6px; border: 1px solid transparent; background: transparent;
  color: var(--ml-text-2); border-radius: var(--ml-radius-md); padding: 6px 11px; font-size: 12.5px; font-weight: 500;
  line-height: 1.4; cursor: pointer; transition: background-color .15s ease, border-color .15s ease, color .15s ease; }
.ml-tab:hover { background: var(--ml-surface-subtle); color: var(--ml-text); }
.ml-tab.ml-on { background: var(--ml-accent-soft) !important; color: var(--ml-text) !important;
  border-color: color-mix(in srgb, var(--ml-accent) 32%, var(--ml-border)) !important; font-weight: 600;
  box-shadow: inset 0 -2px 0 var(--ml-accent); }
.ml-tab-count { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px;
  padding: 0 5px; border-radius: var(--ml-radius-pill); font-size: 11px; font-weight: 600; line-height: 1;
  background: var(--ml-surface-subtle); color: var(--ml-text-2); font-variant-numeric: tabular-nums; }
.ml-tab.ml-on .ml-tab-count { background: var(--ml-accent-fill); color: #fff; }
.ml-pane { display: flex; flex-direction: column; gap: 12px; }
.ml-page-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.ml-page-title { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; min-width: 0; }
.ml-page-title b { font-size: 15px; font-weight: 600; color: var(--ml-text); }
.ml-page-sub { font-size: 11.5px; line-height: 1.5; color: var(--ml-text-2); }
.ml-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
.ml-stat { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left;
  background: var(--ml-surface); border: 1px solid var(--ml-border); border-radius: var(--ml-radius-lg);
  padding: 12px 14px; min-height: 94px; font: inherit; color: inherit; box-shadow: var(--ml-shadow-sm);
  transition: border-color .15s ease, box-shadow .15s ease, background-color .15s ease, transform .15s ease; }
.ml-stat-btn { cursor: pointer; }
.ml-stat-btn:hover { transform: translateY(-1px); box-shadow: var(--ml-shadow-md); border-color: var(--ml-accent); background: var(--ml-surface-hover); }
.ml-stat-btn:active { transform: translateY(0); }
.ml-stat-btn:hover .ml-stat-meta { color: var(--ml-accent-text); }
.ml-stat-btn:hover .ml-stat-meta i { transform: translateX(2px); }
.ml-stat-static { background: var(--ml-surface-subtle); box-shadow: none; }
.ml-stat-label { font-size: 12px; font-weight: 500; color: var(--ml-text-2); }
.ml-stat b { display: block; font-size: 24px; line-height: 1.2; font-variant-numeric: tabular-nums; color: var(--ml-text); }
.ml-stat-meta { display: inline-flex; align-items: center; gap: 4px; margin-top: 2px; font-size: 11.5px; color: var(--ml-text-2); }
.ml-stat-meta i { font-style: normal; transition: transform .15s ease; }
.ml-strength { display: flex; flex-direction: column; gap: 10px; }
.ml-strength-bar { display: flex; width: 100%; height: 12px; border-radius: var(--ml-radius-pill); overflow: hidden;
  background: var(--ml-surface-subtle); border: 1px solid var(--ml-border); }
.ml-strength-bar > span { display: block; height: 100%; min-width: 0; }
.ml-strength-bar .ml-strength-empty { width: 100%; }
.ml-strength-legend { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
.ml-strength-item { display: flex; align-items: baseline; gap: 8px; padding: 8px 10px; min-width: 0;
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); background: var(--ml-surface-subtle); }
.ml-strength-name { display: inline-flex; align-items: center; gap: 6px; min-width: 0; font-size: 12px; color: var(--ml-text); }
.ml-strength-name i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; flex: none; }
.ml-strength-name em { font-style: normal; color: var(--ml-text-2); font-size: 11px; white-space: nowrap; }
.ml-strength-item b { margin-left: auto; font-size: 15px; line-height: 1.2; font-variant-numeric: tabular-nums; }
.ml-strength-pct { min-width: 34px; text-align: right; font-size: 11.5px; color: var(--ml-text-2); font-variant-numeric: tabular-nums; }
.ml-panel { background: var(--ml-surface); border: 1px solid var(--ml-border); border-radius: var(--ml-radius-lg); padding: 12px 14px; }
.ml-panel-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; font-weight: 600; }
.ml-bars { display: flex; flex-direction: column; gap: 8px; }
.ml-bar-row { display: grid; grid-template-columns: 90px 1fr 36px; align-items: center; gap: 8px; font-size: 12.5px; }
.ml-bar { height: 10px; background: var(--ml-surface-subtle); border-radius: var(--ml-radius-pill); overflow: hidden; }
.ml-bar i { display: block; height: 100%; border-radius: var(--ml-radius-pill); transition: width .3s; }
.ml-curve-wrap { width: 100%; }
.ml-curve { display: block; width: 100%; max-width: 720px; height: auto; }
.ml-curve-legend { display: flex; flex-wrap: wrap; gap: 8px 14px; font-size: 11.5px; margin: 0 0 8px; color: var(--ml-text-2); }
.ml-curve-legend span { display: inline-flex; align-items: center; gap: 5px; }
.ml-curve-legend i { display: inline-block; width: 20px; height: 0; border-top: 2px solid var(--ml-accent); }
.ml-curve-legend i.ml-theory { border-top: 1.5px dashed var(--ml-border-strong); }
.ml-curve-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  min-height: 170px; padding: 24px 16px; text-align: center; color: var(--ml-text-2);
  background: var(--ml-surface-subtle); border: 1px dashed var(--ml-border-strong); border-radius: var(--ml-radius-md); }
.ml-curve-empty b { color: var(--ml-text); font-size: 13px; }
.ml-curve-empty span { font-size: 12px; line-height: 1.55; max-width: 360px; }
.ml-overview-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 12px; align-items: stretch; }
.ml-overview-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ml-overview-left .ml-curve-panel, .ml-overview-right .ml-working-panel { flex: 1; }
.ml-panel-sub { font-weight: 400; font-size: 11.5px; color: var(--ml-text-2); }
.ml-panel-head > .ml-panel-sub { margin-left: auto; }
.ml-overview-subsection { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--ml-border); }
.ml-subhead { margin-bottom: 8px; }
.ml-empty-compact { padding: 14px 10px; }
.ml-filter { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.ml-filter input[type=text], .ml-filter input:not([type]) { flex: 1; min-width: 140px; padding: 6px 10px;
  border-radius: var(--ml-radius-md); border: 1px solid var(--ml-border-strong);
  background: var(--ml-bg); color: var(--ml-text); font-size: 12.5px; line-height: 1.45; }
.ml-filter select { padding: 6px 8px; border-radius: var(--ml-radius-md); border: 1px solid var(--ml-border-strong);
  background: var(--ml-bg); color: var(--ml-text); font-size: 12.5px; line-height: 1.45; }
.ml-root input:focus-visible, .ml-root select:focus-visible, .ml-root textarea:focus-visible {
  outline: 2px solid var(--ml-accent); outline-offset: 1px; border-color: var(--ml-accent); }
.ml-card { background: var(--ml-surface); border: 1px solid var(--ml-border);
  border-radius: var(--ml-radius-lg); padding: 10px 12px; transition: border-color .15s ease, box-shadow .15s ease; }
.ml-card:hover { border-color: color-mix(in srgb, var(--ml-accent) 45%, var(--ml-border)); box-shadow: var(--ml-shadow-sm); }
.ml-card[data-open="1"] { border-color: var(--ml-border-strong); box-shadow: var(--ml-shadow-sm); }
.ml-card[data-open="1"]:hover { border-color: var(--ml-accent); }
.ml-card[data-status=pending] { border-left: 3px solid var(--ml-warn); }
.ml-card[data-status=sleeping] { border-left: 3px solid var(--ml-text-2); }
.ml-card[data-status=sleeping] .ml-card-title { opacity: .65; }
.ml-card[data-status=rejected] { border-left: 3px solid var(--ml-text-2); }
.ml-card[data-status=rejected] .ml-card-title { opacity: .55; }
.ml-card[data-status=deleted] { border-left: 3px solid var(--ml-text-2); }
.ml-card[data-status=deleted] .ml-card-title { opacity: .6; }
.ml-card-head-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.ml-card-head { display: flex; align-items: center; gap: 8px; cursor: pointer; flex: 1; min-width: 0; border: none; background: transparent;
  color: inherit; font: inherit; padding: 0; text-align: left; border-radius: var(--ml-radius-sm); }
.ml-card-caret { flex: none; width: 14px; text-align: center; font-size: 11px; line-height: 1; opacity: .65; color: var(--ml-text-2);
  transform: rotate(0deg); transition: transform .15s ease, opacity .15s ease; }
.ml-card-caret.ml-open { transform: rotate(90deg); opacity: 1; color: var(--ml-accent); }
.ml-card-quick { display: flex; align-items: center; gap: 6px; flex: none; }
.ml-card-title { flex: 1; min-width: 0; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ml-kind-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.ml-kind-group { display: flex; flex-direction: column; gap: 8px; }
.ml-kind-group-head { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; margin: 0;
  border: none; border-bottom: 1px solid var(--ml-border); border-radius: var(--ml-radius-md) var(--ml-radius-md) 0 0;
  background: transparent; font: inherit; font-size: 12.5px; color: var(--ml-text-2); text-align: left; cursor: pointer;
  transition: background-color .15s ease; }
.ml-kind-group-head:hover { background: var(--ml-surface-subtle); }
.ml-kind-group-head b { font-size: 13px; color: var(--ml-text); }
.ml-kind-group-flat { cursor: default; }
.ml-kind-group-flat:hover { background: transparent; }
.ml-kind-caret { flex: none; width: 12px; text-align: center; font-size: 11px; line-height: 1; opacity: .65; color: var(--ml-text-2);
  transform: rotate(90deg); transition: transform .15s ease, opacity .15s ease; }
.ml-kind-caret.ml-collapsed { transform: rotate(0deg); }
.ml-kind-count { margin-left: auto; color: var(--ml-text-2); font-size: 11.5px; white-space: nowrap; }
.ml-card-meta { display: flex; gap: 4px; flex: none; flex-wrap: wrap; align-items: center; }
.ml-card-main { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.ml-card-main .ml-card-title { flex: none; }
.ml-chip.ml-chip-kind { background: var(--ml-surface-subtle); color: var(--ml-text-2); }
.ml-chip-str { font-variant-numeric: tabular-nums; }
.ml-chip.ml-str-high { background: var(--ml-ok-soft); color: var(--ml-ok); }
.ml-chip.ml-str-mid { background: var(--ml-warn-soft); color: var(--ml-warn); }
.ml-chip.ml-str-low { background: var(--ml-danger-soft); color: color-mix(in srgb, var(--ml-danger) 52%, var(--ml-text)); }
.ml-chip { font-size: 11px; font-style: normal; line-height: 1.35; padding: 2px 8px; border-radius: var(--ml-radius-pill);
  background: var(--ml-surface-subtle); color: var(--ml-text-2); }
.ml-chip-stm { background: var(--ml-info-soft); color: var(--ml-info); }
.ml-chip-pending { background: var(--ml-warn-soft); color: var(--ml-warn); }
.ml-chip-sleeping { background: var(--ml-surface-subtle); color: var(--ml-text-2); }
.ml-chip-rejected, .ml-chip-deleted { background: var(--ml-surface-subtle); color: var(--ml-text-2); }
.ml-card-body { margin-top: 10px; border-top: 1px solid var(--ml-border); padding-top: 10px; }
.ml-card[data-open="1"] .ml-card-title { font-weight: 600; }
.ml-card-foot { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 10px; padding-top: 8px;
  border-top: 1px solid var(--ml-border); color: var(--ml-text-2); font-size: 11.5px; line-height: 1.5; }
.ml-list-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr)); gap: 10px; align-items: start; }
.ml-list-grid .ml-card[data-open="1"] { grid-column: 1 / -1; border-color: color-mix(in srgb, var(--ml-accent) 35%, var(--ml-border)); box-shadow: var(--ml-shadow-md); }
.ml-list-grid .ml-card[data-open="1"] .ml-body { max-height: 300px; }
.ml-list-toolbar { display: grid; grid-template-columns: minmax(200px, 1.1fr) minmax(0, 2fr) auto; gap: 8px; align-items: center; }
.ml-list-search { display: flex; min-width: 0; }
.ml-list-search input { flex: 1; min-width: 0; padding: 7px 10px; border-radius: var(--ml-radius-md); border: 1px solid var(--ml-border-strong);
  background: var(--ml-bg); color: var(--ml-text); font-size: 12.5px; line-height: 1.45; }
.ml-list-filters { display: flex; gap: 8px; flex-wrap: wrap; min-width: 0; }
.ml-list-filters select { flex: 1 1 112px; min-width: 0; padding: 6px 8px; border-radius: var(--ml-radius-md);
  border: 1px solid var(--ml-border-strong); background: var(--ml-bg); color: var(--ml-text); font-size: 12.5px; line-height: 1.45; }
.ml-list-toolbar-meta { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.ml-list-count { font-size: 12px; color: var(--ml-text-2); white-space: nowrap; font-variant-numeric: tabular-nums; }
.ml-list-loading { display: flex; flex-direction: column; gap: 8px; }
.ml-list-loading > span { font-size: 12px; color: var(--ml-text-2); }
.ml-card-skeleton { pointer-events: none; display: flex; flex-direction: column; gap: 8px; min-height: 66px; box-shadow: none; }
.ml-card-skeleton:hover { border-color: var(--ml-border); box-shadow: none; }
.ml-skeleton-line { display: block; height: 10px; border-radius: var(--ml-radius-pill); background: var(--ml-surface-subtle); }
.ml-skeleton-title { width: 62%; height: 13px; background: color-mix(in srgb, var(--ml-text-2) 18%, var(--ml-surface-subtle)); }
.ml-skeleton-line:not(.ml-skeleton-title) { width: 88%; }
.ml-skeleton-short { width: 46%; }
.ml-empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  padding: 32px 16px; text-align: center; color: var(--ml-text-2); background: var(--ml-surface-subtle);
  border: 1px dashed var(--ml-border-strong); border-radius: var(--ml-radius-md); }
.ml-empty-state b { color: var(--ml-text); font-size: 13px; }
.ml-empty-state span { font-size: 12px; line-height: 1.55; max-width: 420px; }
.ml-empty-state button { margin-top: 4px; }
.ml-empty-state.ml-empty-compact { padding: 12px 8px; border: none; background: transparent; }
.ml-list-more { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px;
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); background: var(--ml-surface-subtle);
  color: var(--ml-text-2); font-size: 12px; }
.ml-body { white-space: pre-wrap; word-break: break-word; font: inherit; font-size: 12.5px; line-height: 1.6; margin: 0 0 8px;
  max-height: 220px; overflow: auto; }
.ml-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.ml-tag { font-size: 11px; line-height: 1.35; padding: 2px 8px; border-radius: var(--ml-radius-pill);
  background: var(--ml-accent-soft); color: var(--ml-accent-text); }
.ml-card-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ml-card-actions button, .ml-card-quick button, .ml-panel-head button, .ml-filter button, .ml-actions button, .ml-node-card button, .ml-modal-head button,
.ml-graph-tools button, .ml-hint button, .ml-conn-error button, .ml-recycle-head button, .ml-working-row button, .ml-q-actions button,
.ml-list-toolbar-meta button, .ml-empty-state button, .ml-list-more button,
.ml-persona-head button, .ml-snap-view-head button, .ml-page-head button {
  border: 1px solid var(--ml-border-strong); background: var(--ml-surface); color: var(--ml-text);
  border-radius: var(--ml-radius-md); padding: 5px 10px; font-size: 12px; line-height: 1.4; cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease, color .15s ease, box-shadow .15s ease, transform .08s ease; }
.ml-card-quick button, .ml-q-actions button, .ml-working-row button, .ml-hint button { padding: 4px 9px; font-size: 11.5px; }
.ml-card-actions button:hover, .ml-card-quick button:hover, .ml-panel-head button:hover, .ml-filter button:hover, .ml-actions button:hover,
.ml-graph-tools button:hover, .ml-hint button:hover, .ml-recycle-head button:hover, .ml-working-row button:hover, .ml-q-actions button:hover,
.ml-list-toolbar-meta button:hover, .ml-empty-state button:hover, .ml-list-more button:hover,
.ml-persona-head button:hover, .ml-snap-view-head button:hover, .ml-page-head button:hover {
  background: var(--ml-surface-hover); border-color: var(--ml-accent); color: var(--ml-text); }
.ml-card-actions button:not(:disabled):active, .ml-card-quick button:not(:disabled):active, .ml-panel-head button:not(:disabled):active,
.ml-filter button:not(:disabled):active, .ml-actions button:not(:disabled):active, .ml-graph-tools button:not(:disabled):active,
.ml-hint button:not(:disabled):active, .ml-recycle-head button:not(:disabled):active, .ml-working-row button:not(:disabled):active,
.ml-q-actions button:not(:disabled):active, .ml-tab:not(:disabled):active, .ml-conn-error button:not(:disabled):active,
.ml-modal-head button:not(:disabled):active, .ml-node-card button:not(:disabled):active, .ml-list-toolbar-meta button:not(:disabled):active,
.ml-empty-state button:not(:disabled):active, .ml-list-more button:not(:disabled):active,
.ml-persona-head button:not(:disabled):active, .ml-snap-view-head button:not(:disabled):active,
.ml-page-head button:not(:disabled):active { transform: translateY(1px); }
.ml-root button:focus-visible, .ml-root summary:focus-visible, .ml-root [role="button"]:focus-visible, .ml-root a:focus-visible,
.ml-modal-mask button:focus-visible { outline: 2px solid var(--ml-accent); outline-offset: 2px; }
.ml-root button:disabled, .ml-root input:disabled, .ml-root select:disabled, .ml-modal-mask button:disabled { opacity: .5; cursor: not-allowed; box-shadow: none; transform: none; }
.ml-danger { color: var(--ml-danger) !important; border-color: color-mix(in srgb, var(--ml-danger) 45%, var(--ml-border)) !important; }
.ml-danger:hover { background: var(--ml-danger-soft) !important; border-color: var(--ml-danger) !important; color: var(--ml-danger) !important; }
.ml-primary { background: var(--ml-accent-fill) !important; color: #fff !important; border-color: transparent !important; }
.ml-primary:hover { background: color-mix(in srgb, var(--ml-accent-fill) 86%, #000) !important; color: #fff !important; }
.ml-empty { text-align: center; padding: 26px 10px; color: var(--ml-text-2); font-size: 12.5px; }
.ml-hint { font-size: 12px; line-height: 1.5; color: var(--ml-text-2); background: var(--ml-surface-subtle);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); padding: 8px 10px; }
.ml-hint button { margin-left: 8px; }
.ml-conn-error { font-size: 12.5px; line-height: 1.5; color: var(--ml-danger); background: var(--ml-danger-soft);
  border: 1px solid color-mix(in srgb, var(--ml-danger) 38%, var(--ml-border)); border-radius: var(--ml-radius-md); padding: 10px 12px;
  display: flex; gap: 10px; align-items: center; justify-content: space-between; }
.ml-conn-error button { flex: none; border-color: color-mix(in srgb, var(--ml-danger) 45%, var(--ml-border)); color: var(--ml-danger); background: transparent; }
.ml-conn-error button:hover { background: var(--ml-danger-soft); border-color: var(--ml-danger); }
.ml-dim { color: var(--ml-text-2); font-size: 11.5px; margin-left: auto; }
.ml-md { background: var(--ml-surface); border: 1px solid var(--ml-border); border-radius: var(--ml-radius-lg);
  padding: 12px 16px; line-height: 1.7; font-size: 13px; }
.ml-md .ml-h { font-weight: 700; margin: 12px 0 4px; }
.ml-md .ml-h:first-child { margin-top: 0; }
.ml-md .ml-h2, .ml-md .ml-h3 { font-size: 13px; border-left: 3px solid var(--ml-accent); padding-left: 8px; }
.ml-md ul { margin: 4px 0; padding-left: 18px; }
.ml-timeline { display: flex; flex-direction: column; gap: 8px; }
.ml-snap { display: flex; flex-direction: column; gap: 3px; background: var(--ml-surface);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); padding: 10px 12px; cursor: pointer; font-size: 12.5px;
  width: 100%; color: inherit; font-family: inherit; text-align: left; transition: border-color .15s ease, background-color .15s ease; }
.ml-snap:hover { border-color: var(--ml-accent); background: var(--ml-surface-hover); }
.ml-snap span { color: var(--ml-text-2); font-size: 11.5px; }
.ml-snap-on { border-color: var(--ml-accent); background: var(--ml-accent-soft); }
.ml-snap-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ml-snap .ml-snap-version { font-weight: 700; font-size: 12px; color: color-mix(in srgb, var(--ml-accent) 60%, var(--ml-text));
  background: var(--ml-accent-soft); border-radius: var(--ml-radius-pill); padding: 1px 8px; }
.ml-snap-time { font-weight: 600; font-size: 12px; color: var(--ml-text); font-variant-numeric: tabular-nums; }
.ml-snap-sub { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11.5px; color: var(--ml-text-2); }
.ml-snap-summary { margin: 0; font-size: 12px; line-height: 1.5; color: var(--ml-text-2);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ml-snap-view { border-color: var(--ml-accent); margin-top: 12px; }
.ml-snap-view-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 8px;
  padding-bottom: 8px; border-bottom: 1px solid var(--ml-border); }
.ml-snap-view-head b { display: block; font-size: 13px; }
.ml-snap-view-meta { display: block; margin-top: 2px; font-size: 11.5px; color: var(--ml-text-2); }
.ml-persona-head { margin-bottom: 0; }
.ml-persona-head > div { min-width: 0; }
.ml-persona-head-meta { font-size: 11.5px; color: var(--ml-text-2); }
.ml-persona-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 12px; align-items: start; }
.ml-persona-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ml-persona-current .ml-md { border: none; background: transparent; padding: 0; }
.ml-persona-timeline-panel .ml-timeline { max-height: 440px; overflow-y: auto; padding-right: 2px; }
.ml-persona-loading { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 180px;
  padding: 24px 16px; color: var(--ml-text-2); background: var(--ml-surface-subtle);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); }
.ml-persona-loading b { display: block; color: var(--ml-text); font-size: 13px; }
.ml-persona-loading span { font-size: 12px; }
.ml-evidence-list { display: flex; flex-direction: column; }
.ml-evidence-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0;
  border-bottom: 1px solid var(--ml-border); font-size: 12.5px; }
.ml-evidence-item:last-child { border-bottom: none; }
.ml-evidence-main { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; min-width: 0; flex: 1; }
.ml-evidence-main .ml-q-title { flex: 1 1 160px; white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.45; }
.ml-evidence-meta { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.ml-evidence-excluded { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--ml-border); }
.ml-evidence-excluded summary { cursor: pointer; font-size: 12px; color: var(--ml-text-2); padding: 2px 0; }
.ml-evidence-excluded summary:hover { color: var(--ml-text); }
.ml-evidence-excluded .ml-evidence-item { padding: 6px 0; }
.ml-graph-wrap { position: relative; min-height: 320px; height: 420px; background: var(--ml-surface);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-lg); overflow: hidden; }
.ml-graph-inner { position: relative; width: 100%; height: 100%; }
.ml-graph-wrap canvas { display: block; width: 100%; height: 100%; }
/* 星云画布保持固定深空底色（画布自己画背景），外围信息卡与图例使用实色深底，不做玻璃模糊 */
.ml-graph-main { height: 500px; }
.ml-graph-nebula { background: #0a0f1f; border-color: rgba(120,140,220,.25); }
.ml-graph-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin-top: 8px; padding: 8px 10px;
  font-size: 11.5px; color: var(--ml-text-2); background: var(--ml-surface); border: 1px solid var(--ml-border);
  border-radius: var(--ml-radius-md); }
.ml-graph-legend-kinds { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; color: var(--ml-text); }
.ml-graph-legend-kinds span { display: inline-flex; align-items: center; gap: 4px; }
.ml-graph-legend i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; flex: none; }
.ml-graph-legend .ml-dim { color: var(--ml-text-2); margin-left: auto; }
.ml-node-card { position: absolute; top: 12px; right: 12px; width: min(280px, 72%);
  display: flex; flex-direction: column; gap: 8px;
  background: rgba(11,17,34,.94); border: 1px solid rgba(120,140,220,.32);
  border-radius: var(--ml-radius-lg); padding: 12px 14px; font-size: 12.5px; color: #e2e9ff;
  box-shadow: 0 8px 24px rgba(0,0,0,.38); }
.ml-node-card-head { display: flex; align-items: flex-start; gap: 8px; }
.ml-node-card-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; margin-top: 5px; box-shadow: 0 0 6px rgba(140,170,255,.35); }
.ml-node-card-head b { flex: 1; line-height: 1.4; word-break: break-word; font-size: 13px; color: #eef3ff; }
.ml-node-card-head button { flex: none; color: #e2e9ff !important; border-color: rgba(120,140,220,.42) !important;
  background: transparent !important; width: 24px; height: 24px; padding: 0; line-height: 1; border-radius: var(--ml-radius-sm); }
.ml-node-card button:hover { background: rgba(255,255,255,.12) !important; border-color: rgba(180,198,255,.55) !important; color: #fff !important; }
.ml-node-card button:focus-visible { outline-color: #b9c8ff; }
.ml-node-card-chips { display: flex; flex-wrap: wrap; gap: 6px; }
/* 深色信息卡里的 chip 样式：必须限定在 .ml-node-card 下，避免覆盖浅色界面的状态 chip */
.ml-node-card .ml-chip { font-size: 11px; padding: 2px 8px; border-radius: var(--ml-radius-pill); border: 1px solid rgba(150,165,220,.35);
  background: transparent; color: #c8d3f1; font-style: normal; white-space: nowrap; }
.ml-node-card .ml-node-status-active { color: #a4ecd6; border-color: rgba(45,212,167,.45); }
.ml-node-card .ml-node-status-pending { color: #ffd38a; border-color: rgba(255,176,46,.45); }
.ml-node-card .ml-node-status-sleeping, .ml-node-card .ml-node-status-rejected, .ml-node-card .ml-node-status-deleted { color: #c8d3f1; }
.ml-node-card-row { display: flex; align-items: center; gap: 8px; }
.ml-node-card-row > span { color: rgba(226,233,255,.78); flex: none; }
.ml-node-card-row .ml-bar { flex: 1; height: 6px; border-radius: var(--ml-radius-pill); background: rgba(255,255,255,.14); overflow: hidden; }
.ml-node-card-row .ml-bar i { display: block; height: 100%; border-radius: var(--ml-radius-pill); }
.ml-node-card-row b { flex: none; font-variant-numeric: tabular-nums; }
.ml-node-card-tags { font-size: 11.5px; color: rgba(226,233,255,.78); word-break: break-word; line-height: 1.5; }
.ml-node-card-meta { display: flex; flex-wrap: wrap; gap: 10px; font-size: 11px; color: rgba(226,233,255,.68);
  padding-top: 8px; border-top: 1px solid rgba(150,165,220,.18); }
.ml-graph-state { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; padding: 24px; text-align: center; color: #c8d2ef; }
.ml-graph-state b { font-size: 14px; color: #eef3ff; }
.ml-graph-state > span:not(.ml-graph-spinner) { font-size: 12px; line-height: 1.55; max-width: 420px; }
.ml-graph-state button { border: 1px solid rgba(150,165,220,.45); background: rgba(20,29,54,.9); color: #e2e9ff;
  border-radius: var(--ml-radius-md); padding: 5px 12px; font-size: 12px; cursor: pointer; }
.ml-graph-state button:hover { background: rgba(40,54,94,.9); border-color: #9db6ff; color: #fff; }
.ml-graph-state button:focus-visible { outline: 2px solid #b9c8ff; outline-offset: 2px; }
.ml-graph-spinner { display: inline-block; width: 24px; height: 24px; border-radius: 50%; flex: none;
  border: 2px solid rgba(150,165,220,.25); border-top-color: #9db6ff; animation: ml-spin .9s linear infinite; }
@keyframes ml-spin { to { transform: rotate(360deg); } }
.ml-graph-tools { display: flex; gap: 6px; flex-wrap: wrap; }
.ml-graph-tools button { transition: background-color .15s ease, border-color .15s ease, box-shadow .15s ease, transform .08s ease; }
.ml-graph-tools .ml-tgl-on { background: var(--ml-accent-fill) !important; color: #fff !important; border-color: transparent !important; }
.ml-graph-list summary { cursor: pointer; font-size: 12px; color: var(--ml-text-2); }
.ml-node-picks { display: flex; flex-wrap: wrap; gap: 6px; }
.ml-node-pick { border: 1px solid var(--ml-border); background: var(--ml-surface); color: var(--ml-text);
  border-radius: var(--ml-radius-pill); padding: 4px 10px; font-size: 12px; line-height: 1.4; cursor: pointer;
  transition: border-color .15s ease, background-color .15s ease, color .15s ease; }
.ml-node-pick:hover { border-color: var(--ml-accent); background: var(--ml-surface-hover); }
.ml-node-pick.ml-on { border-color: var(--ml-accent); background: var(--ml-accent-soft); color: var(--ml-text); font-weight: 600; }
.ml-modal-graph-hint { flex: 1; min-width: 0; padding: 0 8px; text-align: center; font-size: 11.5px; font-weight: 400; color: #a9b4cf; }
.ml-empty-dark { color: #a9b4cf; }
.ml-patrol { white-space: pre-wrap; word-break: break-word; font: 12px/1.65 ui-monospace, monospace; margin: 8px 0 0;
  max-height: 320px; overflow: auto; background: var(--ml-bg); border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); padding: 10px 12px;
  color: var(--ml-text-2); }
.ml-recycle-head { display: flex; gap: 8px; align-items: flex-start; flex-wrap: wrap; }
.ml-recycle-head .ml-hint { flex: 1 1 280px; }
.ml-recycle-head button { flex: none; }
.ml-working-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0;
  border-bottom: 1px solid var(--ml-border); font-size: 12.5px; }
.ml-working-main { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; }
.ml-working-main .ml-chip { flex: none; }
.ml-working-row:last-child { border-bottom: none; }
/* 夜巡队列 */
.ml-q-sec { font-size: 12px; font-weight: 600; color: var(--ml-text-2); margin: 12px 0 4px; }
.ml-q-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-size: 12.5px;
  border-bottom: 1px solid var(--ml-border); }
.ml-q-row:last-child { border-bottom: none; }
.ml-q-id { color: var(--ml-text-2); font-size: 11.5px; font-variant-numeric: tabular-nums; flex: none; }
.ml-q-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ml-q-meta { color: var(--ml-text-2); font-size: 11.5px; flex: none; }
.ml-q-actions { display: flex; gap: 6px; flex: none; align-items: center; }
.ml-q-tag { width: 90px; padding: 4px 8px; border-radius: var(--ml-radius-md); font-size: 12px; color: var(--ml-text);
  border: 1px solid var(--ml-border-strong); background: var(--ml-bg); }
.ml-diff { font-size: 12px; line-height: 1.55; margin: 6px 0 10px; padding: 8px 10px; border-radius: var(--ml-radius-md);
  background: var(--ml-surface-subtle); border: 1px solid var(--ml-border); }
.ml-diff-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 4px 10px; margin-bottom: 4px; }
.ml-diff-counts { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ml-diff-counts em { font-style: normal; }
.ml-diff-same { color: var(--ml-text-2); }
.ml-diff-more { color: var(--ml-text-2); font-size: 11.5px; margin-top: 4px; }
.ml-diff-add { color: var(--ml-ok); }
.ml-diff-del { color: var(--ml-danger); }
.ml-field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; max-width: 560px; }
.ml-field > span { font-size: 12.5px; font-weight: 500; color: var(--ml-text); }
.ml-field input, .ml-field select { padding: 6px 10px; border-radius: var(--ml-radius-md); border: 1px solid var(--ml-border-strong);
  background: var(--ml-bg); color: var(--ml-text); font-size: 12.5px; line-height: 1.45; }
.ml-field small { color: var(--ml-text-2); font-size: 11.5px; line-height: 1.5; }
.ml-field-check { flex-direction: row; align-items: flex-start; gap: 4px 8px; flex-wrap: wrap; max-width: none; }
.ml-field-check input { margin-top: 2px; flex: none; }
.ml-field-check > span { white-space: nowrap; flex: none; }
.ml-field-check small { margin-left: 22px; flex: 0 0 calc(100% - 22px); min-width: 0; }
.ml-actions { margin-top: 10px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ml-config .ml-cfg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 0 18px; align-items: start; }
.ml-config .ml-field, .ml-config .ml-import { max-width: none; }
.ml-config .ml-import { margin-bottom: 10px; }
.ml-config .ml-import + .ml-import { padding-top: 12px; border-top: 1px solid var(--ml-border); }
.ml-cfg-sec { background: var(--ml-surface); border: 1px solid var(--ml-border);
  border-radius: var(--ml-radius-lg); padding: 14px 14px 6px; }
.ml-sec-title { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
  font-size: 13.5px; font-weight: 600; margin-bottom: 12px; padding-bottom: 8px;
  border-bottom: 1px solid var(--ml-border); }
.ml-sec-title .ml-dim { font-weight: 400; }
.ml-sec-toggle { width: 100%; border: none; border-bottom: 1px solid var(--ml-border);
  background: transparent; color: inherit; font-family: inherit; text-align: left; cursor: pointer;
  border-radius: var(--ml-radius-sm); transition: color .15s ease; }
.ml-sec-toggle:hover { color: var(--ml-accent); }
.ml-sec-head-main { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.ml-sec-caret { display: inline-block; width: 12px; text-align: center; font-size: 11px; line-height: 1; opacity: .65; color: var(--ml-text-2);
  transform: rotate(90deg); transition: transform .15s ease, opacity .15s ease; }
.ml-sec-caret.ml-collapsed { transform: rotate(0deg); }
.ml-cfg-body[hidden] { display: none !important; }
.ml-cfg-sec[data-collapsed="1"] { padding-bottom: 12px; }
.ml-cfg-sec[data-collapsed="1"] .ml-sec-title { margin-bottom: 0; border-bottom-color: transparent; }
.ml-panel summary { cursor: pointer; font-weight: 600; padding: 2px 0; }
.ml-span-2 { grid-column: 1 / -1; }
.ml-save-bar { position: sticky; bottom: -1px; z-index: 5; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 10px 12px; background: var(--ml-surface);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-lg); box-shadow: var(--ml-shadow-md); }
.ml-save-bar .ml-actions { margin-top: 0; }
.ml-save-state { font-size: 12px; }
.ml-dirty-state { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: var(--ml-warn); }
.ml-dirty-state::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--ml-warn); display: inline-block; }
.ml-note-err { color: var(--ml-danger); font-size: 12px; }
.ml-note-ok { color: var(--ml-ok); font-size: 12px; }
.ml-danger-zone { background: var(--ml-danger-soft); border: 1px solid color-mix(in srgb, var(--ml-danger) 30%, var(--ml-border));
  border-radius: var(--ml-radius-lg); padding: 12px 14px; }
.ml-danger-zone .ml-sec-title { border-bottom-color: color-mix(in srgb, var(--ml-danger) 22%, var(--ml-border)); }
.ml-danger-zone .ml-actions { margin-top: 10px; }
/* 保留策略：按类型的「期限 + 条数」双列输入（替代 "kind:days" 手写字符串） */
.ml-retention-head { display: grid; grid-template-columns: 68px 1fr 1fr; gap: 6px; font-size: 11.5px; color: var(--ml-text-2); padding: 0 8px; }
.ml-retention-head span:not(:first-child) { text-align: right; }
.ml-retention-grid { display: flex; flex-direction: column; gap: 6px; width: 100%; }
.ml-retention-cell { display: grid; grid-template-columns: 68px 1fr 1fr; align-items: center; gap: 6px;
  padding: 6px 8px; font-size: 12.5px;
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md);
  background: var(--ml-surface); }
.ml-retention-kind { color: var(--ml-text-2); }
.ml-retention-cell input { width: 100%; min-width: 0; padding: 4px 6px; font-size: 12px; text-align: right;
  border: 1px solid var(--ml-border-strong); border-radius: var(--ml-radius-sm);
  background: var(--ml-bg); color: var(--ml-text); }
.ml-retention-core { color: var(--ml-text-2); }
.ml-retention-core em { grid-column: 2 / 4; font-style: normal; font-size: 11.5px; text-align: right; }
/* 导入 / 迁移 */
.ml-import-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 6px 0; }
.ml-import-row input[type="file"] { font-size: 12px; max-width: 100%; }
.ml-import-row select, .ml-import-row input[type="text"], .ml-import-row input[type="password"], .ml-import-row input:not([type]) {
  font-size: 12.5px; padding: 6px 8px; border-radius: var(--ml-radius-md); max-width: 100%;
  border: 1px solid var(--ml-border-strong);
  background: var(--ml-bg); color: var(--ml-text); }
.ml-q-tag-form { display: flex; gap: 6px; align-items: center; margin: 0; }
.ml-q-tag-form .ml-q-tag { width: 118px; }
.ml-import-preview { border: 1px dashed var(--ml-border-strong); border-radius: var(--ml-radius-md);
  padding: 8px 10px; margin: 6px 0; font-size: 12.5px; display: flex; flex-direction: column; gap: 4px; }
.ml-toast { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 99999;
  background: #1f2937; color: #f8fafc;
  padding: 9px 14px; border-radius: var(--ml-radius-md); font-size: 12.5px; box-shadow: var(--ml-shadow-md);
  border: 1px solid rgba(255,255,255,.14); }
.ml-sidebar-btn { font-size: 15px; line-height: 1; border: none; background: transparent; color: var(--ml-text-2); cursor: pointer; padding: 5px;
  border-radius: var(--ml-radius-sm); transition: background-color .15s ease, color .15s ease; }
.ml-sidebar-btn:hover { background: var(--ml-surface-subtle); color: var(--ml-text); }
/* 侧栏 footer 按钮：整行宽 + 图标 + 文字（footerActions 容器需要 :has() 撑行，否则被裁切） */
[class*="footerActions"]:has(.ml-footer-btn), :has(> .ml-footer-btn) { width: 100%; }
[class*="footerActions"]:has(.ml-footer-btn) { flex-wrap: wrap; }
.ml-footer-btn { display: flex; align-items: center; gap: 9px; width: 100%; flex: 0 0 auto; min-width: 0;
  padding: 8px 10px; border: 1px solid var(--ml-border);
  background: transparent; color: var(--ml-text-2);
  font: inherit; font-size: 13.5px; line-height: 18px; border-radius: var(--ml-radius-md); cursor: pointer; text-align: left;
  transition: background-color .15s ease, color .15s ease, border-color .15s ease; }
.ml-footer-btn:hover { background: var(--ml-surface-subtle); color: var(--ml-text); border-color: var(--ml-border-strong); }
.ml-footer-btn:active { transform: translateY(.5px); }
.ml-footer-btn:focus-visible, .ml-sidebar-btn:focus-visible { outline: 2px solid var(--ml-accent); outline-offset: 2px; }
.ml-footer-ico { display: inline-flex; flex: none; width: 18px; height: 18px; align-items: center; justify-content: center; font-size: 14px; }
.ml-footer-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ml-modal-mask { position: fixed; inset: 0; background: rgba(8,10,22,.52); z-index: 9998;
  display: flex; align-items: flex-start; justify-content: center; padding: 48px 16px 16px; }
.ml-modal { width: min(860px, 96vw); max-height: 86vh; display: flex; flex-direction: column;
  background: var(--ml-bg); border: 1px solid var(--ml-border);
  border-radius: var(--ml-radius-lg); box-shadow: 0 16px 44px rgba(0,0,0,.3); overflow: hidden; }
.ml-modal-head { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px;
  font-weight: 600; color: var(--ml-text); border-bottom: 1px solid var(--ml-border); background: var(--ml-surface); }
.ml-modal-head button { border: none; background: transparent; font-size: 18px; cursor: pointer; color: inherit; padding: 2px 6px; border-radius: var(--ml-radius-sm); }
.ml-modal-head button:hover { background: var(--ml-surface-subtle); }
.ml-modal-body { padding: 14px 16px; overflow: auto; }
.ml-about-hero { display: flex; gap: 14px; align-items: flex-start; padding: 16px;
  background: var(--ml-surface);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-lg); }
.ml-about-logo { width: 44px; height: 44px; border-radius: var(--ml-radius-md); flex: none; display: flex; align-items: center;
  justify-content: center; font-size: 24px; background: var(--ml-accent-soft); }
.ml-about-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ml-about-title b { font-size: 16px; }
.ml-about-hero p { margin: 6px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--ml-text-2); }
.ml-about-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
.ml-about-card { background: var(--ml-surface); border: 1px solid var(--ml-border);
  border-radius: var(--ml-radius-lg); padding: 12px 14px; }
.ml-about-card b { display: block; font-size: 13px; margin-bottom: 4px; }
.ml-about-card span { display: block; font-size: 12px; line-height: 1.6; color: var(--ml-text-2); }
.ml-about-list { margin: 0; padding-left: 18px; font-size: 12.5px; line-height: 1.75; color: var(--ml-text-2); }
.ml-about-list li + li { margin-top: 4px; }
.ml-about-path { word-break: break-all; font-family: ui-monospace, monospace; font-size: 11.5px; padding: 1px 5px;
  border-radius: var(--ml-radius-sm); background: var(--ml-surface-subtle); }
.ml-about-meta { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; font-size: 12px;
  color: var(--ml-text-2); padding: 10px 14px; }
.ml-about-meta a { color: var(--ml-accent); text-decoration: none; }
.ml-about-meta a:hover { text-decoration: underline; }
/* 弹窗内画布用绝对定位铺满 header 以下区域 —— 不依赖 vh/flex 的参与计算，不可能算矮 */
.ml-graph-modal-bg .ml-modal-head, .ml-modal-graph .ml-modal-head { background: #0a0f1f; color: #dbe3ff; border-color: rgba(120,140,220,.25); }
.ml-modal-graph .ml-modal-head button:hover { background: rgba(255,255,255,.12); }
.ml-modal-graph .ml-modal-head button:focus-visible { outline-color: #b9c8ff; }
.ml-modal-graph { position: relative; width: min(1200px, 94vw); height: 86vh; background: #0a0f1f; border-color: rgba(120,140,220,.3); }
.ml-graph-full { position: absolute; top: 45px; left: 0; right: 0; bottom: 0;
  height: auto !important; min-height: 0 !important; border: none; border-top: 1px solid rgba(120,140,220,.25); border-radius: 0; }
@media (max-width: 900px) {
  .ml-overview-grid { grid-template-columns: 1fr; }
  .ml-overview-left .ml-curve-panel, .ml-overview-right .ml-working-panel { flex: 0 0 auto; }
  .ml-list-toolbar { grid-template-columns: 1fr; }
  .ml-list-toolbar-meta { justify-content: flex-start; }
  .ml-persona-grid { grid-template-columns: 1fr; }
  .ml-graph-main { height: 400px; }
  .ml-graph-legend .ml-dim { margin-left: 0; }
  .ml-node-card { top: 8px; right: 8px; width: min(260px, calc(100% - 20px)); padding: 10px 12px; }
  .ml-persona-timeline-panel .ml-timeline { max-height: 360px; }
}
@media (max-width: 640px) {
  .ml-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ml-stats > .ml-stat:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .ml-panel { padding: 10px 12px; }
  .ml-strength-legend { grid-template-columns: 1fr; }
  .ml-persona-head { align-items: flex-start; flex-wrap: wrap; }
  .ml-evidence-item { align-items: flex-start; flex-wrap: wrap; }
  .ml-modal-graph-hint { display: none; }
  .ml-node-card { width: min(240px, calc(100% - 18px)); }
}
@media (prefers-reduced-motion: reduce) {
  .ml-graph-spinner { animation: none; }
}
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
// SQLite 空格 UTC / ISO 都能显示成本地「YYYY-MM-DD HH:mm」，时间线不再只露原始串
const fmtStamp = (v) => {
  if (!v) return ''
  const s = String(v)
  const d = new Date(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s) ? s.replace(' ', 'T') + 'Z' : s)
  if (isNaN(d)) return s.slice(0, 16).replace('T', ' ')
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}
const PERSONA_TRIGGER_LABEL = { manual: '手动合成', scheduled: '定时合成', auto: '自动合成', import: '导入', 'live-aggregate': '实时聚合' }
const strengthChipClass = (v) => { const n = Number(v) || 0; return n >= 2 ? 'ml-str-high' : n >= 0.6 ? 'ml-str-mid' : 'ml-str-low' }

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
  const barColor = st >= 2 ? 'var(--ml-ok)' : st >= 0.6 ? 'var(--ml-warn)' : 'var(--ml-danger)'
  return (
    <div className="ml-node-card" role="region" aria-label={`节点 #${node.id ?? ''} 信息`} style={{ borderColor: color + '66' }}>
      <div className="ml-node-card-head">
        <span className="ml-node-card-dot" style={{ background: color }} aria-hidden="true" />
        <b>{node.title || node.label}</b>
        <button type="button" onClick={onClose} aria-label="关闭信息卡" title="关闭信息卡">×</button>
      </div>
      <div className="ml-node-card-chips">
        <em className="ml-chip" style={{ color: '#dbe6ff', borderColor: color + '88' }}>{KIND_LABEL[node.kind] || node.kind}</em>
        <em className="ml-chip">{LAYER_LABEL[node.layer] || node.layer}</em>
        {node.status && <em className={'ml-chip ml-node-status-' + node.status}>{STATUS_LABEL[node.status] || node.status}</em>}
        {node.source && <em className="ml-chip">{SOURCE_LABEL[node.source] || node.source}</em>}
      </div>
      <div className="ml-node-card-row">
        <span>强度</span>
        <div className="ml-bar" role="img" aria-label={`强度 ${st.toFixed(2)}`}><i style={{ width: stPct + '%', background: barColor }} /></div>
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
  const W = 640, H = 200, PAD = 44
  const pts = (curve || []).filter((c) => c.weeks_ago >= 0 && c.n > 0).slice(0, 5)
  if (!pts.length) {
    return (
      <div className="ml-curve-empty" role="status">
        <b>还没有可画的遗忘曲线</b>
        <span>长期记忆积累后，这里会按创建周显示近 30 天的实际平均强度。</span>
      </div>
    )
  }
  const maxW = Math.max(...pts.map((p) => p.weeks_ago), 4)
  const { maxS } = curveScale(pts)
  const x = (w) => PAD + (w / maxW) * (W - PAD * 2)
  const y = (s) => curveY(s, maxS, H, PAD)
  const actual = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.weeks_ago).toFixed(1)},${y(p.avg_strength).toFixed(1)}`).join(' ')
  const firstPt = pts[0], lastPt = pts[pts.length - 1]
  const area = pts.length > 1
    ? `${actual} L ${x(lastPt.weeks_ago).toFixed(1)},${y(0).toFixed(1)} L ${x(firstPt.weeks_ago).toFixed(1)},${y(0).toFixed(1)} Z`
    : ''
  const theory = []
  for (let d = 0; d <= maxW * 7; d += 2) {
    const s = Math.exp(-d / 2.5)
    theory.push(`${theory.length ? 'L' : 'M'}${x(d / 7).toFixed(1)},${y(s).toFixed(1)}`)
  }
  const midS = maxS / 2
  return (
    <div className="ml-curve-wrap">
      <div className="ml-curve-legend" aria-hidden="true">
        <span><i />实际平均强度</span>
        <span><i className="ml-theory" />理论保留率（同轴按最大强度缩放）</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="ml-curve" role="img" aria-label="遗忘曲线：实际平均强度与理论保留率">
        {[maxS, midS, 0].map((s, i) => (
          <g key={s + '-' + i}>
            <line x1={PAD} y1={y(s)} x2={W - PAD} y2={y(s)} stroke="var(--ml-border)" strokeDasharray={i === 1 ? '2 4' : undefined} />
            <text x={PAD - 8} y={y(s) + 4} fontSize="11" textAnchor="end" fill="var(--ml-text-2)">{Number(s.toFixed(1))}</text>
          </g>
        ))}
        <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="var(--ml-border)" />
        {area && <path d={area} fill="var(--ml-accent-soft)" stroke="none" />}
        <path d={theory.join(' ')} fill="none" strokeDasharray="4 3" stroke="var(--ml-border-strong)" strokeWidth="1.2" />
        <path d={actual} fill="none" stroke="var(--ml-accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => {
          const first = i === 0
          const last = !first && i === pts.length - 1 && p.weeks_ago >= maxW
          return (
            <g key={p.weeks_ago}>
              <circle cx={x(p.weeks_ago)} cy={y(p.avg_strength)} r="4" fill="var(--ml-accent)" stroke="var(--ml-surface)" strokeWidth="1.5" />
              <text x={x(p.weeks_ago)} y={H - 10} fontSize="11" textAnchor="middle" fill="var(--ml-text-2)">{p.weeks_ago}周前</text>
              <text x={x(p.weeks_ago) + (first ? 6 : last ? -6 : 0)} y={y(p.avg_strength) - 10} fontSize="11"
                textAnchor={first ? 'start' : last ? 'end' : 'middle'} fill="var(--ml-text)">{p.avg_strength}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ---------- 强度分布：单条构成条 + 三段汇总，一眼看出长期记忆强弱比例 ----------
function StrengthDistribution({ buckets, total }) {
  const items = [
    { key: 'high', label: '强', range: '≥ 2', count: Number(buckets?.high) || 0, color: 'var(--ml-ok)' },
    { key: 'mid', label: '中', range: '0.6–2', count: Number(buckets?.mid) || 0, color: 'var(--ml-warn)' },
    { key: 'low', label: '弱', range: '< 0.6', count: Number(buckets?.low) || 0, color: 'var(--ml-danger)' },
  ]
  const sum = Number(total) || 0
  return (
    <div className="ml-strength">
      <div className="ml-strength-bar" role="img" aria-label={`长期记忆强度分布：强 ${items[0].count} 条，中 ${items[1].count} 条，弱 ${items[2].count} 条`}>
        {sum > 0
          ? items.filter((it) => it.count > 0).map((it) => <span key={it.key} style={{ width: pct(it.count, sum), background: it.color }} />)
          : <span className="ml-strength-empty" />}
      </div>
      <div className="ml-strength-legend">
        {items.map((it) => (
          <div key={it.key} className="ml-strength-item">
            <span className="ml-strength-name"><i style={{ background: it.color }} />{it.label}<em>{it.range}</em></span>
            <b>{it.count}</b><span className="ml-strength-pct">{pct(it.count, sum)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- 记忆卡片 ----------
function MemoryCard({ m, onAct, selectable, onPurge, quickReview = false, detailed = false }) {
  const [open, setOpen] = useState(false)
  const kindColor = KIND_COLOR[m.kind] || '#6B7280'
  const showQuick = quickReview && !open && m.status === 'pending'
  const strength = Number(m.strength) || 0
  const strengthLevel = strength >= 2 ? 'high' : strength >= 0.6 ? 'mid' : 'low'
  return (
    <div className="ml-card" data-layer={m.layer} data-status={m.status} data-open={open ? '1' : '0'}>
      <div className="ml-card-head-row">
        <button type="button" className="ml-card-head" aria-expanded={open} title={open ? '收起内容' : '展开内容'} onClick={() => setOpen(!open)}>
          <span className="ml-kind-dot" style={{ background: kindColor }} title={KIND_LABEL[m.kind] || m.kind} />
          {detailed ? (
            <span className="ml-card-main">
              <span className="ml-card-title" title={m.title}>{m.title}</span>
              <span className="ml-card-meta">
                <em className="ml-chip ml-chip-kind">{KIND_LABEL[m.kind] || m.kind}</em>
                <em className={m.layer === 'stm' ? 'ml-chip ml-chip-stm' : 'ml-chip'}>{LAYER_LABEL[m.layer] || m.layer}</em>
                <em className={'ml-chip ml-chip-str ml-str-' + strengthLevel} title={'强度 ' + strength}>强度 {strength.toFixed(2)}</em>
                {m.status !== 'active' && <em className={'ml-chip ml-chip-' + m.status}>{STATUS_LABEL[m.status] || m.status}</em>}
              </span>
            </span>
          ) : (
            <>
              <span className="ml-card-title" title={m.title}>{m.title}</span>
              <span className="ml-card-meta">
                {m.layer === 'stm' ? <em className="ml-chip ml-chip-stm">短期</em> : <em className="ml-chip" title={'强度 ' + m.strength}>强度 {Number(m.strength).toFixed(2)}</em>}
                {m.status !== 'active' && <em className={'ml-chip ml-chip-' + m.status}>{STATUS_LABEL[m.status] || m.status}</em>}
              </span>
            </>
          )}
          <span className={'ml-card-caret' + (open ? ' ml-open' : '')} aria-hidden="true">▸</span>
        </button>
        {showQuick && (
          <span className="ml-card-quick">
            <button type="button" onClick={() => onAct('approve', m)} aria-label={`快捷通过 #${m.id}`} title="通过这条待审记忆">通过</button>
            <button type="button" onClick={() => onAct('reject', m)} aria-label={`快捷驳回 #${m.id}`} title="驳回这条待审记忆">驳回</button>
          </span>
        )}
      </div>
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
            {!detailed && (
              <span className="ml-dim">#{m.id} · {LAYER_LABEL[m.layer]} · {KIND_LABEL[m.kind] || m.kind} · {SOURCE_LABEL[m.source] || m.source || '—'} · 复习 {m.review_count} 次 · 命中 {m.hits}
                {m.status === 'deleted' && m.deleted_at ? ` · 删除于 ${String(m.deleted_at).slice(0, 16).replace('T', ' ')}` : ''}
              </span>
            )}
          </div>
          {detailed && (
            <div className="ml-card-foot">
              <span>#{m.id}</span>
              <span>{LAYER_LABEL[m.layer]}</span>
              <span>{KIND_LABEL[m.kind] || m.kind}</span>
              <span>{SOURCE_LABEL[m.source] || m.source || '—'}</span>
              <span>复习 {m.review_count} 次</span>
              <span>命中 {m.hits} 次</span>
              {m.status === 'deleted' && m.deleted_at ? <span>删除于 {String(m.deleted_at).slice(0, 16).replace('T', ' ')}</span> : null}
            </div>
          )}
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
  const [listLoading, setListLoading] = useState(false)
  const [reviewItems, setReviewItems] = useState([])
  const [reviewTotal, setReviewTotal] = useState(0)
  const [recycleTotal, setRecycleTotal] = useState(0)
  const [filter, setFilter] = useState({ layer: '', status: '', kind: '', q: '', sort: 'updated_desc' })
  const [listQDraft, setListQDraft] = useState('')
  const [reviewFilter, setReviewFilter] = useState({ layer: '', kind: '', q: '', source: '', sort: 'updated_desc', range: '' })
  const [qDraft, setQdraft] = useState('')
  const [reviewGroup, setReviewGroup] = useState('kind')
  const [collapsedGroups, setCollapsedGroups] = useState({})
  const [graphData, setGraphData] = useState(null)
  const [graphLoading, setGraphLoading] = useState(false)
  const [persona, setPersona] = useState(null)
  const [personaLoading, setPersonaLoading] = useState(false)
  const [patrol, setPatrol] = useState(null)
  const [patrolOpen, setPatrolOpen] = useState(false)
  const [queue, setQueue] = useState(null)
  const [queueOpen, setQueueOpen] = useState(false)
  const [working, setWorking] = useState([])
  const [selectedNode, setSelectedNode] = useState(null)
  const [cfg, setCfg] = useState(null)
  const [cfgDirty, setCfgDirty] = useState(false)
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
    if (!append) setListLoading(true)
    const p = new URLSearchParams(Object.entries(filter).filter(([, v]) => v))
    p.set('offset', String(listPager.current.requestOffset(append)))
    api('/list?' + p).then((d) => {
      if (seq !== listSeq.current) return // 过期响应（筛选已变/后发请求已到）不覆盖新结果
      setListLoading(false)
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
  const loadGraph = useCallback(() => {
    setGraphLoading(true)
    return api('/graph').then((d) => {
      setGraphLoading(false)
      if (loadFail(d)) setGraphData(d)
    })
  }, [loadFail])
  const loadPersona = useCallback(() => {
    setPersonaLoading(true)
    return api('/persona').then((d) => {
      setPersonaLoading(false)
      if (loadFail(d)) setPersona(d)
    })
  }, [loadFail])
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
    await loadCfg()
    return r
  }
  // 切换标签前拦截配置页未保存修改；确认后才离开，未确认保持当前页面
  const switchTab = (id) => {
    if (id === tab) return
    if (tab === 'config' && cfgDirty && !window.confirm('配置有未保存的修改，离开后这些修改将丢失。确定离开配置页吗？')) return
    setTab(id)
  }
  useEffect(() => {
    if (!(tab === 'config' && cfgDirty)) return
    const onBeforeUnload = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [tab, cfgDirty])

  const pendingCount = ov?.totals?.pending ?? 0
  const recycleCount = ov?.totals?.deleted ?? 0
  const graphNodes = graphData?.nodes || []
  const graphHasNodes = graphNodes.length > 0
  const graphKinds = [...new Set(graphNodes.map((n) => n.kind))]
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
    setCollapsedGroups({})
    setReviewFilter({ layer: '', kind: '', q: '', source: '', sort: 'updated_desc', range: '' })
  }
  const applyReviewQuery = () => setReviewFilter((f) => ({ ...f, q: qDraft.trim() }))
  const TABS = [
    ['overview', '概览'], ['list', '记忆'], ['review', '审核', pendingCount],
    ['persona', '人格'], ['graph', '云图'], ['config', '配置'],
    ['recycle', '回收站', recycleCount], ['about', '关于'],
  ]

  return (
    <div className="ml-root">
      <div className="ml-tabs" role="tablist" aria-label="忆枢页面">
        {TABS.map(([id, label, count]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={'ml-tab' + (tab === id ? ' ml-on' : '')} onClick={() => switchTab(id)}>
            {label}{count ? <span className="ml-tab-count">{count}</span> : null}
          </button>
        ))}
      </div>

      {!!connError && (
        <div className="ml-conn-error" role="alert">
          <span>连接记忆库失败：{connError}。这不代表记忆为空 —— 数据还在，只是面板没连上本地服务；请重启 DSH 后重试。</span>
          <button onClick={loadOverview}>重试</button>
        </div>
      )}
      {!!paneError && !(tab === 'graph' && !graphData) && (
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
        <div className="ml-pane ml-overview">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>概览</b><span className="ml-page-sub">记忆健康、夜巡队列与今日工作记忆</span></div>
          </div>
          <div className="ml-stats">
            <button type="button" className="ml-stat ml-stat-btn" title="查看长期记忆" onClick={() => jumpList({ layer: 'ltm', status: 'active' })}><span className="ml-stat-label">长期记忆</span><b>{ov.totals.ltmActive}</b><span className="ml-stat-meta">查看列表<i aria-hidden="true">→</i></span></button>
            <button type="button" className="ml-stat ml-stat-btn" title="查看短期记忆" onClick={() => jumpList({ layer: 'stm', status: 'active' })}><span className="ml-stat-label">短期记忆</span><b>{ov.totals.stmActive}</b><span className="ml-stat-meta">查看列表<i aria-hidden="true">→</i></span></button>
            <button type="button" className="ml-stat ml-stat-btn" title="去审核中心" onClick={() => setTab('review')}><span className="ml-stat-label">待审核</span><b>{ov.totals.pending}</b><span className="ml-stat-meta">去审核中心<i aria-hidden="true">→</i></span></button>
            <div className="ml-stat ml-stat-static" title="到期需复习的长期记忆数量"><span className="ml-stat-label">待复习（到期）</span><b>{ov.due}</b><span className="ml-stat-meta">到期需复习</span></div>
            <button type="button" className="ml-stat ml-stat-btn" title="查看沉睡记忆" onClick={() => jumpList({ status: 'sleeping' })}><span className="ml-stat-label">沉睡中</span><b>{ov.totals.sleeping}</b><span className="ml-stat-meta">查看列表<i aria-hidden="true">→</i></span></button>
          </div>
          <div className="ml-overview-grid">
            <div className="ml-overview-col ml-overview-left">
              <div className="ml-panel ml-health-panel">
                <div className="ml-panel-head"><span>记忆强度分布（长期）</span><button onClick={runSweep}>立即清扫</button></div>
                <StrengthDistribution buckets={ov.strengthBuckets} total={ov.totals.ltmActive} />
              </div>
              <div className="ml-panel ml-curve-panel">
                <div className="ml-panel-head"><span>遗忘曲线（近 30 天实际强度）</span><span className="ml-panel-sub">按创建周 · 最多显示 5 周</span></div>
                <CurveChart curve={ov.curve} />
              </div>
            </div>
            <div className="ml-overview-col ml-overview-right">
              <div className="ml-panel ml-patrol-panel">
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
              : <div className="ml-empty-state ml-empty-compact">每天 18 点后自动生成（也可以点「立即夜巡」）</div>}
            {queueOpen && queue && (
              <div className="ml-overview-subsection ml-queue-section">
                <div className="ml-panel-head ml-subhead">
                  <span>夜巡队列 · 可直接处理{queue.truncated ? `（只扫最近 ${queue.scanLimit} 条）` : ''}</span>
                  <button onClick={loadQueue}>刷新</button>
                </div>
              {!queue.neverHit.length && !queue.dups.length && !queue.conflicts.length && !queue.fading.length && !queue.unclassified.length
                ? <div className="ml-empty-state ml-empty-compact">队列是空的 ✓</div>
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
              </div>
              <div className="ml-panel ml-working-panel">
                <div className="ml-panel-head">
                  <span>待办 / 承诺（工作记忆）</span>
                  {!!working.length && <span className="ml-panel-sub">{working.length} 条未完成</span>}
                </div>
                {working.length ? working.map((w) => (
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
                )) : <div className="ml-empty-state ml-empty-compact">暂无待办或承诺。</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'list' && (
        <div className="ml-pane ml-list-pane">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>记忆</b><span className="ml-page-sub">浏览、检索、筛选与复习全部记忆</span></div>
          </div>
          <div className="ml-list-toolbar">
            <div className="ml-list-search">
              <input
                placeholder="搜索标题或正文…" aria-label="搜索记忆"
                value={listQDraft} onChange={(e) => setListQDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') applyListQuery() }}
              />
            </div>
            <div className="ml-list-filters">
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
            </div>
            <div className="ml-list-toolbar-meta">
              {listFilterActive && <button type="button" onClick={clearList}>清除筛选</button>}
              <span className="ml-list-count">{listFilterActive ? '筛选后 ' : '共 '}{itemsTotal} 条记忆</span>
            </div>
          </div>
          {listLoading ? (
            <div className="ml-list-loading" role="status" aria-live="polite" aria-busy="true">
              <span>正在读取记忆…</span>
              <div className="ml-list-grid">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="ml-card ml-card-skeleton" aria-hidden="true">
                    <span className="ml-skeleton-line ml-skeleton-title" />
                    <span className="ml-skeleton-line" />
                    <span className="ml-skeleton-line ml-skeleton-short" />
                  </div>
                ))}
              </div>
            </div>
          ) : paneError && !items.length ? (
            <div className="ml-empty-state"><b>暂时读不到记忆列表</b><span>本地服务可能尚未就绪，请使用上方「重试」。</span></div>
          ) : items.length ? (
            <div className="ml-list-grid">
              {items.map((m) => (
                <MemoryCard key={m.id} m={m} selectable detailed onAct={(a, mm) => a === 'reinforce' ? onReinforce(mm) : act(a, mm)} />
              ))}
            </div>
          ) : (
            <div className="ml-empty-state">
              <b>{listFilterActive ? '没有匹配筛选条件的记忆' : '记忆库是空的'}</b>
              <span>{listFilterActive ? '试试清空关键词或放宽筛选条件。' : '去「配置」开启自动捕获，或让助手通过 memory_write 写入第一条记忆。'}</span>
              {listFilterActive
                ? <button type="button" onClick={clearList}>清除筛选</button>
                : <button type="button" onClick={() => setTab('config')}>去配置</button>}
            </div>
          )}
          {itemsTotal > items.length && !listLoading && !paneError && (
            <div className="ml-list-more">
              <span>已显示 {items.length} / 共 {itemsTotal} 条</span>
              <button type="button" onClick={() => loadList(true)}>加载更多</button>
            </div>
          )}
        </div>
      )}

      {tab === 'recycle' && (
        <div className="ml-pane">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>回收站</b><span className="ml-page-sub">{recycleTotal ? `共 ${recycleTotal} 条已删除记忆` : '已删除记忆暂存处'}</span></div>
            {(recycleItems.length > 0 || recycleTotal > 0) && (
              <button type="button" className="ml-danger" onClick={purgeAllRecycle}>清空回收站</button>
            )}
          </div>
          <div className="ml-recycle-head">
            <div className="ml-hint">回收站里的记忆还没被真正删掉 —— 点「恢复」会回到删除前的状态（沉睡过的回沉睡，否则回生效）；点「彻底删除」或「清空回收站」才会永久移除，无法恢复。</div>
          </div>
          {recycleItems.length ? recycleItems.map((m) => (
            <MemoryCard key={m.id} m={m} onAct={act} onPurge={purgeOne} />
          )) : (
            <div className="ml-empty-state">
              <b>回收站是空的</b>
              <span>删除的记忆会先停在这里，可恢复或彻底删除。</span>
            </div>
          )}
          {recycleTotal > recycleItems.length && (
            <div className="ml-list-more">
              <span>已显示 {recycleItems.length} / 共 {recycleTotal} 条</span>
              <button type="button" onClick={() => loadRecycle(true)}>加载更多</button>
            </div>
          )}
        </div>
      )}

      {tab === 'review' && (
        <div className="ml-pane">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>审核中心</b><span className="ml-page-sub">长期记忆写入与晋升都要过这里：通过 → 生效参与召回；驳回 → 进已驳回（可重新提交）</span></div>
          </div>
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
              ? groupByKind(reviewItems).map(([kind, items]) => {
                const collapsed = !!collapsedGroups[kind]
                return (
                  <div className={'ml-kind-group' + (collapsed ? ' ml-group-collapsed' : '')} key={kind}>
                    <button type="button" className="ml-kind-group-head" aria-expanded={!collapsed}
                      title={collapsed ? `展开${KIND_LABEL[kind] || kind}待审记忆` : `折叠${KIND_LABEL[kind] || kind}待审记忆`}
                      onClick={() => setCollapsedGroups((prev) => ({ ...prev, [kind]: !prev[kind] }))}>
                      <span className={'ml-kind-caret' + (collapsed ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
                      <span className="ml-kind-dot" style={{ background: KIND_COLOR[kind] || '#6B7280' }} />
                      <b>{KIND_LABEL[kind] || kind}</b>
                      <span className="ml-kind-count">{items.length} 条待审{collapsed ? ' · 已折叠' : ''}</span>
                    </button>
                    {!collapsed && items.map((m) => <MemoryCard key={m.id} m={m} onAct={act} quickReview />)}
                  </div>
                )
              })
              : (
                <div className="ml-kind-group">
                  <div className="ml-kind-group-head ml-kind-group-flat">
                    <span className="ml-kind-dot" style={{ background: 'var(--ml-accent)' }} />
                    <b>按当前排序</b>
                    <span className="ml-kind-count">{reviewItems.length} 条待审</span>
                  </div>
                  {reviewItems.map((m) => <MemoryCard key={m.id} m={m} onAct={act} quickReview />)}
                </div>
              ))
            : (
              <div className="ml-empty-state">
                <b>{reviewFilterActive ? '没有匹配筛选条件的待审记忆' : '审核队列是空的'}</b>
                <span>{reviewFilterActive ? '试试清空关键词或放宽筛选条件。' : '新的长期记忆或短期晋升会出现在这里；通过后才会参与召回。'}</span>
                {reviewFilterActive && <button type="button" onClick={clearReview}>清除筛选</button>}
              </div>
            )}
          {reviewTotal > reviewItems.length && (
            <div className="ml-list-more">
              <span>已显示 {reviewItems.length} / 共 {reviewTotal} 条待审{reviewGroup === 'kind' ? '（分组计数为已加载部分）' : ''}</span>
              <button type="button" onClick={() => loadReview(true)}>加载更多</button>
            </div>
          )}
        </div>
      )}

      {tab === 'persona' && (
        <div className="ml-pane ml-persona-pane">
          {personaLoading && !persona ? (
            <div className="ml-persona-loading" role="status" aria-live="polite" aria-busy="true">
              <span className="ml-graph-spinner" aria-hidden="true" />
              <div><b>正在读取人格画像…</b><span>加载当前画像、证据与历史快照</span></div>
            </div>
          ) : !persona ? (
            <div className="ml-empty-state">
              <b>{paneError ? '暂时读不到人格画像' : '还没有画像'}</b>
              <span>{paneError ? '本地服务尚未就绪，请使用上方「重试」。' : '等长期记忆里出现特质/偏好/目标类内容后合成，或点下方按钮立即合成。'}</span>
              {!paneError && <button type="button" onClick={synthesize}>立即合成</button>}
            </div>
          ) : (
            <>
              <div className="ml-page-head ml-persona-head">
                <div className="ml-page-title">
                  <b>人格画像</b>
                  <span className="ml-page-sub ml-persona-head-meta">
                    {persona.current
                      ? (persona.current.exact ? `当前快照 · ${fmtStamp(persona.current.createdAt)}` : '实时聚合 · 尚未保存快照')
                      : '暂无当前画像'}
                    {persona.timeline?.length ? ` · 历史 ${persona.timeline.length} 版` : ''}
                  </span>
                </div>
                <button type="button" onClick={synthesize}>立即合成</button>
              </div>
              <div className="ml-persona-grid">
                <div className="ml-persona-col">
                  <div className="ml-panel ml-persona-current">
                    <div className="ml-panel-head">
                      <span>当前画像</span>
                      {persona.current && <span className="ml-panel-sub">{persona.current.exact ? '快照版本' : '实时聚合'}</span>}
                    </div>
                    {persona.current ? (
                      <div className="ml-md" dangerouslySetInnerHTML={{ __html: mdToHtml(persona.current.content) }} />
                    ) : (
                      <div className="ml-empty-state ml-empty-compact">
                        <b>还没有画像</b>
                        <span>等长期记忆里出现特质/偏好/目标类内容后，点「立即合成」生成第一版画像。</span>
                      </div>
                    )}
                  </div>
                  <div className="ml-panel ml-persona-evidence">
                    <div className="ml-panel-head">
                      <span>画像证据</span>
                      <span className="ml-panel-sub">{persona.evidence?.length || 0} 条在用{persona.excludedEvidence?.length ? ` · ${persona.excludedEvidence.length} 条已排除` : ''}</span>
                    </div>
                    {persona.evidence?.length ? (
                      <div className="ml-evidence-list">
                        {persona.evidence.map((e) => (
                          <div key={e.id} className="ml-evidence-item">
                            <div className="ml-evidence-main">
                              <span className="ml-q-id">#{e.id}</span>
                              <span className="ml-q-title" title={e.title}>{e.title}</span>
                              <span className="ml-evidence-meta">
                                <em className="ml-chip ml-chip-kind">{KIND_LABEL[e.kind] || e.kind}</em>
                                <em className={'ml-chip ' + strengthChipClass(e.strength)}>强度 {Number(e.strength).toFixed(2)}</em>
                              </span>
                            </div>
                            <span className="ml-q-actions">
                              <button type="button" onClick={async () => {
                                const r = await api('/persona/exclude', { method: 'POST', body: { id: e.id } })
                                say(r.ok ? '已从画像排除' : '操作失败：' + (r.error || '未知错误')); loadPersona()
                              }}>否定这条</button>
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="ml-empty-state ml-empty-compact">
                        <b>当前没有参与合成的证据</b>
                        <span>长期记忆里出现特质、偏好或目标类内容后，会自动列在这里。</span>
                      </div>
                    )}
                    {!!persona.excludedEvidence?.length && (
                      <details className="ml-evidence-excluded">
                        <summary>已排除（{persona.excludedEvidence.length}）· 不参与下次合成</summary>
                        {persona.excludedEvidence.map((e) => (
                          <div key={e.id} className="ml-evidence-item">
                            <div className="ml-evidence-main">
                              <span className="ml-q-id">#{e.id}</span>
                              <span className="ml-q-title" title={e.title}>{e.title}</span>
                              <span className="ml-evidence-meta"><em className="ml-chip ml-chip-kind">{KIND_LABEL[e.kind] || e.kind}</em></span>
                            </div>
                            <span className="ml-q-actions">
                              <button type="button" onClick={async () => {
                                const r = await api('/persona/exclude', { method: 'POST', body: { id: e.id, exclude: false } })
                                say(r.ok ? '已恢复' : '操作失败：' + (r.error || '未知错误')); loadPersona()
                              }}>恢复</button>
                            </span>
                          </div>
                        ))}
                      </details>
                    )}
                  </div>
                </div>
                <div className="ml-persona-col">
                  <div className="ml-panel ml-persona-timeline-panel">
                    <div className="ml-panel-head">
                      <span>成长时间线</span>
                      <span className="ml-panel-sub">{persona.timeline?.length || 0} 版快照</span>
                    </div>
                    {persona.timeline?.length ? (
                      <div className="ml-timeline">
                        {persona.timeline.map((s, idx) => {
                          const version = persona.timeline.length - idx
                          const selected = persona.viewing?.id === s.id
                          const isCurrent = !!(persona.current?.exact && persona.current.id === s.id)
                          return (
                            <div key={s.id} className={'ml-snap' + (selected ? ' ml-snap-on' : '')} role="button" tabIndex={0} aria-pressed={selected}
                              onClick={async () => {
                                const d = await api('/persona/snapshot?id=' + s.id)
                                if (d.ok) setPersona((p) => ({ ...p, viewing: d.snapshot, viewingEvidence: d.evidence || [] }))
                                else say('打开快照失败：' + (d.error || '未知错误'))
                              }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }}>
                              <div className="ml-snap-top">
                                <span className="ml-snap-version">v{version}</span>
                                <b className="ml-snap-time">{fmtStamp(s.created_at)}</b>
                                {isCurrent && <em className="ml-chip ml-str-high">当前</em>}
                              </div>
                              <div className="ml-snap-sub">
                                <em className="ml-chip ml-chip-kind">{PERSONA_TRIGGER_LABEL[s.trigger] || s.trigger || '未知来源'}</em>
                                <span>素材 {s.memory_count} 条</span>
                              </div>
                              <p className="ml-snap-summary" title={s.summary}>{s.summary || '（无摘要）'}</p>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="ml-empty-state ml-empty-compact">
                        <b>还没有快照历史</b>
                        <span>点「立即合成」后，当前画像会保存为第一版快照，之后的每一次变化都会留在这里。</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {persona.viewing && (
                <div className="ml-md ml-snap-view">
                  <div className="ml-snap-view-head">
                    <div>
                      <b>历史快照 #{persona.viewing.id}</b>
                      <span className="ml-snap-view-meta">
                        {fmtStamp(persona.viewing.created_at) || '时间未知'} · {PERSONA_TRIGGER_LABEL[persona.viewing.trigger] || persona.viewing.trigger || '未知来源'}
                        {typeof persona.viewing.memory_count === 'number' ? ` · 素材 ${persona.viewing.memory_count} 条` : ''}
                      </span>
                    </div>
                    <button type="button" onClick={() => setPersona((p) => ({ ...p, viewing: null }))}>关闭</button>
                  </div>
                  {persona.current && (() => {
                    const d = diffLines(persona.viewing.content, persona.current.content)
                    const same = !d.added.length && !d.removed.length
                    return (
                      <div className="ml-diff">
                        <div className="ml-diff-head">
                          <b>与当前版本的差异</b>
                          <span className="ml-diff-counts">
                            <em className="ml-diff-add">新增 {d.added.length} 行</em>
                            <em className="ml-diff-del">消失 {d.removed.length} 行</em>
                          </span>
                        </div>
                        {same
                          ? <div className="ml-diff-same">与当前版本内容一致。</div>
                          : (
                            <>
                              {d.added.slice(0, 5).map((l, i) => <div key={'a' + i} className="ml-diff-add">+ {l}</div>)}
                              {d.removed.slice(0, 5).map((l, i) => <div key={'r' + i} className="ml-diff-del">− {l}</div>)}
                              {(d.added.length > 5 || d.removed.length > 5) && (
                                <div className="ml-diff-more">仅显示前 5 行变化（共新增 {d.added.length} · 消失 {d.removed.length}）。</div>
                              )}
                            </>
                          )}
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
                            {' · '}命中 {e.hits} · 确认 {e.confirmed} 次{e.lastReview ? ` · 复习于 ${fmtDate(e.lastReview)}` : ''}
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
        <div className="ml-pane ml-graph-pane">
          <div className="ml-page-head">
            <div className="ml-page-title">
              <b>记忆星云</b>
              {graphData ? <span className="ml-page-sub">· {graphNodes.length} 节点{graphData.truncated ? `（共 ${graphData.totalNodes} 条，仅显示强度最高的 ${graphNodes.length} 条）` : ''}</span> : null}
            </div>
            <span className="ml-graph-tools">
              <button type="button" className={autoRotate ? 'ml-tgl-on' : ''} aria-pressed={autoRotate} disabled={!graphHasNodes} onClick={() => setAutoRotate(!autoRotate)}>{autoRotate ? '◉ 自转' : '○ 自转'}</button>
              <button type="button" className={showLabels ? 'ml-tgl-on' : ''} aria-pressed={showLabels} disabled={!graphHasNodes} onClick={() => setShowLabels(!showLabels)}>{showLabels ? '◉ 标签' : '○ 标签'}</button>
              <button type="button" disabled={!graphHasNodes} onClick={() => setGraphReset((n) => n + 1)} title="回到默认视角与缩放（也可双击画布空白处）">重置视角</button>
              <button type="button" disabled={!graphHasNodes} onClick={() => setGraphFull(true)}>放大查看</button>
            </span>
          </div>
          <div className="ml-graph-wrap ml-graph-nebula ml-graph-main" role="region" aria-label="记忆星云图（下方提供节点列表键盘入口）">
            {graphLoading && !graphData ? (
              <div className="ml-graph-state ml-graph-loading" role="status" aria-live="polite" aria-busy="true">
                <span className="ml-graph-spinner" aria-hidden="true" />
                <b>正在绘制记忆星云…</b>
                <span>正在读取节点与关联关系</span>
              </div>
            ) : paneError && !graphData ? (
              <div className="ml-graph-state ml-graph-error" role="alert">
                <b>星云加载失败</b>
                <span>{paneError}</span>
                <button type="button" onClick={() => { setPaneError(''); loadGraph() }}>重试</button>
              </div>
            ) : graphData ? (
              graphHasNodes ? (
                <>
                  <NebulaGraph data={graphData} onSelect={setSelectedNode} selectedId={selectedNode?.id} autoRotate={autoRotate} showLabels={showLabels} paused={graphFull} resetSignal={graphReset} />
                  {selectedNode && (
                    <NodeInfoCard
                      node={selectedNode}
                      neighbors={graphData?.edges ? graphData.edges.filter((e) => e.a === selectedNode.id || e.b === selectedNode.id).length : 0}
                      onClose={() => setSelectedNode(null)}
                    />
                  )}
                </>
              ) : (
                <div className="ml-graph-state ml-graph-empty" role="status">
                  <b>记忆还太少，画不出星云</b>
                  <span>聊几轮天，或让助手写入几条长期记忆后再来看。</span>
                  <button type="button" onClick={loadGraph}>重新加载</button>
                </div>
              )
            ) : (
              <div className="ml-graph-state ml-graph-loading" role="status" aria-live="polite" aria-busy="true">
                <span className="ml-graph-spinner" aria-hidden="true" />
                <b>正在绘制记忆星云…</b>
                <span>正在读取节点与关联关系</span>
              </div>
            )}
          </div>
          {graphHasNodes && (
            <div className="ml-graph-legend" aria-label="星云图例与操作提示">
              <span className="ml-graph-legend-kinds">
                {graphKinds.map((k) => (
                  <span key={k}><i style={{ background: KIND_COLOR[k] || '#8b95b0' }} />{KIND_LABEL[k] || k}</span>
                ))}
              </span>
              <span className="ml-dim">拖空白旋转 · 拖节点整理 · 滚轮缩放 · 单击聚焦 · 双击空白重置</span>
            </div>
          )}
          {graphHasNodes && (
            <details className="ml-panel ml-graph-list" style={{ marginTop: 8 }}>
              <summary>节点列表（键盘 / 无障碍入口，共 {graphNodes.length} 个）</summary>
              <div className="ml-node-picks" style={{ marginTop: 8 }}>
                {graphNodes.map((n) => (
                  <button key={n.id} type="button" className={'ml-node-pick' + (selectedNode?.id === n.id ? ' ml-on' : '')} onClick={() => setSelectedNode(n)} aria-pressed={selectedNode?.id === n.id}>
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
                  <span className="ml-modal-graph-hint">拖空白旋转 · 拖节点整理 · 滚轮缩放 · 单击聚焦</span>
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

      {tab === 'config' && cfg && <ConfigForm cfg={cfg} onSave={saveCfg} onDirtyChange={setCfgDirty} onImported={() => { loadOverview(); loadList(); loadReview(); loadRecycle(); loadCfg() }} />}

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
            ? <div className="ml-empty-state"><b>暂时读不到插件信息</b><span>本地服务尚未就绪，请使用上方「重试」。</span></div>
            : (
              <div className="ml-persona-loading" role="status" aria-live="polite" aria-busy="true">
                <span className="ml-graph-spinner" aria-hidden="true" />
                <div><b>正在读取插件信息…</b><span>版本、数据路径与元数据</span></div>
              </div>
            )}
        </div>
      )}

      {toast && <div className="ml-toast" role="status" aria-live="polite">{toast}</div>}
    </div>
  )
}

function pct(v, total) { return total ? Math.min(100, Math.round(v / total * 100)) + '%' : '0%' }

function configFormFromSettings(s = {}) {
  return {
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
  }
}

function ConfigForm({ cfg, onSave, onDirtyChange, onImported }) {
  const s = cfg.settings || {}
  const [form, setForm] = useState(() => configFormFromSettings(s))
  const [baseline, setBaseline] = useState(() => configFormFromSettings(s))
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline)
  const dirtyRef = useRef(dirty)
  dirtyRef.current = dirty
  const [numErr, setNumErr] = useState('')
  const [saveErr, setSaveErr] = useState('')
  const [saving, setSaving] = useState(false)
  const [collapsedSections, setCollapsedSections] = useState({})
  const toggleSection = (id) => setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }))
  // 外部配置刷新（保存后回填 / 导入 / 宿主同步审核模式）：更新基准；
  // 当前没有未保存修改时才回填表单，避免覆盖用户正在编辑的内容。
  useEffect(() => {
    const next = configFormFromSettings(cfg.settings || {})
    if (!dirtyRef.current) setForm(next)
    setBaseline(next)
  }, [cfg.settings])
  useEffect(() => { onDirtyChange?.(dirty) }, [dirty, onDirtyChange])
  useEffect(() => () => { onDirtyChange?.(false) }, [onDirtyChange])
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
  const save = async () => {
    if (saving) return
    const patch = { ...form }
    for (const [k, [lo, hi, msg]] of Object.entries(NUM_RULES)) {
      const raw = String(form[k] ?? '').trim()
      const n = Number(raw)
      if (raw === '' || !Number.isFinite(n) || n < lo || n > hi) { setNumErr(msg); return }
      patch[k] = n
    }
    setNumErr('')
    setSaveErr('')
    setSaving(true)
    const r = await onSave(patch)
    setSaving(false)
    if (r?.ok) {
      const canon = configFormFromSettings({ ...s, ...patch })
      setForm(canon)
      setBaseline(canon)
    } else {
      setSaveErr(r?.error || '保存失败')
    }
  }
  const resetForm = () => {
    setForm(baseline)
    setNumErr('')
    setSaveErr('')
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
          onChange={(e) => { setForm({ ...form, [k]: e.target.value }); setNumErr(''); setSaveErr('') }} />
        {hint && <small>{hint}</small>}
      </label>
    )
  }
  const bool = (k, label, hint) => (
    <label className="ml-field ml-field-check">
      <input type="checkbox" checked={form[k]} onChange={(e) => { setForm({ ...form, [k]: e.target.checked }); setSaveErr('') }} />
      <span>{label}</span>
      {hint && <small>{hint}</small>}
    </label>
  )
  return (
    <div className="ml-pane ml-config">
      <div className="ml-page-head">
        <div className="ml-page-title"><b>配置</b><span className="ml-page-sub">捕获、召回、保留与备份设置；修改后记得保存</span></div>
      </div>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.capture ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.capture} onClick={() => toggleSection('capture')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.capture ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>审核与捕获</span>
          </span>
          <span className="ml-dim">默认设置即可满足多数场景</span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.capture}>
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
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.recall ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.recall} onClick={() => toggleSection('recall')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.recall ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>召回与遗忘</span>
          </span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.recall}>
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
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.retention ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.retention} onClick={() => toggleSection('retention')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.retention ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>保留与容量</span>
          </span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.retention}>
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
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.backup ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.backup} onClick={() => toggleSection('backup')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.backup ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>自动定时备份</span>
          </span>
          <span className="ml-dim">默认关闭；加密口令只从环境变量读取</span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.backup}>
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
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.transfer ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.transfer} onClick={() => toggleSection('transfer')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.transfer ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>备份、导出与导入</span>
          </span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.transfer}>
          <BackupPanel cfg={cfg} />
          <ImportPanel onDone={onImported} />
        </div>
      </section>
      <section className="ml-danger-zone">
        <div className="ml-sec-title"><span>危险操作</span><span className="ml-dim">不可恢复，请谨慎操作</span></div>
        <div className="ml-hint">清空记忆库会硬删除全部记忆、人格快照、待办与审计日志，且无法恢复；需要连续确认两次才会执行。</div>
        <div className="ml-actions">
          <button type="button" className="ml-danger" onClick={async () => {
            if (!window.confirm('将硬删除全部记忆、人格快照、待办与审计日志，且不可恢复。确定继续？')) return
            if (!window.confirm('再次确认：确定立即清空整个记忆库？此操作无法撤销。')) return
            const r = await api('/wipe', { method: 'POST', body: { confirm: 'CLEAR' } })
            alert(r.ok ? `已清空：记忆 ${r.removed.memories} 条 · 画像快照 ${r.removed.personas} 条` : '清空失败：' + r.error)
            if (r.ok) onImported?.()
          }}>清空记忆库</button>
        </div>
      </section>
      <div className="ml-save-bar">
        {numErr && <span className="ml-note-err">配置未保存：{numErr}</span>}
        {saveErr && <span className="ml-note-err">保存失败：{saveErr}</span>}
        <span className={dirty ? 'ml-dirty-state' : 'ml-note-ok ml-save-state'} role="status" aria-live="polite">{dirty ? '有未保存的修改' : '配置已保存'}</span>
        <div className="ml-actions">
          <button type="button" className="ml-primary" disabled={saving || !dirty} onClick={save}>{saving ? '保存中…' : '保存配置'}</button>
          <button type="button" disabled={saving || !dirty} onClick={resetForm}>重置未保存修改</button>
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
