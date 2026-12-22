// 忆枢 · DSH 客户端（设置页 section + 侧栏入口弹窗）
// 跟随 DSH 原生风格：全部颜色/圆角取 --dsw-alias-* 变量，不引入自有品牌色。
// 构建由 tools/build.mjs 完成（esbuild，react/react-dom/jsx-runtime 走宿主 require）。

import React, { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react'
import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { NebulaGraph } from './graph3d.jsx'
import { groupByKind } from './group.js'
import { createPager } from './pager.js'
import { curveScale, curveY } from './curve.js'
import { LANGUAGE_OPTIONS, normalizeLanguagePreference, readHostLanguage, resolveEffectiveLanguage, translate } from './i18n.js'
import { DEFAULT_LANGUAGE, formatNumber, intlLocale, localizeServerError } from './i18n.js'

const PLUGIN_ID = 'memory-lattice'
const API = '/memory-lattice/api'
// 非 React 路径（api 错误、宿主 slot label）需要当前生效语言；由 App / 侧栏入口同步更新
let activeUiLanguage = DEFAULT_LANGUAGE
const I18nContext = createContext(null)
function useI18n() {
  return useContext(I18nContext) || { t: (key, vars) => translate(DEFAULT_LANGUAGE, key, vars), lang: DEFAULT_LANGUAGE }
}

// ---------- 微型翻译/错误格式辅助 ----------
const errText = (raw) => localizeServerError(raw || '', activeUiLanguage) || translate(activeUiLanguage, 'error.unknown')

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
.ml-root code { overflow-wrap: anywhere; word-break: break-word; }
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
.ml-schedule-panel { min-width: 0; }
.ml-schedule-rows { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ml-schedule-row { display: flex; flex-direction: column; gap: 4px; padding: 8px 10px; min-width: 0;
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); background: var(--ml-surface-subtle); }
.ml-schedule-row-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; }
.ml-schedule-name { font-size: 12.5px; font-weight: 600; color: var(--ml-text); min-width: 0; overflow-wrap: anywhere; }
.ml-schedule-meta { display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11.5px; line-height: 1.5; color: var(--ml-text-2);
  min-width: 0; overflow-wrap: anywhere; }
.ml-schedule-meta > span { min-width: 0; overflow-wrap: anywhere; }
.ml-schedule-tag { font-size: 11px; line-height: 1.35; padding: 2px 8px; border-radius: var(--ml-radius-pill);
  background: var(--ml-surface); color: var(--ml-text-2); border: 1px solid var(--ml-border); max-width: 100%; overflow-wrap: anywhere; }
.ml-schedule-tag.ml-schedule-on { background: var(--ml-ok-soft); color: var(--ml-ok); }
.ml-schedule-overdue { font-size: 11px; line-height: 1.35; padding: 2px 8px; border-radius: var(--ml-radius-pill);
  background: var(--ml-warn-soft); color: var(--ml-warn); border: 1px solid var(--ml-border); max-width: 100%; overflow-wrap: anywhere; }
.ml-schedule-checked { font-size: 11.5px; line-height: 1.5; color: var(--ml-text-2); min-width: 0; overflow-wrap: anywhere; }
.ml-schedule-error { font-size: 12px; line-height: 1.5; color: var(--ml-warn); background: var(--ml-warn-soft);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); padding: 8px 10px; min-width: 0; overflow-wrap: anywhere; }
.ml-backup-dir-info { display: flex; flex-direction: column; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
.ml-backup-dir-meta { display: flex; flex-wrap: wrap; gap: 4px 8px; min-width: 0; align-items: center; }
.ml-backup-dir-pill { font-size: 11px; line-height: 1.35; padding: 2px 8px; border-radius: var(--ml-radius-pill);
  border: 1px solid var(--ml-border); background: var(--ml-surface); color: var(--ml-text-2); max-width: 100%; overflow-wrap: anywhere; }
.ml-backup-dir-warn { font-size: 12px; line-height: 1.5; padding: 8px 10px; border-radius: var(--ml-radius-md);
  border: 1px solid var(--ml-border); background: var(--ml-warn-soft); color: var(--ml-warn); min-width: 0; overflow-wrap: anywhere; }
.ml-panel-sub { font-weight: 400; font-size: 11.5px; color: var(--ml-text-2); }
.ml-panel-head > .ml-panel-sub { margin-left: auto; }
.ml-overview-subsection { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--ml-border); }
.ml-subhead { margin-bottom: 8px; }
.ml-empty-compact { padding: 14px 10px; }
.ml-filter { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.ml-filter input[type=text], .ml-filter input:not([type]) { flex: 1; min-width: 160px; padding: 6px 10px;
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
.ml-card-head-row { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
.ml-card-head { display: flex; align-items: center; gap: 6px; cursor: pointer; flex: 1 1 200px; min-width: 0; border: none; background: transparent;
  color: inherit; font: inherit; padding: 0; text-align: left; border-radius: var(--ml-radius-sm); }
.ml-card-caret { flex: none; width: 14px; text-align: center; font-size: 11px; line-height: 1; opacity: .65; color: var(--ml-text-2);
  transform: rotate(0deg); transition: transform .15s ease, opacity .15s ease; }
.ml-card-caret.ml-open { transform: rotate(90deg); opacity: 1; color: var(--ml-accent); }
.ml-card-quick { display: flex; align-items: center; gap: 6px; flex: none; }
.ml-card-select { display: flex; align-items: center; flex: none; padding-left: 2px; }
.ml-card-select input { width: 14px; height: 14px; margin: 0; accent-color: var(--ml-accent); cursor: pointer; }
.ml-review-summary { margin: 8px 0; padding: 8px 10px; border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); background: var(--ml-surface-subtle); font-size: 12px; line-height: 1.5; min-width: 0; overflow-wrap: anywhere; }
.ml-review-summary-head { display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: baseline; min-width: 0; }
.ml-review-batch { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0; min-width: 0; }
.ml-review-batch > span { font-size: 12px; color: var(--ml-text-2); }
.ml-review-batch ul { margin: 4px 0 0; padding-left: 18px; }
.ml-review-batch-fail { margin: 6px 0; padding: 8px 10px; border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); background: var(--ml-warn-soft); color: var(--ml-warn); font-size: 12px; line-height: 1.5; min-width: 0; overflow-wrap: anywhere; }
.ml-review-batch-ok { margin: 6px 0; padding: 8px 10px; border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); background: var(--ml-surface-subtle); color: var(--ml-text-2); font-size: 12px; line-height: 1.5; min-width: 0; overflow-wrap: anywhere; }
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
.ml-card-meta { display: flex; gap: 4px; flex: 0 1 auto; min-width: 0; flex-wrap: wrap; justify-content: flex-end; align-items: center; }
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
.ml-list-filters select { flex: 1 1 132px; min-width: 0; padding: 6px 8px; border-radius: var(--ml-radius-md);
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
  overflow-wrap: anywhere;
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); padding: 8px 10px; }
.ml-hint button { margin-left: 8px; }
.ml-conn-error { font-size: 12.5px; line-height: 1.5; color: var(--ml-danger); background: var(--ml-danger-soft);
  border: 1px solid color-mix(in srgb, var(--ml-danger) 38%, var(--ml-border)); border-radius: var(--ml-radius-md); padding: 10px 12px;
  display: flex; gap: 10px; align-items: center; justify-content: space-between; }
.ml-conn-error button { flex: none; border-color: color-mix(in srgb, var(--ml-danger) 45%, var(--ml-border)); color: var(--ml-danger); background: transparent; }
.ml-conn-error button:hover { background: var(--ml-danger-soft); border-color: var(--ml-danger); }
.ml-dim { color: var(--ml-text-2); font-size: 11.5px; margin-left: auto; }
.ml-md { background: var(--ml-surface); border: 1px solid var(--ml-border); border-radius: var(--ml-radius-lg);
  padding: 12px 16px; line-height: 1.7; font-size: 13px; overflow-wrap: anywhere; }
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
.ml-snap-view-head > div { min-width: 0; }
.ml-snap-view-head button { flex: none; }
.ml-snap-view-head b { display: block; font-size: 13px; }
.ml-snap-view-meta { display: block; margin-top: 2px; font-size: 11.5px; color: var(--ml-text-2); overflow-wrap: anywhere; }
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
.ml-q-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-size: 12.5px; flex-wrap: wrap;
  border-bottom: 1px solid var(--ml-border); }
.ml-q-row:last-child { border-bottom: none; }
.ml-q-row .ml-q-title { flex: 1 1 140px; min-width: 0; }
.ml-q-row .ml-q-meta { flex: 0 1 auto; min-width: 0; white-space: normal; overflow-wrap: anywhere; }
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
.ml-diff-add { color: var(--ml-ok); overflow-wrap: anywhere; }
.ml-diff-del { color: var(--ml-danger); overflow-wrap: anywhere; }
.ml-field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; max-width: 560px; }
.ml-lang-panel .ml-field { margin-bottom: 0; }
.ml-lang-current { color: var(--ml-text-2); }
.ml-field > span { font-size: 12.5px; font-weight: 500; color: var(--ml-text); }
.ml-field input, .ml-field select { padding: 6px 10px; border-radius: var(--ml-radius-md); border: 1px solid var(--ml-border-strong);
  background: var(--ml-bg); color: var(--ml-text); font-size: 12.5px; line-height: 1.45; }
.ml-field small { color: var(--ml-text-2); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }
.ml-field-check { flex-direction: row; align-items: flex-start; gap: 4px 8px; flex-wrap: wrap; max-width: none; }
.ml-field-check input { margin-top: 2px; flex: none; }
.ml-field-check > span { white-space: nowrap; flex: none; }
.ml-field-check small { margin-left: 22px; flex: 0 0 calc(100% - 22px); min-width: 0; }
.ml-actions { margin-top: 10px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ml-config .ml-cfg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 0 18px; align-items: start; }
.ml-config .ml-field, .ml-config .ml-import { max-width: none; }
.ml-config .ml-import { margin-bottom: 10px; }
.ml-config .ml-import + .ml-import { padding-top: 12px; border-top: 1px solid var(--ml-border); }
.ml-embedding-head { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 2px; min-width: 0; max-width: 100%; }
.ml-embedding-head b { font-size: 12.5px; font-weight: 600; color: var(--ml-text); }
.ml-embedding-head small { color: var(--ml-text-2); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }
.ml-embedding-card { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 8px; min-width: 0; max-width: 100%;
  overflow-wrap: anywhere; padding: 10px 12px; margin: 4px 0 10px; background: var(--ml-surface-subtle);
  border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); }
.ml-embedding-card .ml-field { margin-bottom: 0; }
.ml-embedding-status { display: flex; flex-direction: column; gap: 4px; min-width: 0; font-size: 12px; color: var(--ml-text-2); }
.ml-embedding-status b { font-weight: 600; color: var(--ml-text); }
.ml-embedding-status-row { overflow-wrap: anywhere; }
.ml-embedding-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.ml-embedding-path { width: 100%; max-width: 100%; min-width: 0; overflow-wrap: anywhere; word-break: break-word; }
.ml-embedding-card input, .ml-embedding-card select { max-width: 100%; min-width: 0; }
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
.ml-backup-warning { display: flex; flex-direction: column; gap: 4px; min-width: 0; max-width: 100%; margin: 6px 0;
  padding: 8px 10px; font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; color: var(--ml-danger);
  background: var(--ml-danger-soft); border: 1px solid color-mix(in srgb, var(--ml-danger) 38%, var(--ml-border));
  border-radius: var(--ml-radius-md); }
.ml-backup-warning b { font-weight: 600; }
.ml-backup-warning code { overflow-wrap: anywhere; word-break: break-word; }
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
.ml-import-row input[type="password"], .ml-import-row input[type="text"], .ml-import-row input:not([type]) {
  flex: 1 1 160px; min-width: 0; }
.ml-import-file { display: block; margin: 0 0 4px; color: var(--ml-text-2); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }
.ml-import-sync-meta { display: flex; flex-wrap: wrap; gap: 4px 8px; min-width: 0; font-size: 11.5px; line-height: 1.5; color: var(--ml-text-2); overflow-wrap: anywhere; }
.ml-import-conflict-list { margin-top: 6px; padding: 8px 10px; border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md); background: var(--ml-warn-soft); color: var(--ml-warn); font-size: 12px; line-height: 1.5; min-width: 0; overflow-wrap: anywhere; }
.ml-import-conflict-list b { display: block; margin-bottom: 4px; color: var(--ml-warn); }
.ml-import-conflict-list ul { margin: 0; padding-left: 16px; }
.ml-import-conflict-list li { min-width: 0; overflow-wrap: anywhere; }
.ml-q-tag-form { display: flex; gap: 6px; align-items: center; margin: 0; }
.ml-q-tag-form .ml-q-tag { width: 118px; }
.ml-import-preview { border: 1px dashed var(--ml-border-strong); border-radius: var(--ml-radius-md);
  padding: 8px 10px; margin: 6px 0; font-size: 12.5px; display: flex; flex-direction: column; gap: 4px; }
.ml-toast { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 99999;
  width: max-content; max-width: calc(100vw - 24px); overflow-wrap: anywhere; text-align: center;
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
@media (max-width: 640px) {
  .ml-filter input[type=text], .ml-filter input:not([type]) { flex: 1 1 100%; min-width: 0; width: 100%; }
  .ml-q-row .ml-q-meta { flex: 1 1 100%; }
  .ml-q-actions { flex-wrap: wrap; }
}
@media (max-width: 380px) {
  .ml-modal .ml-retention-head { grid-template-columns: 1fr 1fr; }
  .ml-modal .ml-retention-head span:first-child { display: none; }
  .ml-modal .ml-retention-cell { grid-template-columns: 1fr 1fr; }
  .ml-modal .ml-retention-kind { grid-column: 1 / -1; }
  .ml-modal .ml-retention-core em { grid-column: 1 / -1; text-align: left; }
}
@media (prefers-reduced-motion: reduce) {
  .ml-graph-spinner { animation: none; }
}
.ml-onboarding { width: min(640px, 96vw); max-width: 100%; }
.ml-onboarding .ml-modal-head { gap: 10px; flex-wrap: wrap; }
.ml-onboarding .ml-modal-body { display: flex; flex-direction: column; gap: 12px; padding: 14px 16px; overflow: auto; min-width: 0; overflow-wrap: anywhere; }
.ml-onboarding-step { font-size: 12px; font-weight: 500; color: var(--ml-text-2); }
.ml-onboarding-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.5; color: var(--ml-text); overflow-wrap: anywhere; }
.ml-onboarding-desc { margin: 0; font-size: 12.5px; line-height: 1.65; color: var(--ml-text-2); overflow-wrap: anywhere; }
.ml-onboarding-list { margin: 0; padding-left: 18px; font-size: 12.5px; line-height: 1.65; color: var(--ml-text-2); overflow-wrap: anywhere; }
.ml-onboarding-list li + li { margin-top: 4px; }
.ml-onboarding-block { min-width: 0; padding: 10px 12px; border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md);
  background: var(--ml-surface); overflow-wrap: anywhere; }
.ml-onboarding-block-title { margin-bottom: 4px; font-size: 12.5px; font-weight: 600; color: var(--ml-text); overflow-wrap: anywhere; }
.ml-onboarding-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.ml-onboarding-path { flex: 1 1 180px; min-width: 0; padding: 6px 8px; border: 1px solid var(--ml-border); border-radius: var(--ml-radius-sm);
  background: var(--ml-surface-subtle); color: var(--ml-text); font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.5;
  overflow-wrap: anywhere; word-break: break-word; }
.ml-onboarding-copy-status { font-size: 11.5px; line-height: 1.5; color: var(--ml-ok); overflow-wrap: anywhere; }
.ml-onboarding-copy-status.ml-onboarding-copy-fail { color: var(--ml-danger); }
.ml-onboarding-check { display: flex; align-items: flex-start; gap: 8px; min-width: 0; font-size: 12.5px; line-height: 1.55;
  color: var(--ml-text); overflow-wrap: anywhere; cursor: pointer; }
.ml-onboarding-check input { flex: none; margin-top: 2px; }
.ml-onboarding-warn, .ml-warning { padding: 8px 10px; border: 1px solid var(--ml-border); border-radius: var(--ml-radius-md);
  background: var(--ml-warn-soft); color: var(--ml-warn); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.ml-onboarding-err { padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--ml-danger) 38%, var(--ml-border));
  border-radius: var(--ml-radius-md); background: var(--ml-danger-soft); color: var(--ml-danger); font-size: 12px; line-height: 1.5;
  overflow-wrap: anywhere; }
.ml-onboarding-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.ml-onboarding-skip-row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; min-width: 0; }
.ml-onboarding-skip-hint { font-size: 11.5px; line-height: 1.5; color: var(--ml-text-2); min-width: 0; overflow-wrap: anywhere; }
.ml-onboarding-actions button, .ml-onboarding-row button, .ml-onboarding-skip-row button {
  max-width: 100%; padding: 6px 12px; border: 1px solid var(--ml-border-strong); border-radius: var(--ml-radius-md);
  background: var(--ml-surface); color: var(--ml-text); font-size: 12.5px; line-height: 1.4; white-space: normal;
  overflow-wrap: anywhere; text-align: center; cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease, color .15s ease; }
.ml-onboarding-actions button:not(:disabled):hover, .ml-onboarding-row button:not(:disabled):hover, .ml-onboarding-skip-row button:not(:disabled):hover {
  background: var(--ml-surface-hover); border-color: var(--ml-accent); color: var(--ml-text); }
@media (max-width: 380px) {
  .ml-onboarding { width: 100%; }
  .ml-onboarding-actions { justify-content: stretch; }
  .ml-onboarding-actions button { flex: 1 1 100%; }
  .ml-onboarding-skip-row { justify-content: flex-start; }
  .ml-onboarding-skip-row button { flex: 1 1 100%; }
  .ml-onboarding-path { flex-basis: 100%; }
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
    const lang = activeUiLanguage
    return { ok: false, error: translate(lang, 'error.network', { detail: e && e.message ? e.message : translate(lang, 'error.networkDetail') }) }
  }
  let data = null
  try { data = await res.json() } catch { data = { ok: false, error: 'HTTP ' + res.status } }
  if (!res.ok && data && !data.error) data.error = 'HTTP ' + res.status
  return data
}

const KIND_LABEL = { knowledge: 'kind.knowledge', decision: 'kind.decision', mistake: 'kind.mistake', preference: 'kind.preference', goal: 'kind.goal', trait: 'kind.trait', event: 'kind.event', fact: 'kind.fact' }
const KIND_COLOR = { knowledge: '#3B82F6', decision: '#10B981', mistake: '#EF4444', preference: '#A855F7', goal: '#F59E0B', trait: '#EC4899', event: '#6B7280', fact: '#06B6D4' }
const STATUS_LABEL = { active: 'status.active', pending: 'status.pending', sleeping: 'status.sleeping', rejected: 'status.rejected', deleted: 'status.deleted', restore: 'status.restore' }
const LAYER_LABEL = { ltm: 'layer.ltm', stm: 'layer.stm' }
// 来源标注（复核建议 2：审核不该只看正文，要知道这条是怎么进来的）
const SOURCE_LABEL = { manual: 'source.manual', agent: 'source.agent', auto: 'source.auto', 'auto-fallback': 'source.auto-fallback', promotion: 'source.promotion', migration: 'source.migration', import: 'source.import' }

// 日期 / 时间按当前语言格式化；SQLite 空格 UTC 仍按 UTC 解析后显示本地时间
const fmtDate = (iso, lang = DEFAULT_LANGUAGE) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d)) return String(iso).slice(0, 10)
  try { return new Intl.DateTimeFormat(intlLocale(lang), { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d) } catch {
    const p = (x) => String(x).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  }
}
// SQLite 空格 UTC / ISO 都能显示成本地时间，时间线不再只露原始串
const fmtStamp = (v, lang = DEFAULT_LANGUAGE) => {
  if (!v) return ''
  const s = String(v)
  const d = new Date(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s) ? s.replace(' ', 'T') + 'Z' : s)
  if (isNaN(d)) return s.slice(0, 16).replace('T', ' ')
  try {
    return new Intl.DateTimeFormat(intlLocale(lang), { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
  } catch {
    const p = (x) => String(x).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
  }
}
const formatScheduleTime = (v, lang = DEFAULT_LANGUAGE) => {
  if (v === null || v === undefined) return ''
  const s = String(v).trim()
  if (!s) return ''
  let d
  const sqliteUtc = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)$/.exec(s)
  if (sqliteUtc) d = new Date(sqliteUtc[1] + 'T' + sqliteUtc[2] + 'Z')
  else if (/^\d{4}-\d{2}-\d{2}T/.test(s) || /^\d{4}-\d{2}-\d{2}$/.test(s)) d = new Date(s)
  else return ''
  if (!(d instanceof Date) || isNaN(d.getTime())) return ''
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
  } catch {
    const p = (x) => String(x).padStart(2, '0')
    return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
  }
}
const PERSONA_TRIGGER_LABEL = { manual: 'trigger.manual', scheduled: 'trigger.scheduled', auto: 'trigger.auto', import: 'trigger.import', 'live-aggregate': 'trigger.live-aggregate', 'exclusion-refresh': 'trigger.exclusion-refresh', 'scheduled-fallback': 'trigger.scheduled-fallback', 'manual-fallback': 'trigger.manual-fallback' }
const strengthChipClass = (v) => { const n = Number(v) || 0; return n >= 2 ? 'ml-str-high' : n >= 0.6 ? 'ml-str-mid' : 'ml-str-low' }
const fmtDec = (n, lang = DEFAULT_LANGUAGE, digits = 2) => {
  const num = Number(n)
  if (!Number.isFinite(num)) return String(n ?? '')
  try { return new Intl.NumberFormat(intlLocale(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(num) } catch { return num.toFixed(digits) }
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
  ['updated_desc', 'sort.updated_desc'],
  ['created_desc', 'sort.created_desc'],
  ['created_asc', 'sort.created_asc'],
  ['updated_asc', 'sort.updated_asc'],
  ['strength_desc', 'sort.strength_desc'],
  ['strength_asc', 'sort.strength_asc'],
]

// ---------- 星云选中信息卡：点击星球后展示具体信息 ----------
function NodeInfoCard({ node, neighbors, onClose }) {
  const { t, lang } = useI18n()
  if (!node) return null
  const color = KIND_COLOR[node.kind] || '#6B7280'
  const st = Number(node.strength) || 0
  const stPct = Math.max(4, Math.min(100, (st / 4) * 100))
  const barColor = st >= 2 ? 'var(--ml-ok)' : st >= 0.6 ? 'var(--ml-warn)' : 'var(--ml-danger)'
  return (
    <div className="ml-node-card" role="region" aria-label={t('node.aria', { id: node.id ?? '' })} style={{ borderColor: color + '66' }}>
      <div className="ml-node-card-head">
        <span className="ml-node-card-dot" style={{ background: color }} aria-hidden="true" />
        <b>{node.title || node.label}</b>
        <button type="button" onClick={onClose} aria-label={t('node.closeAria')} title={t('node.closeAria')}>×</button>
      </div>
      <div className="ml-node-card-chips">
        <em className="ml-chip" style={{ color: '#dbe6ff', borderColor: color + '88' }}>{t(KIND_LABEL[node.kind] || node.kind)}</em>
        <em className="ml-chip">{t(LAYER_LABEL[node.layer] || node.layer)}</em>
        {node.status && <em className={'ml-chip ml-node-status-' + node.status}>{t(STATUS_LABEL[node.status] || node.status)}</em>}
        {node.source && <em className="ml-chip">{t(SOURCE_LABEL[node.source] || node.source)}</em>}
      </div>
      <div className="ml-node-card-row">
        <span>{t('node.strength')}</span>
        <div className="ml-bar" role="img" aria-label={t('node.strengthAria', { value: fmtDec(st, lang) })}><i style={{ width: stPct + '%', background: barColor }} /></div>
        <b>{fmtDec(st, lang)}</b>
      </div>
      {node.tags && node.tags.length > 0 && (
        <div className="ml-node-card-tags">{node.tags.map((tag) => '#' + tag).join(' ')}</div>
      )}
      <div className="ml-node-card-meta">
        {node.created_at ? <span>{t('node.created', { date: fmtDate(node.created_at, lang) })}</span> : null}
        {neighbors > 0 ? <span>{t('node.links', { n: formatNumber(neighbors, lang) })}</span> : null}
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
  const { t, lang } = useI18n()
  // 曲线数据：weeks_ago → avg_strength；补画理论艾宾浩斯保留率作对照
  const W = 640, H = 200, PAD = 44
  const pts = (curve || []).filter((c) => c.weeks_ago >= 0 && c.n > 0).slice(0, 5)
  if (!pts.length) {
    return (
      <div className="ml-curve-empty" role="status">
        <b>{t('curve.emptyTitle')}</b>
        <span>{t('curve.emptyDesc')}</span>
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
        <span><i />{t('curve.legendActual')}</span>
        <span><i className="ml-theory" />{t('curve.legendTheory')}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="ml-curve" role="img" aria-label={t('curve.aria')}>
        {[maxS, midS, 0].map((s, i) => (
          <g key={s + '-' + i}>
            <line x1={PAD} y1={y(s)} x2={W - PAD} y2={y(s)} stroke="var(--ml-border)" strokeDasharray={i === 1 ? '2 4' : undefined} />
            <text x={PAD - 8} y={y(s) + 4} fontSize="11" textAnchor="end" fill="var(--ml-text-2)">{formatNumber(s.toFixed(1), lang)}</text>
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
              <text x={x(p.weeks_ago)} y={H - 10} fontSize="11" textAnchor="middle" fill="var(--ml-text-2)">{t('curve.weeksAgo', { n: p.weeks_ago })}</text>
              <text x={x(p.weeks_ago) + (first ? 6 : last ? -6 : 0)} y={y(p.avg_strength) - 10} fontSize="11"
                textAnchor={first ? 'start' : last ? 'end' : 'middle'} fill="var(--ml-text)">{formatNumber(p.avg_strength, lang)}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ---------- 强度分布：单条构成条 + 三段汇总，一眼看出长期记忆强弱比例 ----------
function StrengthDistribution({ buckets, total }) {
  const { t, lang } = useI18n()
  const items = [
    { key: 'high', label: t('strength.high'), range: '≥ 2', count: Number(buckets?.high) || 0, color: 'var(--ml-ok)' },
    { key: 'mid', label: t('strength.mid'), range: '0.6–2', count: Number(buckets?.mid) || 0, color: 'var(--ml-warn)' },
    { key: 'low', label: t('strength.low'), range: '< 0.6', count: Number(buckets?.low) || 0, color: 'var(--ml-danger)' },
  ]
  const sum = Number(total) || 0
  return (
    <div className="ml-strength">
      <div className="ml-strength-bar" role="img" aria-label={t('strength.aria', { high: formatNumber(items[0].count, lang), mid: formatNumber(items[1].count, lang), low: formatNumber(items[2].count, lang) })}>
        {sum > 0
          ? items.filter((it) => it.count > 0).map((it) => <span key={it.key} style={{ width: pct(it.count, sum), background: it.color }} />)
          : <span className="ml-strength-empty" />}
      </div>
      <div className="ml-strength-legend">
        {items.map((it) => (
          <div key={it.key} className="ml-strength-item">
            <span className="ml-strength-name"><i style={{ background: it.color }} />{it.label}<em>{it.range}</em></span>
            <b>{formatNumber(it.count, lang)}</b><span className="ml-strength-pct">{pct(it.count, sum)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- 记忆卡片 ----------
function MemoryCard({ m, onAct, selectable, onPurge, quickReview = false, detailed = false, reviewSelectable = false, selected = false, onToggleSelect }) {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const kindColor = KIND_COLOR[m.kind] || '#6B7280'
  const showQuick = quickReview && !open && m.status === 'pending'
  const strength = Number(m.strength) || 0
  const strengthLevel = strength >= 2 ? 'high' : strength >= 0.6 ? 'mid' : 'low'
  const strengthText = fmtDec(strength, lang)
  return (
    <div className="ml-card" data-layer={m.layer} data-status={m.status} data-open={open ? '1' : '0'}>
      <div className="ml-card-head-row">
        {reviewSelectable && m.status === 'pending' && (
          <label className="ml-card-select" title={t('review.selectItemAria', { id: m.id })} onClick={(e) => e.stopPropagation()}>
            <input type="checkbox" checked={!!selected} onChange={() => onToggleSelect?.(m.id)} aria-label={t('review.selectItemAria', { id: m.id })} />
          </label>
        )}
        <button type="button" className="ml-card-head" aria-expanded={open} title={open ? t('card.collapse') : t('card.expand')} onClick={() => setOpen(!open)}>
          <span className="ml-kind-dot" style={{ background: kindColor }} title={t(KIND_LABEL[m.kind] || m.kind)} />
          {detailed ? (
            <span className="ml-card-main">
              <span className="ml-card-title" title={m.title}>{m.title}</span>
              <span className="ml-card-meta">
                <em className="ml-chip ml-chip-kind">{t(KIND_LABEL[m.kind] || m.kind)}</em>
                <em className={m.layer === 'stm' ? 'ml-chip ml-chip-stm' : 'ml-chip'}>{t(LAYER_LABEL[m.layer] || m.layer)}</em>
                <em className={'ml-chip ml-chip-str ml-str-' + strengthLevel} title={t('card.strength', { value: strengthText })}>{t('card.strength', { value: strengthText })}</em>
                {m.status !== 'active' && <em className={'ml-chip ml-chip-' + m.status}>{t(STATUS_LABEL[m.status] || m.status)}</em>}
              </span>
            </span>
          ) : (
            <>
              <span className="ml-card-title" title={m.title}>{m.title}</span>
              <span className="ml-card-meta">
                {m.layer === 'stm' ? <em className="ml-chip ml-chip-stm">{t('card.shortTerm')}</em> : <em className="ml-chip" title={t('card.strength', { value: fmtDec(m.strength, lang) })}>{t('card.strength', { value: fmtDec(m.strength, lang) })}</em>}
                {m.status !== 'active' && <em className={'ml-chip ml-chip-' + m.status}>{t(STATUS_LABEL[m.status] || m.status)}</em>}
              </span>
            </>
          )}
          <span className={'ml-card-caret' + (open ? ' ml-open' : '')} aria-hidden="true">▸</span>
        </button>
        {showQuick && (
          <span className="ml-card-quick">
            <button type="button" onClick={() => onAct('approve', m)} aria-label={t('card.quickApproveAria', { id: m.id })} title={t('card.quickApproveTitle')}>{t('common.approve')}</button>
            <button type="button" onClick={() => onAct('reject', m)} aria-label={t('card.quickRejectAria', { id: m.id })} title={t('card.quickRejectTitle')}>{t('common.reject')}</button>
          </span>
        )}
      </div>
      {open && (
        <div className="ml-card-body">
          <pre className="ml-body">{m.body}</pre>
          {!!m.tags?.length && <div className="ml-tags">{m.tags.map((tag) => <span key={tag} className="ml-tag">{tag}</span>)}</div>}
          <div className="ml-card-actions">
            {m.status === 'pending' && <><button onClick={() => onAct('approve', m)}>{t('common.approve')}</button><button onClick={() => onAct('reject', m)}>{t('common.reject')}</button></>}
            {m.status === 'active' && <><button onClick={() => onAct('reinforce', m)}>{t('common.reinforce')}</button><button onClick={() => onAct('sleep', m)}>{t('common.sleep')}</button></>}
            {m.status === 'sleeping' && <button onClick={() => onAct('awaken', m)}>{t('common.awaken')}</button>}
            {m.status !== 'deleted' && <button className="ml-danger" onClick={() => {
              if (!window.confirm(t('card.confirmDelete'))) return
              onAct('delete', m)
            }}>{t('common.delete')}</button>}
            {m.status === 'deleted' && <button onClick={() => onAct('restore', m)}>{t('common.restore')}</button>}
            {m.status === 'deleted' && onPurge && (
              <button className="ml-danger" onClick={() => {
                if (!window.confirm(t('card.confirmPurge'))) return
                onPurge(m)
              }}>{t('common.purge')}</button>
            )}
            {!detailed && (
              <span className="ml-dim">#{m.id} · {t(LAYER_LABEL[m.layer] || m.layer)} · {t(KIND_LABEL[m.kind] || m.kind)} · {t(SOURCE_LABEL[m.source] || m.source || 'common.dash')} · {t('card.reviewed', { n: formatNumber(m.review_count, lang) })} · {t('card.hits', { n: formatNumber(m.hits, lang) })}
                {m.status === 'deleted' && m.deleted_at ? ` · ${t('card.deletedAt', { time: fmtStamp(m.deleted_at, lang) })}` : ''}
              </span>
            )}
          </div>
          {detailed && (
            <div className="ml-card-foot">
              <span>#{m.id}</span>
              <span>{t(LAYER_LABEL[m.layer] || m.layer)}</span>
              <span>{t(KIND_LABEL[m.kind] || m.kind)}</span>
              <span>{t(SOURCE_LABEL[m.source] || m.source || 'common.dash')}</span>
              <span>{t('card.reviewed', { n: formatNumber(m.review_count, lang) })}</span>
              <span>{t('card.hits', { n: formatNumber(m.hits, lang) })}</span>
              {m.status === 'deleted' && m.deleted_at ? <span>{t('card.deletedAt', { time: fmtStamp(m.deleted_at, lang) })}</span> : null}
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
export function App({ t, locale }) {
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
  const [reviewSelected, setReviewSelected] = useState([])
  const [reviewBatchBusy, setReviewBatchBusy] = useState(false)
  const [reviewBatchResult, setReviewBatchResult] = useState(null)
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
  const [schedule, setSchedule] = useState(null)
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [scheduleErr, setScheduleErr] = useState('')
  const [selectedNode, setSelectedNode] = useState(null)
  const [cfg, setCfg] = useState(null)
  const [cfgDirty, setCfgDirty] = useState(false)
  const [pluginInfo, setPluginInfo] = useState(null)
  const [wizardOpen, setWizardOpen] = useState(false)
  const [wizardStep, setWizardStep] = useState(1)
  const [wizardSaving, setWizardSaving] = useState(false)
  const [wizardErr, setWizardErr] = useState('')
  const [wizardProviders, setWizardProviders] = useState([])
  const [wizardProvidersLoading, setWizardProvidersLoading] = useState(false)
  const [wizardProvidersErr, setWizardProvidersErr] = useState('')
  const [wizardInfo, setWizardInfo] = useState(null)
  const [wizardInfoLoading, setWizardInfoLoading] = useState(false)
  const [wizardInfoErr, setWizardInfoErr] = useState('')
  const [wizardCopied, setWizardCopied] = useState('')
  const [wizardAuditNone, setWizardAuditNone] = useState(false)
  const [wizardAuditConfirm, setWizardAuditConfirm] = useState(false)
  const [connError, setConnError] = useState('')
  const [paneError, setPaneError] = useState('')
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const [hostLanguage, setHostLanguage] = useState(() => readHostLanguage(locale))
  const [languagePreference, setLanguagePreference] = useState('auto')
  const languageTouchedRef = useRef(false)
  const effectiveLanguage = resolveEffectiveLanguage(languagePreference, hostLanguage)
  const tr = (key, vars) => translate(effectiveLanguage, key, vars)
  activeUiLanguage = effectiveLanguage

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
    if (!d?.ok) setPaneError(String(d?.error || translate(activeUiLanguage, 'error.unknown')))
    return !!d?.ok
  }, [])
  const loadOverview = useCallback(() => api('/overview').then((d) => {
    if (d.ok) { setOv(d); setConnError('') } else setConnError(d.error || translate(activeUiLanguage, 'error.unknown'))
  }), [])
  const loadPatrol = useCallback(() => api('/patrol').then((d) => loadFail(d) && setPatrol(d)), [loadFail])
  const loadWorking = useCallback(() => api('/working').then((d) => loadFail(d) && setWorking(d.items || [])), [loadFail])
  const loadSchedule = useCallback(() => {
    setScheduleLoading(true)
    api('/schedule/status').then((d) => {
      if (d && d.ok) { setSchedule(d); setScheduleErr('') }
      else setScheduleErr(String(d?.error || translate(activeUiLanguage, 'error.unknown')))
    }).catch((e) => setScheduleErr(String(e?.message || e || translate(activeUiLanguage, 'error.unknown'))))
      .finally(() => setScheduleLoading(false))
  }, [])
  const loadQueue = useCallback(() => api('/patrol/queue').then((d) => loadFail(d) && setQueue(d)), [loadFail])
  const patrolAct = async (action, payload) => {
    if (action === 'delete' && !window.confirm(tr('card.confirmDelete'))) return
    const r = await api('/patrol/action', { method: 'POST', body: { action, ...payload } })
    say(r.ok ? tr('toast.patrolHandled') : tr('error.patrolFailed', { error: errText(r.error) }))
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
  const loadCfg = useCallback(() => api('/config').then((d) => {
    if (!loadFail(d)) return
    setCfg(d)
    setLanguagePreference(normalizeLanguagePreference(d.settings?.uiLang))
  }), [loadFail])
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
  // DSH 宿主 locale 变化时同步宿主语言；仅当用户没手动指定语言时才影响当前界面语言
  useEffect(() => {
    setHostLanguage(readHostLanguage(locale))
    if (!locale || typeof locale.subscribe !== 'function') return
    let off = null
    try { off = locale.subscribe(() => setHostLanguage(readHostLanguage(locale))) } catch { off = null }
    return () => { try { if (typeof off === 'function') off() } catch { /* 宿主已卸载 */ } }
  }, [locale])
  // 启动时读取已持久化的手动语言选择（静默读取，失败不弹错）；配置页/保存后会再经 loadCfg 同步
  useEffect(() => {
    let alive = true
    api('/config').then((d) => {
      if (!alive || !d?.ok) return
      if (!languageTouchedRef.current) setLanguagePreference(normalizeLanguagePreference(d.settings?.uiLang))
      if (d.settings && d.settings.onboardingDone !== true && d.isNewInstall === true) setWizardOpen(true)
    }).catch(() => {})
    return () => { alive = false }
  }, [])
  useEffect(() => {
    if (!wizardOpen || wizardStep !== 2) return
    let alive = true
    setWizardProvidersLoading(true)
    setWizardProvidersErr('')
    setWizardInfoLoading(true)
    setWizardInfoErr('')
    setWizardCopied('')
    api('/providers').then((d) => {
      if (!alive) return
      if (d && d.ok) {
        setWizardProviders(Array.isArray(d.providers) ? d.providers : [])
        setWizardProvidersErr('')
      } else {
        setWizardProviders([])
        setWizardProvidersErr(errText(d?.error))
      }
    }).catch((e) => { if (alive) { setWizardProviders([]); setWizardProvidersErr(String(e?.message || e || translate(activeUiLanguage, 'error.unknown'))) } })
      .finally(() => { if (alive) setWizardProvidersLoading(false) })
    api('/plugin-info').then((d) => {
      if (!alive) return
      if (d && d.ok) { setWizardInfo(d); setWizardInfoErr('') }
      else setWizardInfoErr(errText(d?.error))
    }).catch((e) => { if (alive) setWizardInfoErr(String(e?.message || e || translate(activeUiLanguage, 'error.unknown'))) })
      .finally(() => { if (alive) setWizardInfoLoading(false) })
    return () => { alive = false }
  }, [wizardOpen, wizardStep])
  const copyWizardVault = async () => {
    const text = wizardInfo?.vaultDir || ''
    if (!text) return
    setWizardCopied('')
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        setWizardCopied('failed')
        return
      }
      await navigator.clipboard.writeText(text)
      setWizardCopied('copied')
    } catch { setWizardCopied('failed') }
  }
  const saveWizard = async (mode) => {
    if (wizardSaving) return
    const denyAudit = wizardAuditNone === true && wizardAuditConfirm === true
    const patch = mode === 'skip'
      ? { onboardingDone: true }
      : mode === 'strict'
      ? { auditMode: 'all', onboardingDone: true }
      : {
        auditMode: denyAudit ? 'none' : 'all',
        stmTtlHours: 48,
        vectorRecall: true,
        semanticRecall: false,
        distillEnabled: false,
        embeddingEnabled: false,
        personaAutoSynth: false,
        onboardingDone: true,
      }
    setWizardSaving(true)
    setWizardErr('')
    try {
      const r = await api('/config', { method: 'POST', body: { patch } })
      if (!r || !r.ok) {
        setWizardErr(tr('onboarding.saveFailed', { error: errText(r && r.error) }))
        return
      }
      setCfg((c) => (c && c.settings ? { ...c, settings: { ...c.settings, ...patch } } : c))
      setWizardOpen(false)
    } catch (e) {
      setWizardErr(tr('onboarding.saveFailed', { error: errText(e?.message || e) }))
    } finally {
      setWizardSaving(false)
    }
  }
  useEffect(() => { if (tab === 'overview') { loadOverview(); loadPatrol(); loadWorking(); loadSchedule() } }, [tab, loadOverview, loadPatrol, loadWorking, loadSchedule])
  useEffect(() => { if (tab === 'list') loadList() }, [tab, loadList])
  useEffect(() => { if (tab === 'review') loadReview() }, [tab, loadReview])
  useEffect(() => {
    const valid = new Set(reviewItems.filter((m) => m.status === 'pending').map((m) => m.id))
    setReviewSelected((prev) => {
      const next = prev.filter((id) => valid.has(id))
      return next.length === prev.length ? prev : next
    })
  }, [reviewItems])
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
    const actionLabel = tr('action.' + action)
    say(r.ok ? tr('action.done', { id: m.id, status: actionLabel }) : tr('error.opFailed', { error: errText(r.error) }))
    loadList(); loadReview(); loadOverview(); loadRecycle()
  }
  const toggleReviewSelect = (id) => setReviewSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
  const selectAllReview = () => setReviewSelected(reviewItems.filter((m) => m.status === 'pending').map((m) => m.id))
  const runBatchAudit = async (action) => {
    if (reviewBatchBusy) return
    const ids = reviewItems.filter((m) => m.status === 'pending' && reviewSelected.includes(m.id)).map((m) => m.id)
    if (!ids.length) return
    const okConfirm = window.confirm(tr(action === 'approve' ? 'review.batchConfirmApprove' : 'review.batchConfirmReject', { n: formatNumber(ids.length, effectiveLanguage) }))
    if (!okConfirm) return
    setReviewBatchBusy(true)
    setReviewBatchResult(null)
    const failures = []
    let ok = 0
    for (const id of ids) {
      try {
        const r = await api('/audit', { method: 'POST', body: { id, action } })
        if (r?.ok) ok++
        else failures.push({ id, error: errText(r?.error || tr('error.unknown')) })
      } catch (e) {
        failures.push({ id, error: String(e?.message || e) })
      }
    }
    setReviewBatchResult({ action, ok, failed: failures.length, failures })
    setReviewSelected(failures.map((f) => f.id))
    setReviewBatchBusy(false)
    say(tr('review.batchDone', { ok: formatNumber(ok, effectiveLanguage), failed: formatNumber(failures.length, effectiveLanguage) }))
    loadReview(); loadOverview(); loadList(); loadRecycle()
  }
  const onReinforce = async (m) => {
    const r = await api('/reinforce', { method: 'POST', body: { id: m.id, quality: 5 } })
    say(r.ok ? tr('action.reinforced', { id: m.id }) : tr('action.reinforceFailed', { error: errText(r.error) }))
    loadList(); loadReview(); loadOverview()
  }
  const purgeOne = async (m) => {
    const r = await api('/purge', { method: 'POST', body: { id: m.id } })
    say(r.ok ? tr('action.purged', { id: m.id }) : tr('action.purgeFailed', { error: errText(r.error) }))
    loadRecycle(); loadOverview()
  }
  const purgeAllRecycle = async () => {
    if (!window.confirm(tr('card.confirmPurgeAll'))) return
    const r = await api('/purge', { method: 'POST', body: { all: true, confirm: 'PURGE' } })
    say(r.ok ? tr('action.trashCleared', { n: formatNumber(r.purged, effectiveLanguage) }) : tr('action.trashClearFailed', { error: errText(r.error) }))
    loadRecycle(); loadOverview()
  }
  const runSweep = async () => {
    const r = await api('/sweep', { method: 'POST', body: {} })
    say(r.ok ? tr('toast.sweepDone', { decayed: formatNumber(r.stats.decayed, effectiveLanguage), slept: formatNumber(r.stats.slept, effectiveLanguage), promoted: formatNumber(r.stats.promoted, effectiveLanguage), expired: formatNumber(r.stats.expired, effectiveLanguage) }) : tr('error.sweepFailed', { error: errText(r.error) }))
    loadOverview()
  }
  const synthesize = async () => {
    say(tr('toast.synthStart'))
    const r = await api('/persona/synthesize', { method: 'POST', body: {} })
    say(r.ok
      ? tr('toast.synthDone', { id: r.id, mode: r.mode === 'llm' ? tr('toast.synthModeLlm') : tr('toast.synthModeFallback'), note: r.degraded ? ' · ' + tr('toast.synthDegraded') : (r.note ? ' · ' + localizeServerError(r.note, effectiveLanguage) : '') })
      : tr('error.synthFailed', { error: errText(r.error) }))
    loadPersona()
  }
  const saveCfg = async (patch) => {
    const r = await api('/config', { method: 'POST', body: { patch } })
    say(r.ok ? tr('toast.saved') : tr('error.saveFailed', { error: errText(r.error) }))
    await loadCfg()
    return r
  }
  // 语言选择即时生效并立即写回宿主设置（不走配置表单的保存按钮，不丢当前页面/表单状态）
  const changeUiLanguage = async (value) => {
    const next = normalizeLanguagePreference(value)
    const prev = languagePreference
    languageTouchedRef.current = true
    if (next === prev) return
    setLanguagePreference(next)
    try { window.dispatchEvent(new CustomEvent('ml-language-change', { detail: { preference: next } })) } catch { /* 无自定义事件环境 */ }
    const r = await api('/config', { method: 'POST', body: { patch: { uiLang: next } } })
    if (!r?.ok) {
      setLanguagePreference(prev)
      try { window.dispatchEvent(new CustomEvent('ml-language-change', { detail: { preference: prev } })) } catch { /* 无自定义事件环境 */ }
      say(translate(resolveEffectiveLanguage(prev, hostLanguage), 'language.saveFailed') + (r?.error || ''))
      return
    }
    say(translate(resolveEffectiveLanguage(next, hostLanguage), 'language.saved'))
  }
  // 切换标签前拦截配置页未保存修改；确认后才离开，未确认保持当前页面
  const switchTab = (id) => {
    if (id === tab) return
    if (tab === 'config' && cfgDirty && !window.confirm(tr('config.leaveConfirm'))) return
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
  useEffect(() => {
    if (tab !== 'review') return
    const onKey = (e) => {
      const el = e.target
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return
      const mod = e.ctrlKey || e.metaKey
      if (mod && String(e.key).toLowerCase() === 'a') {
        e.preventDefault()
        setReviewSelected(reviewItems.filter((m) => m.status === 'pending').map((m) => m.id))
        return
      }
      if (e.key === 'Escape') {
        if (reviewSelected.length) { setReviewSelected([]); setReviewBatchResult(null) }
        return
      }
      if (mod && e.key === 'Enter') {
        e.preventDefault()
        runBatchAudit(e.shiftKey ? 'reject' : 'approve')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tab, reviewItems, reviewSelected, reviewBatchBusy])
  const reviewSourceCounts = (() => {
    const map = {}
    for (const m of reviewItems) {
      const s = m.source || 'manual'
      map[s] = (map[s] || 0) + 1
    }
    return map
  })()
  const reviewDupGroups = (() => {
    const map = new Map()
    for (const m of reviewItems) {
      const key = String(m.title || '').trim().toLowerCase().replace(/\s+/g, ' ')
      if (!key) continue
      const arr = map.get(key) || []
      arr.push(m)
      map.set(key, arr)
    }
    return [...map.entries()].filter(([, arr]) => arr.length > 1).slice(0, 5)
  })()
  const clearReview = () => {
    setQdraft('')
    setReviewGroup('kind')
    setCollapsedGroups({})
    setReviewFilter({ layer: '', kind: '', q: '', source: '', sort: 'updated_desc', range: '' })
  }
  const applyReviewQuery = () => setReviewFilter((f) => ({ ...f, q: qDraft.trim() }))
  const TABS = [
    ['overview', tr('tab.overview')], ['list', tr('tab.list')], ['review', tr('tab.review'), pendingCount],
    ['persona', tr('tab.persona')], ['graph', tr('tab.graph')], ['config', tr('tab.config')],
    ['recycle', tr('tab.recycle'), recycleCount], ['about', tr('tab.about')],
  ]

  return (
    <I18nContext.Provider value={{ t: tr, lang: effectiveLanguage }}>
    <div className="ml-root">
      <div className="ml-tabs" role="tablist" aria-label={tr('nav.ariaLabel')}>
        {TABS.map(([id, label, count]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={'ml-tab' + (tab === id ? ' ml-on' : '')} onClick={() => switchTab(id)}>
            {label}{count ? <span className="ml-tab-count">{count}</span> : null}
          </button>
        ))}
      </div>

      {!!connError && (
        <div className="ml-conn-error" role="alert">
          <span>{tr('error.connFailed', { error: localizeServerError(connError, effectiveLanguage) })}</span>
          <button onClick={loadOverview}>{tr('common.retry')}</button>
        </div>
      )}
      {!!paneError && !(tab === 'graph' && !graphData) && (
        <div className="ml-conn-error" role="alert">
          <span>{tr('error.paneFailed', { error: localizeServerError(paneError, effectiveLanguage) })}</span>
          <button onClick={() => {
            setPaneError('')
            if (tab === 'list') loadList(); else if (tab === 'review') loadReview()
            else if (tab === 'graph') loadGraph(); else if (tab === 'persona') loadPersona()
            else if (tab === 'config') loadCfg(); else if (tab === 'recycle') loadRecycle()
            else if (tab === 'about') loadPluginInfo()
            else { loadOverview(); loadPatrol(); loadWorking() }
          }}>{tr('common.retry')}</button>
        </div>
      )}

      {tab === 'overview' && ov && (
        <div className="ml-pane ml-overview">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>{tr('overview.title')}</b><span className="ml-page-sub">{tr('overview.subtitle')}</span></div>
          </div>
          <div className="ml-stats">
            <button type="button" className="ml-stat ml-stat-btn" title={tr('stats.ltmTitle')} onClick={() => jumpList({ layer: 'ltm', status: 'active' })}><span className="ml-stat-label">{tr('stats.ltmLabel')}</span><b>{formatNumber(ov.totals.ltmActive, effectiveLanguage)}</b><span className="ml-stat-meta">{tr('stats.viewList')}<i aria-hidden="true">→</i></span></button>
            <button type="button" className="ml-stat ml-stat-btn" title={tr('stats.stmTitle')} onClick={() => jumpList({ layer: 'stm', status: 'active' })}><span className="ml-stat-label">{tr('stats.stmLabel')}</span><b>{formatNumber(ov.totals.stmActive, effectiveLanguage)}</b><span className="ml-stat-meta">{tr('stats.viewList')}<i aria-hidden="true">→</i></span></button>
            <button type="button" className="ml-stat ml-stat-btn" title={tr('stats.pendingTitle')} onClick={() => setTab('review')}><span className="ml-stat-label">{tr('stats.pendingLabel')}</span><b>{formatNumber(ov.totals.pending, effectiveLanguage)}</b><span className="ml-stat-meta">{tr('stats.pendingMeta')}<i aria-hidden="true">→</i></span></button>
            <div className="ml-stat ml-stat-static" title={tr('stats.dueTitle')}><span className="ml-stat-label">{tr('stats.dueLabel')}</span><b>{formatNumber(ov.due, effectiveLanguage)}</b><span className="ml-stat-meta">{tr('stats.dueMeta')}</span></div>
            <button type="button" className="ml-stat ml-stat-btn" title={tr('stats.sleepingTitle')} onClick={() => jumpList({ status: 'sleeping' })}><span className="ml-stat-label">{tr('stats.sleepingLabel')}</span><b>{formatNumber(ov.totals.sleeping, effectiveLanguage)}</b><span className="ml-stat-meta">{tr('stats.viewList')}<i aria-hidden="true">→</i></span></button>
          </div>
          <div className="ml-overview-grid">
            <div className="ml-overview-col ml-overview-left">
              <div className="ml-panel ml-health-panel">
                <div className="ml-panel-head"><span>{tr('health.title')}</span><button onClick={runSweep}>{tr('health.sweepNow')}</button></div>
                <StrengthDistribution buckets={ov.strengthBuckets} total={ov.totals.ltmActive} />
              </div>
              <div className="ml-panel ml-schedule-panel">
                <div className="ml-panel-head">
                  <span>{tr('schedule.title')}</span>
                  <button type="button" onClick={loadSchedule} disabled={scheduleLoading}>{tr('schedule.refresh')}</button>
                </div>
                {scheduleLoading && !schedule && <div className="ml-schedule-meta">{tr('schedule.loading')}</div>}
                {!!scheduleErr && (
                  <div className="ml-schedule-error" role="alert">{tr('schedule.unavailable', { error: errText(scheduleErr) })}</div>
                )}
                {schedule && (() => {
                  const rows = [
                    { key: 'patrol', name: tr('schedule.patrol'), s: schedule.patrol || {}, isPatrol: true },
                    { key: 'backup', name: tr('schedule.backup'), s: schedule.backup || {} },
                    { key: 'persona', name: tr('schedule.persona'), s: schedule.persona || {} },
                  ]
                  const checked = formatScheduleTime(schedule.checkedAt, effectiveLanguage)
                  return (
                    <div className="ml-schedule-rows">
                      {rows.map(({ key, name, s, isPatrol }) => {
                        const lastTime = formatScheduleTime(s.lastAt, effectiveLanguage)
                        const nextTime = formatScheduleTime(s.nextRunAt, effectiveLanguage)
                        const lastLabel = lastTime
                          ? tr('schedule.lastAt', { time: lastTime })
                          : (isPatrol && s.lastDay ? tr('schedule.lastDay', { day: s.lastDay }) : tr('schedule.never'))
                        const hourOk = s.hour !== null && s.hour !== undefined && s.hour !== '' && Number.isFinite(Number(s.hour))
                        const hoursOk = s.intervalHours !== null && s.intervalHours !== undefined && s.intervalHours !== '' && Number.isFinite(Number(s.intervalHours))
                        return (
                          <div key={key} className="ml-schedule-row">
                            <div className="ml-schedule-row-head">
                              <span className="ml-schedule-name">{name}</span>
                              <span className={'ml-schedule-tag' + (s.enabled ? ' ml-schedule-on' : '')}>{s.enabled ? tr('schedule.enabled') : tr('schedule.disabled')}</span>
                              {!!s.overdue && <span className="ml-schedule-overdue">{tr('schedule.overdue')}</span>}
                            </div>
                            <div className="ml-schedule-meta">
                              <span>{lastLabel}</span>
                              {isPatrol && hourOk && <span>{tr('schedule.patrolHour', { hour: s.hour })}</span>}
                              {isPatrol && lastTime && s.lastDay && <span>{tr('schedule.lastDay', { day: s.lastDay })}</span>}
                              {!isPatrol && hoursOk && <span>{tr('schedule.intervalHours', { hours: s.intervalHours })}</span>}
                              {s.enabled && nextTime && <span>{tr('schedule.nextAt', { time: nextTime })}</span>}
                            </div>
                          </div>
                        )
                      })}
                      {!!checked && <div className="ml-schedule-checked">{tr('schedule.checkedAt', { time: checked })}</div>}
                    </div>
                  )
                })()}
              </div>
              <div className="ml-panel ml-curve-panel">
                <div className="ml-panel-head"><span>{tr('curvePanel.title')}</span><span className="ml-panel-sub">{tr('curvePanel.sub')}</span></div>
                <CurveChart curve={ov.curve} />
              </div>
            </div>
            <div className="ml-overview-col ml-overview-right">
              <div className="ml-panel ml-patrol-panel">
                <div className="ml-panel-head">
                  <span>{tr('patrol.titleWithDay', { day: patrol?.latest?.day || tr('patrol.noReport') })}</span>
              <span className="ml-graph-tools">
                {patrol?.latest && <button onClick={() => setPatrolOpen(!patrolOpen)}>{patrolOpen ? tr('patrol.hideReport') : tr('patrol.viewReport')}</button>}
                <button onClick={async () => { if (!queueOpen) loadQueue(); setQueueOpen(!queueOpen) }}>{queueOpen ? tr('patrol.hideQueue') : tr('patrol.processQueue')}</button>
                <button onClick={async () => { const r = await api('/patrol', { method: 'POST', body: {} }); say(r.ok ? tr('toast.patrolDone', { summary: r.summary }) : tr('toast.patrolFail')); loadPatrol(); loadOverview(); if (queueOpen) loadQueue() }}>{tr('patrol.runNow')}</button>
              </span>
            </div>
            {patrol?.latest
              ? <>
                <div className="ml-hint">{patrol.latest.summary}</div>
                {patrolOpen && <pre className="ml-patrol">{patrol.content}</pre>}
              </>
              : <div className="ml-empty-state ml-empty-compact">{tr('patrol.emptyHint')}</div>}
            {queueOpen && queue && (
              <div className="ml-overview-subsection ml-queue-section">
                <div className="ml-panel-head ml-subhead">
                  <span>{tr('patrol.queueTitle')}{queue.truncated ? tr('patrol.queueTruncated', { n: formatNumber(queue.scanLimit, effectiveLanguage) }) : ''}</span>
                  <button onClick={loadQueue}>{tr('common.refresh')}</button>
                </div>
              {!queue.neverHit.length && !queue.dups.length && !queue.conflicts.length && !queue.fading.length && !queue.unclassified.length
                ? <div className="ml-empty-state ml-empty-compact">{tr('patrol.queueEmpty')}</div>
                : <>
                  {!!queue.neverHit.length && <>
                    <div className="ml-q-sec">{tr('patrol.neverHit', { n: formatNumber(queue.neverHit.length, effectiveLanguage) })}</div>
                    {queue.neverHit.map((it) => (
                      <div key={it.id} className="ml-q-row">
                        <span className="ml-q-id">#{it.id}</span>
                        <span className="ml-q-title" title={it.title}>{it.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('strengthen', { ids: [it.id] })}>{tr('patrol.keepStrengthen')}</button>
                          <button className="ml-danger" onClick={() => patrolAct('delete', { ids: [it.id] })}>{tr('common.delete')}</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.dups.length && <>
                    <div className="ml-q-sec">{tr('patrol.dups', { n: formatNumber(queue.dups.length, effectiveLanguage) })}</div>
                    {queue.dups.map((p) => (
                      <div key={p.a.id + '-' + p.b.id} className="ml-q-row">
                        <span className="ml-q-title" title={`#${p.a.id} ${p.a.title} ↔ #${p.b.id} ${p.b.title}`}>#{p.a.id} {p.a.title} ↔ #{p.b.id} {p.b.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('merge', { keep: p.a.id, ids: [p.a.id, p.b.id] })}>{tr('patrol.keepA')}</button>
                          <button onClick={() => patrolAct('merge', { keep: p.b.id, ids: [p.a.id, p.b.id] })}>{tr('patrol.keepB')}</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.conflicts.length && <>
                    <div className="ml-q-sec">{tr('patrol.conflicts', { n: formatNumber(queue.conflicts.length, effectiveLanguage) })}</div>
                    {queue.conflicts.map((p) => (
                      <div key={p.a.id + '-' + p.b.id} className="ml-q-row">
                        <span className="ml-q-title" title={`#${p.a.id} ${p.a.title} ↔ #${p.b.id} ${p.b.title}`}>#{p.a.id} {p.a.title} ↔ #{p.b.id} {p.b.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('delete', { ids: [p.b.id] })}>{tr('patrol.deleteB')}</button>
                          <button onClick={() => patrolAct('delete', { ids: [p.a.id] })}>{tr('patrol.deleteA')}</button>
                          <button onClick={() => patrolAct('sleep', { ids: [p.a.id, p.b.id] })}>{tr('patrol.sleepBoth')}</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.fading.length && <>
                    <div className="ml-q-sec">{tr('patrol.fading', { n: formatNumber(queue.fading.length, effectiveLanguage) })}</div>
                    {queue.fading.map((it) => (
                      <div key={it.id} className="ml-q-row">
                        <span className="ml-q-id">#{it.id}</span>
                        <span className="ml-q-title" title={it.title}>{it.title}</span>
                        <span className="ml-q-actions">
                          <button onClick={() => patrolAct('strengthen', { ids: [it.id] })}>{tr('common.reinforce')}</button>
                          <button onClick={() => patrolAct('sleep', { ids: [it.id] })}>{tr('patrol.letSleep')}</button>
                        </span>
                      </div>
                    ))}
                  </>}
                  {!!queue.unclassified.length && <>
                    <div className="ml-q-sec">{tr('patrol.unclassified', { n: formatNumber(queue.unclassified.length, effectiveLanguage) })}</div>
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
                            <input className="ml-q-tag" name="tag" placeholder={tr('patrol.tagPlaceholder')} aria-label={tr('patrol.tagAria', { id: it.id })} />
                            <button type="submit">{tr('common.add')}</button>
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
                  <span>{tr('working.title')}</span>
                  {!!working.length && <span className="ml-panel-sub">{tr('working.pendingCount', { n: formatNumber(working.length, effectiveLanguage) })}</span>}
                </div>
                {working.length ? working.map((w) => (
                <div key={w.id} className="ml-working-row">
                  <span className="ml-working-main">
                    {w.suggested ? <em className="ml-chip ml-chip-pending">{tr('working.suggested')}</em> : null}
                    <em className="ml-chip">{w.kind === 'promise' ? tr('working.promise') : tr('working.todo')}</em>
                    <span>{w.text}</span>
                  </span>
                  <span className="ml-q-actions">
                    {w.suggested
                      ? <>
                          <button onClick={async () => { const r = await api('/working', { method: 'POST', body: { action: 'confirm', id: w.id } }); say(r.ok ? tr('toast.kept') : tr('error.opFailed', { error: errText(r.error) })); loadWorking() }}>{tr('working.keep')}</button>
                          <button className="ml-danger" onClick={async () => { const r = await api('/working', { method: 'POST', body: { action: 'drop', id: w.id } }); say(r.ok ? tr('toast.ignored') : tr('error.opFailed', { error: errText(r.error) })); loadWorking() }}>{tr('working.ignore')}</button>
                        </>
                      : <button onClick={async () => { const r = await api('/working', { method: 'POST', body: { action: 'complete', text: w.text } }); say(r.ok ? tr('toast.markedDone') : tr('error.opFailed', { error: errText(r.error) })); loadWorking() }}>{tr('working.complete')}</button>}
                  </span>
                </div>
                )) : <div className="ml-empty-state ml-empty-compact">{tr('working.empty')}</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'list' && (
        <div className="ml-pane ml-list-pane">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>{tr('list.title')}</b><span className="ml-page-sub">{tr('list.subtitle')}</span></div>
          </div>
          <div className="ml-list-toolbar">
            <div className="ml-list-search">
              <input
                placeholder={tr('list.searchPlaceholder')} aria-label={tr('list.searchAria')}
                value={listQDraft} onChange={(e) => setListQDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') applyListQuery() }}
              />
            </div>
            <div className="ml-list-filters">
              <select aria-label={tr('filter.layerAria')} value={filter.layer} onChange={(e) => setFilter({ ...filter, layer: e.target.value })}>
                <option value="">{tr('filter.allLayers')}</option><option value="ltm">{tr('layer.ltm')}</option><option value="stm">{tr('layer.stm')}</option>
              </select>
              <select aria-label={tr('filter.statusAria')} value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
                <option value="">{tr('filter.allStatuses')}</option><option value="active">{tr('status.active')}</option><option value="pending">{tr('status.pending')}</option>
                <option value="sleeping">{tr('status.sleeping')}</option><option value="rejected">{tr('status.rejected')}</option>
              </select>
              <select aria-label={tr('filter.kindAria')} value={filter.kind} onChange={(e) => setFilter({ ...filter, kind: e.target.value })}>
                <option value="">{tr('filter.allKinds')}</option>
                {Object.entries(KIND_LABEL).map(([k, key]) => <option key={k} value={k}>{tr(key)}</option>)}
              </select>
              <select aria-label={tr('filter.sortAria')} value={filter.sort} onChange={(e) => setFilter({ ...filter, sort: e.target.value })}>
                {LIST_SORTS.map(([k, key]) => <option key={k} value={k}>{tr(key)}</option>)}
              </select>
            </div>
            <div className="ml-list-toolbar-meta">
              {listFilterActive && <button type="button" onClick={clearList}>{tr('common.clearFilters')}</button>}
              <span className="ml-list-count">{tr(listFilterActive ? 'list.countFiltered' : 'list.count', { n: formatNumber(itemsTotal, effectiveLanguage) })}</span>
            </div>
          </div>
          {listLoading ? (
            <div className="ml-list-loading" role="status" aria-live="polite" aria-busy="true">
              <span>{tr('list.loading')}</span>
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
            <div className="ml-empty-state"><b>{tr('list.loadErrorTitle')}</b><span>{tr('list.loadErrorDesc')}</span></div>
          ) : items.length ? (
            <div className="ml-list-grid">
              {items.map((m) => (
                <MemoryCard key={m.id} m={m} selectable detailed onAct={(a, mm) => a === 'reinforce' ? onReinforce(mm) : act(a, mm)} />
              ))}
            </div>
          ) : (
            <div className="ml-empty-state">
              <b>{tr(listFilterActive ? 'list.emptyFilteredTitle' : 'list.emptyTitle')}</b>
              <span>{tr(listFilterActive ? 'list.emptyFilteredDesc' : 'list.emptyDesc')}</span>
              {listFilterActive
                ? <button type="button" onClick={clearList}>{tr('common.clearFilters')}</button>
                : <button type="button" onClick={() => setTab('config')}>{tr('list.goConfig')}</button>}
            </div>
          )}
          {itemsTotal > items.length && !listLoading && !paneError && (
            <div className="ml-list-more">
              <span>{tr('list.shown', { shown: formatNumber(items.length, effectiveLanguage), total: formatNumber(itemsTotal, effectiveLanguage) })}</span>
              <button type="button" onClick={() => loadList(true)}>{tr('common.loadMore')}</button>
            </div>
          )}
        </div>
      )}

      {tab === 'recycle' && (
        <div className="ml-pane">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>{tr('recycle.title')}</b><span className="ml-page-sub">{recycleTotal ? tr('recycle.subtitle', { n: formatNumber(recycleTotal, effectiveLanguage) }) : tr('recycle.subtitleEmpty')}</span></div>
            {(recycleItems.length > 0 || recycleTotal > 0) && (
              <button type="button" className="ml-danger" onClick={purgeAllRecycle}>{tr('recycle.emptyBtn')}</button>
            )}
          </div>
          <div className="ml-recycle-head">
            <div className="ml-hint">{tr('recycle.note')}</div>
          </div>
          {recycleItems.length ? recycleItems.map((m) => (
            <MemoryCard key={m.id} m={m} onAct={act} onPurge={purgeOne} />
          )) : (
            <div className="ml-empty-state">
              <b>{tr('recycle.emptyTitle')}</b>
              <span>{tr('recycle.emptyDesc')}</span>
            </div>
          )}
          {recycleTotal > recycleItems.length && (
            <div className="ml-list-more">
              <span>{tr('recycle.shown', { shown: formatNumber(recycleItems.length, effectiveLanguage), total: formatNumber(recycleTotal, effectiveLanguage) })}</span>
              <button type="button" onClick={() => loadRecycle(true)}>{tr('common.loadMore')}</button>
            </div>
          )}
        </div>
      )}

      {tab === 'review' && (
        <div className="ml-pane">
          <div className="ml-page-head">
            <div className="ml-page-title"><b>{tr('review.title')}</b><span className="ml-page-sub">{tr('review.subtitle')}</span></div>
          </div>
          <div className="ml-review-summary">
            <div className="ml-review-summary-head"><b>{tr('review.summaryTitle')}</b><span className="ml-dim">{tr('review.shortcutHint')}</span></div>
            <div className="ml-dim">{tr('review.summarySources', { sources: Object.entries(reviewSourceCounts).map(([s, n]) => tr('review.sourceCount', { source: tr(SOURCE_LABEL[s] || s), n: formatNumber(n, effectiveLanguage) })).join(' · ') || tr('common.dash') })}</div>
            <div className="ml-dim"><b>{tr('review.duplicatesTitle')}</b> {reviewDupGroups.length ? reviewDupGroups.map(([title, arr]) => tr('review.duplicatesGroup', { title, n: formatNumber(arr.length, effectiveLanguage) })).join(' · ') : tr('review.duplicatesNone')}</div>
          </div>
          <div className="ml-filter">
            <input
              placeholder={tr('review.searchPlaceholder')} aria-label={tr('review.searchAria')}
              value={qDraft} onChange={(e) => setQdraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') applyReviewQuery() }}
            />
            <select aria-label={tr('filter.layerAria')} value={reviewFilter.layer} onChange={(e) => setReviewFilter({ ...reviewFilter, layer: e.target.value })}>
              <option value="">{tr('filter.allLayers')}</option><option value="ltm">{tr('layer.ltm')}</option><option value="stm">{tr('layer.stm')}</option>
            </select>
            <select aria-label={tr('filter.kindAria')} value={reviewFilter.kind} onChange={(e) => setReviewFilter({ ...reviewFilter, kind: e.target.value })}>
              <option value="">{tr('filter.allKinds')}</option>
              {Object.entries(KIND_LABEL).map(([k, key]) => <option key={k} value={k}>{tr(key)}</option>)}
            </select>
            <select aria-label={tr('filter.sourceAria')} value={reviewFilter.source} onChange={(e) => setReviewFilter({ ...reviewFilter, source: e.target.value })}>
              <option value="">{tr('filter.allSources')}</option>
              {Object.entries(SOURCE_LABEL).map(([k, key]) => <option key={k} value={k}>{tr(key)}</option>)}
            </select>
            <select aria-label={tr('filter.rangeAria')} value={reviewFilter.range} onChange={(e) => setReviewFilter({ ...reviewFilter, range: e.target.value })}>
              <option value="">{tr('filter.allTime')}</option><option value="today">{tr('filter.today')}</option>
              <option value="7d">{tr('filter.7d')}</option><option value="30d">{tr('filter.30d')}</option>
            </select>
            <select aria-label={tr('filter.sortAria')} value={reviewFilter.sort} onChange={(e) => {
              const sort = e.target.value
              setReviewFilter({ ...reviewFilter, sort })
              // 选时间/强度排序时自动切到平铺，避免类别分组打散全局顺序；仍可手动切回分组
              setReviewGroup(sort === 'updated_desc' ? 'kind' : 'none')
            }}>
              {LIST_SORTS.map(([k, key]) => <option key={k} value={k}>{tr(key)}</option>)}
            </select>
            <select aria-label={tr('filter.groupAria')} value={reviewGroup} onChange={(e) => setReviewGroup(e.target.value)}>
              <option value="kind">{tr('filter.groupKind')}</option>
              <option value="none">{tr('filter.groupNone')}</option>
            </select>
            <button type="button" onClick={applyReviewQuery}>{tr('list.query')}</button>
            {reviewFilterActive && <button type="button" onClick={clearReview}>{tr('common.clearFilters')}</button>}
            <span className="ml-dim">{tr(reviewFilterActive ? 'review.totalPendingFiltered' : 'review.totalPending', { n: formatNumber(reviewTotal, effectiveLanguage) })}</span>
          </div>
          <div className="ml-review-batch">
            <span>{tr('review.batchBar')} · {tr('review.selectedCount', { n: formatNumber(reviewSelected.length, effectiveLanguage) })}</span>
            <button type="button" onClick={selectAllReview} disabled={reviewBatchBusy || !reviewItems.some((m) => m.status === 'pending')} aria-label={tr('review.selectAllAria')}>{tr('review.selectAll')}</button>
            <button type="button" onClick={() => { setReviewSelected([]); setReviewBatchResult(null) }} disabled={reviewBatchBusy || !reviewSelected.length}>{tr('review.clearSelection')}</button>
            <button type="button" className="ml-primary" onClick={() => runBatchAudit('approve')} disabled={reviewBatchBusy || !reviewSelected.length}>{reviewBatchBusy ? tr('review.batchBusy') : tr('review.batchApprove', { n: formatNumber(reviewSelected.length, effectiveLanguage) })}</button>
            <button type="button" className="ml-danger" onClick={() => runBatchAudit('reject')} disabled={reviewBatchBusy || !reviewSelected.length}>{tr('review.batchReject', { n: formatNumber(reviewSelected.length, effectiveLanguage) })}</button>
          </div>
          {reviewBatchResult && (
            <div className={reviewBatchResult.failed ? 'ml-review-batch-fail' : 'ml-review-batch-ok'} role={reviewBatchResult.failed ? 'alert' : 'status'}>
              <span>{tr('review.batchDone', { ok: formatNumber(reviewBatchResult.ok, effectiveLanguage), failed: formatNumber(reviewBatchResult.failed, effectiveLanguage) })}</span>
              {reviewBatchResult.failed > 0 && (
                <>
                  {' '}<span>{tr('review.batchPartialKeep')}</span>
                  <ul>{reviewBatchResult.failures.map((f) => <li key={f.id}>{tr('review.batchFailedItem', { id: f.id, error: f.error })}</li>)}</ul>
                </>
              )}
            </div>
          )}
          {reviewItems.length
            ? (reviewGroup === 'kind'
              ? groupByKind(reviewItems).map(([kind, items]) => {
                const collapsed = !!collapsedGroups[kind]
                return (
                  <div className={'ml-kind-group' + (collapsed ? ' ml-group-collapsed' : '')} key={kind}>
                    <button type="button" className="ml-kind-group-head" aria-expanded={!collapsed}
                      title={tr(collapsed ? 'review.expandGroup' : 'review.collapseGroup', { kind: tr(KIND_LABEL[kind] || kind) })}
                      onClick={() => setCollapsedGroups((prev) => ({ ...prev, [kind]: !prev[kind] }))}>
                      <span className={'ml-kind-caret' + (collapsed ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
                      <span className="ml-kind-dot" style={{ background: KIND_COLOR[kind] || '#6B7280' }} />
                      <b>{tr(KIND_LABEL[kind] || kind)}</b>
                      <span className="ml-kind-count">{tr('review.countPending', { n: formatNumber(items.length, effectiveLanguage) })}{collapsed ? tr('review.collapsedSuffix') : ''}</span>
                    </button>
                    {!collapsed && items.map((m) => <MemoryCard key={m.id} m={m} onAct={act} quickReview reviewSelectable selected={reviewSelected.includes(m.id)} onToggleSelect={toggleReviewSelect} />)}
                  </div>
                )
              })
              : (
                <div className="ml-kind-group">
                  <div className="ml-kind-group-head ml-kind-group-flat">
                    <span className="ml-kind-dot" style={{ background: 'var(--ml-accent)' }} />
                    <b>{tr('review.flatTitle')}</b>
                    <span className="ml-kind-count">{tr('review.countPending', { n: formatNumber(reviewItems.length, effectiveLanguage) })}</span>
                  </div>
                  {reviewItems.map((m) => <MemoryCard key={m.id} m={m} onAct={act} quickReview reviewSelectable selected={reviewSelected.includes(m.id)} onToggleSelect={toggleReviewSelect} />)}
                </div>
              ))
            : (
              <div className="ml-empty-state">
                <b>{tr(reviewFilterActive ? 'review.emptyFilteredTitle' : 'review.emptyTitle')}</b>
                <span>{tr(reviewFilterActive ? 'list.emptyFilteredDesc' : 'review.emptyDesc')}</span>
                {reviewFilterActive && <button type="button" onClick={clearReview}>{tr('common.clearFilters')}</button>}
              </div>
            )}
          {reviewTotal > reviewItems.length && (
            <div className="ml-list-more">
              <span>{tr('review.shown', { shown: formatNumber(reviewItems.length, effectiveLanguage), total: formatNumber(reviewTotal, effectiveLanguage) })}{reviewGroup === 'kind' ? tr('review.shownGroupedSuffix') : ''}</span>
              <button type="button" onClick={() => loadReview(true)}>{tr('common.loadMore')}</button>
            </div>
          )}
        </div>
      )}

      {tab === 'persona' && (
        <div className="ml-pane ml-persona-pane">
          {personaLoading && !persona ? (
            <div className="ml-persona-loading" role="status" aria-live="polite" aria-busy="true">
              <span className="ml-graph-spinner" aria-hidden="true" />
              <div><b>{tr('persona.loadingTitle')}</b><span>{tr('persona.loadingDesc')}</span></div>
            </div>
          ) : !persona ? (
            <div className="ml-empty-state">
              <b>{tr(paneError ? 'persona.errorTitle' : 'persona.emptyTitle')}</b>
              <span>{tr(paneError ? 'persona.errorDesc' : 'persona.emptyDesc')}</span>
              {!paneError && <button type="button" onClick={synthesize}>{tr('persona.synthesizeNow')}</button>}
            </div>
          ) : (
            <>
              <div className="ml-page-head ml-persona-head">
                <div className="ml-page-title">
                  <b>{tr('persona.title')}</b>
                  <span className="ml-page-sub ml-persona-head-meta">
                    {persona.current
                      ? (persona.current.exact ? tr('persona.currentSnapshot', { time: fmtStamp(persona.current.createdAt, effectiveLanguage) }) : tr('persona.liveAggregate'))
                      : tr('persona.noCurrent')}
                    {persona.timeline?.length ? tr('persona.historyCount', { n: formatNumber(persona.timeline.length, effectiveLanguage) }) : ''}
                  </span>
                </div>
                <button type="button" onClick={synthesize}>{tr('persona.synthesizeNow')}</button>
              </div>
              <div className="ml-persona-grid">
                <div className="ml-persona-col">
                  <div className="ml-panel ml-persona-current">
                    <div className="ml-panel-head">
                      <span>{tr('persona.currentTitle')}</span>
                      {persona.current && <span className="ml-panel-sub">{persona.current.exact ? tr('persona.snapshotVersion') : tr('persona.liveShort')}</span>}
                      {persona.current?.exact && (persona.current.temporary || persona.current.degraded) && (
                        <em className="ml-chip ml-chip-kind">{tr(PERSONA_TRIGGER_LABEL[persona.current.trigger] || persona.current.trigger)}</em>
                      )}
                    </div>
                    {persona.current ? (
                      <div className="ml-md" dangerouslySetInnerHTML={{ __html: mdToHtml(persona.current.content) }} />
                    ) : (
                      <div className="ml-empty-state ml-empty-compact">
                        <b>{tr('persona.emptyTitle')}</b>
                        <span>{tr('persona.emptyCurrentDesc')}</span>
                      </div>
                    )}
                  </div>
                  <div className="ml-panel ml-persona-evidence">
                    <div className="ml-panel-head">
                      <span>{tr('persona.evidenceTitle')}</span>
                      <span className="ml-panel-sub">{tr('persona.evidenceInUse', { n: formatNumber(persona.evidence?.length || 0, effectiveLanguage) })}{persona.excludedEvidence?.length ? tr('persona.evidenceExcludedCount', { n: formatNumber(persona.excludedEvidence.length, effectiveLanguage) }) : ''}</span>
                    </div>
                    {persona.evidence?.length ? (
                      <div className="ml-evidence-list">
                        {persona.evidence.map((e) => (
                          <div key={e.id} className="ml-evidence-item">
                            <div className="ml-evidence-main">
                              <span className="ml-q-id">#{e.id}</span>
                              <span className="ml-q-title" title={e.title}>{e.title}</span>
                              <span className="ml-evidence-meta">
                                <em className="ml-chip ml-chip-kind">{tr(KIND_LABEL[e.kind] || e.kind)}</em>
                                <em className={'ml-chip ' + strengthChipClass(e.strength)}>{tr('persona.evidenceStrength', { value: fmtDec(e.strength, effectiveLanguage) })}</em>
                              </span>
                            </div>
                            <span className="ml-q-actions">
                              <button type="button" onClick={async () => {
                                const r = await api('/persona/exclude', { method: 'POST', body: { id: e.id } })
                                say(r.ok ? tr('toast.excluded') : tr('error.opFailed', { error: errText(r.error) })); loadPersona()
                              }}>{tr('persona.evidenceExcludeBtn')}</button>
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="ml-empty-state ml-empty-compact">
                        <b>{tr('persona.evidenceEmptyTitle')}</b>
                        <span>{tr('persona.evidenceEmptyDesc')}</span>
                      </div>
                    )}
                    {!!persona.excludedEvidence?.length && (
                      <details className="ml-evidence-excluded">
                        <summary>{tr('persona.excludedSummary', { n: formatNumber(persona.excludedEvidence.length, effectiveLanguage) })}</summary>
                        {persona.excludedEvidence.map((e) => (
                          <div key={e.id} className="ml-evidence-item">
                            <div className="ml-evidence-main">
                              <span className="ml-q-id">#{e.id}</span>
                              <span className="ml-q-title" title={e.title}>{e.title}</span>
                              <span className="ml-evidence-meta"><em className="ml-chip ml-chip-kind">{tr(KIND_LABEL[e.kind] || e.kind)}</em></span>
                            </div>
                            <span className="ml-q-actions">
                              <button type="button" onClick={async () => {
                                const r = await api('/persona/exclude', { method: 'POST', body: { id: e.id, exclude: false } })
                                say(r.ok ? tr('toast.restored') : tr('error.opFailed', { error: errText(r.error) })); loadPersona()
                              }}>{tr('common.restore')}</button>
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
                      <span>{tr('persona.timelineTitle')}</span>
                      <span className="ml-panel-sub">{tr('persona.timelineCount', { n: formatNumber(persona.timeline?.length || 0, effectiveLanguage) })}</span>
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
                                else say(tr('error.snapshotFailed', { error: errText(d.error) }))
                              }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }}>
                              <div className="ml-snap-top">
                                <span className="ml-snap-version">v{version}</span>
                                <b className="ml-snap-time">{fmtStamp(s.created_at, effectiveLanguage)}</b>
                                {isCurrent && <em className="ml-chip ml-str-high">{tr('persona.currentBadge')}</em>}
                              </div>
                              <div className="ml-snap-sub">
                                <em className="ml-chip ml-chip-kind">{tr(PERSONA_TRIGGER_LABEL[s.trigger] || s.trigger || 'common.unknownSource')}</em>
                                <span>{tr('persona.materials', { n: formatNumber(s.memory_count, effectiveLanguage) })}</span>
                              </div>
                              <p className="ml-snap-summary" title={s.summary}>{s.summary || tr('common.noSummary')}</p>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="ml-empty-state ml-empty-compact">
                        <b>{tr('persona.emptyTimelineTitle')}</b>
                        <span>{tr('persona.emptyTimelineDesc')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {persona.viewing && (
                <div className="ml-md ml-snap-view">
                  <div className="ml-snap-view-head">
                    <div>
                      <b>{tr('persona.viewingTitle', { id: persona.viewing.id })}</b>
                      <span className="ml-snap-view-meta">
                        {fmtStamp(persona.viewing.created_at, effectiveLanguage) || tr('common.timeUnknown')} · {tr(PERSONA_TRIGGER_LABEL[persona.viewing.trigger] || persona.viewing.trigger || 'common.unknownSource')}
                        {typeof persona.viewing.memory_count === 'number' ? tr('persona.materialsDot', { n: formatNumber(persona.viewing.memory_count, effectiveLanguage) }) : ''}
                      </span>
                    </div>
                    <button type="button" onClick={() => setPersona((p) => ({ ...p, viewing: null }))}>{tr('common.close')}</button>
                  </div>
                  {persona.current && (() => {
                    const d = diffLines(persona.viewing.content, persona.current.content)
                    const same = !d.added.length && !d.removed.length
                    return (
                      <div className="ml-diff">
                        <div className="ml-diff-head">
                          <b>{tr('persona.diffTitle')}</b>
                          <span className="ml-diff-counts">
                            <em className="ml-diff-add">{tr('persona.diffAdded', { n: formatNumber(d.added.length, effectiveLanguage) })}</em>
                            <em className="ml-diff-del">{tr('persona.diffRemoved', { n: formatNumber(d.removed.length, effectiveLanguage) })}</em>
                          </span>
                        </div>
                        {same
                          ? <div className="ml-diff-same">{tr('persona.diffSame')}</div>
                          : (
                            <>
                              {d.added.slice(0, 5).map((l, i) => <div key={'a' + i} className="ml-diff-add">+ {l}</div>)}
                              {d.removed.slice(0, 5).map((l, i) => <div key={'r' + i} className="ml-diff-del">− {l}</div>)}
                              {(d.added.length > 5 || d.removed.length > 5) && (
                                <div className="ml-diff-more">{tr('persona.diffMore', { added: formatNumber(d.added.length, effectiveLanguage), removed: formatNumber(d.removed.length, effectiveLanguage) })}</div>
                              )}
                            </>
                          )}
                      </div>
                    )
                  })()}
                  {!!persona.viewingEvidence?.length && (
                    <div className="ml-evidence">
                      <div className="ml-q-sec">{tr('persona.evidenceChain', { n: formatNumber(persona.viewingEvidence.length, effectiveLanguage) })}</div>
                      {persona.viewingEvidence.map((e) => (
                        <div key={e.id} className="ml-q-row">
                          <span className="ml-q-id">#{e.id}</span>
                          <span className="ml-q-title">{e.title}</span>
                          <span className="ml-q-meta">
                            {tr(KIND_LABEL[e.kind] || e.kind)} · {tr(SOURCE_LABEL[e.source] || e.source || 'common.dash')} · {tr('persona.evidenceStrength', { value: fmtDec(e.strength, effectiveLanguage) })}
                            {' · '}{tr('persona.evidenceMetaHits', { hits: formatNumber(e.hits, effectiveLanguage), confirmed: formatNumber(e.confirmed, effectiveLanguage) })}{e.lastReview ? tr('persona.evidenceMetaReview', { date: fmtDate(e.lastReview, effectiveLanguage) }) : ''}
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
              <b>{tr('graph.title')}</b>
              {graphData ? <span className="ml-page-sub">{tr('graph.nodesSummary', { n: formatNumber(graphNodes.length, effectiveLanguage) })}{graphData.truncated ? tr('graph.truncated', { total: formatNumber(graphData.totalNodes, effectiveLanguage), shown: formatNumber(graphNodes.length, effectiveLanguage) }) : ''}</span> : null}
            </div>
            <span className="ml-graph-tools">
              <button type="button" className={autoRotate ? 'ml-tgl-on' : ''} aria-pressed={autoRotate} disabled={!graphHasNodes} onClick={() => setAutoRotate(!autoRotate)}>{autoRotate ? tr('graph.autoRotateOn') : tr('graph.autoRotateOff')}</button>
              <button type="button" className={showLabels ? 'ml-tgl-on' : ''} aria-pressed={showLabels} disabled={!graphHasNodes} onClick={() => setShowLabels(!showLabels)}>{showLabels ? tr('graph.labelsOn') : tr('graph.labelsOff')}</button>
              <button type="button" disabled={!graphHasNodes} onClick={() => setGraphReset((n) => n + 1)} title={tr('graph.resetViewTitle')}>{tr('graph.resetView')}</button>
              <button type="button" disabled={!graphHasNodes} onClick={() => setGraphFull(true)}>{tr('graph.expand')}</button>
            </span>
          </div>
          <div className="ml-graph-wrap ml-graph-nebula ml-graph-main" role="region" aria-label={tr('graph.canvasAria')}>
            {graphLoading && !graphData ? (
              <div className="ml-graph-state ml-graph-loading" role="status" aria-live="polite" aria-busy="true">
                <span className="ml-graph-spinner" aria-hidden="true" />
                <b>{tr('graph.loadingTitle')}</b>
                <span>{tr('graph.loadingDesc')}</span>
              </div>
            ) : paneError && !graphData ? (
              <div className="ml-graph-state ml-graph-error" role="alert">
                <b>{tr('graph.errorTitle')}</b>
                <span>{localizeServerError(paneError, effectiveLanguage)}</span>
                <button type="button" onClick={() => { setPaneError(''); loadGraph() }}>{tr('common.retry')}</button>
              </div>
            ) : graphData ? (
              graphHasNodes ? (
                <>
                  <NebulaGraph data={graphData} onSelect={setSelectedNode} selectedId={selectedNode?.id} autoRotate={autoRotate} showLabels={showLabels} paused={graphFull} resetSignal={graphReset} t={tr} />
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
                  <b>{tr('graph.emptyTitle')}</b>
                  <span>{tr('graph.emptyDesc')}</span>
                  <button type="button" onClick={loadGraph}>{tr('graph.reload')}</button>
                </div>
              )
            ) : (
              <div className="ml-graph-state ml-graph-loading" role="status" aria-live="polite" aria-busy="true">
                <span className="ml-graph-spinner" aria-hidden="true" />
                <b>{tr('graph.loadingTitle')}</b>
                <span>{tr('graph.loadingDesc')}</span>
              </div>
            )}
          </div>
          {graphHasNodes && (
            <div className="ml-graph-legend" aria-label={tr('graph.legendAria')}>
              <span className="ml-graph-legend-kinds">
                {graphKinds.map((k) => (
                  <span key={k}><i style={{ background: KIND_COLOR[k] || '#8b95b0' }} />{tr(KIND_LABEL[k] || k)}</span>
                ))}
              </span>
              <span className="ml-dim">{tr('graph.hint')}</span>
            </div>
          )}
          {graphHasNodes && (
            <details className="ml-panel ml-graph-list" style={{ marginTop: 8 }}>
              <summary>{tr('graph.nodeList', { n: formatNumber(graphNodes.length, effectiveLanguage) })}</summary>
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
              <div className="ml-modal ml-modal-graph" role="dialog" aria-modal="true" aria-label={tr('graph.fullAria')} data-windows-titlebar>
                <div className="ml-modal-head">
                  <span>{tr('graph.title')}</span>
                  <span className="ml-modal-graph-hint">{tr('graph.modalHint')}</span>
                  <button autoFocus aria-label={tr('graph.closeFullAria')} onClick={() => setGraphFull(false)}>×</button>
                </div>
                <div className="ml-graph-wrap ml-graph-full ml-graph-nebula">
                  <NebulaGraph data={graphData} onSelect={setSelectedNode} selectedId={selectedNode?.id} autoRotate={autoRotate} showLabels={showLabels} resetSignal={graphReset} t={tr} />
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

      {tab === 'config' && cfg && <ConfigForm cfg={cfg} t={tr} languagePreference={languagePreference} effectiveLanguage={effectiveLanguage} onLanguageChange={changeUiLanguage} onSave={saveCfg} onDirtyChange={setCfgDirty} onImported={() => { loadOverview(); loadList(); loadReview(); loadRecycle(); loadCfg() }} />}

      {tab === 'about' && (
        <div className="ml-pane ml-about">
          {pluginInfo ? (
            <>
              <div className="ml-about-hero">
                <div className="ml-about-logo" aria-hidden="true">🧠</div>
                <div>
                  <div className="ml-about-title">
                    <b>{tr('brand.title')}</b>
                    <em className="ml-chip ml-chip-stm">{pluginInfo.version ? 'v' + pluginInfo.version : tr('common.versionUnknown')}</em>
                  </div>
                  <p>{tr('about.tagline')}</p>
                </div>
              </div>
              <div className="ml-about-grid">
                <div className="ml-about-card"><b>{tr('about.card1Title')}</b><span>{tr('about.card1Desc')}</span></div>
                <div className="ml-about-card"><b>{tr('about.card2Title')}</b><span>{tr('about.card2Desc')}</span></div>
                <div className="ml-about-card"><b>{tr('about.card3Title')}</b><span>{tr('about.card3Desc')}</span></div>
                <div className="ml-about-card"><b>{tr('about.card4Title')}</b><span>{tr('about.card4Desc')}</span></div>
                <div className="ml-about-card"><b>{tr('about.card5Title')}</b><span>{tr('about.card5Desc')}</span></div>
                <div className="ml-about-card"><b>{tr('about.card6Title')}</b><span>{tr('about.card6Desc')}</span></div>
              </div>
              <div className="ml-panel">
                <div className="ml-panel-head"><span>{tr('about.privacyTitle')}</span></div>
                <ul className="ml-about-list">
                  <li>{tr('about.privacy1')}</li>
                  <li>{tr('about.privacy2Prefix')}<code className="ml-about-path">{pluginInfo.vaultDir || tr('about.privacy2Fallback')}</code></li>
                  <li>{tr('about.privacy3')}</li>
                </ul>
              </div>
              <div className="ml-panel ml-about-meta">
                <span>{tr('about.license', { license: pluginInfo.license || 'MIT' })}</span>
                <span>{tr('about.author', { author: pluginInfo.author || tr('about.authorFallback') })}</span>
                <span>{tr('about.backupFormat', { format: pluginInfo.backupFormat || 'memory-lattice-export/v3' })}</span>
                <a href={pluginInfo.repository || 'https://github.com/Lumivox-wiz/memory-lattice'} target="_blank" rel="noopener noreferrer">{tr('about.homepage')}</a>
              </div>
            </>
          ) : paneError
            ? <div className="ml-empty-state"><b>{tr('about.errorTitle')}</b><span>{tr('persona.errorDesc')}</span></div>
            : (
              <div className="ml-persona-loading" role="status" aria-live="polite" aria-busy="true">
                <span className="ml-graph-spinner" aria-hidden="true" />
                <div><b>{tr('about.loadingTitle')}</b><span>{tr('about.loadingDesc')}</span></div>
              </div>
            )}
        </div>
      )}

      {toast && <div className="ml-toast" role="status" aria-live="polite">{toast}</div>}
      {wizardOpen && createPortal(
        <div className="ml-modal-mask">
          <div className="ml-modal ml-onboarding" role="dialog" aria-modal="true" aria-label={tr('onboarding.title')} data-windows-titlebar>
            <div className="ml-modal-head">
              <span>{tr('onboarding.title')}</span>
              <span className="ml-onboarding-step">{tr('onboarding.stepOf', { current: wizardStep, total: 3 })}</span>
            </div>
            <div className="ml-modal-body">
              {wizardStep === 1 && (
                <>
                  <div className="ml-onboarding-title">{tr('onboarding.step1Title')}</div>
                  <div className="ml-onboarding-desc">{tr('onboarding.step1Desc')}</div>
                  <ul className="ml-onboarding-list">
                    <li>{tr('onboarding.bulletStrict')}</li>
                    <li>{tr('onboarding.bulletLocal')}</li>
                    <li>{tr('onboarding.bulletNoOutbound')}</li>
                  </ul>
                  <div className="ml-onboarding-block">
                    <div className="ml-onboarding-desc">{tr('onboarding.backupHint')}</div>
                  </div>
                  <div className="ml-onboarding-actions">
                    <button type="button" onClick={() => { setWizardStep(2); setWizardErr('') }}>{tr('onboarding.next')}</button>
                  </div>
                  <div className="ml-onboarding-skip-row">
                    <small className="ml-onboarding-skip-hint">{tr('onboarding.skipHint')}</small>
                    <button type="button" onClick={() => saveWizard('skip')} disabled={wizardSaving}>{wizardSaving ? tr('onboarding.saving') : tr('onboarding.skip')}</button>
                  </div>
                  {!!wizardErr && <div className="ml-onboarding-err" role="alert">{wizardErr}</div>}
                </>
              )}
              {wizardStep === 2 && (
                <>
                  <div className="ml-onboarding-title">{tr('onboarding.step2Title')}</div>
                  <div className="ml-onboarding-desc">{tr('onboarding.step2Desc')}</div>
                  <div className="ml-onboarding-block">
                    <div className="ml-onboarding-block-title">{tr('onboarding.providerTitle')}</div>
                    {wizardProvidersLoading
                      ? <div className="ml-onboarding-desc">{tr('onboarding.providerChecking')}</div>
                      : wizardProvidersErr
                        ? <div className="ml-onboarding-err">{tr('onboarding.providerError', { error: errText(wizardProvidersErr) })}</div>
                        : wizardProviders.length
                          ? <div className="ml-onboarding-desc">{tr('onboarding.providerFound', { count: formatNumber(wizardProviders.length, effectiveLanguage), names: wizardProviders.map((p) => p.name || p.id).join(effectiveLanguage === 'en' ? ', ' : '、') })}</div>
                          : <div className="ml-onboarding-desc">{tr('onboarding.providerNone')}</div>}
                  </div>
                  <div className="ml-onboarding-block">
                    <div className="ml-onboarding-block-title">{tr('onboarding.vaultTitle')}</div>
                    {wizardInfoLoading
                      ? <div className="ml-onboarding-desc">{tr('onboarding.vaultLoading')}</div>
                      : wizardInfoErr
                        ? <div className="ml-onboarding-err">{tr('onboarding.vaultError', { error: errText(wizardInfoErr) })}</div>
                        : wizardInfo?.vaultDir
                          ? <div className="ml-onboarding-row">
                              <span className="ml-onboarding-path">{wizardInfo.vaultDir}</span>
                              <button type="button" aria-label={tr('onboarding.copyAria')} onClick={copyWizardVault}>{tr('onboarding.copy')}</button>
                            </div>
                          : <div className="ml-onboarding-desc">{tr('onboarding.vaultEmpty')}</div>}
                    {wizardCopied === 'copied' && <div className="ml-onboarding-copy-status" role="status">{tr('onboarding.copied')}</div>}
                    {wizardCopied === 'failed' && <div className="ml-onboarding-copy-status ml-onboarding-copy-fail" role="status">{tr('onboarding.copyFailed')}</div>}
                  </div>
                  <div className="ml-onboarding-actions">
                    <button type="button" onClick={() => { setWizardStep(1); setWizardErr('') }}>{tr('onboarding.back')}</button>
                    <button type="button" onClick={() => { setWizardStep(3); setWizardErr('') }}>{tr('onboarding.next')}</button>
                  </div>
                  <div className="ml-onboarding-skip-row">
                    <small className="ml-onboarding-skip-hint">{tr('onboarding.skipHint')}</small>
                    <button type="button" onClick={() => saveWizard('skip')} disabled={wizardSaving}>{wizardSaving ? tr('onboarding.saving') : tr('onboarding.skip')}</button>
                  </div>
                  {!!wizardErr && <div className="ml-onboarding-err" role="alert">{wizardErr}</div>}
                </>
              )}
              {wizardStep === 3 && (
                <>
                  <div className="ml-onboarding-title">{tr('onboarding.step3Title')}</div>
                  <div className="ml-onboarding-desc">{tr('onboarding.step3Desc')}</div>
                  <div className="ml-onboarding-block">
                    <div className="ml-onboarding-block-title">{tr('onboarding.optionStrictTitle')}</div>
                    <div className="ml-onboarding-desc">{tr('onboarding.optionStrictDesc')}</div>
                    <div className="ml-onboarding-actions">
                      <button type="button" onClick={() => saveWizard('strict')} disabled={wizardSaving}>{wizardSaving ? tr('onboarding.saving') : tr('onboarding.optionStrictAction')}</button>
                    </div>
                  </div>
                  <div className="ml-onboarding-block">
                    <div className="ml-onboarding-block-title">{tr('onboarding.optionRecommendedTitle')}</div>
                    <div className="ml-onboarding-desc">{tr('onboarding.optionRecommendedDesc')}</div>
                    <ul className="ml-onboarding-list">
                      <li>{tr('onboarding.recommendedAudit')}</li>
                      <li>{tr('onboarding.recommendedStm')}</li>
                      <li>{tr('onboarding.recommendedVector')}</li>
                      <li>{tr('onboarding.recommendedSemantic')}</li>
                      <li>{tr('onboarding.recommendedDistill')}</li>
                      <li>{tr('onboarding.recommendedEmbedding')}</li>
                      <li>{tr('onboarding.recommendedPersona')}</li>
                    </ul>
                    <div className="ml-onboarding-actions">
                      <button type="button" onClick={() => saveWizard('recommended')} disabled={wizardSaving || (wizardAuditNone && !wizardAuditConfirm)}>{wizardSaving ? tr('onboarding.saving') : tr('onboarding.optionRecommendedAction')}</button>
                    </div>
                  </div>
                  <label className="ml-onboarding-check">
                    <input type="checkbox" checked={wizardAuditNone} onChange={(e) => { const v = e.target.checked; setWizardAuditNone(v); if (!v) setWizardAuditConfirm(false); setWizardErr('') }} />
                    <span>{tr('onboarding.auditNoneLabel')}</span>
                  </label>
                  {wizardAuditNone && (
                    <>
                      <div className="ml-onboarding-warn">{tr('onboarding.auditNoneWarn')}</div>
                      <label className="ml-onboarding-check">
                        <input type="checkbox" checked={wizardAuditConfirm} onChange={(e) => { setWizardAuditConfirm(e.target.checked); setWizardErr('') }} />
                        <span>{tr('onboarding.auditNoneConfirm')}</span>
                      </label>
                    </>
                  )}
                  <div className="ml-onboarding-actions">
                    <button type="button" onClick={() => { setWizardStep(2); setWizardErr('') }} disabled={wizardSaving}>{tr('onboarding.back')}</button>
                  </div>
                  <div className="ml-onboarding-skip-row">
                    <small className="ml-onboarding-skip-hint">{tr('onboarding.skipHint')}</small>
                    <button type="button" onClick={() => saveWizard('skip')} disabled={wizardSaving}>{wizardSaving ? tr('onboarding.saving') : tr('onboarding.skip')}</button>
                  </div>
                  {!!wizardErr && <div className="ml-onboarding-err" role="alert">{wizardErr}</div>}
                </>
              )}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
    </I18nContext.Provider>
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
    embeddingEnabled: s.embeddingEnabled === true,
    embeddingProvider: s.embeddingProvider || '',
    embeddingModel: s.embeddingModel || '',
    embeddingModelPath: s.embeddingModelPath || '',
    backupAuto: s.backupAuto === true,
    backupEncrypt: s.backupEncrypt === true,
    backupIntervalHours: String(s.backupIntervalHours ?? 24),
    backupKeep: String(s.backupKeep ?? 7),
    backupDir: s.backupDir || '',
    syncAutoImport: s.syncAutoImport === true,
  }
}

function ConfigForm({ cfg, onSave, onDirtyChange, onImported, t, languagePreference = 'auto', effectiveLanguage = 'zh-CN', onLanguageChange }) {
  const tr = typeof t === 'function' ? t : (key, vars) => translate('zh-CN', key, vars)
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
    stmTtlHours: [1, 720, 'config.err.stmTtlHours'],
    maxPerDay: [1, 100000, 'config.err.maxPerDay'],
    captureMinChars: [0, 100000, 'config.err.captureMinChars'],
    dedupThreshold: [0.05, 1, 'config.err.dedupThreshold'],
    recallLimit: [1, 20, 'config.err.recallLimit'],
    personaIntervalHours: [6, 168, 'config.err.personaIntervalHours'],
    maxMemories: [0, 10000000, 'config.err.maxMemories'],
    backupIntervalHours: [1, 720, 'config.err.backupIntervalHours'],
    backupKeep: [1, 120, 'config.err.backupKeep'],
  }
  const save = async () => {
    if (saving) return
    const patch = { ...form }
    for (const [k, [lo, hi, msgKey]] of Object.entries(NUM_RULES)) {
      const raw = String(form[k] ?? '').trim()
      const n = Number(raw)
      if (raw === '' || !Number.isFinite(n) || n < lo || n > hi) { setNumErr(tr(msgKey)); return }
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
      setSaveErr(r?.error ? localizeServerError(r.error, effectiveLanguage) : tr('error.saveFailedPlain'))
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
      if (d.ok) { setProviders(d.providers || []); setProviderNote(d.note ? localizeServerError(d.note, effectiveLanguage) : (d.providers?.length ? '' : translate(effectiveLanguage, 'config.providerEmpty'))) }
    })
  }, [effectiveLanguage])
  // 本地 embedding：状态读取、手动检测与索引重建（默认关闭，不影响现有检索）
  const [embedStatus, setEmbedStatus] = useState(null)
  const [statusLoading, setStatusLoading] = useState(false)
  const [statusErr, setStatusErr] = useState('')
  const [testBusy, setTestBusy] = useState(false)
  const [testRes, setTestRes] = useState(null)
  const [testErr, setTestErr] = useState('')
  const [rebuildBusy, setRebuildBusy] = useState(false)
  const [rebuildRes, setRebuildRes] = useState(null)
  const [rebuildErr, setRebuildErr] = useState('')
  const embeddingMountedRef = useRef(true)
  const embedStatusSeq = useRef(0)
  useEffect(() => {
    embeddingMountedRef.current = true
    return () => { embeddingMountedRef.current = false }
  }, [])
  const EMBED_STATUS_KEYS = { disabled: 'embedding.stateDisabled', unavailable: 'embedding.stateUnavailable', ready: 'embedding.stateReady' }
  const EMBED_REASON_KEYS = {
    disabled: 'embedding.reason.disabled',
    unavailable: 'embedding.reason.unavailable',
    ready: 'embedding.reason.ready',
    'provider-not-installed': 'embedding.reason.provider-not-installed',
    'missing-provider': 'embedding.reason.missing-provider',
    'missing-model-path': 'embedding.reason.missing-model-path',
    'optional-package-missing': 'embedding.reason.optional-package-missing',
    'model-path-missing': 'embedding.reason.model-path-missing',
    'model-path-not-directory': 'embedding.reason.model-path-not-directory',
    'model-files-missing': 'embedding.reason.model-files-missing',
    'model-config-invalid': 'embedding.reason.model-config-invalid',
    'provider-timeout': 'embedding.reason.provider-timeout',
    'embed-timeout': 'embedding.reason.embed-timeout',
    'provider-load-failed': 'embedding.reason.provider-load-failed',
    'provider-unavailable': 'embedding.reason.provider-unavailable',
    'local-backend-unavailable': 'embedding.reason.local-backend-unavailable',
    'embed-failed': 'embedding.reason.embed-failed',
    'invalid-dim': 'embedding.reason.invalid-dim',
    'invalid-vector': 'embedding.reason.invalid-vector',
    'invalid-vectors': 'embedding.reason.invalid-vectors',
    'empty-text': 'embedding.reason.empty-text',
    'create-failed': 'embedding.reason.create-failed',
    'invalid-service': 'embedding.reason.invalid-service',
    'config-failed': 'embedding.reason.config-failed',
    'texts-not-array': 'embedding.reason.texts-not-array',
  }
  const embStatusText = (raw) => {
    const key = EMBED_STATUS_KEYS[raw]
    if (key) return tr(key)
    return raw ? String(raw) : tr('embedding.stateUnknown')
  }
  const embeddingReasonText = (raw) => {
    const text = String(raw || '').trim()
    if (!text) return tr('embedding.reason.none')
    const base = text.split(':')[0]
    const mappedKey = EMBED_REASON_KEYS[base]
    if (mappedKey) {
      const mapped = tr(mappedKey)
      return text === base ? mapped : tr('embedding.reasonWithDetail', { reason: mapped, detail: text.slice(base.length + 1) })
    }
    const localized = localizeServerError(text, effectiveLanguage)
    if (localized && localized !== text) return localized
    return tr('embedding.reasonUnknown', { reason: text })
  }
  const resolveEmbeddingError = (raw) => {
    const text = String(raw ?? '').trim()
    if (!text) return tr('error.unknown')
    return localizeServerError(text, effectiveLanguage) || tr('error.unknown')
  }
  const loadEmbeddingStatus = async () => {
    const seq = ++embedStatusSeq.current
    setStatusLoading(true)
    setStatusErr('')
    try {
      const d = await api('/embedding/status')
      if (!embeddingMountedRef.current || seq !== embedStatusSeq.current) return
      if (d && d.ok) {
        setEmbedStatus(d)
      } else {
        setEmbedStatus(null)
        setStatusErr(tr('embedding.statusLoadFailed', { error: resolveEmbeddingError(d?.error) }))
      }
    } catch (e) {
      if (!embeddingMountedRef.current || seq !== embedStatusSeq.current) return
      setEmbedStatus(null)
      setStatusErr(tr('embedding.statusLoadFailed', { error: resolveEmbeddingError(e?.message || e) }))
    } finally {
      if (embeddingMountedRef.current && seq === embedStatusSeq.current) setStatusLoading(false)
    }
  }
  useEffect(() => {
    loadEmbeddingStatus()
  }, [cfg.settings?.embeddingEnabled, cfg.settings?.embeddingProvider, cfg.settings?.embeddingModel, cfg.settings?.embeddingModelPath, effectiveLanguage])
  const runEmbeddingTest = async () => {
    if (testBusy) return
    setTestBusy(true)
    setTestErr('')
    setTestRes(null)
    try {
      const d = await api('/embedding/test', { method: 'POST', body: {} })
      if (!embeddingMountedRef.current) return
      if (d && d.ok) {
        setTestRes({ vectorDim: Number(d.vectorDim) || 0 })
      } else {
        const why = d?.reason ? embeddingReasonText(d.reason) : resolveEmbeddingError(d?.error)
        setTestErr(tr('embedding.testFailed', { reason: why }))
      }
      await loadEmbeddingStatus()
    } catch (e) {
      if (embeddingMountedRef.current) setTestErr(tr('embedding.testError', { error: resolveEmbeddingError(e?.message || e) }))
    } finally {
      if (embeddingMountedRef.current) setTestBusy(false)
    }
  }
  const runEmbeddingRebuild = async () => {
    if (rebuildBusy) return
    setRebuildBusy(true)
    setRebuildErr('')
    setRebuildRes(null)
    try {
      const d = await api('/embedding/rebuild', { method: 'POST', body: {} })
      if (!embeddingMountedRef.current) return
      if (d && d.ok) {
        setRebuildRes({
          indexed: Number(d.indexed) || 0,
          skipped: Number(d.skipped) || 0,
          removed: Number(d.removed) || 0,
          pending: Number(d.pending) || 0,
          total: Number(d.total) || 0,
        })
      } else {
        const why = d?.reason ? embeddingReasonText(d.reason) : resolveEmbeddingError(d?.error)
        setRebuildErr(tr('embedding.rebuildFailed', { reason: why }))
      }
      await loadEmbeddingStatus()
    } catch (e) {
      if (embeddingMountedRef.current) setRebuildErr(tr('embedding.rebuildError', { error: resolveEmbeddingError(e?.message || e) }))
    } finally {
      if (embeddingMountedRef.current) setRebuildBusy(false)
    }
  }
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
        <div className="ml-page-title"><b>{tr('config.title')}</b><span className="ml-page-sub">{tr('config.subtitle')}</span></div>
      </div>
      <div className="ml-panel ml-lang-panel">
        <div className="ml-panel-head"><span>{tr('prefs.title')}</span></div>
        <label className="ml-field">
          <span>{tr('language.label')}</span>
          <select aria-label={tr('language.label')} value={languagePreference} onChange={(e) => onLanguageChange?.(e.target.value)}>
            {LANGUAGE_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{tr(opt.labelKey)}</option>)}
          </select>
          <small>{tr('language.hint')}</small>
          <small className="ml-lang-current">{tr('language.current', { language: translate(effectiveLanguage, effectiveLanguage === 'en' ? 'language.en' : 'language.zhCN') })}</small>
        </label>
      </div>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.capture ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.capture} onClick={() => toggleSection('capture')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.capture ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>{tr('config.auditTitle')}</span>
          </span>
          <span className="ml-dim">{tr('config.auditHint')}</span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.capture}>
        <div className="ml-cfg-grid">
          <label className="ml-field ml-span-2">
            <span>{tr('config.auditMode')}</span>
            <select value={form.auditMode} onChange={(e) => setForm({ ...form, auditMode: e.target.value })}>
              <option value="all">{tr('config.auditAll')}</option>
              <option value="none">{tr('config.auditNone')}</option>
            </select>
            <small>{tr('config.auditModeHint')}</small>
          </label>
          {bool('autoCapture', tr('config.autoCapture'), tr('config.autoCaptureHint'))}
          {bool('distillEnabled', tr('config.distillEnabled'), tr('config.distillEnabledHint'))}
          <label className="ml-field">
            <span>{tr('config.distillProvider')}</span>
            <select
              value={form.captureProvider}
              disabled={!form.distillEnabled}
              onChange={(e) => setForm({ ...form, captureProvider: e.target.value, captureModel: '' })}
            >
              <option value="">{tr('config.notSelectedNoOutbound')}</option>
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <small>{providerNote || tr('config.distillProviderHint')}</small>
          </label>
          <label className="ml-field">
            <span>{tr('config.distillModel')}</span>
            <select
              value={form.captureModel}
              disabled={!form.distillEnabled || !models.length}
              onChange={(e) => setForm({ ...form, captureModel: e.target.value })}
            >
              <option value="">{tr('config.defaultModel')}</option>
              {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <div className="ml-hint ml-span-2">
            {tr('config.privacyHint')}
          </div>
        </div>
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.recall ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.recall} onClick={() => toggleSection('recall')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.recall ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>{tr('config.recallTitle')}</span>
          </span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.recall}>
        <div className="ml-cfg-grid">
          {bool('autoRecall', tr('config.autoRecall'), tr('config.autoRecallHint'))}
          {bool('decayEnabled', tr('config.decayEnabled'), tr('config.decayEnabledHint'))}
          {bool('personaEnabled', tr('config.personaEnabled'), tr('config.personaEnabledHint'))}
          {num('stmTtlHours', tr('config.stmTtl'))}
          {num('maxPerDay', tr('config.maxPerDay'))}
          {num('captureMinChars', tr('config.captureMinChars'))}
          {num('dedupThreshold', tr('config.dedupThreshold'), tr('config.dedupThresholdHint'))}
          {num('recallLimit', tr('config.recallLimit'))}
          {num('personaIntervalHours', tr('config.personaInterval'))}
          {bool('personaAutoSynth', tr('config.personaAutoSynth'), tr('config.personaAutoSynthHint'))}
          <label className="ml-field">
            <span>{tr('config.personaProvider')}</span>
            <select
              value={form.personaProvider}
              disabled={!form.personaAutoSynth}
              onChange={(e) => setForm({ ...form, personaProvider: e.target.value, personaModel: '' })}
            >
              <option value="">{tr('config.personaProviderNone')}</option>
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <small>{form.personaAutoSynth ? tr('config.personaProviderHintOn') : tr('config.personaProviderHintOff')}</small>
          </label>
          <label className="ml-field">
            <span>{tr('config.personaModel')}</span>
            <select
              value={form.personaModel}
              disabled={!form.personaAutoSynth || !personaModels.length}
              onChange={(e) => setForm({ ...form, personaModel: e.target.value })}
            >
              <option value="">{tr('config.defaultModel')}</option>
              {personaModels.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <div className="ml-embedding-head ml-span-2">
            <b>{tr('config.embeddingTitle')}</b>
            <small>{tr('config.embeddingDesc')}</small>
          </div>
          {bool('embeddingEnabled', tr('config.embeddingEnabled'), tr('config.embeddingEnabledHint'))}
          <label className="ml-field">
            <span>{tr('config.embeddingProvider')}</span>
            <select value={form.embeddingProvider} onChange={(e) => { setForm({ ...form, embeddingProvider: e.target.value }); setSaveErr('') }}>
              <option value="">{tr('config.embeddingProviderNone')}</option>
              <option value="local">{tr('config.embeddingProviderLocal')}</option>
            </select>
            <small>{tr('config.embeddingProviderHint')}</small>
          </label>
          <label className="ml-field">
            <span>{tr('config.embeddingModel')}</span>
            <input value={form.embeddingModel} placeholder={tr('config.embeddingModelPlaceholder')}
              onChange={(e) => { setForm({ ...form, embeddingModel: e.target.value }); setSaveErr('') }} />
            <small>{tr('config.embeddingModelHint')}</small>
          </label>
          <label className="ml-field ml-span-2">
            <span>{tr('config.embeddingModelPath')}</span>
            <input value={form.embeddingModelPath} placeholder={tr('config.embeddingModelPathPlaceholder')} className="ml-embedding-path"
              onChange={(e) => { setForm({ ...form, embeddingModelPath: e.target.value }); setSaveErr('') }} />
            <small>{tr('config.embeddingModelPathHint')}</small>
          </label>
          <div className="ml-embedding-card" role="status" aria-live="polite">
            <div className="ml-embedding-status">
              <b>{tr('embedding.statusTitle')}</b>
              {statusLoading && <span>{tr('embedding.loading')}</span>}
              {statusErr && <small className="ml-note-err">{statusErr}</small>}
              {embedStatus && (
                <>
                  <div className="ml-embedding-status-row">{tr('embedding.enabledLabel', { enabled: embedStatus.enabled ? tr('embedding.enabledOn') : tr('embedding.enabledOff') })} · {tr('embedding.statusLabel', { status: embStatusText(embedStatus.status) })}</div>
                  {embedStatus.reason ? <div className="ml-embedding-status-row">{tr('embedding.reasonLabel', { reason: embeddingReasonText(embedStatus.reason) })}</div> : null}
                  <div className="ml-embedding-status-row">{tr('embedding.modelDim', { model: embedStatus.model || tr('common.dash'), dim: formatNumber(embedStatus.dim || 0, effectiveLanguage) })}</div>
                  {embedStatus.index && (
                    <>
                      <div className="ml-embedding-status-row">{tr('embedding.indexSummary', { indexed: formatNumber(embedStatus.index.indexed ?? 0, effectiveLanguage), total: formatNumber(embedStatus.index.total ?? 0, effectiveLanguage) })}</div>
                      {(embedStatus.index.pending !== undefined || embedStatus.index.stale !== undefined) && (
                        <div className="ml-embedding-status-row">{tr('embedding.indexExtra', { pending: formatNumber(embedStatus.index.pending ?? 0, effectiveLanguage), stale: formatNumber(embedStatus.index.stale ?? 0, effectiveLanguage) })}</div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
            <div className="ml-embedding-actions">
              <button type="button" disabled={testBusy} onClick={runEmbeddingTest}>{testBusy ? tr('embedding.testing') : tr('embedding.testBtn')}</button>
              <button type="button" disabled={rebuildBusy} onClick={runEmbeddingRebuild}>{rebuildBusy ? tr('embedding.rebuilding') : tr('embedding.rebuildBtn')}</button>
            </div>
            {testRes && <small className="ml-note-ok">{tr('embedding.testOk', { dim: formatNumber(testRes.vectorDim, effectiveLanguage) })}</small>}
            {testErr && <small className="ml-note-err">{testErr}</small>}
            {rebuildRes && (
              <small className="ml-note-ok">{tr('embedding.rebuildDone', {
                indexed: formatNumber(rebuildRes.indexed, effectiveLanguage),
                skipped: formatNumber(rebuildRes.skipped, effectiveLanguage),
                removed: formatNumber(rebuildRes.removed, effectiveLanguage),
                pending: formatNumber(rebuildRes.pending, effectiveLanguage),
                total: formatNumber(rebuildRes.total, effectiveLanguage),
              })}</small>
            )}
            {rebuildErr && <small className="ml-note-err">{rebuildErr}</small>}
          </div>
        </div>
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.retention ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.retention} onClick={() => toggleSection('retention')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.retention ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>{tr('config.retentionTitle')}</span>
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
          {num('maxMemories', tr('config.maxMemories'), tr('config.maxMemoriesHint'))}
          {bool('conflictAutoResolve', tr('config.conflictAutoResolve'), tr('config.conflictAutoResolveHint'))}
          {bool('vectorRecall', tr('config.vectorRecall'), tr('config.vectorRecallHint'))}
          {bool('semanticRecall', tr('config.semanticRecall'), tr('config.semanticRecallHint'))}
        </div>
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.backup ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.backup} onClick={() => toggleSection('backup')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.backup ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>{tr('config.backupTitle')}</span>
          </span>
          <span className="ml-dim">{tr('config.backupTitleHint')}</span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.backup}>
        <div className="ml-cfg-grid">
          {bool('backupAuto', tr('config.backupAuto'), tr('config.backupAutoHint'))}
          {bool('backupEncrypt', tr('config.backupEncrypt'), tr('config.backupEncryptHint'))}
          {num('backupIntervalHours', tr('config.backupInterval'))}
          {num('backupKeep', tr('config.backupKeep'))}
          <label className="ml-field ml-span-2">
            <span>{tr('config.backupDir')}</span>
            <input value={form.backupDir} placeholder="backups"
              onChange={(e) => setForm({ ...form, backupDir: e.target.value })} />
            <small>{tr('config.backupDirHint')}</small>
          </label>
        </div>
        </div>
      </section>
      <section className="ml-cfg-sec" data-collapsed={collapsedSections.transfer ? '1' : '0'}>
        <button type="button" className="ml-sec-title ml-sec-toggle" aria-expanded={!collapsedSections.transfer} onClick={() => toggleSection('transfer')}>
          <span className="ml-sec-head-main">
            <span className={'ml-sec-caret' + (collapsedSections.transfer ? ' ml-collapsed' : '')} aria-hidden="true">▸</span>
            <span>{tr('config.transferTitle')}</span>
          </span>
        </button>
        <div className="ml-cfg-body" hidden={!!collapsedSections.transfer}>
          {bool('syncAutoImport', tr('config.syncAutoImport'), tr('config.syncAutoImportHint'))}
          <BackupPanel cfg={cfg} />
          <ImportPanel onDone={onImported} cfg={cfg} />
        </div>
      </section>
      <section className="ml-danger-zone">
        <div className="ml-sec-title"><span>{tr('config.dangerTitle')}</span><span className="ml-dim">{tr('config.dangerHint')}</span></div>
        <div className="ml-hint">{tr('config.wipeDesc')}</div>
        <div className="ml-actions">
          <button type="button" className="ml-danger" onClick={async () => {
            if (!window.confirm(tr('config.wipeConfirm1'))) return
            if (!window.confirm(tr('config.wipeConfirm2'))) return
            const r = await api('/wipe', { method: 'POST', body: { confirm: 'CLEAR' } })
            alert(r.ok ? tr('config.wipeDone', { memories: formatNumber(r.removed.memories, effectiveLanguage), personas: formatNumber(r.removed.personas, effectiveLanguage) }) : tr('config.wipeFailed', { error: errText(r.error) }))
            if (r.ok) onImported?.()
          }}>{tr('config.wipeBtn')}</button>
        </div>
      </section>
      <div className="ml-save-bar">
        {numErr && <span className="ml-note-err">{tr('config.numErr', { error: numErr })}</span>}
        {saveErr && <span className="ml-note-err">{tr('config.saveErr', { error: saveErr })}</span>}
        <span className={dirty ? 'ml-dirty-state' : 'ml-note-ok ml-save-state'} role="status" aria-live="polite">{dirty ? tr('config.unsaved') : tr('config.saved')}</span>
        <div className="ml-actions">
          <button type="button" className="ml-primary" disabled={saving || !dirty} onClick={save}>{saving ? tr('config.saving') : tr('config.save')}</button>
          <button type="button" disabled={saving || !dirty} onClick={resetForm}>{tr('config.reset')}</button>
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
  { kind: 'knowledge', label: 'kind.knowledge' },
  { kind: 'decision', label: 'kind.decision' },
  { kind: 'mistake', label: 'kind.mistake' },
  { kind: 'event', label: 'kind.event' },
  { kind: 'fact', label: 'kind.fact' },
  { kind: 'preference', label: 'kind.preference', core: true },
  { kind: 'goal', label: 'kind.goal', core: true },
  { kind: 'trait', label: 'kind.trait', core: true },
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
  const { t } = useI18n()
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
      <span>{t('retention.title')}</span>
      <div className="ml-retention-head">
        <span>{t('retention.colKind')}</span><span>{t('retention.colDays')}</span><span>{t('retention.colMax')}</span>
      </div>
      <div className="ml-retention-grid">
        {RETENTION_KINDS.map((k) => (
          <div key={k.kind} className={'ml-retention-cell' + (k.core ? ' ml-retention-core' : '')}>
            <span className="ml-retention-kind">{t(k.label)}</span>
            {k.core ? (
              <em title={t('retention.coreTitle')}>{t('retention.coreValue')}</em>
            ) : (
              <>
                <input
                  type="number" min="1" placeholder={t('retention.unlimited')} title={t('retention.daysTitle')}
                  value={days[k.kind] ?? ''}
                  onChange={(e) => { setOne(days, k.kind, e.target.value, onChangeDays) }}
                />
                <input
                  type="number" min="1" placeholder={t('retention.unlimited')} title={t('retention.maxTitle')}
                  value={maxes[k.kind] ?? ''}
                  onChange={(e) => { setOne(maxes, k.kind, e.target.value, onChangeCounts) }}
                />
              </>
            )}
          </div>
        ))}
      </div>
      <small>
        {t('retention.footnote')}
      </small>
    </div>
  )
}

// ---------- 备份（加密 / 增量） ----------
// 全量适合「换机器」；增量适合「每天一次」：只带上次之后变过的条目 + 一份删除清单。
// 口令只在 POST body 里传一次，服务端 scrypt→AES-256-GCM 加密后回文本，这里直接存文件。
function BackupPanel({ cfg }) {
  const { t, lang } = useI18n()
  const locErr = (raw) => localizeServerError(raw || '', lang) || t('error.unknown')
  const [mode, setMode] = useState('full')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [info, setInfo] = useState(null)
  const [err, setErr] = useState('')
  const [statusErr, setStatusErr] = useState('')
  const [watermark, setWatermark] = useState('')
  const [auto, setAuto] = useState(null)
  const [dirInfo, setDirInfo] = useState(null)
  const [files, setFiles] = useState([])
  const [autoBusy, setAutoBusy] = useState(false)
  const [autoRes, setAutoRes] = useState(null)
  const [statusBusy, setStatusBusy] = useState(false)
  const loadStatus = useCallback(async (manual = false) => {
    if (manual) { setStatusBusy(true); setStatusErr('') }
    const d = await api('/backup')
    if (manual) setStatusBusy(false)
    if (!d.ok) {
      const l = activeUiLanguage
      setStatusErr(translate(l, 'backup.statusFailed', { error: localizeServerError(d.error || '', l) || translate(l, 'error.unknown') }))
      return
    }
    setStatusErr('')
    setWatermark(d.watermark || '')
    if (d.auto) setAuto(d.auto)
    setFiles(Array.isArray(d.files) ? d.files : [])
    setDirInfo(d.dirInfo || null)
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
    if (pass && pass.length < 8) { setErr(t('backup.passTooShort')); return }
    setBusy(true); setErr(''); setInfo(null)
    const r = await api('/backup', { method: 'POST', body: { full: mode === 'full', passphrase: pass } })
    setBusy(false)
    if (!r.ok) { setErr(localizeServerError(r.error || '', lang) || t('backup.failed')); return }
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
    else setErr(t('backup.commitFailed', { error: locErr(c.error) }))
    setPass('')
  }
  const latestFile = files[0]
  const autoPlainWarn = (auto && auto.enabled && auto.encrypt === false) || (cfg?.settings?.backupAuto === true && cfg?.settings?.backupEncrypt !== true)
  const dirInfoErrorText = (code) => {
    if (code === 'backup-dir-outside-vault') return t('backup.dirErr.outsideVault')
    if (code === 'backup-dir-is-vault') return t('backup.dirErr.isVault')
    if (code === 'backup-dir-missing') return t('backup.dirErr.missing')
    if (code === 'backup-dir-not-directory') return t('backup.dirErr.notDirectory')
    return t('backup.dirErr.unknown', { error: code || t('common.unknownReason') })
  }
  const kb = (bytes) => formatNumber(Math.max(1, Math.round(bytes / 1024)), lang)
  return (
    <div className="ml-field ml-import">
      <span>{t('backup.title')}</span>
      <div className="ml-import-row">
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="full">{t('backup.modeFull')}</option>
          <option value="incremental">{t('backup.modeIncremental')}</option>
        </select>
        <input
          type="password" placeholder={t('backup.passPlaceholder')} value={pass}
          onChange={(e) => setPass(e.target.value)} autoComplete="new-password"
        />
        <button className="ml-primary" disabled={busy} onClick={run}>{busy ? t('backup.generating') : t('backup.generate')}</button>
      </div>
      {!watermark && <small>{t('backup.firstFullHint')}</small>}
      <small>{t('backup.desc')}</small>
      {watermark && <small>{t('backup.watermark', { time: fmtStamp(watermark, lang) || watermark.replace('T', ' ').slice(0, 19) })}</small>}
      {info && (
        <div className="ml-import-preview">
          <div>
            {info.mode === 'incremental' ? t('backup.infoModeIncremental') : t('backup.infoModeFull')}{t('backup.infoMemories', { n: formatNumber(info.memories, lang) })}
            {info.personas ? t('backup.infoPersonas', { n: formatNumber(info.personas, lang) }) : ''}
            {info.deletions ? t('backup.infoDeletions', { n: formatNumber(info.deletions, lang) }) : ''}
            {' · '}<b>{kb(info.bytes)}KB</b>{info.encrypted ? t('backup.infoEncrypted') : t('backup.infoPlain')}
          </div>
          <div className="ml-dim">{info.name}</div>
        </div>
      )}
      {err && <small className="ml-note-err">{err}</small>}

      <div className="ml-field" style={{ marginTop: 10 }}>
        <span>{t('backup.autoTitle')}</span>
        {auto && (
          <div className="ml-dim">
            {auto.enabled
              ? t('backup.autoStatusOn', { hours: formatNumber(auto.intervalHours, lang), keep: formatNumber(auto.keep, lang), enc: auto.encrypt ? t('backup.encryptLabel') : t('backup.plainLabel') })
              : t('backup.autoStatusOff')}
            {auto.lastAt ? t('backup.autoLast', { time: fmtStamp(auto.lastAt, lang) || auto.lastAt.replace('T', ' ').slice(0, 19) }) : ''}
            <div>{t('backup.autoDir', { dir: auto.dir })}</div>
          </div>
        )}
        {(dirInfo || auto?.dir) && (
          <div className="ml-backup-dir-info">
            {(dirInfo?.dir || auto?.dir) && <div className="ml-dim">{t('backup.resolvedDir', { dir: dirInfo?.dir || auto?.dir })}</div>}
            {dirInfo && (
              <div className="ml-backup-dir-meta">
                <span className="ml-backup-dir-pill">{dirInfo.external ? t('backup.dirExternal') : t('backup.dirInternal')}</span>
                <span className={'ml-backup-dir-pill' + (dirInfo.writable ? '' : ' ml-backup-dir-warn')}>{dirInfo.writable ? t('backup.dirWritable') : t('backup.dirNotWritable')}</span>
              </div>
            )}
            {dirInfo && !dirInfo.ok && dirInfo.fallback && (
              <div className="ml-backup-dir-warn" role="alert">{t('backup.dirFallback')} {dirInfoErrorText(dirInfo.error)}</div>
            )}
          </div>
        )}
        {autoPlainWarn && (
          <div className="ml-backup-warning" role="note">
            <b>{t('backup.plainWarnTitle')}</b>
            <span>{t('backup.plainWarnBodyBefore')}<code>MEMORY_LATTICE_BACKUP_PASSPHRASE</code>{t('backup.plainWarnBodyAfter')}</span>
          </div>
        )}
        {latestFile && (
          <div className="ml-dim" title={latestFile.name}>
            {t('backup.latestFile', { count: formatNumber(files.length, lang), name: latestFile.name, size: kb(latestFile.size), time: new Date(latestFile.mtime).toLocaleString(intlLocale(lang)) })}
          </div>
        )}
        <div className="ml-import-row">
          <button disabled={autoBusy} onClick={runAuto}>{autoBusy ? t('backup.running') : t('backup.runOnce')}</button>
          <button type="button" disabled={statusBusy} onClick={() => loadStatus(true)}>{statusBusy ? t('backup.refreshing') : t('backup.refreshStatus')}</button>
        </div>
        {statusErr && <small className="ml-note-err">{statusErr}</small>}
        {autoRes && autoRes.ok && (
          <small className="ml-note-ok">
            {t('backup.autoDoneBefore')}<span title={autoRes.file}>{String(autoRes.file || '').split(/[\\/]/).pop()}</span>{t('backup.autoDoneAfter', { size: kb(autoRes.bytes), kept: formatNumber(autoRes.kept, lang), removed: autoRes.removed?.length ? t('backup.removedSuffix', { n: formatNumber(autoRes.removed.length, lang) }) : '' })}
          </small>
        )}
        {autoRes && !autoRes.ok && (
          <small className="ml-note-err">
            {autoRes.skipped === 'passphrase-missing'
              ? <>{t('backup.passMissingBefore')}<code>MEMORY_LATTICE_BACKUP_PASSPHRASE</code>{t('backup.passMissingAfter')}</>
              : <>{t('backup.notRun', { reason: localizeServerError(autoRes.error || '', lang) || autoRes.skipped || t('common.unknownReason') })}</>}
          </small>
        )}
        <small>
          {t('backup.autoHintBefore')}<code>backups/</code>{t('backup.autoHintAfter')}
        </small>
      </div>

      <small>
        {t('backup.cryptoHint')}
      </small>
    </div>
  )
}

// ---------- 导入 / 迁移 ----------
// 流程刻意分两步：先解析预览（会发生什么），确认后才写库。
// 整库替换要求手输 REPLACE —— 和「清空记忆库」同级危险，不能只点一下。
function ImportPanel({ onDone, cfg }) {
  const { t, lang } = useI18n()
  const [payload, setPayload] = useState('')
  const [fileName, setFileName] = useState('')
  const [mode, setMode] = useState('skip')
  const [preview, setPreview] = useState(null)
  const [confirmText, setConfirmText] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgErr, setMsgErr] = useState(false)
  const [src, setSrc] = useState({ kind: 'local', name: '' })
  const [dirFiles, setDirFiles] = useState([])
  const [dirPath, setDirPath] = useState('')
  const [dirInfo, setDirInfo] = useState(null)
  const [dirTotal, setDirTotal] = useState(0)
  const [dirTruncated, setDirTruncated] = useState(false)
  const showMsg = (text, isErr = true) => { setMsg(text); setMsgErr(isErr) }
  const [autoImportBusy, setAutoImportBusy] = useState(false)
  const [autoImportRes, setAutoImportRes] = useState(null)
  const autoImportEnabled = cfg?.settings?.syncAutoImport === true
  const conflictReasonText = (reason) => {
    if (reason === 'same-id-different-content') return t('import.conflictReason.same-id-different-content')
    if (reason === 'different-source') return t('import.conflictReason.different-source')
    if (reason === 'delete-conflict') return t('import.conflictReason.delete-conflict')
    return String(reason || '')
  }
  const runAutoImport = async () => {
    if (!autoImportEnabled || autoImportBusy) return
    setAutoImportBusy(true); setMsg(''); setMsgErr(false); setAutoImportRes(null)
    try {
      const r = await api('/sync/auto-import', { method: 'POST', body: { file: src.kind === 'dir' ? src.name : '', passphrase: pass } })
      setAutoImportRes(r)
      if (r?.ok && r.imported) { setPreview(r.preview || null); onDone?.() }
      else if (r?.ok && r.imported === false) { /* no-op */ }
      else if (r?.preview) setPreview(r.preview)
    } catch (e) {
      setAutoImportRes({ ok: false, code: 'request-failed', error: String(e?.message || e) })
    } finally { setAutoImportBusy(false) }
  }
  const locErr = (raw) => localizeServerError(raw || '', lang) || t('error.unknown')
  const syncDirErrText = (code) => {
    if (code === 'backup-dir-outside-vault') return t('backup.dirErr.outsideVault')
    if (code === 'backup-dir-is-vault') return t('backup.dirErr.isVault')
    if (code === 'backup-dir-missing') return t('backup.dirErr.missing')
    if (code === 'backup-dir-not-directory') return t('backup.dirErr.notDirectory')
    return t('backup.dirErr.unknown', { error: code || t('common.unknownReason') })
  }

  const pick = async (file) => {
    if (!file) return
    setBusy(true); setMsg(''); setMsgErr(false); setPreview(null)
    try {
      const text = await file.text()
      setPayload(text); setFileName(file.name); setSrc({ kind: 'local', name: file.name })
      const r = await api('/import/preview', { method: 'POST', body: { payload: text, mode, passphrase: pass } })
      if (r.ok) setPreview(r)
      else showMsg(t('import.parseFailed', { error: locErr(r.error) }))
    } catch (e) { showMsg(t('import.readFileFailed', { error: String(e?.message || e) })) }
    setBusy(false)
  }
  // 跨机同步入口：从备份目录里挑一份自家备份文件（目录通常指到同步盘）
  const loadDir = async () => {
    const r = await api('/sync/files')
    if (!r.ok) {
      setDirFiles([]); setDirInfo(r.dirInfo || null); setDirPath(r.dirInfo?.dir || '')
      setDirTotal(0); setDirTruncated(false)
      showMsg(t('import.syncDirFailed', { error: syncDirErrText(r.error) }))
      return
    }
    setDirInfo(r.dirInfo || null)
    setDirFiles(Array.isArray(r.files) ? r.files : [])
    setDirPath(r.dirInfo?.dir || '')
    setDirTotal(Number(r.total) || 0)
    setDirTruncated(r.truncated === true)
    if (!(Array.isArray(r.files) && r.files.length)) showMsg(t('import.dirEmpty'))
  }
  const pickDir = async (name) => {
    if (!name) return
    setBusy(true); setMsg(''); setMsgErr(false); setPreview(null); setPayload(''); setFileName('')
    setSrc({ kind: 'dir', name })
    const r = await api('/sync/preview', { method: 'POST', body: { file: name, mode, passphrase: pass } })
    if (r.ok) setPreview(r)
    else showMsg(t('import.parseFailed', { error: locErr(r.error) }))
    setBusy(false)
  }
  const reqBody = (extra) => (src.kind === 'dir' ? { file: src.name, ...extra } : { payload, ...extra })
  const shortName = (name, max = 28) => {
    const s = String(name || '')
    if (s.length <= max) return s
    const ext = (s.match(/\.[A-Za-z0-9]+$/) || [''])[0]
    return s.slice(0, Math.max(8, max - ext.length - 1)) + '…' + ext
  }
  const pickedDirFile = src.kind === 'dir' ? dirFiles.find((f) => f.name === src.name) : null
  const rePreview = async (nextMode) => {
    setMode(nextMode); setPreview(null)
    if (!payload && src.kind !== 'dir') return
    const r = src.kind === 'dir'
      ? await api('/sync/preview', { method: 'POST', body: { file: src.name, mode: nextMode, passphrase: pass } })
      : await api('/import/preview', { method: 'POST', body: reqBody({ mode: nextMode, passphrase: pass }) })
    if (r.ok) setPreview(r); else showMsg(t('import.parseFailed', { error: localizeServerError(r.error || '', lang) }))
  }
  const run = async () => {
    if (mode === 'replace' && confirmText !== 'REPLACE') { showMsg(t('import.needReplace')); return }
    setBusy(true); setMsg(''); setMsgErr(false)
    const r = await api('/import', { method: 'POST', body: reqBody({ mode, confirm: confirmText, passphrase: pass }) })
    setBusy(false)
    if (r.ok) {
      showMsg(t('import.done', { created: formatNumber(r.created, lang), skipped: formatNumber(r.skipped, lang), merged: formatNumber(r.merged, lang), personas: formatNumber(r.personas, lang), wiped: r.wiped ? t('import.wiped', { n: formatNumber(r.wiped, lang) }) : '' }), false)
      setPreview(null); setPayload(''); setFileName(''); setConfirmText(''); setSrc({ kind: 'local', name: '' })
      onDone?.()
    } else showMsg(t('import.failed', { error: locErr(r.error) }))
  }

  return (
    <div className="ml-field ml-import">
      <span>{t('import.title')}</span>
      <div className="ml-import-row">
        <input type="file" accept=".json,application/json" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
        {fileName && <span className="ml-dim">{fileName}</span>}
      </div>
      <div className="ml-import-row">
        <button onClick={loadDir}>{t('import.fromDir')}</button>
        {dirFiles.length > 0 && (
          <select value={src.kind === 'dir' ? src.name : ''} onChange={(e) => pickDir(e.target.value)}>
            <option value="">{t('import.pickFile')}</option>
            {dirFiles.map((f) => (
              <option key={f.name} value={f.name}>{shortName(f.name)}</option>
            ))}
          </select>
        )}
        {dirPath && <span className="ml-dim" title={t('import.dirLabel', { path: dirPath })}>{t('import.dirLabel', { path: dirPath })}</span>}
      </div>
      <div className="ml-import-row">
        <button type="button" onClick={runAutoImport} disabled={!autoImportEnabled || autoImportBusy} title={!autoImportEnabled ? t('import.autoImportDisabled') : ''}>
          {autoImportBusy ? t('import.autoImportRunning') : t('import.autoImportBtn')}
        </button>
        {!autoImportEnabled && <small>{t('import.autoImportDisabled')}</small>}
      </div>
      {autoImportRes && autoImportRes.ok && autoImportRes.imported === true && (
        <small className="ml-note-ok">{t('import.autoImportDone', {
          created: formatNumber(autoImportRes.result?.created || 0, lang),
          updated: formatNumber(autoImportRes.result?.updated || 0, lang),
          skipped: formatNumber(autoImportRes.result?.skipped || 0, lang),
          personas: formatNumber(autoImportRes.result?.personas || 0, lang),
        })}</small>
      )}
      {autoImportRes && autoImportRes.ok && autoImportRes.imported === false && (
        <small>{t('import.autoImportNoChanges')}</small>
      )}
      {autoImportRes && !autoImportRes.ok && (
        <div className="ml-import-conflict-list" role="alert">
          {autoImportRes.code === 'sync-conflict' ? t('import.autoImportConflict') : t('import.autoImportFailed', { error: locErr(autoImportRes.error) })}
        </div>
      )}
      {dirInfo && (!dirInfo.ok || dirInfo.fallback) && !msg && (
        <div className="ml-import-sync-meta">
          <span className="ml-note-err" role="alert">{t('import.syncDirFailed', { error: syncDirErrText(dirInfo.error) })}</span>
        </div>
      )}
      {dirTruncated && dirTotal > dirFiles.length && (
        <small>{t('import.syncTruncated', { total: formatNumber(dirTotal, lang) })}</small>
      )}
      {pickedDirFile && (
        <div className="ml-import-sync-meta" title={pickedDirFile.name}>
          <span>{pickedDirFile.name}</span>
          <span>{new Date(pickedDirFile.mtime).toLocaleString(intlLocale(lang))}</span>
          <span>{formatNumber(Math.round(pickedDirFile.size / 1024), lang)}KB</span>
          <span>{pickedDirFile.encrypted ? t('import.syncEncrypted') : t('import.syncPlain')}</span>
          {pickedDirFile.format ? <span>{pickedDirFile.format}</span> : null}
          {fmtStamp(pickedDirFile.exportedAt, lang) ? <span>{fmtStamp(pickedDirFile.exportedAt, lang)}</span> : null}
          {pickedDirFile.readable === false && <span className="ml-note-err" role="alert">{t('import.syncUnreadable')}</span>}
        </div>
      )}
      <div className="ml-import-row">
        <input type="password" placeholder={t('import.passPlaceholder')} value={pass} autoComplete="off"
          onChange={(e) => setPass(e.target.value)} onBlur={() => { if (payload || src.kind === 'dir') rePreview(mode) }} />
      </div>
      <div className="ml-import-row">
        <select value={mode} onChange={(e) => rePreview(e.target.value)}>
          <option value="skip">{t('import.modeSkip')}</option>
          <option value="merge">{t('import.modeMerge')}</option>
          <option value="new">{t('import.modeNew')}</option>
          <option value="replace">{t('import.modeReplace')}</option>
        </select>
      </div>
      {src.kind === 'dir' && preview && (
        <small>{t('import.syncPreviewNote')}</small>
      )}
      {preview && ((preview.conflictList && preview.conflictList.length) || preview.deleteConflict > 0) && (
        <div className="ml-import-conflict-list" role="status">
          <b>{t('import.conflictListTitle')}</b>
          <ul>
            {(preview.conflictList || []).slice(0, 20).map((it, idx) => (
              <li key={(it.id || 0) + '-' + idx}>
                {t('import.conflictItem', { id: '#' + (it.id ?? ''), title: it.title || '—', reason: conflictReasonText(it.reason) })}
              </li>
            ))}
          </ul>
          {((preview.conflictList || []).length > 20) && <small>{t('import.conflictMore', { n: formatNumber((preview.conflictList.length - 20), lang) })}</small>}
          {preview.deleteConflict > 0 && !(preview.conflictList || []).some((it) => it.reason === 'delete-conflict') && (
            <small>{conflictReasonText('delete-conflict')} × {formatNumber(preview.deleteConflict, lang)}</small>
          )}
        </div>
      )}
      {preview && (
        <div className="ml-import-preview">
          <div>{t('import.previewSummary', { total: formatNumber(preview.total, lang), create: formatNumber(preview.create, lang), skip: formatNumber(preview.skip, lang), merge: formatNumber(preview.merge, lang) })}
            {preview.update ? t('import.previewUpdate', { n: formatNumber(preview.update, lang) }) : null}
            {preview.deleted ? t('import.previewDeleted', { n: formatNumber(preview.deleted, lang) }) : ''}
            {preview.conflict ? t('import.previewConflict', { n: formatNumber(preview.conflict, lang) }) : ''}
            {preview.sameSource === false && preview.total ? t('import.previewDiffSource') : ''}
            {preview.personaTotal ? t('import.previewPersona', { new: formatNumber(preview.personaNew, lang), total: formatNumber(preview.personaTotal, lang) }) : ''}
            {preview.encrypted ? t('import.previewDecrypted') : ''}</div>
          <div className="ml-dim">
            {Object.entries(preview.byKind || {}).map(([k, n]) => `${t(KIND_LABEL[k] || k)} ${formatNumber(n, lang)}`).join(' · ')}
          </div>
          {(preview.issues || []).length > 0 && <div className="ml-dim">{t('import.previewIssues', { issues: preview.issues.map((x) => localizeServerError(x, lang)).join(lang === 'en' ? '; ' : '；') })}</div>}
          {mode === 'replace' && (
            <div className="ml-import-row">
              <input placeholder={t('import.confirmReplacePlaceholder')} value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            </div>
          )}
          <div className="ml-import-row">
            <button className={mode === 'replace' ? 'ml-danger' : 'ml-primary'} disabled={busy} onClick={run}>
              {busy ? t('import.importing') : mode === 'replace' ? t('import.replaceImport') : t('import.runImport')}
            </button>
          </div>
        </div>
      )}
      {msg && <small className={msgErr ? 'ml-note-err' : 'ml-note-ok'}>{msg}</small>}
      <small>{t('import.footdesc1')}<br />
        {t('import.footdesc2Before')}<b>{t('import.footdesc2Bold')}</b>{t('import.footdesc2After')}</small>
    </div>
  )
}

// ---------- 侧栏入口（弹窗） ----------
// 按钮样式对齐 memory-eternal 的 footer 模式：footerActions 是纵向 wrap 容器，
// 必须 :has() 把容器撑成整行，否则按钮被裁成一条缝（lesson from me-footer issue #2）。
function SidebarButton({ locale }) {
  const [hostLanguage, setHostLanguage] = useState(() => readHostLanguage(locale))
  const [preference, setPreference] = useState('auto')
  useEffect(() => {
    setHostLanguage(readHostLanguage(locale))
    if (!locale || typeof locale.subscribe !== 'function') return
    let off = null
    try { off = locale.subscribe(() => setHostLanguage(readHostLanguage(locale))) } catch { off = null }
    return () => { try { if (typeof off === 'function') off() } catch { /* 宿主已卸载 */ } }
  }, [locale])
  useEffect(() => {
    let alive = true
    api('/config').then((d) => {
      if (!alive || !d?.ok) return
      setPreference(normalizeLanguagePreference(d.settings?.uiLang))
    }).catch(() => {})
    const onLang = (e) => { if (e?.detail?.preference) setPreference(normalizeLanguagePreference(e.detail.preference)) }
    window.addEventListener('ml-language-change', onLang)
    return () => { alive = false; window.removeEventListener('ml-language-change', onLang) }
  }, [])
  const lang = resolveEffectiveLanguage(preference, hostLanguage)
  const t = (key, vars) => translate(lang, key, vars)
  activeUiLanguage = lang
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <button className="ml-footer-btn" title={t('brand.footerTitle')} onClick={() => setOpen(true)}>
        <span className="ml-footer-ico">🧠</span>
        <span className="ml-footer-label">{t('brand.memory')}</span>
      </button>
      {open && createPortal(
        <div className="ml-modal-mask" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
          <div className="ml-modal" role="dialog" aria-modal="true" aria-label={t('brand.modalTitle')} data-windows-titlebar>
            <div className="ml-modal-head">
              <span>{t('brand.footerTitle')}</span>
              <button autoFocus aria-label={t('sidebar.modalCloseAria')} onClick={() => setOpen(false)}>×</button>
            </div>
            <div className="ml-modal-body"><App locale={locale} /></div>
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
  let localeService = ctx.locale || null
  if (!localeService && typeof ctx.get === 'function') {
    try { localeService = ctx.get('locale') || null } catch { localeService = null }
  }
  activeUiLanguage = resolveEffectiveLanguage('auto', readHostLanguage(localeService))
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
      label: () => translate(activeUiLanguage, 'brand.memory'), locale: PLUGIN_ID, inject: () => ({}),
    }, () => <App locale={localeService} />),
  ), PLUGIN_ID + ': settings section')

  ctx.effect(() => ctx.slots.inject('sidebar.footer.action', () =>
    ctx.slots.register({
      name: 'sidebar.footer.action', id: PLUGIN_ID + ':footer', order: 101,
      label: () => translate(activeUiLanguage, 'brand.memory'), locale: PLUGIN_ID, inject: () => ({}),
    }, () => <SidebarButton locale={localeService} />),
  ), PLUGIN_ID + ': sidebar entry')
}
