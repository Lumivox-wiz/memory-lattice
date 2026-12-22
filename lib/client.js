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

// src/i18n.js
var DEFAULT_LANGUAGE = "zh-CN";
var LANGUAGE_OPTIONS = [
  { value: "auto", labelKey: "language.auto" },
  { value: "zh-CN", labelKey: "language.zhCN" },
  { value: "en", labelKey: "language.en" }
];
var MESSAGES = {
  "zh-CN": {
    "brand.title": "\u5FC6\u67A2 \xB7 Memory Lattice",
    "brand.footerTitle": "\u5FC6\u67A2 \xB7 \u8BB0\u5FC6\u5E93",
    "brand.memory": "\u5FC6\u67A2\u8BB0\u5FC6",
    "brand.modalTitle": "\u5FC6\u67A2\u8BB0\u5FC6\u5E93",
    "nav.ariaLabel": "\u5FC6\u67A2\u9875\u9762",
    "tab.overview": "\u6982\u89C8",
    "tab.list": "\u8BB0\u5FC6",
    "tab.review": "\u5BA1\u6838",
    "tab.persona": "\u4EBA\u683C",
    "tab.graph": "\u4E91\u56FE",
    "tab.config": "\u914D\u7F6E",
    "tab.recycle": "\u56DE\u6536\u7AD9",
    "tab.about": "\u5173\u4E8E",
    "common.retry": "\u91CD\u8BD5",
    "common.close": "\u5173\u95ED",
    "common.delete": "\u5220\u9664",
    "common.restore": "\u6062\u590D",
    "common.purge": "\u5F7B\u5E95\u5220\u9664",
    "common.approve": "\u901A\u8FC7",
    "common.reject": "\u9A73\u56DE",
    "common.reinforce": "\u5F3A\u5316",
    "common.sleep": "\u6C89\u7761",
    "common.awaken": "\u5524\u9192",
    "common.refresh": "\u5237\u65B0",
    "common.collapse": "\u6536\u8D77",
    "common.loadMore": "\u52A0\u8F7D\u66F4\u591A",
    "common.clearFilters": "\u6E05\u9664\u7B5B\u9009",
    "common.add": "\u6DFB\u52A0",
    "common.dash": "\u2014",
    "common.unknownError": "\u672A\u77E5\u9519\u8BEF",
    "common.unknownReason": "\u672A\u77E5\u539F\u56E0",
    "common.unknownSource": "\u672A\u77E5\u6765\u6E90",
    "common.versionUnknown": "\u7248\u672C\u672A\u77E5",
    "common.timeUnknown": "\u65F6\u95F4\u672A\u77E5",
    "common.noSummary": "\uFF08\u65E0\u6458\u8981\uFF09",
    "prefs.title": "\u5E38\u89C4\u504F\u597D",
    "language.label": "\u754C\u9762\u8BED\u8A00",
    "language.auto": "\u8DDF\u968F DSH \u5BBF\u4E3B\u8BED\u8A00",
    "language.zhCN": "\u7B80\u4F53\u4E2D\u6587",
    "language.en": "English",
    "language.hint": "\u300C\u8DDF\u968F DSH \u5BBF\u4E3B\u8BED\u8A00\u300D\u4F1A\u4F7F\u7528\u5BBF\u4E3B\u5F53\u524D\u754C\u9762\u8BED\u8A00\uFF0C\u65E0\u6CD5\u8BC6\u522B\u65F6\u56DE\u9000\u7B80\u4F53\u4E2D\u6587\uFF1B\u5207\u6362\u7ACB\u5373\u751F\u6548\u5E76\u81EA\u52A8\u4FDD\u5B58\u3002",
    "language.current": "\u5F53\u524D\u751F\u6548\uFF1A{language}",
    "language.saved": "\u754C\u9762\u8BED\u8A00\u5DF2\u5207\u6362",
    "language.saveFailed": "\u8BED\u8A00\u504F\u597D\u4FDD\u5B58\u5931\u8D25\uFF1A",
    "kind.knowledge": "\u77E5\u8BC6",
    "kind.decision": "\u51B3\u7B56",
    "kind.mistake": "\u8E29\u5751",
    "kind.preference": "\u504F\u597D",
    "kind.goal": "\u76EE\u6807",
    "kind.trait": "\u7279\u8D28",
    "kind.event": "\u4E8B\u4EF6",
    "kind.fact": "\u4E8B\u5B9E",
    "status.active": "\u751F\u6548",
    "status.pending": "\u5F85\u5BA1",
    "status.sleeping": "\u6C89\u7761",
    "status.rejected": "\u5DF2\u9A73\u56DE",
    "status.deleted": "\u56DE\u6536\u7AD9",
    "status.restore": "\u6062\u590D",
    "layer.ltm": "\u957F\u671F",
    "layer.stm": "\u77ED\u671F",
    "source.manual": "\u4EBA\u5DE5\u624B\u5199",
    "source.agent": "\u52A9\u624B\u5199\u5165",
    "source.auto": "\u81EA\u52A8\u6355\u83B7",
    "source.auto-fallback": "\u81EA\u52A8\u6355\u83B7\xB7\u964D\u7EA7",
    "source.promotion": "\u77ED\u671F\u664B\u5347",
    "source.migration": "\u65E7\u5E93\u8FC1\u79FB",
    "source.import": "\u5BFC\u5165",
    "trigger.manual": "\u624B\u52A8\u5408\u6210",
    "trigger.scheduled": "\u5B9A\u65F6\u5408\u6210",
    "trigger.auto": "\u81EA\u52A8\u5408\u6210",
    "trigger.import": "\u5BFC\u5165",
    "trigger.live-aggregate": "\u5B9E\u65F6\u805A\u5408",
    "trigger.exclusion-refresh": "\u5DF2\u6309\u6392\u9664\u91CD\u805A\u5408\uFF0C\u7B49\u5F85\u4E0B\u6B21\u5408\u6210",
    "trigger.scheduled-fallback": "\u5B9A\u65F6\u5408\u6210\uFF08\u964D\u7EA7\uFF1ALLM \u5931\u8D25\uFF09",
    "trigger.manual-fallback": "\u624B\u52A8\u5408\u6210\uFF08\u964D\u7EA7\uFF1ALLM \u5931\u8D25\uFF09",
    "sort.updated_desc": "\u6700\u8FD1\u66F4\u65B0",
    "sort.created_desc": "\u6700\u65B0\u521B\u5EFA",
    "sort.created_asc": "\u6700\u65E9\u521B\u5EFA\uFF08\u7B49\u5F85\u6700\u4E45\uFF09",
    "sort.updated_asc": "\u6700\u65E9\u66F4\u65B0",
    "sort.strength_desc": "\u5F3A\u5EA6\u7531\u9AD8\u5230\u4F4E",
    "sort.strength_asc": "\u5F3A\u5EA6\u7531\u4F4E\u5230\u9AD8",
    "node.aria": "\u8282\u70B9 #{id} \u4FE1\u606F",
    "node.closeAria": "\u5173\u95ED\u4FE1\u606F\u5361",
    "node.strength": "\u5F3A\u5EA6",
    "node.strengthAria": "\u5F3A\u5EA6 {value}",
    "node.created": "\u521B\u5EFA {date}",
    "node.links": "\u5173\u8054 {n} \u6761",
    "curve.emptyTitle": "\u8FD8\u6CA1\u6709\u53EF\u753B\u7684\u9057\u5FD8\u66F2\u7EBF",
    "curve.emptyDesc": "\u957F\u671F\u8BB0\u5FC6\u79EF\u7D2F\u540E\uFF0C\u8FD9\u91CC\u4F1A\u6309\u521B\u5EFA\u5468\u663E\u793A\u8FD1 30 \u5929\u7684\u5B9E\u9645\u5E73\u5747\u5F3A\u5EA6\u3002",
    "curve.legendActual": "\u5B9E\u9645\u5E73\u5747\u5F3A\u5EA6",
    "curve.legendTheory": "\u7406\u8BBA\u4FDD\u7559\u7387\uFF08\u540C\u8F74\u6309\u6700\u5927\u5F3A\u5EA6\u7F29\u653E\uFF09",
    "curve.aria": "\u9057\u5FD8\u66F2\u7EBF\uFF1A\u5B9E\u9645\u5E73\u5747\u5F3A\u5EA6\u4E0E\u7406\u8BBA\u4FDD\u7559\u7387",
    "curve.weeksAgo": "{n}\u5468\u524D",
    "strength.high": "\u5F3A",
    "strength.mid": "\u4E2D",
    "strength.low": "\u5F31",
    "strength.aria": "\u957F\u671F\u8BB0\u5FC6\u5F3A\u5EA6\u5206\u5E03\uFF1A\u5F3A {high} \u6761\uFF0C\u4E2D {mid} \u6761\uFF0C\u5F31 {low} \u6761",
    "card.collapse": "\u6536\u8D77\u5185\u5BB9",
    "card.expand": "\u5C55\u5F00\u5185\u5BB9",
    "card.strength": "\u5F3A\u5EA6 {value}",
    "card.shortTerm": "\u77ED\u671F",
    "card.quickApproveAria": "\u5FEB\u6377\u901A\u8FC7 #{id}",
    "card.quickApproveTitle": "\u901A\u8FC7\u8FD9\u6761\u5F85\u5BA1\u8BB0\u5FC6",
    "card.quickRejectAria": "\u5FEB\u6377\u9A73\u56DE #{id}",
    "card.quickRejectTitle": "\u9A73\u56DE\u8FD9\u6761\u5F85\u5BA1\u8BB0\u5FC6",
    "card.confirmDelete": "\u79FB\u5230\u56DE\u6536\u7AD9\uFF1F\u5220\u9664\u540E\u4ECD\u53EF\u5728\u300C\u56DE\u6536\u7AD9\u300D\u91CC\u6062\u590D\u3002",
    "card.confirmPurge": "\u5F7B\u5E95\u5220\u9664\u8FD9\u6761\u8BB0\u5FC6\uFF1F\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\u3002",
    "card.confirmPurgeAll": "\u5F7B\u5E95\u5220\u9664\u56DE\u6536\u7AD9\u91CC\u7684\u5168\u90E8\u8BB0\u5FC6\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002",
    "card.reviewed": "\u590D\u4E60 {n} \u6B21",
    "card.hits": "\u547D\u4E2D {n} \u6B21",
    "card.deletedAt": "\u5220\u9664\u4E8E {time}",
    "action.approve": "\u901A\u8FC7",
    "action.reject": "\u9A73\u56DE",
    "action.reinforce": "\u5F3A\u5316",
    "action.sleep": "\u6C89\u7761",
    "action.awaken": "\u5524\u9192",
    "action.delete": "\u5220\u9664",
    "action.restore": "\u6062\u590D",
    "action.done": "#{id} {status}\u5B8C\u6210",
    "action.reinforced": "#{id} \u5DF2\u5F3A\u5316",
    "action.reinforceFailed": "\u5F3A\u5316\u5931\u8D25\uFF1A{error}",
    "action.purged": "#{id} \u5DF2\u5F7B\u5E95\u5220\u9664",
    "action.purgeFailed": "\u5F7B\u5E95\u5220\u9664\u5931\u8D25\uFF1A{error}",
    "action.trashCleared": "\u5DF2\u6E05\u7A7A\u56DE\u6536\u7AD9\uFF08{n} \u6761\uFF09",
    "action.trashClearFailed": "\u6E05\u7A7A\u56DE\u6536\u7AD9\u5931\u8D25\uFF1A{error}",
    "error.unknown": "\u672A\u77E5\u9519\u8BEF",
    "error.network": "\u65E0\u6CD5\u8FDE\u63A5\u672C\u5730\u670D\u52A1\uFF08{detail}\uFF09",
    "error.networkDetail": "\u7F51\u7EDC\u9519\u8BEF",
    "error.opFailed": "\u64CD\u4F5C\u5931\u8D25\uFF1A{error}",
    "error.patrolFailed": "\u5931\u8D25\uFF1A{error}",
    "error.saveFailed": "\u4FDD\u5B58\u5931\u8D25\uFF1A{error}",
    "error.saveFailedPlain": "\u4FDD\u5B58\u5931\u8D25",
    "error.connFailed": "\u8FDE\u63A5\u8BB0\u5FC6\u5E93\u5931\u8D25\uFF1A{error}\u3002\u8FD9\u4E0D\u4EE3\u8868\u8BB0\u5FC6\u4E3A\u7A7A \u2014\u2014 \u6570\u636E\u8FD8\u5728\uFF0C\u53EA\u662F\u9762\u677F\u6CA1\u8FDE\u4E0A\u672C\u5730\u670D\u52A1\uFF1B\u8BF7\u91CD\u542F DSH \u540E\u91CD\u8BD5\u3002",
    "error.paneFailed": "\u5F53\u524D\u9875\u52A0\u8F7D\u5931\u8D25\uFF1A{error}\u3002\u6570\u636E\u8FD8\u5728\uFF0C\u53EF\u91CD\u8BD5\u3002",
    "error.sweepFailed": "\u6E05\u626B\u5931\u8D25\uFF1A{error}",
    "error.synthFailed": "\u5408\u6210\u5931\u8D25\uFF1A{error}",
    "error.snapshotFailed": "\u6253\u5F00\u5FEB\u7167\u5931\u8D25\uFF1A{error}",
    "toast.saved": "\u914D\u7F6E\u5DF2\u4FDD\u5B58",
    "toast.patrolDone": "\u591C\u5DE1\u5B8C\u6210\uFF1A{summary}",
    "toast.patrolFail": "\u591C\u5DE1\u5931\u8D25",
    "toast.patrolHandled": "\u5DF2\u5904\u7406",
    "toast.sweepDone": "\u6E05\u626B\u5B8C\u6210\uFF1A\u8870\u51CF {decayed} \xB7 \u6C89\u7761 {slept} \xB7 \u664B\u5347 {promoted} \xB7 \u6DD8\u6C70 {expired}",
    "toast.synthStart": "\u6B63\u5728\u5408\u6210\u4EBA\u683C\u753B\u50CF\u2026",
    "toast.synthDone": "\u753B\u50CF v{id} \u5DF2\u751F\u6210\uFF08{mode}\uFF09{note}",
    "toast.synthModeLlm": "\u6A21\u578B\u5408\u6210",
    "toast.synthDegraded": "LLM \u5408\u6210\u5931\u8D25\uFF0C\u5DF2\u56DE\u9000\u672C\u5730\u805A\u5408\uFF08\u964D\u7EA7\uFF09\uFF0C\u7B49\u5F85\u4E0B\u6B21\u91CD\u8BD5",
    "toast.synthModeFallback": "\u672C\u5730\u805A\u5408\u515C\u5E95",
    "toast.kept": "\u5DF2\u4FDD\u7559",
    "toast.ignored": "\u5DF2\u5FFD\u7565",
    "toast.markedDone": "\u5DF2\u6807\u8BB0\u5B8C\u6210",
    "toast.excluded": "\u5DF2\u4ECE\u753B\u50CF\u6392\u9664",
    "toast.restored": "\u5DF2\u6062\u590D",
    "overview.title": "\u6982\u89C8",
    "overview.subtitle": "\u8BB0\u5FC6\u5065\u5EB7\u3001\u591C\u5DE1\u961F\u5217\u4E0E\u4ECA\u65E5\u5DE5\u4F5C\u8BB0\u5FC6",
    "stats.ltmTitle": "\u67E5\u770B\u957F\u671F\u8BB0\u5FC6",
    "stats.ltmLabel": "\u957F\u671F\u8BB0\u5FC6",
    "stats.stmTitle": "\u67E5\u770B\u77ED\u671F\u8BB0\u5FC6",
    "stats.stmLabel": "\u77ED\u671F\u8BB0\u5FC6",
    "stats.pendingTitle": "\u53BB\u5BA1\u6838\u4E2D\u5FC3",
    "stats.pendingLabel": "\u5F85\u5BA1\u6838",
    "stats.pendingMeta": "\u53BB\u5BA1\u6838\u4E2D\u5FC3",
    "stats.dueTitle": "\u5230\u671F\u9700\u590D\u4E60\u7684\u957F\u671F\u8BB0\u5FC6\u6570\u91CF",
    "stats.dueLabel": "\u5F85\u590D\u4E60\uFF08\u5230\u671F\uFF09",
    "stats.dueMeta": "\u5230\u671F\u9700\u590D\u4E60",
    "stats.sleepingTitle": "\u67E5\u770B\u6C89\u7761\u8BB0\u5FC6",
    "stats.sleepingLabel": "\u6C89\u7761\u4E2D",
    "stats.viewList": "\u67E5\u770B\u5217\u8868",
    "health.title": "\u8BB0\u5FC6\u5F3A\u5EA6\u5206\u5E03\uFF08\u957F\u671F\uFF09",
    "health.sweepNow": "\u7ACB\u5373\u6E05\u626B",
    "curvePanel.title": "\u9057\u5FD8\u66F2\u7EBF\uFF08\u8FD1 30 \u5929\u5B9E\u9645\u5F3A\u5EA6\uFF09",
    "curvePanel.sub": "\u6309\u521B\u5EFA\u5468 \xB7 \u6700\u591A\u663E\u793A 5 \u5468",
    "patrol.titleWithDay": "\u591C\u5DE1 \xB7 {day}",
    "patrol.noReport": "\u8FD8\u6CA1\u6709\u62A5\u544A",
    "patrol.viewReport": "\u67E5\u770B\u62A5\u544A",
    "patrol.hideReport": "\u6536\u8D77",
    "patrol.processQueue": "\u5904\u7406\u961F\u5217",
    "patrol.hideQueue": "\u6536\u8D77\u961F\u5217",
    "patrol.runNow": "\u7ACB\u5373\u591C\u5DE1",
    "patrol.emptyHint": "\u6BCF\u5929 18 \u70B9\u540E\u81EA\u52A8\u751F\u6210\uFF08\u4E5F\u53EF\u4EE5\u70B9\u300C\u7ACB\u5373\u591C\u5DE1\u300D\uFF09",
    "patrol.queueTitle": "\u591C\u5DE1\u961F\u5217 \xB7 \u53EF\u76F4\u63A5\u5904\u7406",
    "patrol.queueTruncated": "\uFF08\u53EA\u626B\u6700\u8FD1 {n} \u6761\uFF09",
    "patrol.queueEmpty": "\u961F\u5217\u662F\u7A7A\u7684 \u2713",
    "patrol.neverHit": "\u4E45\u672A\u547D\u4E2D\uFF08{n}\uFF09\xB7 \u6CA1\u88AB\u7528\u8FC7\u7684\u8BB0\u5FC6",
    "patrol.keepStrengthen": "\u7559\u7528\xB7\u5F3A\u5316",
    "patrol.dups": "\u7591\u4F3C\u91CD\u590D\uFF08{n} \u5BF9\uFF09\xB7 \u9009\u4E00\u6761\u4FDD\u7559\uFF0C\u53E6\u4E00\u6761\u5F52\u6863",
    "patrol.keepA": "\u4FDD\u7559 A",
    "patrol.keepB": "\u4FDD\u7559 B",
    "patrol.conflicts": "\u77DB\u76FE\u5019\u9009\uFF08{n} \u5BF9\uFF09\xB7 \u53E3\u5F84\u76F8\u53CD\uFF0C\u9009\u4E00\u6761\u7559\u4E0B",
    "patrol.deleteB": "\u5220 B",
    "patrol.deleteA": "\u5220 A",
    "patrol.sleepBoth": "\u90FD\u5148\u7761",
    "patrol.fading": "\u5C06\u88AB\u9057\u5FD8\uFF08{n}\uFF09\xB7 \u5F3A\u5EA6\u4F4E\uFF0C\u5FEB\u8981\u6C89\u7761",
    "patrol.letSleep": "\u4EFB\u5B83\u7761",
    "patrol.unclassified": "\u672A\u5F52\u7C7B\uFF08{n}\uFF09\xB7 \u8865\u4E2A\u6807\u7B7E\u5C31\u80FD\u8FDB\u4E91\u56FE",
    "patrol.tagPlaceholder": "\u8F93\u5165\u6807\u7B7E\u540E\u56DE\u8F66",
    "patrol.tagAria": "\u7ED9 #{id} \u6DFB\u52A0\u6807\u7B7E",
    "schedule.title": "\u8C03\u5EA6\u5065\u5EB7",
    "schedule.refresh": "\u5237\u65B0",
    "schedule.loading": "\u6B63\u5728\u8BFB\u53D6\u8C03\u5EA6\u72B6\u6001\u2026",
    "schedule.unavailable": "\u8C03\u5EA6\u72B6\u6001\u6682\u4E0D\u53EF\u7528\uFF1A{error}",
    "schedule.patrol": "\u591C\u5DE1",
    "schedule.backup": "\u81EA\u52A8\u5907\u4EFD",
    "schedule.persona": "\u4EBA\u683C",
    "schedule.enabled": "\u5DF2\u542F\u7528",
    "schedule.disabled": "\u5DF2\u505C\u7528",
    "schedule.overdue": "\u5DF2\u5230\u671F\uFF08\u53EF\u80FD\u56E0\u5BBF\u4E3B\u5173\u95ED\u5EF6\u8FDF\uFF09",
    "schedule.lastAt": "\u4E0A\u6B21\uFF1A{time}",
    "schedule.nextAt": "\u4E0B\u6B21\u9884\u8BA1\uFF1A{time}",
    "schedule.lastDay": "\u4E0A\u6B21\u65E5\u671F\uFF1A{day}",
    "schedule.never": "\u6682\u65E0\u8BB0\u5F55",
    "schedule.intervalHours": "\u6BCF {hours} \u5C0F\u65F6",
    "schedule.patrolHour": "\u6BCF\u5929 {hour} \u70B9\u540E",
    "schedule.checkedAt": "\u68C0\u67E5\u4E8E {time}",
    "working.title": "\u5F85\u529E / \u627F\u8BFA\uFF08\u5DE5\u4F5C\u8BB0\u5FC6\uFF09",
    "working.pendingCount": "{n} \u6761\u672A\u5B8C\u6210",
    "working.suggested": "\u5EFA\u8BAE",
    "working.promise": "\u627F\u8BFA",
    "working.todo": "\u5F85\u529E",
    "working.empty": "\u6682\u65E0\u5F85\u529E\u6216\u627F\u8BFA\u3002",
    "working.keep": "\u4FDD\u7559",
    "working.ignore": "\u5FFD\u7565",
    "working.complete": "\u5B8C\u6210",
    "list.title": "\u8BB0\u5FC6",
    "list.subtitle": "\u6D4F\u89C8\u3001\u68C0\u7D22\u3001\u7B5B\u9009\u4E0E\u590D\u4E60\u5168\u90E8\u8BB0\u5FC6",
    "list.searchPlaceholder": "\u641C\u7D22\u6807\u9898\u6216\u6B63\u6587\u2026",
    "list.searchAria": "\u641C\u7D22\u8BB0\u5FC6",
    "filter.layerAria": "\u6309\u5C42\u6B21\u7B5B\u9009",
    "filter.allLayers": "\u5168\u90E8\u5C42\u6B21",
    "filter.statusAria": "\u6309\u72B6\u6001\u7B5B\u9009",
    "filter.allStatuses": "\u5168\u90E8\uFF08\u975E\u56DE\u6536\u7AD9\uFF09",
    "filter.kindAria": "\u6309\u7C7B\u578B\u7B5B\u9009",
    "filter.allKinds": "\u5168\u90E8\u7C7B\u578B",
    "filter.sortAria": "\u6392\u5E8F\u65B9\u5F0F",
    "filter.sourceAria": "\u6309\u6765\u6E90\u7B5B\u9009",
    "filter.allSources": "\u5168\u90E8\u6765\u6E90",
    "filter.rangeAria": "\u6309\u63D0\u4EA4\u65F6\u95F4\u8303\u56F4\u7B5B\u9009",
    "filter.allTime": "\u5168\u90E8\u65F6\u95F4",
    "filter.today": "\u4ECA\u5929\u63D0\u4EA4",
    "filter.7d": "\u8FD1 7 \u5929",
    "filter.30d": "\u8FD1 30 \u5929",
    "filter.groupAria": "\u5217\u8868\u5206\u7EC4\u65B9\u5F0F",
    "filter.groupKind": "\u6309\u7C7B\u522B\u5206\u7EC4",
    "filter.groupNone": "\u4E0D\u5206\u7EC4\uFF08\u6309\u6392\u5E8F\u5E73\u94FA\uFF09",
    "list.query": "\u67E5\u8BE2",
    "list.count": "\u5171 {n} \u6761\u8BB0\u5FC6",
    "list.countFiltered": "\u7B5B\u9009\u540E {n} \u6761\u8BB0\u5FC6",
    "list.loading": "\u6B63\u5728\u8BFB\u53D6\u8BB0\u5FC6\u2026",
    "list.loadErrorTitle": "\u6682\u65F6\u8BFB\u4E0D\u5230\u8BB0\u5FC6\u5217\u8868",
    "list.loadErrorDesc": "\u672C\u5730\u670D\u52A1\u53EF\u80FD\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u4F7F\u7528\u4E0A\u65B9\u300C\u91CD\u8BD5\u300D\u3002",
    "list.emptyFilteredTitle": "\u6CA1\u6709\u5339\u914D\u7B5B\u9009\u6761\u4EF6\u7684\u8BB0\u5FC6",
    "list.emptyTitle": "\u8BB0\u5FC6\u5E93\u662F\u7A7A\u7684",
    "list.emptyFilteredDesc": "\u8BD5\u8BD5\u6E05\u7A7A\u5173\u952E\u8BCD\u6216\u653E\u5BBD\u7B5B\u9009\u6761\u4EF6\u3002",
    "list.emptyDesc": "\u53BB\u300C\u914D\u7F6E\u300D\u5F00\u542F\u81EA\u52A8\u6355\u83B7\uFF0C\u6216\u8BA9\u52A9\u624B\u901A\u8FC7 memory_write \u5199\u5165\u7B2C\u4E00\u6761\u8BB0\u5FC6\u3002",
    "list.goConfig": "\u53BB\u914D\u7F6E",
    "list.shown": "\u5DF2\u663E\u793A {shown} / \u5171 {total} \u6761",
    "recycle.title": "\u56DE\u6536\u7AD9",
    "recycle.subtitle": "\u5171 {n} \u6761\u5DF2\u5220\u9664\u8BB0\u5FC6",
    "recycle.subtitleEmpty": "\u5DF2\u5220\u9664\u8BB0\u5FC6\u6682\u5B58\u5904",
    "recycle.emptyBtn": "\u6E05\u7A7A\u56DE\u6536\u7AD9",
    "recycle.note": "\u56DE\u6536\u7AD9\u91CC\u7684\u8BB0\u5FC6\u8FD8\u6CA1\u88AB\u771F\u6B63\u5220\u6389 \u2014\u2014 \u70B9\u300C\u6062\u590D\u300D\u4F1A\u56DE\u5230\u5220\u9664\u524D\u7684\u72B6\u6001\uFF08\u6C89\u7761\u8FC7\u7684\u56DE\u6C89\u7761\uFF0C\u5426\u5219\u56DE\u751F\u6548\uFF09\uFF1B\u70B9\u300C\u5F7B\u5E95\u5220\u9664\u300D\u6216\u300C\u6E05\u7A7A\u56DE\u6536\u7AD9\u300D\u624D\u4F1A\u6C38\u4E45\u79FB\u9664\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",
    "recycle.emptyTitle": "\u56DE\u6536\u7AD9\u662F\u7A7A\u7684",
    "recycle.emptyDesc": "\u5220\u9664\u7684\u8BB0\u5FC6\u4F1A\u5148\u505C\u5728\u8FD9\u91CC\uFF0C\u53EF\u6062\u590D\u6216\u5F7B\u5E95\u5220\u9664\u3002",
    "recycle.shown": "\u5DF2\u663E\u793A {shown} / \u5171 {total} \u6761",
    "review.title": "\u5BA1\u6838\u4E2D\u5FC3",
    "review.subtitle": "\u957F\u671F\u8BB0\u5FC6\u5199\u5165\u4E0E\u664B\u5347\u90FD\u8981\u8FC7\u8FD9\u91CC\uFF1A\u901A\u8FC7 \u2192 \u751F\u6548\u53C2\u4E0E\u53EC\u56DE\uFF1B\u9A73\u56DE \u2192 \u8FDB\u5DF2\u9A73\u56DE\uFF08\u53EF\u91CD\u65B0\u63D0\u4EA4\uFF09",
    "review.searchPlaceholder": "\u641C\u7D22\u5F85\u5BA1\u6807\u9898\u6216\u6B63\u6587\u2026",
    "review.searchAria": "\u641C\u7D22\u5F85\u5BA1\u8BB0\u5FC6",
    "review.totalPending": "\u5171 {n} \u6761\u5F85\u5BA1",
    "review.totalPendingFiltered": "\u7B5B\u9009\u540E\u5171 {n} \u6761\u5F85\u5BA1",
    "review.expandGroup": "\u5C55\u5F00{kind}\u5F85\u5BA1\u8BB0\u5FC6",
    "review.collapseGroup": "\u6298\u53E0{kind}\u5F85\u5BA1\u8BB0\u5FC6",
    "review.countPending": "{n} \u6761\u5F85\u5BA1",
    "review.collapsedSuffix": " \xB7 \u5DF2\u6298\u53E0",
    "review.flatTitle": "\u6309\u5F53\u524D\u6392\u5E8F",
    "review.emptyFilteredTitle": "\u6CA1\u6709\u5339\u914D\u7B5B\u9009\u6761\u4EF6\u7684\u5F85\u5BA1\u8BB0\u5FC6",
    "review.emptyTitle": "\u5BA1\u6838\u961F\u5217\u662F\u7A7A\u7684",
    "review.emptyDesc": "\u65B0\u7684\u957F\u671F\u8BB0\u5FC6\u6216\u77ED\u671F\u664B\u5347\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\uFF1B\u901A\u8FC7\u540E\u624D\u4F1A\u53C2\u4E0E\u53EC\u56DE\u3002",
    "review.shown": "\u5DF2\u663E\u793A {shown} / \u5171 {total} \u6761\u5F85\u5BA1",
    "review.shownGroupedSuffix": "\uFF08\u5206\u7EC4\u8BA1\u6570\u4E3A\u5DF2\u52A0\u8F7D\u90E8\u5206\uFF09",
    "review.batchBar": "\u6279\u91CF\u64CD\u4F5C",
    "review.selectedCount": "\u5DF2\u9009 {n} \u6761",
    "review.selectAll": "\u5168\u9009\u5F53\u524D\u5F85\u5BA1",
    "review.clearSelection": "\u53D6\u6D88\u9009\u62E9",
    "review.batchApprove": "\u6279\u91CF\u6279\u51C6 ({n})",
    "review.batchReject": "\u6279\u91CF\u62D2\u7EDD ({n})",
    "review.batchConfirmApprove": "\u786E\u8BA4\u6279\u51C6\u9009\u4E2D\u7684 {n} \u6761\u5F85\u5BA1\u8BB0\u5FC6\uFF1F",
    "review.batchConfirmReject": "\u786E\u8BA4\u62D2\u7EDD\u9009\u4E2D\u7684 {n} \u6761\u5F85\u5BA1\u8BB0\u5FC6\uFF1F",
    "review.batchBusy": "\u6B63\u5728\u5904\u7406\u2026",
    "review.batchDone": "\u5DF2\u5904\u7406 {ok} \u6761\uFF0C\u5931\u8D25 {failed} \u6761",
    "review.batchFailedItem": "#{id} \u5931\u8D25\uFF1A{error}",
    "review.batchFailuresTitle": "\u90E8\u5206\u6761\u76EE\u5904\u7406\u5931\u8D25",
    "review.batchPartialKeep": "\u5931\u8D25\u6761\u76EE\u5DF2\u4FDD\u7559\u9009\u4E2D\uFF0C\u53EF\u91CD\u8BD5",
    "review.selectItemAria": "\u9009\u62E9\u5F85\u5BA1\u8BB0\u5FC6 #{id}",
    "review.selectAllAria": "\u5168\u9009\u5F53\u524D\u5F85\u5BA1\u8BB0\u5FC6",
    "review.summaryTitle": "\u5F85\u5BA1\u6458\u8981",
    "review.summarySources": "\u6765\u6E90\uFF1A{sources}",
    "review.sourceCount": "{source} {n}",
    "review.duplicatesTitle": "\u7591\u4F3C\u91CD\u590D",
    "review.duplicatesNone": "\u5F53\u524D\u5217\u8868\u672A\u53D1\u73B0\u540C\u540D\u7591\u4F3C\u91CD\u590D",
    "review.duplicatesGroup": "{title} \xD7 {n}",
    "review.shortcutHint": "\u5FEB\u6377\u952E\uFF1ACtrl/Cmd+A \u5168\u9009 \xB7 Ctrl/Cmd+Enter \u6279\u51C6\u6240\u9009 \xB7 Ctrl/Cmd+Shift+Enter \u62D2\u7EDD\u6240\u9009 \xB7 Esc \u53D6\u6D88\u9009\u62E9",
    "persona.title": "\u4EBA\u683C\u753B\u50CF",
    "persona.loadingTitle": "\u6B63\u5728\u8BFB\u53D6\u4EBA\u683C\u753B\u50CF\u2026",
    "persona.loadingDesc": "\u52A0\u8F7D\u5F53\u524D\u753B\u50CF\u3001\u8BC1\u636E\u4E0E\u5386\u53F2\u5FEB\u7167",
    "persona.errorTitle": "\u6682\u65F6\u8BFB\u4E0D\u5230\u4EBA\u683C\u753B\u50CF",
    "persona.emptyTitle": "\u8FD8\u6CA1\u6709\u753B\u50CF",
    "persona.errorDesc": "\u672C\u5730\u670D\u52A1\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u4F7F\u7528\u4E0A\u65B9\u300C\u91CD\u8BD5\u300D\u3002",
    "persona.emptyDesc": "\u7B49\u957F\u671F\u8BB0\u5FC6\u91CC\u51FA\u73B0\u7279\u8D28/\u504F\u597D/\u76EE\u6807\u7C7B\u5185\u5BB9\u540E\u5408\u6210\uFF0C\u6216\u70B9\u4E0B\u65B9\u6309\u94AE\u7ACB\u5373\u5408\u6210\u3002",
    "persona.synthesizeNow": "\u7ACB\u5373\u5408\u6210",
    "persona.currentSnapshot": "\u5F53\u524D\u5FEB\u7167 \xB7 {time}",
    "persona.liveAggregate": "\u5B9E\u65F6\u805A\u5408 \xB7 \u5C1A\u672A\u4FDD\u5B58\u5FEB\u7167",
    "persona.noCurrent": "\u6682\u65E0\u5F53\u524D\u753B\u50CF",
    "persona.historyCount": " \xB7 \u5386\u53F2 {n} \u7248",
    "persona.currentTitle": "\u5F53\u524D\u753B\u50CF",
    "persona.snapshotVersion": "\u5FEB\u7167\u7248\u672C",
    "persona.liveShort": "\u5B9E\u65F6\u805A\u5408",
    "persona.emptyCurrentDesc": "\u7B49\u957F\u671F\u8BB0\u5FC6\u91CC\u51FA\u73B0\u7279\u8D28/\u504F\u597D/\u76EE\u6807\u7C7B\u5185\u5BB9\u540E\uFF0C\u70B9\u300C\u7ACB\u5373\u5408\u6210\u300D\u751F\u6210\u7B2C\u4E00\u7248\u753B\u50CF\u3002",
    "persona.evidenceTitle": "\u753B\u50CF\u8BC1\u636E",
    "persona.evidenceInUse": "{n} \u6761\u5728\u7528",
    "persona.evidenceExcludedCount": " \xB7 {n} \u6761\u5DF2\u6392\u9664",
    "persona.evidenceStrength": "\u5F3A\u5EA6 {value}",
    "persona.evidenceExcludeBtn": "\u5426\u5B9A\u8FD9\u6761",
    "persona.evidenceEmptyTitle": "\u5F53\u524D\u6CA1\u6709\u53C2\u4E0E\u5408\u6210\u7684\u8BC1\u636E",
    "persona.evidenceEmptyDesc": "\u957F\u671F\u8BB0\u5FC6\u91CC\u51FA\u73B0\u7279\u8D28\u3001\u504F\u597D\u6216\u76EE\u6807\u7C7B\u5185\u5BB9\u540E\uFF0C\u4F1A\u81EA\u52A8\u5217\u5728\u8FD9\u91CC\u3002",
    "persona.excludedSummary": "\u5DF2\u6392\u9664\uFF08{n}\uFF09\xB7 \u4E0D\u53C2\u4E0E\u4E0B\u6B21\u5408\u6210",
    "persona.timelineTitle": "\u6210\u957F\u65F6\u95F4\u7EBF",
    "persona.timelineCount": "{n} \u7248\u5FEB\u7167",
    "persona.currentBadge": "\u5F53\u524D",
    "persona.materials": "\u7D20\u6750 {n} \u6761",
    "persona.materialsDot": " \xB7 \u7D20\u6750 {n} \u6761",
    "persona.emptyTimelineTitle": "\u8FD8\u6CA1\u6709\u5FEB\u7167\u5386\u53F2",
    "persona.emptyTimelineDesc": "\u70B9\u300C\u7ACB\u5373\u5408\u6210\u300D\u540E\uFF0C\u5F53\u524D\u753B\u50CF\u4F1A\u4FDD\u5B58\u4E3A\u7B2C\u4E00\u7248\u5FEB\u7167\uFF0C\u4E4B\u540E\u7684\u6BCF\u4E00\u6B21\u53D8\u5316\u90FD\u4F1A\u7559\u5728\u8FD9\u91CC\u3002",
    "persona.viewingTitle": "\u5386\u53F2\u5FEB\u7167 #{id}",
    "persona.diffTitle": "\u4E0E\u5F53\u524D\u7248\u672C\u7684\u5DEE\u5F02",
    "persona.diffAdded": "\u65B0\u589E {n} \u884C",
    "persona.diffRemoved": "\u6D88\u5931 {n} \u884C",
    "persona.diffSame": "\u4E0E\u5F53\u524D\u7248\u672C\u5185\u5BB9\u4E00\u81F4\u3002",
    "persona.diffMore": "\u4EC5\u663E\u793A\u524D 5 \u884C\u53D8\u5316\uFF08\u5171\u65B0\u589E {added} \xB7 \u6D88\u5931 {removed}\uFF09\u3002",
    "persona.evidenceChain": "\u8FD9\u7248\u753B\u50CF\u7684\u8BC1\u636E\u94FE\uFF08{n} \u6761\uFF09",
    "persona.evidenceMetaHits": "\u547D\u4E2D {hits} \xB7 \u786E\u8BA4 {confirmed} \u6B21",
    "persona.evidenceMetaReview": " \xB7 \u590D\u4E60\u4E8E {date}",
    "graph.title": "\u8BB0\u5FC6\u661F\u4E91",
    "graph.nodesSummary": "\xB7 {n} \u8282\u70B9",
    "graph.truncated": "\uFF08\u5171 {total} \u6761\uFF0C\u4EC5\u663E\u793A\u5F3A\u5EA6\u6700\u9AD8\u7684 {shown} \u6761\uFF09",
    "graph.autoRotateOn": "\u25C9 \u81EA\u8F6C",
    "graph.autoRotateOff": "\u25CB \u81EA\u8F6C",
    "graph.labelsOn": "\u25C9 \u6807\u7B7E",
    "graph.labelsOff": "\u25CB \u6807\u7B7E",
    "graph.resetView": "\u91CD\u7F6E\u89C6\u89D2",
    "graph.resetViewTitle": "\u56DE\u5230\u9ED8\u8BA4\u89C6\u89D2\u4E0E\u7F29\u653E\uFF08\u4E5F\u53EF\u53CC\u51FB\u753B\u5E03\u7A7A\u767D\u5904\uFF09",
    "graph.expand": "\u653E\u5927\u67E5\u770B",
    "graph.canvasAria": "\u8BB0\u5FC6\u661F\u4E91\u56FE\uFF08\u4E0B\u65B9\u63D0\u4F9B\u8282\u70B9\u5217\u8868\u952E\u76D8\u5165\u53E3\uFF09",
    "graph.loadingTitle": "\u6B63\u5728\u7ED8\u5236\u8BB0\u5FC6\u661F\u4E91\u2026",
    "graph.loadingDesc": "\u6B63\u5728\u8BFB\u53D6\u8282\u70B9\u4E0E\u5173\u8054\u5173\u7CFB",
    "graph.errorTitle": "\u661F\u4E91\u52A0\u8F7D\u5931\u8D25",
    "graph.emptyTitle": "\u8BB0\u5FC6\u8FD8\u592A\u5C11\uFF0C\u753B\u4E0D\u51FA\u661F\u4E91",
    "graph.emptyDesc": "\u804A\u51E0\u8F6E\u5929\uFF0C\u6216\u8BA9\u52A9\u624B\u5199\u5165\u51E0\u6761\u957F\u671F\u8BB0\u5FC6\u540E\u518D\u6765\u770B\u3002",
    "graph.reload": "\u91CD\u65B0\u52A0\u8F7D",
    "graph.tooFew": "\u8BB0\u5FC6\u8FD8\u592A\u5C11\uFF0C\u753B\u4E0D\u51FA\u661F\u4E91 \u2014\u2014 \u804A\u51E0\u8F6E\u5929\u518D\u6765\u3002",
    "graph.legendAria": "\u661F\u4E91\u56FE\u4F8B\u4E0E\u64CD\u4F5C\u63D0\u793A",
    "graph.hint": "\u62D6\u7A7A\u767D\u65CB\u8F6C \xB7 \u62D6\u8282\u70B9\u6574\u7406 \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 \u5355\u51FB\u805A\u7126 \xB7 \u53CC\u51FB\u7A7A\u767D\u91CD\u7F6E",
    "graph.modalHint": "\u62D6\u7A7A\u767D\u65CB\u8F6C \xB7 \u62D6\u8282\u70B9\u6574\u7406 \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 \u5355\u51FB\u805A\u7126",
    "graph.nodeList": "\u8282\u70B9\u5217\u8868\uFF08\u952E\u76D8 / \u65E0\u969C\u788D\u5165\u53E3\uFF0C\u5171 {n} \u4E2A\uFF09",
    "graph.fullAria": "\u8BB0\u5FC6\u661F\u4E91\u5168\u5C4F\u89C6\u56FE",
    "graph.closeFullAria": "\u5173\u95ED\u5168\u5C4F\u661F\u4E91",
    "about.tagline": "\u5E26\u827E\u5BBE\u6D69\u65AF\u9057\u5FD8\u66F2\u7EBF\u7684 DSH \u672C\u5730\u8BB0\u5FC6\u63D2\u4EF6\uFF1A\u77ED\u671F\u8BB0\u5FC6\u4F1A\u8FC7\u671F\uFF0C\u957F\u671F\u8BB0\u5FC6\u6309 SM-2 \u590D\u4E60\uFF0C\u4E45\u4E0D\u7528\u4F1A\u6C89\u7761\u53EF\u590D\u6D3B\uFF0C\u65B0\u8BB0\u5FC6\u5148\u8FC7\u5BA1\u6838\u4E2D\u5FC3\uFF0C\u4EBA\u683C\u753B\u50CF\u4ECE\u8BB0\u5FC6\u91CC\u957F\u51FA\u6765\u3002",
    "about.card1Title": "\u8BB0\u5FC6\u751F\u547D\u5468\u671F",
    "about.card1Desc": "\u77ED\u671F / \u957F\u671F\u53CC\u5C42\uFF0C\u827E\u5BBE\u6D69\u65AF\u8870\u51CF\u3001SM-2 \u590D\u4E60\u3001\u6C89\u7761\u4E0E\u5524\u9192\uFF0C\u5F3A\u5F31\u53D8\u5316\u53EF\u5728\u9057\u5FD8\u66F2\u7EBF\u4E2D\u67E5\u770B\u3002",
    "about.card2Title": "\u5BA1\u6838\u4E0E\u53EF\u63A7",
    "about.card2Desc": "\u957F\u671F\u5199\u5165\u5148\u8FC7\u5BA1\u6838\u4E2D\u5FC3\uFF0C\u6765\u6E90\u4E0E\u72B6\u6001\u53EF\u8FFD\u6EAF\uFF1B\u5BA1\u6838\u6A21\u5F0F\u53EA\u7531\u5BBF\u4E3B\u8BBE\u7F6E\u540C\u6B65\uFF0C\u5BFC\u5165\u6587\u4EF6\u4E0D\u80FD\u6539\u5199\u3002",
    "about.card3Title": "\u9057\u5FD8\u66F2\u7EBF\u4E0E\u661F\u4E91",
    "about.card3Desc": "\u8FD1 30 \u5929\u5E73\u5747\u5F3A\u5EA6\u66F2\u7EBF\uFF0C\u52A0\u4E0A\u53EF\u4EA4\u4E92\u7684 3D \u8BB0\u5FC6\u661F\u4E91\uFF0C\u6309\u7C7B\u522B\u805A\u7C07\u3001\u6309\u5F3A\u5EA6\u70B9\u4EAE\u3002",
    "about.card4Title": "\u672C\u5730\u5411\u91CF\u53EC\u56DE",
    "about.card4Desc": "\u5206\u5E03\u8BBA\u5411\u91CF\u5728\u672C\u673A\u8BA1\u7B97\uFF0C\u96F6\u51FA\u7AD9\u8865\u8DB3\u300C\u6362\u4E2A\u8BF4\u6CD5\u3001\u5B57\u9762\u4E0D\u6CBE\u8FB9\u300D\u7684\u68C0\u7D22\u6B7B\u89D2\u3002",
    "about.card5Title": "\u5907\u4EFD\u4E0E\u8FC1\u79FB",
    "about.card5Desc": "\u5168\u91CF / \u589E\u91CF\u5907\u4EFD\u3001\u53E3\u4EE4\u52A0\u5BC6\u3001\u8DE8\u673A\u540C\u6B65\u4E0E\u591A\u683C\u5F0F\u5BFC\u5165\u9884\u89C8\uFF0C\u8C03\u5EA6\u72B6\u6001\u4E00\u8D77\u642C\u3002",
    "about.card6Title": "\u753B\u50CF\u4E0E\u591C\u5DE1",
    "about.card6Desc": "\u4ECE\u957F\u671F\u8BB0\u5FC6\u6301\u7EED\u5408\u6210\u4EBA\u683C\u753B\u50CF\uFF0C\u6BCF\u65E5\u591C\u5DE1\u751F\u6210\u62A5\u544A\u5E76\u63D0\u4F9B\u53EF\u76F4\u63A5\u5904\u7406\u7684\u961F\u5217\u3002",
    "about.privacyTitle": "\u6570\u636E\u4E0E\u9690\u79C1",
    "about.privacy1": "\u65E0\u9700\u8D26\u53F7\u3001\u65E0\u9065\u6D4B\u3001\u9ED8\u8BA4\u96F6\u51FA\u7AD9\uFF1B\u53EA\u6709\u663E\u5F0F\u5F00\u542F\u84B8\u998F\u6216 LLM \u4EBA\u683C\u5408\u6210\u5E76\u9009\u62E9 Provider \u540E\uFF0C\u5BF9\u5E94\u6587\u672C\u624D\u4F1A\u53D1\u7ED9\u8BE5 Provider\u3002",
    "about.privacy2Prefix": "\u5168\u90E8\u8BB0\u5FC6\u4FDD\u5B58\u5728\u672C\u673A SQLite \u8BB0\u5FC6\u5E93\uFF1A",
    "about.privacy2Fallback": "\uFF08\u7531\u73AF\u5883\u53D8\u91CF\u6307\u5B9A\uFF09",
    "about.privacy3": "\u5907\u4EFD\u652F\u6301\u53E3\u4EE4\u52A0\u5BC6\uFF1B\u53E3\u4EE4\u53EA\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\uFF0C\u4E0D\u5199\u5165\u914D\u7F6E\u3001\u65E5\u5FD7\u6216\u5BFC\u51FA\u6587\u4EF6\u3002",
    "about.license": "\u8BB8\u53EF\uFF1A{license}",
    "about.author": "\u4F5C\u8005\uFF1A{author}",
    "about.authorFallback": "\u6FAA\u68A6 (Lumivox-wiz)",
    "about.backupFormat": "\u5907\u4EFD\u683C\u5F0F\uFF1A{format}",
    "about.homepage": "\u9879\u76EE\u4E3B\u9875 \u2197",
    "about.errorTitle": "\u6682\u65F6\u8BFB\u4E0D\u5230\u63D2\u4EF6\u4FE1\u606F",
    "about.loadingTitle": "\u6B63\u5728\u8BFB\u53D6\u63D2\u4EF6\u4FE1\u606F\u2026",
    "about.loadingDesc": "\u7248\u672C\u3001\u6570\u636E\u8DEF\u5F84\u4E0E\u5143\u6570\u636E",
    "config.title": "\u914D\u7F6E",
    "config.subtitle": "\u6355\u83B7\u3001\u53EC\u56DE\u3001\u4FDD\u7559\u4E0E\u5907\u4EFD\u8BBE\u7F6E\uFF1B\u4FEE\u6539\u540E\u8BB0\u5F97\u4FDD\u5B58",
    "config.unsaved": "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539",
    "config.saved": "\u914D\u7F6E\u5DF2\u4FDD\u5B58",
    "config.saving": "\u4FDD\u5B58\u4E2D\u2026",
    "config.save": "\u4FDD\u5B58\u914D\u7F6E",
    "config.reset": "\u91CD\u7F6E\u672A\u4FDD\u5B58\u4FEE\u6539",
    "config.numErr": "\u914D\u7F6E\u672A\u4FDD\u5B58\uFF1A{error}",
    "config.saveErr": "\u4FDD\u5B58\u5931\u8D25\uFF1A{error}",
    "config.leaveConfirm": "\u914D\u7F6E\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF0C\u79BB\u5F00\u540E\u8FD9\u4E9B\u4FEE\u6539\u5C06\u4E22\u5931\u3002\u786E\u5B9A\u79BB\u5F00\u914D\u7F6E\u9875\u5417\uFF1F",
    "config.err.stmTtlHours": "\u77ED\u671F\u8BB0\u5FC6\u751F\u547D\u671F\u9700\u5728 1\u2013720 \u5C0F\u65F6\u4E4B\u95F4",
    "config.err.maxPerDay": "\u6BCF\u65E5\u5199\u5165\u4E0A\u9650\u9700\u4E3A \u22651 \u7684\u6574\u6570",
    "config.err.captureMinChars": "\u6355\u83B7\u6700\u5C0F\u5B57\u6570\u9700 \u22650",
    "config.err.dedupThreshold": "\u53BB\u91CD\u9608\u503C\u9700\u5728 0.05\u20131 \u4E4B\u95F4\uFF080 \u4F1A\u8BA9\u6240\u6709\u957F\u671F\u8BB0\u5FC6\u90FD\u88AB\u5224\u91CD\uFF09",
    "config.err.recallLimit": "\u53EC\u56DE\u6761\u6570\u4E0A\u9650\u9700\u5728 1\u201320 \u4E4B\u95F4",
    "config.err.personaIntervalHours": "\u4EBA\u683C\u5408\u6210\u95F4\u9694\u9700\u5728 6\u2013168 \u5C0F\u65F6\u4E4B\u95F4",
    "config.err.maxMemories": "\u5BB9\u91CF\u4E0A\u9650\u9700 \u22650\uFF080 = \u4E0D\u9650\uFF09",
    "config.err.backupIntervalHours": "\u81EA\u52A8\u5907\u4EFD\u95F4\u9694\u9700\u5728 1\u2013720 \u5C0F\u65F6\u4E4B\u95F4",
    "config.err.backupKeep": "\u81EA\u52A8\u5907\u4EFD\u4FDD\u7559\u4EFD\u6570\u9700\u5728 1\u2013120 \u4E4B\u95F4",
    "config.providerEmpty": "\u5BBF\u4E3B\u6CA1\u6709\u53EF\u7528\u7684\u6A21\u578B Provider",
    "config.auditTitle": "\u5BA1\u6838\u4E0E\u6355\u83B7",
    "config.auditHint": "\u9ED8\u8BA4\u8BBE\u7F6E\u5373\u53EF\u6EE1\u8DB3\u591A\u6570\u573A\u666F",
    "config.auditMode": "\u5BA1\u6838\u6A21\u5F0F",
    "config.auditAll": "all \u2014\u2014 \u957F\u671F\u8BB0\u5FC6\u8FDB\u5BA1\u6838\uFF08\u63A8\u8350\uFF09",
    "config.auditNone": "none \u2014\u2014 \u5168\u90E8\u514D\u5BA1\u76F4\u8FBE",
    "config.auditModeHint": "\u77ED\u671F\u8BB0\u5FC6\u6C38\u8FDC\u514D\u5BA1\uFF0848h \u751F\u547D\u671F\u7684\u8349\u7A3F\u5C42\uFF09",
    "config.autoCapture": "\u81EA\u52A8\u6355\u83B7",
    "config.autoCaptureHint": "\u6BCF\u8F6E\u5BF9\u8BDD\u7ED3\u675F\u628A\u503C\u5F97\u8BB0\u7684\u5185\u5BB9\u5199\u8FDB\u77ED\u671F\u8BB0\u5FC6\uFF08\u672C\u5730\uFF0C\u4E0D\u51FA\u7F51\uFF09",
    "config.distillEnabled": "LLM \u84B8\u998F\uFF08\u4F1A\u51FA\u7AD9\uFF09",
    "config.distillEnabledHint": "\u5F00\u542F\u540E\u6BCF\u8F6E\u628A\u6700\u591A 12,000 \u5B57\u5BF9\u8BDD\u53D1\u7ED9\u4F60\u6307\u5B9A\u7684\u6A21\u578B Provider \u505A\u538B\u7F29\uFF1B\u9ED8\u8BA4\u5173\u95ED",
    "config.distillProvider": "\u84B8\u998F Provider",
    "config.notSelectedNoOutbound": "\u672A\u9009\u62E9\uFF08\u4E0D\u51FA\u7AD9\uFF09",
    "config.distillProviderHint": "\u5F00\u542F\u84B8\u998F\u540E\u5FC5\u987B\u9009\u4E00\u4E2A\uFF1B\u672A\u9009\u65F6\u63D2\u4EF6\u4E0D\u4F1A\u53D1\u51FA\u4EFB\u4F55\u8BF7\u6C42",
    "config.distillModel": "\u84B8\u998F\u6A21\u578B\uFF08\u53EF\u9009\uFF09",
    "config.defaultModel": "\u9ED8\u8BA4\u6A21\u578B",
    "config.privacyHint": "\u9690\u79C1\u8FB9\u754C\uFF1A\u81EA\u52A8\u6355\u83B7\u7684\u539F\u6587\u53EA\u7559\u5728\u672C\u5730\u77ED\u671F\u5C42\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u62FC\u8FDB\u7CFB\u7EDF\u63D0\u793A\uFF1B\u53EA\u6709\u7ECF\u4F60\u5728\u5BA1\u6838\u4E2D\u5FC3\u6279\u51C6\u7684\u957F\u671F\u8BB0\u5FC6\u624D\u4F1A\u88AB\u6CE8\u5165\uFF08\u514D\u5BA1\u6A21\u5F0F\u4E0B\u4E5F\u4F1A\u6392\u9664\u81EA\u52A8\u6765\u6E90\uFF09\u3002\u84B8\u998F\u5173\u95ED\u65F6\u96F6\u51FA\u7AD9\uFF1B\u5F00\u542F\u4F46\u672A\u9009 Provider \u65F6\u540C\u6837\u4E0D\u51FA\u7AD9\u3002",
    "config.recallTitle": "\u53EC\u56DE\u4E0E\u9057\u5FD8",
    "config.autoRecall": "\u81EA\u52A8\u53EC\u56DE\u6CE8\u5165",
    "config.autoRecallHint": "systemPrompt \u6CE8\u5165\u8BB0\u5FC6\u89C4\u5219\u3001\u5F85\u529E\u4E0E\u4EBA\u683C\u753B\u50CF\uFF08\u4EC5\u53EF\u4FE1\u8BB0\u5FC6\uFF09",
    "config.decayEnabled": "\u9057\u5FD8\u8870\u51CF",
    "config.decayEnabledHint": "\u5173\u95ED\u540E\u8BB0\u5FC6\u4E0D\u518D\u6C89\u7761\uFF08\u4E0D\u63A8\u8350\uFF0C\u5C31\u6CA1\u6709\u300C\u9057\u5FD8\u300D\u4E86\uFF09",
    "config.personaEnabled": "\u4EBA\u683C\u753B\u50CF",
    "config.personaEnabledHint": "\u4ECE\u957F\u671F\u8BB0\u5FC6\u6301\u7EED\u5408\u6210\u7528\u6237\u753B\u50CF\u5E76\u6CE8\u5165\u4F1A\u8BDD",
    "config.stmTtl": "\u77ED\u671F\u8BB0\u5FC6\u751F\u547D\u671F\uFF08\u5C0F\u65F6\uFF09",
    "config.maxPerDay": "\u6BCF\u65E5\u5199\u5165\u4E0A\u9650",
    "config.captureMinChars": "\u6355\u83B7\u6700\u5C0F\u5BF9\u8BDD\u5B57\u6570",
    "config.dedupThreshold": "\u53BB\u91CD\u9608\u503C (0-1)",
    "config.dedupThresholdHint": "\u4E0E\u5DF2\u6709\u8BB0\u5FC6\u76F8\u4F3C\u5EA6\u8D85\u8FC7\u5B83\u5C31\u8FFD\u52A0\u800C\u4E0D\u662F\u65B0\u5EFA",
    "config.recallLimit": "\u53EC\u56DE\u6761\u6570\u4E0A\u9650",
    "config.personaInterval": "\u4EBA\u683C\u5408\u6210\u95F4\u9694\uFF08\u5C0F\u65F6\uFF09",
    "config.personaAutoSynth": "LLM \u5408\u6210\u4EBA\u683C\uFF08\u4F1A\u51FA\u7AD9\uFF09",
    "config.personaAutoSynthHint": "\u5F00\u542F\u540E\u6309\u95F4\u9694\u628A\u753B\u50CF\u7D20\u6750\u53D1\u7ED9\u4F60\u4E0B\u9762\u6307\u5B9A\u7684 Provider\uFF1B\u9ED8\u8BA4\u5173 \u2014\u2014 \u5173\u7740\u65F6\u53EA\u8DD1\u672C\u5730\u89C4\u5219\u515C\u5E95\uFF0C\u96F6\u51FA\u7AD9",
    "config.personaProvider": "\u4EBA\u683C Provider",
    "config.personaProviderNone": "\u672A\u9009\u62E9\uFF08\u4EC5\u672C\u5730\u515C\u5E95\uFF09",
    "config.personaProviderHintOn": "\u5FC5\u987B\u9009\u4E00\u4E2A\uFF0C\u5426\u5219\u6BCF\u6B21\u5408\u6210\u90FD\u9000\u56DE\u672C\u5730\u515C\u5E95",
    "config.personaProviderHintOff": "\u672A\u5F00\u542F LLM \u5408\u6210\uFF0C\u6B64\u9879\u4E0D\u751F\u6548",
    "config.personaModel": "\u4EBA\u683C\u6A21\u578B\uFF08\u53EF\u9009\uFF09",
    "config.retentionTitle": "\u4FDD\u7559\u4E0E\u5BB9\u91CF",
    "config.maxMemories": "\u8BB0\u5FC6\u5E93\u5BB9\u91CF\u4E0A\u9650",
    "config.maxMemoriesHint": "\u8D85\u8FC7\u540E\u4ECE\u300C\u6700\u5F31\u4E14\u6CA1\u88AB\u7528\u8FC7\u300D\u7684\u5F00\u59CB\u6DD8\u6C70\uFF08\u6838\u5FC3\u5C42\u8C41\u514D\uFF09\uFF1B0 = \u4E0D\u9650",
    "config.conflictAutoResolve": "\u77DB\u76FE\u81EA\u52A8\u88C1\u51B3",
    "config.conflictAutoResolveHint": "\u591C\u5DE1\u65F6\u628A\u300C0 \u547D\u4E2D\u4E14\u5F3A\u5EA6 < 1\u300D\u7684\u77DB\u76FE\u4E00\u65B9\u7F6E\u4E3A\u6C89\u7761\uFF08\u53EF\u5524\u9192\uFF09\uFF1B\u9ED8\u8BA4\u5173",
    "config.vectorRecall": "\u672C\u5730\u5411\u91CF\u8BED\u4E49\u53EC\u56DE",
    "config.vectorRecallHint": "\u5206\u5E03\u8BBA\u5411\u91CF\uFF08\u672C\u5730\u8BA1\u7B97\u3001\u96F6\u51FA\u7AD9\uFF09\uFF1A\u8865\u300C\u6362\u4E2A\u8BF4\u6CD5\u3001\u5B57\u9762\u4E0D\u6CBE\u8FB9\u300D\u7684\u53EC\u56DE\u6B7B\u89D2",
    "config.semanticRecall": "\u6A21\u578B\u6269\u5199\u53EC\u56DE\uFF08\u4F1A\u51FA\u7AD9\uFF09",
    "config.semanticRecallHint": "memory_recall \u7ED3\u679C\u4E0D\u8DB3\u65F6\u7528\u6A21\u578B\u6539\u5199\u67E5\u8BE2\uFF1B\u9700\u5148\u9009 Provider\uFF0C\u9ED8\u8BA4\u5173",
    "config.embeddingTitle": "\u672C\u5730 embedding\uFF08\u53EF\u9009\uFF09",
    "config.embeddingDesc": "\u9ED8\u8BA4\u5173\u95ED\uFF0C\u4E0D\u8054\u7F51\u3001\u4E0D\u4E0B\u8F7D\u6A21\u578B\uFF1B\u542F\u7528\u540E\u4EC5\u4F7F\u7528\u672C\u673A\u6A21\u578B\u76EE\u5F55\u4E0E\u53EF\u9009\u672C\u5730\u8FD0\u884C\u5305\u3002",
    "config.embeddingEnabled": "\u542F\u7528\u672C\u5730 embedding",
    "config.embeddingEnabledHint": "\u5F00\u542F\u540E\u9700\u4FDD\u5B58\u914D\u7F6E\u5E76\u914D\u7F6E\u672C\u5730\u6A21\u578B\u76EE\u5F55\u624D\u4F1A\u751F\u6548\uFF1B\u7F3A\u4F9D\u8D56\u6216\u6A21\u578B\u65F6\u81EA\u52A8\u56DE\u9000\u5230\u73B0\u6709\u68C0\u7D22",
    "config.embeddingProvider": "Embedding \u63D0\u4F9B\u65B9",
    "config.embeddingProviderNone": "\u672A\u9009\u62E9\uFF08\u5173\u95ED\uFF09",
    "config.embeddingProviderLocal": "local\uFF08\u672C\u673A ONNX \u6A21\u578B\uFF09",
    "config.embeddingProviderHint": "\u76EE\u524D\u4EC5\u652F\u6301 local\uFF1B\u7559\u7A7A\u7B49\u540C\u672A\u542F\u7528",
    "config.embeddingModel": "\u6A21\u578B\u540D\u79F0\uFF08\u53EF\u9009\uFF09",
    "config.embeddingModelPlaceholder": "\u7559\u7A7A\u5219\u4F7F\u7528\u6A21\u578B\u76EE\u5F55\u540D",
    "config.embeddingModelHint": "\u4EC5\u7528\u4E8E\u6807\u8BC6\u4E0E\u7D22\u5F15\u5339\u914D\uFF0C\u4E0D\u89E6\u53D1\u4E0B\u8F7D",
    "config.embeddingModelPath": "\u672C\u5730\u6A21\u578B\u76EE\u5F55\u8DEF\u5F84",
    "config.embeddingModelPathPlaceholder": "\u4F8B\u5982 D:\\models\\bge-small-zh-v1.5",
    "config.embeddingModelPathHint": "\u9700\u5305\u542B config.json\u3001tokenizer.json \u4E0E onnx/*.onnx\uFF1B\u4E0D\u4F1A\u8054\u7F51\u4E0B\u8F7D",
    "config.backupTitle": "\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD",
    "config.backupTitleHint": "\u9ED8\u8BA4\u5173\u95ED\uFF1B\u52A0\u5BC6\u53E3\u4EE4\u53EA\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6",
    "config.backupAuto": "\u5F00\u542F\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD",
    "config.backupAutoHint": "\u5F00\u542F\u540E\u6309\u95F4\u9694\u628A\u589E\u91CF\u5907\u4EFD\u5199\u8FDB\u5E93\u5185\u76EE\u5F55\uFF1B\u9ED8\u8BA4\u5173",
    "config.backupEncrypt": "\u81EA\u52A8\u5907\u4EFD\u52A0\u5BC6",
    "config.backupEncryptHint": "\u9700\u8981\u8BBE\u7F6E\u73AF\u5883\u53D8\u91CF MEMORY_LATTICE_BACKUP_PASSPHRASE\uFF1B\u7F3A\u5931\u65F6\u8DF3\u8FC7\u4E14\u4E0D\u964D\u7EA7\u4E3A\u660E\u6587",
    "config.backupInterval": "\u81EA\u52A8\u5907\u4EFD\u95F4\u9694\uFF08\u5C0F\u65F6\uFF09",
    "config.backupKeep": "\u4FDD\u7559\u4EFD\u6570\uFF081\u2013120\uFF09",
    "config.backupDir": "\u5907\u4EFD\u76EE\u5F55\uFF08\u5E93\u5185\u76F8\u5BF9\u8DEF\u5F84\u6216\u5916\u90E8\u540C\u6B65\u76EE\u5F55\uFF09",
    "config.backupDirHint": "\u7559\u7A7A\u4F7F\u7528 backups/\uFF1B\u4E5F\u53EF\u586B\u5E93\u5185\u76F8\u5BF9\u8DEF\u5F84\u6216\u5DF2\u5B58\u5728\u7684\u7EDD\u5BF9\u8DEF\u5F84 / ~/... \u540C\u6B65\u76EE\u5F55\u3002\u5916\u90E8\u76EE\u5F55\u9700\u5148\u521B\u5EFA\u4E14\u5FC5\u987B\u662F\u76EE\u5F55\uFF1B\u8D8A\u754C\u3001\u6307\u5411\u5E93\u76EE\u5F55\u6216\u65E0\u6548\u8DEF\u5F84\u4F1A\u56DE\u9000 backups/ \u5E76\u663E\u793A\u9519\u8BEF\u3002\u5916\u90E8\u76EE\u5F55\u53EA\u8BFB\u5199/\u6E05\u7406 memory-lattice-backup-*.json\uFF0C\u4E0D\u4F1A\u540C\u6B65 memory-lattice.db/-wal/-shm\u3002",
    "config.syncAutoImport": "\u81EA\u52A8\u5BFC\u5165\u65E0\u51B2\u7A81\u589E\u91CF\uFF08\u53EF\u9009\uFF09",
    "config.syncAutoImportHint": "\u9ED8\u8BA4\u5173\u95ED\u3002\u663E\u5F0F\u5F00\u542F\u540E\uFF0C\u53EF\u5728\u5BFC\u5165\u9762\u677F\u5BF9\u540C\u6B65\u76EE\u5F55\u5907\u4EFD\u6267\u884C\u81EA\u52A8\u5BFC\u5165\uFF1A\u53EA\u81EA\u52A8\u5BFC\u5165\u65E0\u51B2\u7A81\u4E14\u6765\u6E90\u4E00\u81F4\u7684\u65B0\u589E/\u66F4\u65B0\uFF1B\u5B58\u5728\u51B2\u7A81\u3001\u6765\u6E90\u4E0D\u540C\u6216\u65E0\u53D8\u66F4\u65F6\u4E0D\u5199\u5E93\uFF1B\u4E0D\u4F1A\u4FEE\u6539\u5BA1\u6838\u6A21\u5F0F\u6216\u7ED5\u8FC7\u5BA1\u6838\u3002",
    "config.transferTitle": "\u5907\u4EFD\u3001\u5BFC\u51FA\u4E0E\u5BFC\u5165",
    "config.dangerTitle": "\u5371\u9669\u64CD\u4F5C",
    "config.dangerHint": "\u4E0D\u53EF\u6062\u590D\uFF0C\u8BF7\u8C28\u614E\u64CD\u4F5C",
    "config.wipeDesc": "\u6E05\u7A7A\u8BB0\u5FC6\u5E93\u4F1A\u786C\u5220\u9664\u5168\u90E8\u8BB0\u5FC6\u3001\u4EBA\u683C\u5FEB\u7167\u3001\u5F85\u529E\u4E0E\u5BA1\u8BA1\u65E5\u5FD7\uFF0C\u4E14\u65E0\u6CD5\u6062\u590D\uFF1B\u9700\u8981\u8FDE\u7EED\u786E\u8BA4\u4E24\u6B21\u624D\u4F1A\u6267\u884C\u3002",
    "config.wipeConfirm1": "\u5C06\u786C\u5220\u9664\u5168\u90E8\u8BB0\u5FC6\u3001\u4EBA\u683C\u5FEB\u7167\u3001\u5F85\u529E\u4E0E\u5BA1\u8BA1\u65E5\u5FD7\uFF0C\u4E14\u4E0D\u53EF\u6062\u590D\u3002\u786E\u5B9A\u7EE7\u7EED\uFF1F",
    "config.wipeConfirm2": "\u518D\u6B21\u786E\u8BA4\uFF1A\u786E\u5B9A\u7ACB\u5373\u6E05\u7A7A\u6574\u4E2A\u8BB0\u5FC6\u5E93\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002",
    "config.wipeBtn": "\u6E05\u7A7A\u8BB0\u5FC6\u5E93",
    "config.wipeDone": "\u5DF2\u6E05\u7A7A\uFF1A\u8BB0\u5FC6 {memories} \u6761 \xB7 \u753B\u50CF\u5FEB\u7167 {personas} \u6761",
    "config.wipeFailed": "\u6E05\u7A7A\u5931\u8D25\uFF1A{error}",
    "retention.title": "\u4FDD\u7559\u7B56\u7565\uFF08\u6309\u7C7B\u578B\uFF09",
    "retention.colKind": "\u7C7B\u578B",
    "retention.colDays": "\u671F\u9650\uFF08\u5929\uFF09",
    "retention.colMax": "\u6761\u6570\u4E0A\u9650",
    "retention.coreTitle": "\u6838\u5FC3\u5C42\u6C38\u4E0D\u8870\u51CF\u3001\u4E5F\u4E0D\u8BBE\u6761\u6570\u4E0A\u9650",
    "retention.coreValue": "\u65E0\u671F\u9650 \xB7 \u4E0D\u9650\u6761\u6570",
    "retention.unlimited": "\u4E0D\u9650",
    "retention.daysTitle": "\u8D85\u8FC7\u8FD9\u4E48\u591A\u5929\u4E14\u4ECE\u6CA1\u88AB\u53EC\u56DE \u2192 \u6DD8\u6C70",
    "retention.maxTitle": "\u8FD9\u4E00\u7C7B\u6700\u591A\u4FDD\u7559\u591A\u5C11\u6761\uFF0C\u8D85\u51FA\u5148\u6DD8\u6C70\u6700\u5F31/\u6700\u4E45\u672A\u7528\u7684",
    "retention.footnote": "\u671F\u9650\uFF1A\u53EA\u6DD8\u6C70\u300C\u4ECE\u6CA1\u88AB\u53EC\u56DE\u300D\u4E14\u8D85\u8FC7\u5929\u6570\u7684\u6761\u76EE\u3002\u6761\u6570\uFF1A\u8FD9\u4E00\u7C7B\u8D85\u8FC7\u4E0A\u9650\u65F6\uFF0C\u6309\u300C\u547D\u4E2D\u6B21\u6570 \u2192 \u5F3A\u5EA6 \u2192 \u6700\u540E\u66F4\u65B0\u300D\u4ECE\u5F31\u5230\u5F3A\u6DD8\u6C70\u3002\u4E24\u8005\u5747\u4E3A\u8F6F\u5220\u9664\uFF08\u8FDB\u56DE\u6536\u7AD9\uFF09\uFF0C\u7559\u7A7A = \u4E0D\u9650\u3002\u6838\u5FC3\u5C42\uFF08\u7279\u8D28 / \u504F\u597D / \u76EE\u6807\uFF09\u6C38\u4E0D\u6DD8\u6C70\u3002",
    "backup.statusFailed": "\u8BFB\u53D6\u5907\u4EFD\u72B6\u6001\u5931\u8D25\uFF1A{error}",
    "backup.passTooShort": "\u53E3\u4EE4\u81F3\u5C11 8 \u4E2A\u5B57\u7B26",
    "backup.failed": "\u5907\u4EFD\u5931\u8D25",
    "backup.title": "\u624B\u52A8\u5907\u4EFD / \u5BFC\u51FA",
    "backup.commitFailed": "\u5907\u4EFD\u5DF2\u751F\u6210\uFF0C\u4F46\u6C34\u4F4D\u786E\u8BA4\u5931\u8D25\uFF1A{error}",
    "backup.modeFull": "\u5168\u91CF \u2014\u2014 \u5168\u90E8\u6570\u636E",
    "backup.modeIncremental": "\u589E\u91CF \u2014\u2014 \u4EC5\u65B0\u589E\u53D8\u5316",
    "backup.firstFullHint": "\u8FD8\u6CA1\u6709\u5907\u4EFD\u8BB0\u5F55\uFF0C\u9996\u6B21\u589E\u91CF\u7B49\u540C\u5168\u91CF",
    "backup.passPlaceholder": "\u53E3\u4EE4\uFF08\u53EF\u9009\uFF09",
    "backup.generating": "\u751F\u6210\u4E2D\u2026",
    "backup.generate": "\u751F\u6210\u5E76\u4E0B\u8F7D",
    "backup.desc": "\u5BFC\u51FA\u4E3A JSON \u6587\u4EF6\uFF0C\u53EF\u7528\u4E8E\u6362\u673A\u6062\u590D\u6216\u5F52\u6863\uFF1B\u586B\u5199\u53E3\u4EE4\u540E\u4F7F\u7528 AES-256-GCM \u52A0\u5BC6\uFF0C\u6062\u590D\u65F6\u9700\u8981\u540C\u4E00\u53E3\u4EE4\u3002",
    "backup.watermark": "\u4E0A\u6B21\u5907\u4EFD\u6C34\u4F4D\uFF1A{time}\uFF08\u589E\u91CF\u4ECE\u8FD9\u4E2A\u65F6\u95F4\u70B9\u4E4B\u540E\u53D6\uFF09",
    "backup.infoModeFull": "\u5168\u91CF",
    "backup.infoModeIncremental": "\u589E\u91CF",
    "backup.infoMemories": " \xB7 \u8BB0\u5FC6 {n} \u6761",
    "backup.infoPersonas": " \xB7 \u753B\u50CF\u5FEB\u7167 {n}",
    "backup.infoDeletions": " \xB7 \u5220\u9664\u8BB0\u5F55 {n}",
    "backup.infoEncrypted": " \xB7 \u5DF2\u52A0\u5BC6",
    "backup.infoPlain": " \xB7 \u660E\u6587",
    "backup.autoTitle": "\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD",
    "backup.autoStatusOn": "\u5DF2\u5F00\u542F \xB7 \u6BCF {hours} \u5C0F\u65F6 \xB7 \u4FDD\u7559 {keep} \u4EFD \xB7 {enc}",
    "backup.autoStatusOff": "\u5DF2\u5173\u95ED \u2014\u2014 \u53EF\u5728\u4E0A\u65B9\u300C\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD\u300D\u8BBE\u7F6E\u91CC\u5F00\u542F",
    "backup.encryptLabel": "\u52A0\u5BC6",
    "backup.plainLabel": "\u660E\u6587",
    "backup.plainWarnTitle": "\u81EA\u52A8\u5907\u4EFD\u672A\u52A0\u5BC6",
    "backup.plainWarnBodyBefore": "\u660E\u6587\u8BB0\u5FC6\u4F1A\u5199\u5165\u5907\u4EFD\u76EE\u5F55\u3002\u5EFA\u8BAE\u8BBE\u7F6E\u73AF\u5883\u53D8\u91CF ",
    "backup.plainWarnBodyAfter": " \u5E76\u5F00\u542F\u300C\u81EA\u52A8\u5907\u4EFD\u52A0\u5BC6\u300D\uFF1B\u6216\u6539\u7528\u624B\u52A8\u52A0\u5BC6\u5907\u4EFD\u3002",
    "backup.autoLast": " \xB7 \u4E0A\u6B21 {time}",
    "backup.autoDir": "\u76EE\u5F55\uFF1A{dir}",
    "backup.resolvedDir": "\u89E3\u6790\u76EE\u5F55\uFF1A{dir}",
    "backup.dirInternal": "\u5E93\u5185\u76EE\u5F55",
    "backup.dirExternal": "\u5916\u90E8\u540C\u6B65\u76EE\u5F55",
    "backup.dirWritable": "\u53EF\u5199",
    "backup.dirNotWritable": "\u4E0D\u53EF\u5199",
    "backup.dirFallback": "\u5907\u4EFD\u76EE\u5F55\u914D\u7F6E\u65E0\u6548\uFF0C\u5DF2\u56DE\u9000\u5230\u9ED8\u8BA4 backups/\u3002",
    "backup.dirErr.outsideVault": "\u5907\u4EFD\u76EE\u5F55\u8D8A\u51FA\u8BB0\u5FC6\u5E93\u6216\u6307\u5411\u5E93\u6839\u76EE\u5F55\u3002",
    "backup.dirErr.isVault": "\u5907\u4EFD\u76EE\u5F55\u4E0D\u80FD\u662F\u6570\u636E\u5E93\u6240\u5728\u76EE\u5F55\u6216\u5176\u4E0A\u7EA7\u76EE\u5F55\u3002",
    "backup.dirErr.missing": "\u5916\u90E8\u540C\u6B65\u76EE\u5F55\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5148\u521B\u5EFA\u8BE5\u76EE\u5F55\u3002",
    "backup.dirErr.notDirectory": "\u8BE5\u8DEF\u5F84\u4E0D\u662F\u76EE\u5F55\u3002",
    "backup.dirErr.unknown": "\u5907\u4EFD\u76EE\u5F55\u4E0D\u53EF\u7528\uFF1A{error}",
    "backup.latestFile": "\u76EE\u5F55\u91CC\u6709 {count} \u4EFD\u53EF\u5BFC\u5165\u5907\u4EFD\uFF0C\u6700\u65B0\uFF1A{name}\uFF08{size}KB \xB7 {time}\uFF09",
    "backup.runOnce": "\u7ACB\u5373\u5907\u4EFD\u4E00\u6B21",
    "backup.running": "\u6267\u884C\u4E2D\u2026",
    "backup.refreshStatus": "\u5237\u65B0\u72B6\u6001",
    "backup.refreshing": "\u5237\u65B0\u4E2D\u2026",
    "backup.autoDoneBefore": "\u5DF2\u5199\u5165 ",
    "backup.autoDoneAfter": "\uFF08{size}KB \xB7 \u4FDD\u7559 {kept} \u4EFD{removed}\uFF09",
    "backup.removedSuffix": " \xB7 \u6E05\u7406\u65E7\u5907\u4EFD {n} \u4EFD",
    "backup.passMissingBefore": "\u5DF2\u5F00\u542F\u52A0\u5BC6\uFF0C\u4F46\u73AF\u5883\u53D8\u91CF ",
    "backup.passMissingAfter": " \u672A\u8BBE\u7F6E \u2014\u2014 \u672C\u6B21\u6CA1\u6709\u5199\u4EFB\u4F55\u6587\u4EF6\uFF0C\u4E5F\u4E0D\u4F1A\u9000\u5316\u6210\u660E\u6587\u3002\u8BBE\u597D\u73AF\u5883\u53D8\u91CF\u540E\u9700\u91CD\u542F DSH \u624D\u4F1A\u751F\u6548\u3002",
    "backup.notRun": "\u5907\u4EFD\u672A\u6267\u884C\uFF1A{reason}",
    "backup.autoHintBefore": "\u81EA\u52A8\u5907\u4EFD\u7684\u5F00\u5173\u3001\u95F4\u9694\u3001\u4EFD\u6570\u3001\u52A0\u5BC6\u4E0E\u76EE\u5F55\u5728\u4E0A\u65B9\u300C\u81EA\u52A8\u5B9A\u65F6\u5907\u4EFD\u300D\u91CC\u8BBE\u7F6E\uFF1B\u5907\u4EFD\u5199\u5728\u5E93\u5185\u76EE\u5F55\uFF08\u8D8A\u754C\u8DEF\u5F84\u4F1A\u56DE\u843D\u5230 ",
    "backup.autoHintAfter": "\uFF09\u3002\u5F00\u542F\u52A0\u5BC6\u65F6\u53E3\u4EE4\u53EA\u4ECE\u4E0A\u8FF0\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\uFF0C\u4E0D\u843D\u914D\u7F6E\u3001\u4E0D\u8FDB\u65E5\u5FD7\u3002",
    "backup.cryptoHint": "\u52A0\u5BC6\u7528 scrypt \u6D3E\u751F + AES-256-GCM \u8BA4\u8BC1\u52A0\u5BC6\uFF1B\u53E3\u4EE4\u4E0D\u843D\u76D8\u3001\u4E0D\u8FDB\u65E5\u5FD7\uFF08\u5FD8\u4E86\u5C31\u65E0\u6CD5\u6062\u590D\uFF09\u3002\u589E\u91CF\u5907\u4EFD\u4F1A\u5E26\u300C\u5BF9\u7AEF\u5DF2\u5220\u9664\u300D\u6E05\u5355\uFF0C\u6062\u590D\u65F6\u540C\u6B65\u5220\u9664\uFF0C\u4E0D\u4F1A\u8D8A\u6062\u590D\u8D8A\u591A\u3002",
    "import.parseFailed": "\u89E3\u6790\u5931\u8D25\uFF1A{error}",
    "import.readFileFailed": "\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25\uFF1A{error}",
    "import.dirReadFailed": "\u8BFB\u4E0D\u5230\u5907\u4EFD\u76EE\u5F55\uFF1A{error}",
    "import.dirEmpty": "\u5907\u4EFD\u76EE\u5F55\u91CC\u8FD8\u6CA1\u6709\u5907\u4EFD\u6587\u4EF6\uFF08\u5148\u70B9\u300C\u7ACB\u5373\u5907\u4EFD\u4E00\u6B21\u300D\uFF0C\u6216\u7B49\u5B9A\u65F6\u4EFB\u52A1\u8DD1\u4E00\u8F6E\uFF09",
    "import.needReplace": "\u6574\u5E93\u66FF\u6362\u9700\u8981\u8F93\u5165 REPLACE \u786E\u8BA4",
    "import.done": "\u5BFC\u5165\u5B8C\u6210\uFF1A\u65B0\u5EFA {created} \xB7 \u8DF3\u8FC7 {skipped} \xB7 \u5408\u5E76 {merged} \xB7 \u753B\u50CF\u5FEB\u7167 {personas}{wiped}",
    "import.wiped": " \xB7 \u5148\u6E05\u7A7A {n}",
    "import.failed": "\u5BFC\u5165\u5931\u8D25\uFF1A{error}",
    "import.title": "\u5BFC\u5165 / \u8FC1\u79FB",
    "import.fromDir": "\u4ECE\u5907\u4EFD\u76EE\u5F55\u5BFC\u5165\u2026",
    "import.pickFile": "\u9009\u62E9\u5907\u4EFD\u6587\u4EF6\u2026",
    "import.dirLabel": "\u76EE\u5F55\uFF1A{path}",
    "import.passPlaceholder": "\u52A0\u5BC6\u5907\u4EFD\u53E3\u4EE4\uFF08\u6709\u5219\u586B\uFF09",
    "import.modeSkip": "\u8DF3\u8FC7\u540C\u5185\u5BB9\uFF0C\u5176\u4F59\u65B0\u5EFA",
    "import.modeMerge": "\u8FD1\u4F3C\u91CD\u590D\u5408\u5E76\u5F3A\u5316",
    "import.modeNew": "\u5168\u90E8\u65B0\u5EFA\uFF08\u5141\u8BB8\u91CD\u590D\uFF09",
    "import.modeReplace": "\u6574\u5E93\u66FF\u6362\uFF08\u5371\u9669\uFF09",
    "import.previewSummary": "\u5171 {total} \u6761 \u2192 \u65B0\u5EFA {create} \xB7 \u8DF3\u8FC7 {skip} \xB7 \u5408\u5E76 {merge}",
    "import.previewUpdate": " \xB7 \u66F4\u65B0 {n}",
    "import.previewDeleted": " \xB7 \u540C\u6B65\u5220\u9664 {n}",
    "import.previewConflict": " \xB7 \u540CID\u51B2\u7A81 {n}\uFF08\u4E0D\u8986\u76D6\u672C\u5730\uFF09",
    "import.previewDiffSource": " \xB7 \u6765\u6E90\u4E0D\u540C/\u672A\u77E5\uFF0C\u6309\u65B0\u6761\u76EE\u5BFC\u5165",
    "import.previewPersona": " \xB7 \u753B\u50CF\u5FEB\u7167 {new}/{total} \u65B0\u589E",
    "import.previewDecrypted": " \xB7 \u5DF2\u89E3\u5BC6",
    "import.previewIssues": "\u63D0\u793A\uFF1A{issues}",
    "import.syncEncrypted": "\u5DF2\u52A0\u5BC6",
    "import.syncPlain": "\u672A\u52A0\u5BC6",
    "import.syncUnreadable": "\u6587\u4EF6\u65E0\u6CD5\u89E3\u6790",
    "import.syncDirFailed": "\u540C\u6B65\u76EE\u5F55\u4E0D\u53EF\u7528\uFF1A{error}",
    "import.syncTruncated": "\u4EC5\u663E\u793A\u524D 100 \u4E2A\u6587\u4EF6\uFF08\u5171 {total} \u4E2A\uFF09",
    "import.syncPreviewNote": "\u4EE5\u4E0A\u4E3A\u53EA\u8BFB\u9884\u89C8\uFF0C\u5C1A\u672A\u5199\u5165\u8BB0\u5FC6\u5E93\uFF1B\u786E\u8BA4\u65E0\u8BEF\u540E\u8BF7\u70B9\u51FB\u5BFC\u5165\u6309\u94AE\u3002",
    "import.conflictListTitle": "\u51B2\u7A81\u6E05\u5355\uFF08\u672A\u8986\u76D6\uFF0C\u9700\u4EBA\u5DE5\u5904\u7406\uFF09",
    "import.conflictItem": "{id} {title} \xB7 {reason}",
    "import.conflictReason.same-id-different-content": "\u540C ID \u4F46\u5185\u5BB9\u4E0D\u540C",
    "import.conflictReason.different-source": "\u6765\u6E90\u5E93\u4E0D\u540C\uFF0C\u540C ID \u5185\u5BB9\u4E0D\u540C",
    "import.conflictReason.delete-conflict": "\u5220\u9664\u4E0E\u672C\u5730\u8F83\u65B0\u4FEE\u6539\u51B2\u7A81",
    "import.conflictMore": "\u53E6\u6709 {n} \u6761\u51B2\u7A81\u672A\u5C55\u5F00",
    "import.autoImportBtn": "\u81EA\u52A8\u5BFC\u5165\u65E0\u51B2\u7A81\u589E\u91CF",
    "import.autoImportRunning": "\u6B63\u5728\u68C0\u67E5\u81EA\u52A8\u5BFC\u5165\u2026",
    "import.autoImportDisabled": "\u9700\u5148\u5728\u914D\u7F6E\u9875\u5F00\u542F\u201C\u81EA\u52A8\u5BFC\u5165\u65E0\u51B2\u7A81\u589E\u91CF\u201D",
    "import.autoImportDone": "\u81EA\u52A8\u5BFC\u5165\u5B8C\u6210\uFF1A\u65B0\u5EFA {created} \xB7 \u66F4\u65B0 {updated} \xB7 \u8DF3\u8FC7 {skipped} \xB7 \u753B\u50CF {personas}",
    "import.autoImportNoChanges": "\u6CA1\u6709\u9700\u8981\u81EA\u52A8\u5BFC\u5165\u7684\u65E0\u51B2\u7A81\u53D8\u66F4",
    "import.autoImportConflict": "\u5B58\u5728\u51B2\u7A81\u6216\u6765\u6E90\u4E0D\u4E00\u81F4\uFF0C\u672A\u81EA\u52A8\u5BFC\u5165\uFF08\u8BF7\u67E5\u770B\u51B2\u7A81\u6E05\u5355\uFF09",
    "import.autoImportFailed": "\u81EA\u52A8\u5BFC\u5165\u5931\u8D25\uFF1A{error}",
    "import.confirmReplacePlaceholder": "\u8F93\u5165 REPLACE \u786E\u8BA4\u6574\u5E93\u66FF\u6362",
    "import.importing": "\u5BFC\u5165\u4E2D\u2026",
    "import.replaceImport": "\u6E05\u7A7A\u5E76\u5BFC\u5165",
    "import.runImport": "\u6267\u884C\u5BFC\u5165",
    "import.footdesc1": "\u4ECE\u672C\u63D2\u4EF6\u5BFC\u51FA\u7684 JSON \u6216\u522B\u7684\u5DE5\u5177\u7684\u8BB0\u5FC6 JSON \u90FD\u80FD\u5BFC\u5165\uFF1B\u8C03\u5EA6\u72B6\u6001\uFF08\u5F3A\u5EA6 / \u95F4\u9694 / \u590D\u4E60\u6B21\u6570\uFF09\u4E00\u8D77\u642C\uFF0C\u5BFC\u5165\u540E\u9057\u5FD8\u66F2\u7EBF\u63A5\u7740\u8D70\u3002",
    "import.footdesc2Before": "\u300C\u4ECE\u5907\u4EFD\u76EE\u5F55\u5BFC\u5165\u300D\u8D70\u7684\u662F\u5907\u4EFD\u76EE\u5F55\u91CC\u7684\u81EA\u5BB6\u5907\u4EFD\u6587\u4EF6 \u2014\u2014 \u628A\u8BE5\u76EE\u5F55\u6307\u5230\u7F51\u76D8/\u540C\u6B65\u76D8\u76EE\u5F55\uFF0C\u5C31\u662F",
    "import.footdesc2Bold": "\u5355\u5411\u8DE8\u673A\u540C\u6B65",
    "import.footdesc2After": "\u7684\u5165\u53E3\uFF08\u53E6\u4E00\u53F0\u673A\u5668\u70B9\u4E00\u4E0B\u5BFC\u5165\u5373\u53EF\uFF09\u3002",
    "embedding.statusTitle": "Embedding \u72B6\u6001",
    "embedding.loading": "\u6B63\u5728\u8BFB\u53D6\u72B6\u6001\u2026",
    "embedding.statusLoadFailed": "\u8BFB\u53D6\u72B6\u6001\u5931\u8D25\uFF1A{error}",
    "embedding.enabledLabel": "\u542F\u7528\uFF1A{enabled}",
    "embedding.enabledOn": "\u662F",
    "embedding.enabledOff": "\u5426",
    "embedding.statusLabel": "\u72B6\u6001\uFF1A{status}",
    "embedding.stateDisabled": "\u5DF2\u5173\u95ED",
    "embedding.stateUnavailable": "\u4E0D\u53EF\u7528",
    "embedding.stateReady": "\u5C31\u7EEA",
    "embedding.stateUnknown": "\u672A\u77E5",
    "embedding.reasonLabel": "\u539F\u56E0\uFF1A{reason}",
    "embedding.modelDim": "\u6A21\u578B\uFF1A{model} \xB7 \u7EF4\u5EA6\uFF1A{dim}",
    "embedding.indexSummary": "\u7D22\u5F15\uFF1A{indexed}/{total}",
    "embedding.indexExtra": "\u5F85\u5904\u7406 {pending} \xB7 \u8FC7\u671F {stale}",
    "embedding.reason.none": "\u65E0",
    "embedding.reasonWithDetail": "{reason}\uFF08{detail}\uFF09",
    "embedding.reasonUnknown": "\u672A\u77E5\u539F\u56E0\uFF1A{reason}",
    "embedding.reason.disabled": "\u5DF2\u5173\u95ED",
    "embedding.reason.unavailable": "\u4E0D\u53EF\u7528",
    "embedding.reason.ready": "\u5C31\u7EEA",
    "embedding.reason.provider-not-installed": "\u672C\u5730 embedding \u8FD0\u884C\u65F6\u672A\u5B89\u88C5",
    "embedding.reason.missing-provider": "\u672A\u914D\u7F6E Embedding \u63D0\u4F9B\u65B9",
    "embedding.reason.missing-model-path": "\u672A\u914D\u7F6E\u672C\u5730\u6A21\u578B\u76EE\u5F55",
    "embedding.reason.optional-package-missing": "\u672A\u5B89\u88C5\u53EF\u9009\u4F9D\u8D56 @huggingface/transformers",
    "embedding.reason.model-path-missing": "\u6A21\u578B\u76EE\u5F55\u4E0D\u5B58\u5728",
    "embedding.reason.model-path-not-directory": "\u6A21\u578B\u8DEF\u5F84\u4E0D\u662F\u76EE\u5F55",
    "embedding.reason.model-files-missing": "\u6A21\u578B\u76EE\u5F55\u7F3A\u5C11\u5FC5\u9700\u6587\u4EF6",
    "embedding.reason.model-config-invalid": "\u6A21\u578B config.json \u65E0\u6548",
    "embedding.reason.provider-timeout": "\u52A0\u8F7D\u672C\u5730\u6A21\u578B\u8D85\u65F6",
    "embedding.reason.embed-timeout": "\u751F\u6210\u5411\u91CF\u8D85\u65F6",
    "embedding.reason.provider-load-failed": "\u52A0\u8F7D\u672C\u5730\u6A21\u578B\u5931\u8D25",
    "embedding.reason.provider-unavailable": "\u672C\u5730\u6A21\u578B\u4E0D\u53EF\u7528",
    "embedding.reason.local-backend-unavailable": "\u672C\u5730 embedding \u540E\u7AEF\u4E0D\u53EF\u7528",
    "embedding.reason.embed-failed": "\u751F\u6210\u5411\u91CF\u5931\u8D25",
    "embedding.reason.invalid-dim": "\u5411\u91CF\u7EF4\u5EA6\u65E0\u6548",
    "embedding.reason.invalid-vector": "\u5411\u91CF\u65E0\u6548",
    "embedding.reason.invalid-vectors": "\u5411\u91CF\u65E0\u6548",
    "embedding.reason.empty-text": "\u8F93\u5165\u5185\u5BB9\u4E3A\u7A7A",
    "embedding.reason.create-failed": "\u521B\u5EFA embedding \u670D\u52A1\u5931\u8D25",
    "embedding.reason.invalid-service": "embedding \u670D\u52A1\u65E0\u6548",
    "embedding.reason.config-failed": "\u8BFB\u53D6 embedding \u914D\u7F6E\u5931\u8D25",
    "embedding.reason.texts-not-array": "\u8F93\u5165\u4E0D\u662F\u6570\u7EC4",
    "embedding.testBtn": "\u68C0\u6D4B / \u6D4B\u8BD5",
    "embedding.testing": "\u68C0\u6D4B\u4E2D\u2026",
    "embedding.testOk": "\u68C0\u6D4B\u901A\u8FC7\uFF0C\u5411\u91CF\u7EF4\u5EA6\uFF1A{dim}",
    "embedding.testFailed": "\u68C0\u6D4B\u5931\u8D25\uFF1A{reason}",
    "embedding.testError": "\u68C0\u6D4B\u8BF7\u6C42\u5931\u8D25\uFF1A{error}",
    "embedding.rebuildBtn": "\u91CD\u5EFA\u7D22\u5F15",
    "embedding.rebuilding": "\u91CD\u5EFA\u4E2D\u2026",
    "embedding.rebuildDone": "\u91CD\u5EFA\u5B8C\u6210\uFF1A\u5DF2\u7D22\u5F15 {indexed} \xB7 \u8DF3\u8FC7 {skipped} \xB7 \u79FB\u9664 {removed} \xB7 \u5F85\u5904\u7406 {pending} \xB7 \u603B\u8BA1 {total}",
    "embedding.rebuildFailed": "\u91CD\u5EFA\u5931\u8D25\uFF1A{reason}",
    "embedding.rebuildError": "\u91CD\u5EFA\u8BF7\u6C42\u5931\u8D25\uFF1A{error}",
    "onboarding.title": "\u6B22\u8FCE\u4F7F\u7528\u5FC6\u67A2",
    "onboarding.stepOf": "\u7B2C {current} / {total} \u6B65",
    "onboarding.step1Title": "\u5148\u4E86\u89E3\u9ED8\u8BA4\u7684\u5B89\u5168\u8FB9\u754C",
    "onboarding.step1Desc": "\u5FC6\u67A2\u9ED8\u8BA4\u91C7\u7528\u4E25\u683C\u5BA1\u6838\u4E0E\u672C\u5730\u4F18\u5148\u7B56\u7565\uFF1A\u6240\u6709\u8BB0\u5FC6\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u672A\u7ECF\u4F60\u660E\u786E\u786E\u8BA4\u4E0D\u4F1A\u5F00\u542F\u4EFB\u4F55\u51FA\u7AD9\u5904\u7406\u3002",
    "onboarding.bulletStrict": "\u9ED8\u8BA4\u4E25\u683C\u5BA1\u6838\uFF08auditMode=all\uFF09\uFF1A\u65B0\u5199\u5165\u7684\u957F\u671F\u8BB0\u5FC6\u5148\u8FDB\u5165\u5BA1\u6838\u4E2D\u5FC3\uFF0C\u786E\u8BA4\u540E\u624D\u751F\u6548\u3002",
    "onboarding.bulletLocal": "\u672C\u5730\u8BB0\u5F55\u4E0E\u672C\u5730\u5411\u91CF\u53EC\u56DE\uFF08vectorRecall=true\uFF09\uFF1A\u68C0\u7D22\u4E0E\u5B58\u50A8\u90FD\u5728\u672C\u673A\u5B8C\u6210\uFF0C\u96F6\u51FA\u7AD9\u3002",
    "onboarding.bulletNoOutbound": "\u9ED8\u8BA4\u4E0D\u5F00\u542F LLM \u84B8\u998F\u3001\u8BED\u4E49\u6269\u5199\u3001embedding \u4E0E LLM \u4EBA\u683C\u5408\u6210\uFF0C\u53EA\u6709\u4F60\u663E\u5F0F\u5F00\u542F\u5E76\u9009\u62E9 Provider \u540E\u624D\u4F1A\u51FA\u7AD9\u3002",
    "onboarding.backupHint": "\u81EA\u52A8\u5907\u4EFD\u9ED8\u8BA4\u5173\u95ED\uFF1B\u5982\u679C\u4EE5\u540E\u5F00\u542F\uFF0C\u5EFA\u8BAE\u542F\u7528\u52A0\u5BC6\u5E76\u8BBE\u7F6E\u73AF\u5883\u53D8\u91CF MEMORY_LATTICE_BACKUP_PASSPHRASE\uFF0C\u53E3\u4EE4\u53EA\u4ECE\u73AF\u5883\u53D8\u91CF\u8BFB\u53D6\u3002",
    "onboarding.next": "\u4E0B\u4E00\u6B65",
    "onboarding.back": "\u4E0A\u4E00\u6B65",
    "onboarding.step2Title": "\u68C0\u6D4B\u8FD0\u884C\u73AF\u5883",
    "onboarding.step2Desc": "\u68C0\u67E5\u53EF\u7528\u7684\u6A21\u578B Provider \u4E0E\u672C\u673A\u6570\u636E\u76EE\u5F55\uFF0C\u4FBF\u4E8E\u4F60\u4E86\u89E3\u5F53\u524D\u73AF\u5883\uFF1B\u6CA1\u6709 Provider \u4E5F\u4E0D\u5F71\u54CD\u672C\u5730\u8BB0\u5F55\u4E0E\u68C0\u7D22\u3002",
    "onboarding.providerTitle": "Provider \u68C0\u6D4B",
    "onboarding.providerChecking": "\u6B63\u5728\u68C0\u6D4B Provider\u2026",
    "onboarding.providerNone": "\u672A\u68C0\u6D4B\u5230 Provider\uFF0C\u4E0D\u5F71\u54CD\u672C\u5730\u8BB0\u5F55\u4E0E\u68C0\u7D22\u3002",
    "onboarding.providerFound": "\u68C0\u6D4B\u5230 {count} \u4E2A Provider\uFF1A{names}",
    "onboarding.providerError": "Provider \u68C0\u6D4B\u5931\u8D25\uFF1A{error}",
    "onboarding.vaultTitle": "\u6570\u636E\u76EE\u5F55",
    "onboarding.vaultLoading": "\u6B63\u5728\u8BFB\u53D6\u6570\u636E\u76EE\u5F55\u2026",
    "onboarding.vaultError": "\u8BFB\u53D6\u6570\u636E\u76EE\u5F55\u5931\u8D25\uFF1A{error}",
    "onboarding.vaultEmpty": "\u672A\u8FD4\u56DE\u6570\u636E\u76EE\u5F55\u8DEF\u5F84",
    "onboarding.copy": "\u590D\u5236\u8DEF\u5F84",
    "onboarding.copyAria": "\u590D\u5236\u6570\u636E\u76EE\u5F55\u8DEF\u5F84",
    "onboarding.copied": "\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F",
    "onboarding.copyFailed": "\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u8DEF\u5F84\u590D\u5236",
    "onboarding.step3Title": "\u9009\u62E9\u521D\u59CB\u5316\u65B9\u5F0F",
    "onboarding.step3Desc": "\u8BF7\u660E\u786E\u9009\u62E9\u4E00\u79CD\u65B9\u5F0F\u3002\u5728\u4F60\u70B9\u51FB\u786E\u8BA4\u4E4B\u524D\uFF0C\u4E0D\u4F1A\u5199\u5165\u4EFB\u4F55\u914D\u7F6E\u3002",
    "onboarding.optionStrictTitle": "A \xB7 \u4FDD\u6301\u4E25\u683C\uFF08\u9ED8\u8BA4\u63A8\u8350\uFF09",
    "onboarding.optionStrictDesc": "\u53EA\u5199\u5165 auditMode=all \u4E0E onboardingDone=true\uFF0C\u5176\u4ED6\u8BBE\u7F6E\u4FDD\u6301\u539F\u6837\u3002",
    "onboarding.optionStrictAction": "\u4FDD\u6301\u4E25\u683C",
    "onboarding.optionRecommendedTitle": "B \xB7 \u5E94\u7528\u63A8\u8350\u914D\u7F6E",
    "onboarding.optionRecommendedDesc": "\u663E\u5F0F\u5199\u5165\u4EE5\u4E0B\u63A8\u8350\u503C\uFF08\u4E0D\u4F1A\u6539\u52A8\u5907\u4EFD\u3001\u52A0\u5BC6\u3001\u6570\u636E\u76EE\u5F55\u7B49\u5176\u4ED6\u952E\uFF0C\u4E5F\u4E0D\u4F1A\u5F00\u542F\u51FA\u7AD9\u6216 embedding\uFF09\uFF1A",
    "onboarding.recommendedAudit": "auditMode=all\uFF08\u9ED8\u8BA4\u4E25\u683C\u5BA1\u6838\uFF09",
    "onboarding.recommendedStm": "stmTtlHours=48\uFF08\u77ED\u671F\u8BB0\u5FC6 48 \u5C0F\u65F6\u8FC7\u671F\uFF09",
    "onboarding.recommendedVector": "vectorRecall=true\uFF08\u672C\u5730\u5411\u91CF\u53EC\u56DE\uFF09",
    "onboarding.recommendedSemantic": "semanticRecall=false\uFF08\u5173\u95ED\u6A21\u578B\u8BED\u4E49\u6269\u5199\uFF09",
    "onboarding.recommendedDistill": "distillEnabled=false\uFF08\u5173\u95ED LLM \u84B8\u998F\uFF09",
    "onboarding.recommendedEmbedding": "embeddingEnabled=false\uFF08\u5173\u95ED embedding\uFF09",
    "onboarding.recommendedPersona": "personaAutoSynth=false\uFF08\u5173\u95ED LLM \u4EBA\u683C\u5408\u6210\uFF09",
    "onboarding.optionRecommendedAction": "\u5E94\u7528\u63A8\u8350\u914D\u7F6E",
    "onboarding.auditNoneLabel": "\u514D\u5BA1\u6A21\u5F0F\uFF08\u4E0D\u63A8\u8350\uFF09",
    "onboarding.auditNoneWarn": "\u8B66\u544A\uFF1A\u514D\u5BA1\u6A21\u5F0F\u4E0B\uFF0C\u81EA\u52A8\u6355\u83B7\u7684\u76F4\u63A5\u8BB0\u5FC6\u4F1A\u8DF3\u8FC7\u5BA1\u6838\u76F4\u63A5\u8FDB\u5165\u53EF\u7528\u8BB0\u5FC6\uFF1B\u81EA\u52A8\u6765\u6E90\u7684\u8BB0\u5FC6\u4ECD\u4E0D\u4F1A\u8FDB\u5165\u7CFB\u7EDF\u63D0\u793A\u3002\u6B64\u9009\u9879\u4F1A\u663E\u8457\u964D\u4F4E\u5BF9\u5199\u5165\u5185\u5BB9\u7684\u628A\u5173\u529B\u5EA6\u3002",
    "onboarding.auditNoneConfirm": "\u6211\u5DF2\u7406\u89E3\u98CE\u9669\uFF0C\u4ECD\u8981\u5173\u95ED\u5BA1\u6838",
    "onboarding.saving": "\u4FDD\u5B58\u4E2D\u2026",
    "onboarding.saveFailed": "\u4FDD\u5B58\u5931\u8D25\uFF1A{error}",
    "onboarding.skip": "\u8DF3\u8FC7",
    "onboarding.skipHint": "\u8DF3\u8FC7\u4EC5\u6807\u8BB0\u5DF2\u5B8C\u6210\uFF0C\u4E0D\u4F1A\u4FEE\u6539\u5176\u4ED6\u914D\u7F6E\u3002",
    "sidebar.modalCloseAria": "\u5173\u95ED\u8BB0\u5FC6\u5E93\u5F39\u7A97"
  },
  en: {
    "brand.title": "Memory Lattice",
    "brand.footerTitle": "Memory Lattice",
    "brand.memory": "Memory Lattice",
    "brand.modalTitle": "Memory Lattice",
    "nav.ariaLabel": "Memory Lattice pages",
    "tab.overview": "Overview",
    "tab.list": "Memories",
    "tab.review": "Review",
    "tab.persona": "Persona",
    "tab.graph": "Nebula",
    "tab.config": "Settings",
    "tab.recycle": "Trash",
    "tab.about": "About",
    "common.retry": "Retry",
    "common.close": "Close",
    "common.delete": "Delete",
    "common.restore": "Restore",
    "common.purge": "Delete forever",
    "common.approve": "Approve",
    "common.reject": "Reject",
    "common.reinforce": "Reinforce",
    "common.sleep": "Sleep",
    "common.awaken": "Wake",
    "common.refresh": "Refresh",
    "common.collapse": "Collapse",
    "common.loadMore": "Load more",
    "common.clearFilters": "Clear filters",
    "common.add": "Add",
    "common.dash": "\u2014",
    "common.unknownError": "Unknown error",
    "common.unknownReason": "Unknown reason",
    "common.unknownSource": "Unknown source",
    "common.versionUnknown": "Version unknown",
    "common.timeUnknown": "Time unknown",
    "common.noSummary": "(No summary)",
    "prefs.title": "General preferences",
    "language.label": "Interface language",
    "language.auto": "Follow DSH host language",
    "language.zhCN": "\u7B80\u4F53\u4E2D\u6587",
    "language.en": "English",
    "language.hint": "\u201CFollow DSH host language\u201D uses the host UI language and falls back to Simplified Chinese when unrecognized. Changes apply immediately and save automatically.",
    "language.current": "Currently active: {language}",
    "language.saved": "Interface language switched",
    "language.saveFailed": "Failed to save language preference: ",
    "kind.knowledge": "Knowledge",
    "kind.decision": "Decision",
    "kind.mistake": "Pitfall",
    "kind.preference": "Preference",
    "kind.goal": "Goal",
    "kind.trait": "Trait",
    "kind.event": "Event",
    "kind.fact": "Fact",
    "status.active": "Active",
    "status.pending": "Pending",
    "status.sleeping": "Sleeping",
    "status.rejected": "Rejected",
    "status.deleted": "Trash",
    "status.restore": "Restore",
    "layer.ltm": "Long-term",
    "layer.stm": "Short-term",
    "source.manual": "Manual",
    "source.agent": "Assistant",
    "source.auto": "Auto-captured",
    "source.auto-fallback": "Auto (fallback)",
    "source.promotion": "Promoted from STM",
    "source.migration": "Legacy migration",
    "source.import": "Import",
    "trigger.manual": "Manual",
    "trigger.scheduled": "Scheduled",
    "trigger.auto": "Auto",
    "trigger.import": "Import",
    "trigger.live-aggregate": "Live aggregate",
    "trigger.exclusion-refresh": "Re-aggregated after exclusions; awaiting next synthesis",
    "trigger.scheduled-fallback": "Scheduled (fallback: LLM failed)",
    "trigger.manual-fallback": "Manual (fallback: LLM failed)",
    "sort.updated_desc": "Recently updated",
    "sort.created_desc": "Newest first",
    "sort.created_asc": "Oldest first (longest wait)",
    "sort.updated_asc": "Least recently updated",
    "sort.strength_desc": "Strength: high to low",
    "sort.strength_asc": "Strength: low to high",
    "node.aria": "Node #{id} details",
    "node.closeAria": "Close info card",
    "node.strength": "Strength",
    "node.strengthAria": "Strength {value}",
    "node.created": "Created {date}",
    "node.links": "{n} links",
    "curve.emptyTitle": "No forgetting curve yet",
    "curve.emptyDesc": "Once long-term memories build up, this shows the average actual strength over the last 30 days by creation week.",
    "curve.legendActual": "Actual average strength",
    "curve.legendTheory": "Theoretical retention (scaled to max strength)",
    "curve.aria": "Forgetting curve: actual average strength and theoretical retention",
    "curve.weeksAgo": "{n}w ago",
    "strength.high": "High",
    "strength.mid": "Medium",
    "strength.low": "Low",
    "strength.aria": "Long-term strength distribution: {high} high, {mid} medium, {low} low",
    "card.collapse": "Collapse content",
    "card.expand": "Expand content",
    "card.strength": "Strength {value}",
    "card.shortTerm": "Short-term",
    "card.quickApproveAria": "Quick approve #{id}",
    "card.quickApproveTitle": "Approve this pending memory",
    "card.quickRejectAria": "Quick reject #{id}",
    "card.quickRejectTitle": "Reject this pending memory",
    "card.confirmDelete": "Move to Trash? You can restore it from Trash later.",
    "card.confirmPurge": "Permanently delete this memory? This cannot be undone.",
    "card.confirmPurgeAll": "Permanently delete everything in Trash? This cannot be undone.",
    "card.reviewed": "Reviewed {n}\xD7",
    "card.hits": "Matched {n}\xD7",
    "card.deletedAt": "Deleted {time}",
    "action.approve": "Approve",
    "action.reject": "Reject",
    "action.reinforce": "Reinforce",
    "action.sleep": "Sleep",
    "action.awaken": "Wake",
    "action.delete": "Delete",
    "action.restore": "Restore",
    "action.done": "#{id} {status} done",
    "action.reinforced": "#{id} reinforced",
    "action.reinforceFailed": "Reinforce failed: {error}",
    "action.purged": "#{id} permanently deleted",
    "action.purgeFailed": "Permanent delete failed: {error}",
    "action.trashCleared": "Trash emptied ({n} items)",
    "action.trashClearFailed": "Failed to empty trash: {error}",
    "error.unknown": "Unknown error",
    "error.network": "Cannot reach local service ({detail})",
    "error.networkDetail": "Network error",
    "error.opFailed": "Operation failed: {error}",
    "error.patrolFailed": "Failed: {error}",
    "error.saveFailed": "Save failed: {error}",
    "error.saveFailedPlain": "Save failed",
    "error.connFailed": "Failed to connect to the memory vault: {error}. This does not mean your memories are empty \u2014 the data is still here; the panel just could not reach the local service. Restart DSH and try again.",
    "error.paneFailed": "Failed to load this page: {error}. Your data is still here; you can retry.",
    "error.sweepFailed": "Sweep failed: {error}",
    "error.synthFailed": "Synthesis failed: {error}",
    "error.snapshotFailed": "Failed to open snapshot: {error}",
    "toast.saved": "Settings saved",
    "toast.patrolDone": "Night patrol complete: {summary}",
    "toast.patrolFail": "Night patrol failed",
    "toast.patrolHandled": "Done",
    "toast.sweepDone": "Sweep complete: decayed {decayed} \xB7 slept {slept} \xB7 promoted {promoted} \xB7 expired {expired}",
    "toast.synthStart": "Synthesizing persona\u2026",
    "toast.synthDone": "Persona v{id} generated ({mode}){note}",
    "toast.synthModeLlm": "model synthesis",
    "toast.synthDegraded": "LLM synthesis failed; fell back to local aggregation (degraded), retrying next cycle",
    "toast.synthModeFallback": "local fallback aggregation",
    "toast.kept": "Kept",
    "toast.ignored": "Ignored",
    "toast.markedDone": "Marked done",
    "toast.excluded": "Excluded from persona",
    "toast.restored": "Restored",
    "overview.title": "Overview",
    "overview.subtitle": "Memory health, night patrol queue, and today's working memory",
    "stats.ltmTitle": "View long-term memories",
    "stats.ltmLabel": "Long-term",
    "stats.stmTitle": "View short-term memories",
    "stats.stmLabel": "Short-term",
    "stats.pendingTitle": "Go to review center",
    "stats.pendingLabel": "Pending review",
    "stats.pendingMeta": "Go to review",
    "stats.dueTitle": "Long-term memories due for review",
    "stats.dueLabel": "Due for review",
    "stats.dueMeta": "Due for review",
    "stats.sleepingTitle": "View sleeping memories",
    "stats.sleepingLabel": "Sleeping",
    "stats.viewList": "View list",
    "health.title": "Memory strength distribution (long-term)",
    "health.sweepNow": "Sweep now",
    "curvePanel.title": "Forgetting curve (actual strength, last 30 days)",
    "curvePanel.sub": "By creation week \xB7 up to 5 weeks",
    "patrol.titleWithDay": "Night patrol \xB7 {day}",
    "patrol.noReport": "No report yet",
    "patrol.viewReport": "View report",
    "patrol.hideReport": "Collapse",
    "patrol.processQueue": "Process queue",
    "patrol.hideQueue": "Hide queue",
    "patrol.runNow": "Run now",
    "patrol.emptyHint": "Generated automatically after 18:00 each day (or click \u201CRun now\u201D)",
    "patrol.queueTitle": "Night patrol queue \xB7 act directly",
    "patrol.queueTruncated": " (scanned only the latest {n})",
    "patrol.queueEmpty": "Queue is empty \u2713",
    "patrol.neverHit": "Never recalled ({n}) \xB7 memories that were never used",
    "patrol.keepStrengthen": "Keep & reinforce",
    "patrol.dups": "Possible duplicates ({n} pairs) \xB7 keep one, archive the other",
    "patrol.keepA": "Keep A",
    "patrol.keepB": "Keep B",
    "patrol.conflicts": "Possible conflicts ({n} pairs) \xB7 opposite claims, keep one",
    "patrol.deleteB": "Delete B",
    "patrol.deleteA": "Delete A",
    "patrol.sleepBoth": "Sleep both",
    "patrol.fading": "Fading ({n}) \xB7 weak and about to sleep",
    "patrol.letSleep": "Let it sleep",
    "patrol.unclassified": "Unclassified ({n}) \xB7 add a tag to include it in the nebula",
    "patrol.tagPlaceholder": "Type a tag and press Enter",
    "patrol.tagAria": "Add a tag to #{id}",
    "schedule.title": "Schedule health",
    "schedule.refresh": "Refresh",
    "schedule.loading": "Loading schedule status\u2026",
    "schedule.unavailable": "Schedule status unavailable: {error}",
    "schedule.patrol": "Night patrol",
    "schedule.backup": "Auto backup",
    "schedule.persona": "Persona",
    "schedule.enabled": "Enabled",
    "schedule.disabled": "Disabled",
    "schedule.overdue": "Overdue (may be delayed while host was closed)",
    "schedule.lastAt": "Last: {time}",
    "schedule.nextAt": "Next expected: {time}",
    "schedule.lastDay": "Last date: {day}",
    "schedule.never": "No record yet",
    "schedule.intervalHours": "Every {hours} hours",
    "schedule.patrolHour": "Daily after {hour}:00",
    "schedule.checkedAt": "Checked at {time}",
    "working.title": "To-dos / promises (working memory)",
    "working.pendingCount": "{n} open",
    "working.suggested": "Suggested",
    "working.promise": "Promise",
    "working.todo": "To-do",
    "working.empty": "No to-dos or promises.",
    "working.keep": "Keep",
    "working.ignore": "Ignore",
    "working.complete": "Complete",
    "list.title": "Memories",
    "list.subtitle": "Browse, search, filter, and review all memories",
    "list.searchPlaceholder": "Search title or content\u2026",
    "list.searchAria": "Search memories",
    "filter.layerAria": "Filter by layer",
    "filter.allLayers": "All layers",
    "filter.statusAria": "Filter by status",
    "filter.allStatuses": "All (no trash)",
    "filter.kindAria": "Filter by kind",
    "filter.allKinds": "All kinds",
    "filter.sortAria": "Sort by",
    "filter.sourceAria": "Filter by source",
    "filter.allSources": "All sources",
    "filter.rangeAria": "Filter by submission time",
    "filter.allTime": "All time",
    "filter.today": "Submitted today",
    "filter.7d": "Last 7 days",
    "filter.30d": "Last 30 days",
    "filter.groupAria": "Group list by",
    "filter.groupKind": "Group by kind",
    "filter.groupNone": "No grouping (sort order)",
    "list.query": "Search",
    "list.count": "{n} memories",
    "list.countFiltered": "{n} filtered memories",
    "list.loading": "Loading memories\u2026",
    "list.loadErrorTitle": "Unable to load memories",
    "list.loadErrorDesc": "The local service may not be ready yet. Use \u201CRetry\u201D above.",
    "list.emptyFilteredTitle": "No memories match these filters",
    "list.emptyTitle": "Your memory vault is empty",
    "list.emptyFilteredDesc": "Try clearing the search or relaxing the filters.",
    "list.emptyDesc": "Enable auto-capture in Settings, or ask the assistant to write your first memory with memory_write.",
    "list.goConfig": "Open settings",
    "list.shown": "Showing {shown} of {total}",
    "recycle.title": "Trash",
    "recycle.subtitle": "{n} deleted memories",
    "recycle.subtitleEmpty": "Deleted memories are kept here",
    "recycle.emptyBtn": "Empty trash",
    "recycle.note": "Items in Trash are not really gone yet \u2014 \u201CRestore\u201D returns them to their previous state (sleeping stays sleeping; otherwise active). Only \u201CDelete forever\u201D or \u201CEmpty trash\u201D removes them permanently.",
    "recycle.emptyTitle": "Trash is empty",
    "recycle.emptyDesc": "Deleted memories appear here first and can be restored or permanently deleted.",
    "recycle.shown": "Showing {shown} of {total}",
    "review.title": "Review center",
    "review.subtitle": "Long-term writes and promotions pass through here: approve \u2192 active and eligible for recall; reject \u2192 Rejected (can be resubmitted)",
    "review.searchPlaceholder": "Search pending titles",
    "review.searchAria": "Search pending memories",
    "review.totalPending": "{n} pending in total",
    "review.totalPendingFiltered": "Filtered: {n} pending",
    "review.expandGroup": "Expand {kind} pending memories",
    "review.collapseGroup": "Collapse {kind} pending memories",
    "review.countPending": "{n} pending",
    "review.collapsedSuffix": " \xB7 collapsed",
    "review.flatTitle": "Current sort order",
    "review.emptyFilteredTitle": "No pending memories match these filters",
    "review.emptyTitle": "Review queue is empty",
    "review.emptyDesc": "New long-term memories and short-term promotions appear here; they join recall only after approval.",
    "review.shown": "Showing {shown} of {total} pending",
    "review.shownGroupedSuffix": " (group counts cover loaded items only)",
    "review.batchBar": "Batch actions",
    "review.selectedCount": "{n} selected",
    "review.selectAll": "Select all visible",
    "review.clearSelection": "Clear selection",
    "review.batchApprove": "Approve selected ({n})",
    "review.batchReject": "Reject selected ({n})",
    "review.batchConfirmApprove": "Approve {n} selected pending memories?",
    "review.batchConfirmReject": "Reject {n} selected pending memories?",
    "review.batchBusy": "Working\u2026",
    "review.batchDone": "Processed {ok}, failed {failed}",
    "review.batchFailedItem": "#{id} failed: {error}",
    "review.batchFailuresTitle": "Some items failed",
    "review.batchPartialKeep": "Failed items remain selected for retry",
    "review.selectItemAria": "Select pending memory #{id}",
    "review.selectAllAria": "Select all visible pending memories",
    "review.summaryTitle": "Pending summary",
    "review.summarySources": "Sources: {sources}",
    "review.sourceCount": "{source} {n}",
    "review.duplicatesTitle": "Possible duplicates",
    "review.duplicatesNone": "No same-title duplicates in the current list",
    "review.duplicatesGroup": "{title} \xD7 {n}",
    "review.shortcutHint": "Shortcuts: Ctrl/Cmd+A select all \xB7 Ctrl/Cmd+Enter approve selected \xB7 Ctrl/Cmd+Shift+Enter reject selected \xB7 Esc clear selection",
    "persona.title": "Persona",
    "persona.loadingTitle": "Loading persona\u2026",
    "persona.loadingDesc": "Loading current persona, evidence, and snapshot history",
    "persona.errorTitle": "Unable to load persona",
    "persona.emptyTitle": "No persona yet",
    "persona.errorDesc": "The local service is not ready yet. Use \u201CRetry\u201D above.",
    "persona.emptyDesc": "Synthesize once long-term memories contain traits, preferences, or goals \u2014 or click below to synthesize now.",
    "persona.synthesizeNow": "Synthesize now",
    "persona.currentSnapshot": "Current snapshot \xB7 {time}",
    "persona.liveAggregate": "Live aggregate \xB7 not saved yet",
    "persona.noCurrent": "No current persona",
    "persona.historyCount": " \xB7 {n} earlier versions",
    "persona.currentTitle": "Current persona",
    "persona.snapshotVersion": "Snapshot",
    "persona.liveShort": "Live aggregate",
    "persona.emptyCurrentDesc": "Once long-term memories contain traits, preferences, or goals, click \u201CSynthesize now\u201D to create the first persona.",
    "persona.evidenceTitle": "Persona evidence",
    "persona.evidenceInUse": "{n} in use",
    "persona.evidenceExcludedCount": " \xB7 {n} excluded",
    "persona.evidenceStrength": "Strength {value}",
    "persona.evidenceExcludeBtn": "Exclude",
    "persona.evidenceEmptyTitle": "No evidence is currently used",
    "persona.evidenceEmptyDesc": "Traits, preferences, and goals from long-term memories will be listed here automatically.",
    "persona.excludedSummary": "Excluded ({n}) \xB7 not used in the next synthesis",
    "persona.timelineTitle": "Growth timeline",
    "persona.timelineCount": "{n} snapshots",
    "persona.currentBadge": "Current",
    "persona.materials": "{n} sources",
    "persona.materialsDot": " \xB7 {n} sources",
    "persona.emptyTimelineTitle": "No snapshot history yet",
    "persona.emptyTimelineDesc": "After you click \u201CSynthesize now\u201D, the current persona is saved as the first snapshot and every later change will appear here.",
    "persona.viewingTitle": "Snapshot #{id}",
    "persona.diffTitle": "Differences from current version",
    "persona.diffAdded": "{n} lines added",
    "persona.diffRemoved": "{n} lines removed",
    "persona.diffSame": "Identical to the current version.",
    "persona.diffMore": "Showing the first 5 changed lines (added {added} \xB7 removed {removed} total).",
    "persona.evidenceChain": "Evidence for this snapshot ({n})",
    "persona.evidenceMetaHits": "Matched {hits} \xB7 confirmed {confirmed}\xD7",
    "persona.evidenceMetaReview": " \xB7 reviewed {date}",
    "graph.title": "Memory nebula",
    "graph.nodesSummary": "\xB7 {n} nodes",
    "graph.truncated": " ({total} total; showing the {shown} strongest)",
    "graph.autoRotateOn": "\u25C9 Rotate",
    "graph.autoRotateOff": "\u25CB Rotate",
    "graph.labelsOn": "\u25C9 Labels",
    "graph.labelsOff": "\u25CB Labels",
    "graph.resetView": "Reset view",
    "graph.resetViewTitle": "Return to the default view and zoom (or double-click empty canvas)",
    "graph.expand": "Expand",
    "graph.canvasAria": "Memory nebula (keyboard-friendly node list below)",
    "graph.loadingTitle": "Drawing memory nebula\u2026",
    "graph.loadingDesc": "Loading nodes and links",
    "graph.errorTitle": "Failed to load nebula",
    "graph.emptyTitle": "Not enough memories to draw a nebula yet",
    "graph.emptyDesc": "Chat for a few turns, or ask the assistant to write a few long-term memories, then come back.",
    "graph.reload": "Reload",
    "graph.tooFew": "Not enough memories to draw a nebula yet \u2014 chat for a few turns and come back.",
    "graph.legendAria": "Nebula legend and controls",
    "graph.hint": "Drag empty space to rotate \xB7 drag nodes to arrange \xB7 scroll to zoom \xB7 click to focus \xB7 double-click empty space to reset",
    "graph.modalHint": "Drag empty space to rotate \xB7 drag nodes to arrange \xB7 scroll to zoom \xB7 click to focus",
    "graph.nodeList": "Node list (keyboard / accessible entry, {n} total)",
    "graph.fullAria": "Memory nebula fullscreen",
    "graph.closeFullAria": "Close fullscreen nebula",
    "about.tagline": "A local DSH memory plugin with an Ebbinghaus forgetting curve: short-term memories expire, long-term memories are reviewed with SM-2, unused ones sleep and can wake up, new memories pass through review, and a persona grows out of your memories.",
    "about.card1Title": "Memory lifecycle",
    "about.card1Desc": "Short-term and long-term layers, Ebbinghaus decay, SM-2 review, sleeping and waking; strength changes appear in the forgetting curve.",
    "about.card2Title": "Review and control",
    "about.card2Desc": "Long-term writes pass through the review center first, with traceable sources and states; audit mode syncs only from host settings and cannot be changed by imports.",
    "about.card3Title": "Forgetting curve and nebula",
    "about.card3Desc": "A 30-day average strength curve plus an interactive 3D memory nebula clustered by kind and lit by strength.",
    "about.card4Title": "Local vector recall",
    "about.card4Desc": "Distributional vectors run locally with zero outbound traffic, covering the \u201Csame meaning, different words\u201D retrieval gap.",
    "about.card5Title": "Backup and migration",
    "about.card5Desc": "Full and incremental backups, passphrase encryption, cross-device sync, and multi-format import previews \u2014 scheduling state moves with your memories.",
    "about.card6Title": "Persona and night patrol",
    "about.card6Desc": "Builds a persona from long-term memories continuously; the nightly patrol produces a report and an actionable queue.",
    "about.privacyTitle": "Data and privacy",
    "about.privacy1": "No account, no telemetry, and zero outbound traffic by default; only when you explicitly enable distillation or LLM persona synthesis and choose a provider will the relevant text be sent to that provider.",
    "about.privacy2Prefix": "All memories are stored in a local SQLite vault: ",
    "about.privacy2Fallback": "(set by environment variable)",
    "about.privacy3": "Backups support passphrase encryption; the passphrase is read only from an environment variable and is never written to config, logs, or export files.",
    "about.license": "License: {license}",
    "about.author": "Author: {author}",
    "about.authorFallback": "Lumivox-wiz",
    "about.backupFormat": "Backup format: {format}",
    "about.homepage": "Project homepage \u2197",
    "about.errorTitle": "Unable to load plugin info",
    "about.loadingTitle": "Loading plugin info\u2026",
    "about.loadingDesc": "Version, data path, and metadata",
    "config.title": "Settings",
    "config.subtitle": "Capture, recall, retention, and backup settings; remember to save your changes",
    "config.unsaved": "Unsaved changes",
    "config.saved": "Settings saved",
    "config.saving": "Saving\u2026",
    "config.save": "Save settings",
    "config.reset": "Reset unsaved changes",
    "config.numErr": "Settings not saved: {error}",
    "config.saveErr": "Save failed: {error}",
    "config.leaveConfirm": "You have unsaved changes. They will be lost if you leave settings. Leave anyway?",
    "config.err.stmTtlHours": "Short-term TTL must be between 1 and 720 hours",
    "config.err.maxPerDay": "Daily write limit must be an integer \u2265 1",
    "config.err.captureMinChars": "Minimum capture length must be \u2265 0",
    "config.err.dedupThreshold": "Dedup threshold must be between 0.05 and 1 (0 would mark every long-term memory as a duplicate)",
    "config.err.recallLimit": "Recall limit must be between 1 and 20",
    "config.err.personaIntervalHours": "Persona synthesis interval must be between 6 and 168 hours",
    "config.err.maxMemories": "Capacity limit must be \u2265 0 (0 = unlimited)",
    "config.err.backupIntervalHours": "Auto-backup interval must be between 1 and 720 hours",
    "config.err.backupKeep": "Auto-backup keep count must be between 1 and 120",
    "config.providerEmpty": "The host has no available model providers",
    "config.auditTitle": "Review & capture",
    "config.auditHint": "Defaults work for most use cases",
    "config.auditMode": "Audit mode",
    "config.auditAll": "Review long-term writes",
    "config.auditNone": "Apply without review",
    "config.auditModeHint": "Short-term memories never require review (a 48-hour draft layer)",
    "config.autoCapture": "Auto-capture",
    "config.autoCaptureHint": "At the end of each turn, save worth-remembering content to short-term memory (local, no network)",
    "config.distillEnabled": "LLM distillation (sends data out)",
    "config.distillEnabledHint": "When enabled, sends up to 12,000 characters of each turn to your chosen model provider for compression; off by default",
    "config.distillProvider": "Distillation provider",
    "config.notSelectedNoOutbound": "Not selected (offline)",
    "config.distillProviderHint": "Required when distillation is enabled; if unselected, the plugin sends no requests",
    "config.distillModel": "Distillation model (optional)",
    "config.defaultModel": "Default model",
    "config.privacyHint": "Privacy boundary: auto-captured raw text stays in the local short-term layer and is never automatically inserted into the system prompt; only long-term memories you approve in the review center are injected (auto-captured sources are excluded even with review disabled). Zero outbound traffic when distillation is off; enabling it without a provider still sends nothing.",
    "config.recallTitle": "Recall & forgetting",
    "config.autoRecall": "Auto-recall injection",
    "config.autoRecallHint": "Injects memory rules, working memory, and persona into systemPrompt (trusted memories only)",
    "config.decayEnabled": "Forgetting decay",
    "config.decayEnabledHint": "When off, memories no longer sleep (not recommended \u2014 there is no forgetting without it)",
    "config.personaEnabled": "Persona",
    "config.personaEnabledHint": "Continuously builds a persona from long-term memories and injects it into sessions",
    "config.stmTtl": "Short-term TTL (hours)",
    "config.maxPerDay": "Daily write limit",
    "config.captureMinChars": "Minimum conversation length to capture",
    "config.dedupThreshold": "Dedup threshold (0\u20131)",
    "config.dedupThresholdHint": "Append to an existing memory instead of creating a new one when similarity exceeds this",
    "config.recallLimit": "Recall limit",
    "config.personaInterval": "Persona synthesis interval (hours)",
    "config.personaAutoSynth": "LLM persona synthesis (sends data out)",
    "config.personaAutoSynthHint": "When enabled, periodically sends persona material to the provider chosen below; off by default \u2014 when off, only local rules run with zero outbound traffic",
    "config.personaProvider": "Persona provider",
    "config.personaProviderNone": "Not selected (local only)",
    "config.personaProviderHintOn": "Select one, or every synthesis falls back to local aggregation",
    "config.personaProviderHintOff": "LLM synthesis is off, so this has no effect",
    "config.personaModel": "Persona model (optional)",
    "config.retentionTitle": "Retention & capacity",
    "config.maxMemories": "Vault capacity limit",
    "config.maxMemoriesHint": "When exceeded, the weakest unused memories are evicted first (core layer is exempt); 0 = unlimited",
    "config.conflictAutoResolve": "Auto-resolve conflicts",
    "config.conflictAutoResolveHint": "During night patrol, puts the conflicting side with 0 hits and strength < 1 to sleep (can wake up); off by default",
    "config.vectorRecall": "Local vector semantic recall",
    "config.vectorRecallHint": "Distributional vectors (local, zero outbound): covers \u201Csame meaning, different words\u201D recall gaps",
    "config.semanticRecall": "Model-expanded recall (sends data out)",
    "config.semanticRecallHint": "Rewrites queries with a model when memory_recall returns too few results; requires a provider and is off by default",
    "config.embeddingTitle": "Local embedding (optional)",
    "config.embeddingDesc": "Off by default; no network access or model downloads. When enabled, only the local model folder and optional local runtime package are used.",
    "config.embeddingEnabled": "Enable local embedding",
    "config.embeddingEnabledHint": "Save settings and configure a local model folder to activate; automatically falls back to existing recall when the package or model is missing",
    "config.embeddingProvider": "Embedding provider",
    "config.embeddingProviderNone": "Not selected (off)",
    "config.embeddingProviderLocal": "local (on-device ONNX model)",
    "config.embeddingProviderHint": "Only local is supported for now; empty means disabled",
    "config.embeddingModel": "Model name (optional)",
    "config.embeddingModelPlaceholder": "Leave empty to use the folder name",
    "config.embeddingModelHint": "Used only for identification and index matching; never triggers downloads",
    "config.embeddingModelPath": "Local model folder path",
    "config.embeddingModelPathPlaceholder": "e.g. D:\\models\\bge-small-zh-v1.5",
    "config.embeddingModelPathHint": "Must contain config.json, tokenizer.json, and onnx/*.onnx; nothing is downloaded",
    "config.backupTitle": "Scheduled backup",
    "config.backupTitleHint": "Off by default; the passphrase is read only from an environment variable",
    "config.backupAuto": "Enable scheduled backup",
    "config.backupAutoHint": "Periodically writes incremental backups into a vault folder; off by default",
    "config.backupEncrypt": "Encrypt automatic backups",
    "config.backupEncryptHint": "Requires the MEMORY_LATTICE_BACKUP_PASSPHRASE environment variable; skips instead of falling back to plaintext when missing",
    "config.backupInterval": "Auto-backup interval (hours)",
    "config.backupKeep": "Backups to keep (1\u2013120)",
    "config.backupDir": "Backup folder (inside-vault relative path or external sync folder)",
    "config.backupDirHint": "Leave empty to use backups/; you can also enter an inside-vault relative path or an existing absolute path / ~/... sync folder. An external folder must already exist and be a directory; out-of-bounds, vault-pointing, or invalid paths fall back to backups/ and show an error. External folders only read/write/clean memory-lattice-backup-*.json and never sync memory-lattice.db/-wal/-shm.",
    "config.syncAutoImport": "Auto-import conflict-free increments (optional)",
    "config.syncAutoImportHint": "Off by default. When enabled, you can run auto-import from the import panel for synced backups: only conflict-free changes from the same source are imported; conflicts, different sources, or no changes write nothing. It never changes audit mode or bypasses review.",
    "config.transferTitle": "Backup, export & import",
    "config.dangerTitle": "Danger zone",
    "config.dangerHint": "Irreversible \u2014 proceed with care",
    "config.wipeDesc": "Wiping the vault permanently deletes all memories, persona snapshots, working memory, and audit logs. It cannot be undone and requires two confirmations.",
    "config.wipeConfirm1": "This will permanently delete all memories, persona snapshots, working memory, and audit logs, with no way to undo it. Continue?",
    "config.wipeConfirm2": "Confirm again: wipe the entire vault now? This cannot be undone.",
    "config.wipeBtn": "Wipe vault",
    "config.wipeDone": "Wiped: {memories} memories \xB7 {personas} persona snapshots",
    "config.wipeFailed": "Wipe failed: {error}",
    "retention.title": "Retention policy (by kind)",
    "retention.colKind": "Kind",
    "retention.colDays": "Retention (days)",
    "retention.colMax": "Max count",
    "retention.coreTitle": "Core layer never decays and has no count limit",
    "retention.coreValue": "No limit \xB7 unlimited",
    "retention.unlimited": "Unlimited",
    "retention.daysTitle": "Evicted if never recalled after this many days",
    "retention.maxTitle": "Max memories of this kind; evicts the weakest / least recently used first",
    "retention.footnote": "Retention: only memories never recalled and past the day limit are evicted. Count: when a kind exceeds its limit, evicts from weakest to strongest by hits \u2192 strength \u2192 last update. Both are soft deletes (moved to Trash); leave empty for unlimited. Core kinds (trait / preference / goal) are never evicted.",
    "backup.statusFailed": "Failed to load backup status: {error}",
    "backup.passTooShort": "Passphrase must be at least 8 characters",
    "backup.failed": "Backup failed",
    "backup.title": "Manual backup / export",
    "backup.commitFailed": "Backup created, but confirming the watermark failed: {error}",
    "backup.modeFull": "Full \u2014 all data",
    "backup.modeIncremental": "Incremental \u2014 changes only",
    "backup.firstFullHint": "No backup yet; the first incremental run is equivalent to a full backup",
    "backup.passPlaceholder": "Passphrase (optional)",
    "backup.generating": "Generating\u2026",
    "backup.generate": "Generate & download",
    "backup.desc": "Exports as JSON for restoring on another machine or archiving; with a passphrase it uses AES-256-GCM encryption, and the same passphrase is needed to restore.",
    "backup.watermark": "Last backup watermark: {time} (incremental backups start after this point)",
    "backup.infoModeFull": "Full",
    "backup.infoModeIncremental": "Incremental",
    "backup.infoMemories": " \xB7 Memories: {n}",
    "backup.infoPersonas": " \xB7 Persona snapshots: {n}",
    "backup.infoDeletions": " \xB7 Deletions: {n}",
    "backup.infoEncrypted": " \xB7 Encrypted",
    "backup.infoPlain": " \xB7 Plaintext",
    "backup.autoTitle": "Scheduled backup",
    "backup.autoStatusOn": "On \xB7 every {hours} h \xB7 keep {keep} \xB7 {enc}",
    "backup.autoStatusOff": "Off \u2014 enable it in \u201CScheduled backup\u201D above",
    "backup.encryptLabel": "Encrypted",
    "backup.plainLabel": "Plaintext",
    "backup.plainWarnTitle": "Automatic backups are not encrypted",
    "backup.plainWarnBodyBefore": "Plain-text memories will be written to the backup folder. Set the environment variable ",
    "backup.plainWarnBodyAfter": " and enable \u201CEncrypt automatic backups\u201D; or use manual encrypted backups.",
    "backup.autoLast": " \xB7 Last run {time}",
    "backup.autoDir": "Folder: {dir}",
    "backup.resolvedDir": "Resolved folder: {dir}",
    "backup.dirInternal": "Inside vault",
    "backup.dirExternal": "External sync folder",
    "backup.dirWritable": "Writable",
    "backup.dirNotWritable": "Not writable",
    "backup.dirFallback": "Invalid backup folder setting; fell back to default backups/.",
    "backup.dirErr.outsideVault": "Backup folder escapes the vault or points at the vault root.",
    "backup.dirErr.isVault": "Backup folder cannot be the vault folder or one of its parent folders.",
    "backup.dirErr.missing": "External sync folder does not exist; create it first.",
    "backup.dirErr.notDirectory": "That path is not a directory.",
    "backup.dirErr.unknown": "Backup folder unavailable: {error}",
    "backup.latestFile": "{count} importable backups in this folder; latest: {name} ({size}KB \xB7 {time})",
    "backup.runOnce": "Back up now",
    "backup.running": "Running\u2026",
    "backup.refreshStatus": "Refresh status",
    "backup.refreshing": "Refreshing\u2026",
    "backup.autoDoneBefore": "Wrote ",
    "backup.autoDoneAfter": " ({size}KB \xB7 kept {kept}{removed})",
    "backup.removedSuffix": " \xB7 removed {n} old backups",
    "backup.passMissingBefore": "Encryption is on, but the environment variable ",
    "backup.passMissingAfter": " is not set \u2014 no file was written and it will not fall back to plaintext. Set the variable and restart DSH for it to take effect.",
    "backup.notRun": "Backup did not run: {reason}",
    "backup.autoHintBefore": "The scheduled backup switch, interval, keep count, encryption, and folder are configured in \u201CScheduled backup\u201D above; backups are written inside the vault folder (out-of-bounds paths fall back to ",
    "backup.autoHintAfter": "). When encryption is on, the passphrase is read only from the environment variable above and never stored in config or logs.",
    "backup.cryptoHint": "Encryption uses scrypt key derivation and AES-256-GCM authenticated encryption; the passphrase is never stored on disk or in logs (if lost, it cannot be recovered). Incremental backups include a \u201Cdeleted on the other side\u201D list, so restores also delete those items instead of growing forever.",
    "import.parseFailed": "Parse failed: {error}",
    "import.readFileFailed": "Failed to read file: {error}",
    "import.dirReadFailed": "Cannot read backup folder: {error}",
    "import.dirEmpty": "No backup files in the folder yet (click \u201CBack up now\u201D or wait for the scheduled run)",
    "import.needReplace": "Type REPLACE to confirm a full vault replacement",
    "import.done": "Import complete: created {created} \xB7 skipped {skipped} \xB7 merged {merged} \xB7 persona snapshots {personas}{wiped}",
    "import.wiped": " \xB7 wiped {n} first",
    "import.failed": "Import failed: {error}",
    "import.title": "Import / migrate",
    "import.fromDir": "Import from backup folder\u2026",
    "import.pickFile": "Choose a backup file\u2026",
    "import.dirLabel": "Folder: {path}",
    "import.passPlaceholder": "Backup passphrase (if encrypted)",
    "import.modeSkip": "Skip duplicates, create new",
    "import.modeMerge": "Merge similar into existing",
    "import.modeNew": "Create all (dupes allowed)",
    "import.modeReplace": "Replace vault (dangerous)",
    "import.previewSummary": "{total} total \u2192 create {create} \xB7 skip {skip} \xB7 merge {merge}",
    "import.previewUpdate": " \xB7 update {n}",
    "import.previewDeleted": " \xB7 sync-delete {n}",
    "import.previewConflict": " \xB7 {n} ID conflicts (local kept)",
    "import.previewDiffSource": " \xB7 different/unknown source, importing as new items",
    "import.previewPersona": " \xB7 persona snapshots {new}/{total} new",
    "import.previewDecrypted": " \xB7 decrypted",
    "import.previewIssues": "Notes: {issues}",
    "import.syncEncrypted": "Encrypted",
    "import.syncPlain": "Unencrypted",
    "import.syncUnreadable": "File cannot be parsed",
    "import.syncDirFailed": "Sync folder unavailable: {error}",
    "import.syncTruncated": "Showing first 100 files (of {total})",
    "import.syncPreviewNote": "This is a read-only preview and has not been written to the vault; click import to confirm.",
    "import.conflictListTitle": "Conflicts (not overwritten; manual review required)",
    "import.conflictItem": "{id} {title} \xB7 {reason}",
    "import.conflictReason.same-id-different-content": "Same ID but different content",
    "import.conflictReason.different-source": "Different source library; same ID differs",
    "import.conflictReason.delete-conflict": "Deletion conflicts with a newer local edit",
    "import.conflictMore": "{n} more conflicts not shown",
    "import.autoImportBtn": "Auto-import conflict-free increments",
    "import.autoImportRunning": "Checking auto-import\u2026",
    "import.autoImportDisabled": 'Enable "Auto-import conflict-free increments" in settings first',
    "import.autoImportDone": "Auto-import complete: created {created} \xB7 updated {updated} \xB7 skipped {skipped} \xB7 profiles {personas}",
    "import.autoImportNoChanges": "No conflict-free changes to auto-import",
    "import.autoImportConflict": "Conflicts or source mismatch found; nothing was auto-imported (see conflict list)",
    "import.autoImportFailed": "Auto-import failed: {error}",
    "import.confirmReplacePlaceholder": "Type REPLACE to confirm vault replacement",
    "import.importing": "Importing\u2026",
    "import.replaceImport": "Wipe & import",
    "import.runImport": "Run import",
    "import.footdesc1": "Imports JSON exported by this plugin or memory JSON from other tools; scheduling state (strength / interval / review count) moves with it, so the forgetting curve continues after import.",
    "import.footdesc2Before": "\u201CImport from backup folder\u201D uses this plugin\u2019s own backup files in the backup folder \u2014 point that folder at a cloud/sync folder for ",
    "import.footdesc2Bold": "one-way cross-device sync",
    "import.footdesc2After": " (just click import on the other machine).",
    "embedding.statusTitle": "Embedding status",
    "embedding.loading": "Loading status\u2026",
    "embedding.statusLoadFailed": "Failed to load status: {error}",
    "embedding.enabledLabel": "Enabled: {enabled}",
    "embedding.enabledOn": "Yes",
    "embedding.enabledOff": "No",
    "embedding.statusLabel": "Status: {status}",
    "embedding.stateDisabled": "Disabled",
    "embedding.stateUnavailable": "Unavailable",
    "embedding.stateReady": "Ready",
    "embedding.stateUnknown": "Unknown",
    "embedding.reasonLabel": "Reason: {reason}",
    "embedding.modelDim": "Model: {model} \xB7 Dimensions: {dim}",
    "embedding.indexSummary": "Index: {indexed}/{total}",
    "embedding.indexExtra": "Pending {pending} \xB7 Stale {stale}",
    "embedding.reason.none": "None",
    "embedding.reasonWithDetail": "{reason} ({detail})",
    "embedding.reasonUnknown": "Unknown reason: {reason}",
    "embedding.reason.disabled": "Disabled",
    "embedding.reason.unavailable": "Unavailable",
    "embedding.reason.ready": "Ready",
    "embedding.reason.provider-not-installed": "Local embedding runtime is not installed",
    "embedding.reason.missing-provider": "No embedding provider configured",
    "embedding.reason.missing-model-path": "No local model folder configured",
    "embedding.reason.optional-package-missing": "Optional dependency @huggingface/transformers is not installed",
    "embedding.reason.model-path-missing": "Model folder not found",
    "embedding.reason.model-path-not-directory": "Model path is not a folder",
    "embedding.reason.model-files-missing": "Model folder is missing required files",
    "embedding.reason.model-config-invalid": "Model config.json is invalid",
    "embedding.reason.provider-timeout": "Timed out loading the local model",
    "embedding.reason.embed-timeout": "Timed out generating embeddings",
    "embedding.reason.provider-load-failed": "Failed to load the local model",
    "embedding.reason.provider-unavailable": "Local model unavailable",
    "embedding.reason.local-backend-unavailable": "Local embedding backend unavailable",
    "embedding.reason.embed-failed": "Failed to generate embeddings",
    "embedding.reason.invalid-dim": "Invalid embedding dimensions",
    "embedding.reason.invalid-vector": "Invalid vector",
    "embedding.reason.invalid-vectors": "Invalid vectors",
    "embedding.reason.empty-text": "Empty input text",
    "embedding.reason.create-failed": "Failed to create embedding service",
    "embedding.reason.invalid-service": "Invalid embedding service",
    "embedding.reason.config-failed": "Failed to read embedding configuration",
    "embedding.reason.texts-not-array": "Input is not an array",
    "embedding.testBtn": "Test",
    "embedding.testing": "Testing\u2026",
    "embedding.testOk": "Test passed, vector dimensions: {dim}",
    "embedding.testFailed": "Test failed: {reason}",
    "embedding.testError": "Test request failed: {error}",
    "embedding.rebuildBtn": "Rebuild index",
    "embedding.rebuilding": "Rebuilding\u2026",
    "embedding.rebuildDone": "Rebuild complete: indexed {indexed} \xB7 skipped {skipped} \xB7 removed {removed} \xB7 pending {pending} \xB7 total {total}",
    "embedding.rebuildFailed": "Rebuild failed: {reason}",
    "embedding.rebuildError": "Rebuild request failed: {error}",
    "onboarding.title": "Welcome to Memory Lattice",
    "onboarding.stepOf": "Step {current} of {total}",
    "onboarding.step1Title": "Understand the default safety boundaries",
    "onboarding.step1Desc": "Memory Lattice uses strict review and local-first defaults: all memories stay on this machine, and no outbound processing is enabled without your explicit confirmation.",
    "onboarding.bulletStrict": "Strict review by default (auditMode=all): new long-term memories go to the review center and only become active after approval.",
    "onboarding.bulletLocal": "Local storage and local vector recall (vectorRecall=true): storage and retrieval run entirely on this machine with zero outbound traffic.",
    "onboarding.bulletNoOutbound": "LLM distillation, semantic expansion, embedding, and LLM persona synthesis are off by default; text leaves the machine only after you explicitly enable them and choose a provider.",
    "onboarding.backupHint": "Auto backup is off by default; if you enable it later, turn on encryption and set the MEMORY_LATTICE_BACKUP_PASSPHRASE environment variable. Passphrases are read only from environment variables.",
    "onboarding.next": "Next",
    "onboarding.back": "Back",
    "onboarding.step2Title": "Check the environment",
    "onboarding.step2Desc": "Check available model providers and the local data directory. Having no provider does not affect local recording or retrieval.",
    "onboarding.providerTitle": "Provider check",
    "onboarding.providerChecking": "Checking providers\u2026",
    "onboarding.providerNone": "No provider detected; local recording and retrieval are unaffected.",
    "onboarding.providerFound": "{count} provider(s) detected: {names}",
    "onboarding.providerError": "Provider check failed: {error}",
    "onboarding.vaultTitle": "Data directory",
    "onboarding.vaultLoading": "Reading data directory\u2026",
    "onboarding.vaultError": "Failed to read data directory: {error}",
    "onboarding.vaultEmpty": "No data directory path returned",
    "onboarding.copy": "Copy path",
    "onboarding.copyAria": "Copy data directory path",
    "onboarding.copied": "Copied to clipboard",
    "onboarding.copyFailed": "Copy failed; please select and copy the path manually",
    "onboarding.step3Title": "Choose how to start",
    "onboarding.step3Desc": "Choose one option explicitly. No settings are written until you confirm.",
    "onboarding.optionStrictTitle": "A \xB7 Keep strict (recommended default)",
    "onboarding.optionStrictDesc": "Writes only auditMode=all and onboardingDone=true; all other settings stay unchanged.",
    "onboarding.optionStrictAction": "Keep strict",
    "onboarding.optionRecommendedTitle": "B \xB7 Apply recommended settings",
    "onboarding.optionRecommendedDesc": "Explicitly writes the recommended values below (it never changes backup, encryption, data directory, or other keys, and never enables outbound traffic or embedding):",
    "onboarding.recommendedAudit": "auditMode=all (strict review by default)",
    "onboarding.recommendedStm": "stmTtlHours=48 (short-term memories expire after 48 hours)",
    "onboarding.recommendedVector": "vectorRecall=true (local vector recall)",
    "onboarding.recommendedSemantic": "semanticRecall=false (model-based semantic expansion off)",
    "onboarding.recommendedDistill": "distillEnabled=false (LLM distillation off)",
    "onboarding.recommendedEmbedding": "embeddingEnabled=false (embedding off)",
    "onboarding.recommendedPersona": "personaAutoSynth=false (LLM persona synthesis off)",
    "onboarding.optionRecommendedAction": "Apply recommended settings",
    "onboarding.auditNoneLabel": "Skip review (not recommended)",
    "onboarding.auditNoneWarn": "Warning: with review off, directly captured auto memories skip review and become usable memories; auto-sourced memories still never enter the system prompt. This significantly weakens content screening.",
    "onboarding.auditNoneConfirm": "I understand the risks and still want to turn off review",
    "onboarding.saving": "Saving\u2026",
    "onboarding.saveFailed": "Save failed: {error}",
    "onboarding.skip": "Skip",
    "onboarding.skipHint": "Skipping only marks setup complete and changes no other settings.",
    "sidebar.modalCloseAria": "Close Memory Lattice dialog"
  }
};
function normalizeLanguageTag(tag) {
  const raw = String(tag || "").trim().toLowerCase().replace(/_/g, "-");
  if (!raw) return "";
  if (raw === "zh" || raw.startsWith("zh-")) return "zh-CN";
  if (raw === "en" || raw.startsWith("en-")) return "en";
  return "";
}
function normalizeLanguagePreference(value) {
  if (value === "auto" || value === "zh-CN" || value === "en") return value;
  if (value === void 0 || value === null || value === "") return "auto";
  return normalizeLanguageTag(value) || "auto";
}
function resolveEffectiveLanguage(preference, hostLanguage) {
  const pref = normalizeLanguagePreference(preference);
  if (pref !== "auto") return pref;
  return normalizeLanguageTag(hostLanguage) || DEFAULT_LANGUAGE;
}
function translate(language, key, vars) {
  const lang = normalizeLanguageTag(language) || DEFAULT_LANGUAGE;
  const dict = MESSAGES[lang] || MESSAGES[DEFAULT_LANGUAGE];
  let text = dict[key];
  if (text === void 0) text = MESSAGES[DEFAULT_LANGUAGE][key];
  if (text === void 0) return String(key);
  if (vars && typeof vars === "object") {
    for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}
function intlLocale(language) {
  return normalizeLanguageTag(language) === "en" ? "en-US" : "zh-CN";
}
function formatNumber(value, language) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value ?? "");
  try {
    return new Intl.NumberFormat(intlLocale(language)).format(n);
  } catch {
    return String(n);
  }
}
function hostLanguageFromService(service) {
  if (!service) return "";
  try {
    let snapshot = null;
    if (typeof service.getSnapshot === "function") snapshot = service.getSnapshot();
    else if (typeof service.getLocale === "function") snapshot = service.getLocale();
    if (snapshot && typeof snapshot === "object" && snapshot.active !== void 0) return String(snapshot.active || "");
    if (typeof service.active === "string") return service.active;
    return "";
  } catch {
    return "";
  }
}
function hostLanguageFromDocument(doc) {
  try {
    const d = doc === void 0 ? typeof document !== "undefined" ? document : null : doc;
    const root = d && d.documentElement;
    if (!root) return "";
    return String(root.lang || (typeof root.getAttribute === "function" ? root.getAttribute("lang") : "") || "");
  } catch {
    return "";
  }
}
function readHostLanguage(localeService, doc) {
  if (localeService) return hostLanguageFromService(localeService);
  return hostLanguageFromDocument(doc);
}
var SERVER_ERRORS = [
  [/^非法状态迁移 (.+?) → (.+)$/, (m, l) => l === "en" ? `Invalid state transition: ${m[1]} \u2192 ${m[2]}` : null],
  [/^未知操作：(.+)$/, (m, l) => l === "en" ? `Unknown action: ${m[1]}` : null],
  [/^口令至少 (\d+) 个字符$/, (m, l) => l === "en" ? `Passphrase must be at least ${m[1]} characters` : null],
  [/^请求体过大（上限 (\d+)KB）$/, (m, l) => l === "en" ? `Request body too large (limit ${m[1]}KB)` : null],
  [/^导入失败，已回滚（原数据未被破坏）：(.+)$/, (m, l) => l === "en" ? `Import failed and rolled back (original data intact): ${localizeServerError(m[1], "en")}` : null],
  [/^未知导入模式：(.+)$/, (m, l) => l === "en" ? `Unknown import mode: ${m[1]}` : null],
  [/^格式标记是 (.+?)（本插件当前为 (.+?)），按通用字段尽力解析$/, (m, l) => l === "en" ? `Format marker is ${m[1]} (this plugin uses ${m[2]}); parsing by common fields` : null],
  [/^条目数超过上限 (\d+)，只导入前 (\d+) 条$/, (m, l) => l === "en" ? `Item count exceeds the limit of ${m[1]}; importing only the first ${m[2]}` : null],
  [/^(\d+) 条没有标题也没有正文，已跳过$/, (m, l) => l === "en" ? `${m[1]} items had neither title nor content and were skipped` : null],
  [/^来源不同\/未知：(.+?) 条删除清单已忽略，不会删除本地记录$/, (m, l) => l === "en" ? `Different/unknown source: ${m[1]} deletion records were ignored; local records will not be deleted` : null],
  [/^来源不同\/未知：(.+?) 条与本地同 ID 不同内容，将按新条目导入，不覆盖本地$/, (m, l) => l === "en" ? `Different/unknown source: ${m[1]} items share an ID with local items but differ in content; importing as new items without overwriting local data` : null]
];
var SERVER_EXACT = {
  "\u4E0D\u662F\u5408\u6CD5\u7684 JSON": "Not valid JSON",
  "\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u5199\u914D\u7F6E": "This environment does not support writing settings",
  "\u975E\u672C\u673A\u56DE\u73AF Host \u88AB\u62D2\u7EDD\uFF08\u9632 DNS rebinding\uFF09": "Non-loopback host rejected (DNS rebinding protection)",
  "\u5408\u5E76\u9700\u8981 keep + \u81F3\u5C11\u4E00\u4E2A drop": "Merge requires keep + at least one drop",
  "\u56DE\u6536\u7AD9\u4E2D\u7684\u8BB0\u5FC6\u4E0D\u80FD\u664B\u5347\uFF0C\u8BF7\u5148\u6062\u590D": "Memories in Trash cannot be promoted; restore them first",
  "\u56DE\u6536\u7AD9\u4E2D\u7684\u8BB0\u5FC6\u4E0D\u80FD\u76F4\u63A5\u7F16\u8F91\uFF0C\u8BF7\u5148\u6062\u590D": "Memories in Trash cannot be edited; restore them first",
  "\u8BB0\u5FC6\u4E0D\u5B58\u5728": "Memory not found",
  "\u8BB0\u5FC6\u4E0D\u5B58\u5728\uFF08\u53EF\u80FD\u5DF2\u88AB\u5F7B\u5E95\u5220\u9664\uFF09": "Memory not found (it may have been permanently deleted)",
  "\u6CA1\u6709\u5F85\u786E\u8BA4\u7684\u5907\u4EFD\uFF08\u6216\u5DF2\u8FC7\u671F\uFF09\uFF0C\u6C34\u4F4D\u672A\u63A8\u8FDB": "No pending backup to confirm (or it expired); watermark unchanged",
  "\u7F3A\u5C11\u6807\u7B7E\u6216\u76EE\u6807": "Missing tag or target",
  "\u7F3A\u5C11\u67E5\u8BE2\u8BCD": "Missing query",
  "\u7F3A\u5C11\u6216\u9519\u8BEF\u7684\u4F1A\u8BDD\u4EE4\u724C\uFF08\u5148 POST /session \u63E1\u624B\uFF09": "Missing or invalid session token (POST /session first)",
  "\u7F3A\u5C11\u8BB0\u5FC6 id": "Missing memory id",
  "\u7F3A\u5C11\u76EE\u6807\u8BB0\u5FC6 id": "Missing target memory id",
  "\u7F3A\u5C11\u5185\u5BB9": "Missing content",
  "\u6587\u4EF6\u91CC\u6CA1\u6709 memories / items / data \u6570\u7EC4": "No memories / items / data array in the file",
  "\u63E1\u624B\u8FC7\u4E8E\u9891\u7E41": "Too many handshake attempts",
  "\u65E0\u6CD5\u8BC6\u522B\u7684\u6587\u4EF6\u7ED3\u6784": "Unrecognized file structure",
  "\u65E0\u53EF\u5199\u5165\u5B57\u6BB5": "No writable fields",
  "\u65E0\u6548\u7684\u8BB0\u5FC6 id": "Invalid memory id",
  "\u5199\u63A5\u53E3\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF08\u6BCF\u5206\u949F 60 \u6B21\u4E0A\u9650\uFF09": "Too many write requests (limit: 60 per minute)",
  "\u957F\u671F\u8BB0\u5FC6\u91CC\u8FD8\u6CA1\u6709 trait/preference/goal/decision \u7D20\u6750\uFF0C\u4EBA\u683C\u753B\u50CF\u7B49\u8BB0\u5FC6\u518D\u957F\u4E00\u70B9": "No trait/preference/goal/decision material in long-term memory yet; wait for more memories before building a persona",
  "\u8FD9\u6761\u8BB0\u5FC6\u4E0D\u5728\u56DE\u6536\u7AD9\u91CC": "This memory is not in Trash",
  "\u53EA\u63A5\u53D7 GET / POST": "Only GET / POST is supported",
  "\u53EA\u63A5\u53D7 POST": "Only POST is supported",
  "\u53EA\u80FD\u5F7B\u5E95\u5220\u9664\u56DE\u6536\u7AD9\u91CC\u7684\u8BB0\u5FC6\uFF0C\u8BF7\u5148\u79FB\u5230\u56DE\u6536\u7AD9": "Only memories in Trash can be permanently deleted; move it to Trash first",
  "\u53EA\u6709\u77ED\u671F\u8BB0\u5FC6\u53EF\u4EE5\u624B\u52A8\u664B\u5347\u5230\u957F\u671F\u5C42": "Only short-term memories can be promoted to long-term",
  "\u53EA\u6709\u751F\u6548\u4E2D\u7684\u77ED\u671F\u8BB0\u5FC6\u53EF\u4EE5\u664B\u5347\uFF08\u5DF2\u9A73\u56DE/\u6C89\u7761\u8BB0\u5F55\u4E0D\u80FD\u76F4\u63A5\u590D\u6D3B\uFF09": "Only active short-term memories can be promoted (rejected or sleeping ones cannot be revived directly)",
  "\u5907\u4EFD\u6587\u4EF6\u540D\u4E0D\u5408\u6CD5": "Invalid backup filename",
  "\u4E0D\u662F\u5408\u6CD5\u7684\u5907\u4EFD\u6587\u4EF6\uFF08JSON \u89E3\u6790\u5931\u8D25\uFF09": "Invalid backup file (JSON parse failed)",
  "\u4E0D\u662F\u52A0\u5BC6\u7684\u5907\u4EFD\u4FE1\u5C01": "Not an encrypted backup envelope",
  "\u5F53\u524D DSH \u7248\u672C\u4E0D\u652F\u6301\u5199\u914D\u7F6E": "This DSH version does not support writing settings",
  "\u8BB0\u5FC6\u6807\u9898\u4E0E\u6B63\u6587\u4E0D\u80FD\u540C\u65F6\u4E3A\u7A7A": "Memory title and content cannot both be empty",
  "\u89E3\u5BC6\u5931\u8D25\uFF1A\u53E3\u4EE4\u9519\u8BEF\u6216\u6587\u4EF6\u5DF2\u635F\u574F": "Decryption failed: wrong passphrase or corrupted file",
  "\u8FD9\u4E2A\u5907\u4EFD\u6587\u4EF6\u5DF2\u52A0\u5BC6\uFF0C\u9700\u8981\u63D0\u4F9B\u53E3\u4EE4": "This backup file is encrypted; a passphrase is required",
  "\u84B8\u998F\u8F93\u51FA\u4E0D\u662F\u5408\u6CD5 JSON / \u7F3A\u5C11 items \u6570\u7EC4": "Distillation output is not valid JSON or is missing an items array",
  "\u5F53\u524D\u73AF\u5883\u62FF\u4E0D\u5230 llm \u670D\u52A1": "LLM service is unavailable in this environment",
  "\u6765\u6E90\u672A\u77E5": "Unknown source",
  "\u6CA1\u6709\u53EF\u5BFC\u5165\u7684\u8BB0\u5FC6\u6761\u76EE": "No importable memory entries",
  "\u5199\u63A5\u53E3\u8981\u6C42\u6765\u6E90\u8BC1\u660E\uFF08\u7F3A\u5C11 Origin / Referer / Sec-Fetch-Site\uFF09": "Write requests require source proof (missing Origin / Referer / Sec-Fetch-Site)",
  "\u6765\u6E90\u4E0D\u540C\u6E90\uFF08\u7AEF\u53E3\u4E5F\u9700\u4E00\u81F4\uFF09": "Cross-origin request rejected (ports must match too)",
  "\u5DF2\u5F00\u542F LLM \u5408\u6210\u4F46\u62FF\u4E0D\u5230\u8BE5 Provider \u7684\u6A21\u578B\uFF0C\u672C\u6B21\u7528\u672C\u5730\u515C\u5E95": "LLM persona synthesis is enabled but no model is available for that provider; using the local fallback this time",
  "\u672A\u5F00\u542F LLM \u5408\u6210\uFF08\u914D\u7F6E \u2192 \u4EBA\u683C \u2192 \u5141\u8BB8 LLM \u5408\u6210\u5E76\u6307\u5B9A Provider\uFF09\uFF0C\u672C\u6B21\u7528\u672C\u5730\u515C\u5E95": "LLM synthesis is off (Settings \u2192 Persona \u2192 enable LLM synthesis and choose a provider); using the local fallback this time"
};
var SERVER_PREFIX = [
  ['\u6574\u5E93\u66FF\u6362\u9700\u8981\u663E\u5F0F\u786E\u8BA4\uFF08confirm="', 'Full vault replacement requires explicit confirmation (confirm="'],
  ['\u6E05\u7A7A\u56DE\u6536\u7AD9\u9700\u8981\u663E\u5F0F\u786E\u8BA4\uFF08confirm="', 'Emptying Trash requires explicit confirmation (confirm="'],
  ['\u9700\u8981 confirm: "', 'Requires confirm: "']
];
function localizeServerError(message, language) {
  const raw = String(message ?? "");
  if (normalizeLanguageTag(language) !== "en" || !raw) return raw;
  try {
    for (const [re, fn] of SERVER_ERRORS) {
      const m = re.exec(raw);
      if (m) return fn(m, "en");
    }
    if (SERVER_EXACT[raw]) return SERVER_EXACT[raw];
    for (const [prefix, en] of SERVER_PREFIX) {
      if (raw.startsWith(prefix)) return raw.replace(prefix, en);
    }
  } catch {
  }
  return raw;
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
var KIND_LABEL = { knowledge: "kind.knowledge", decision: "kind.decision", mistake: "kind.mistake", preference: "kind.preference", goal: "kind.goal", trait: "kind.trait", event: "kind.event", fact: "kind.fact" };
var KIND_COLOR = { knowledge: "#4f7dff", decision: "#2dd4a7", mistake: "#ff5d6c", preference: "#b06cff", goal: "#ffb02e", trait: "#ff6bb0", event: "#8b95b0", fact: "#22c8e6" };
var VIEW0 = { yaw: 0.55, pitch: 0.24, zoom: 1 };
function NebulaGraph({ data, onSelect, selectedId, autoRotate = true, showLabels = true, paused = false, resetSignal = 0, t }) {
  const canvasRef = (0, import_react.useRef)(null);
  const tRef = (0, import_react.useRef)(t || ((key) => translate(DEFAULT_LANGUAGE, key)));
  (0, import_react.useEffect)(() => {
    tRef.current = t || ((key) => translate(DEFAULT_LANGUAGE, key));
  }, [t]);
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
      for (let t2 = 0; t2 < ticks; t2++) {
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
          const kindKey = KIND_LABEL[kinds[c.k]];
          const text = `${kindKey ? tRef.current(kindKey) : kinds[c.k]} \xB7 ${list.length}`;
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
          const clash = taken.some((t2) => !(box.x2 < t2.x1 || box.x1 > t2.x2 || box.y2 < t2.y1 || box.y1 > t2.y2));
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
  if (!data?.nodes?.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ml-empty ml-empty-dark", children: (t || ((key) => translate(DEFAULT_LANGUAGE, key)))("graph.tooFew") });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "ml-graph-inner", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", { ref: canvasRef, className: "ml-graph-canvas" }) });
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
var activeUiLanguage = DEFAULT_LANGUAGE;
var I18nContext = (0, import_react2.createContext)(null);
function useI18n() {
  return (0, import_react2.useContext)(I18nContext) || { t: (key, vars) => translate(DEFAULT_LANGUAGE, key, vars), lang: DEFAULT_LANGUAGE };
}
var errText = (raw) => localizeServerError(raw || "", activeUiLanguage) || translate(activeUiLanguage, "error.unknown");
var CSS = `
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
/* \u661F\u4E91\u753B\u5E03\u4FDD\u6301\u56FA\u5B9A\u6DF1\u7A7A\u5E95\u8272\uFF08\u753B\u5E03\u81EA\u5DF1\u753B\u80CC\u666F\uFF09\uFF0C\u5916\u56F4\u4FE1\u606F\u5361\u4E0E\u56FE\u4F8B\u4F7F\u7528\u5B9E\u8272\u6DF1\u5E95\uFF0C\u4E0D\u505A\u73BB\u7483\u6A21\u7CCA */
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
/* \u6DF1\u8272\u4FE1\u606F\u5361\u91CC\u7684 chip \u6837\u5F0F\uFF1A\u5FC5\u987B\u9650\u5B9A\u5728 .ml-node-card \u4E0B\uFF0C\u907F\u514D\u8986\u76D6\u6D45\u8272\u754C\u9762\u7684\u72B6\u6001 chip */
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
/* \u591C\u5DE1\u961F\u5217 */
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
/* \u4FDD\u7559\u7B56\u7565\uFF1A\u6309\u7C7B\u578B\u7684\u300C\u671F\u9650 + \u6761\u6570\u300D\u53CC\u5217\u8F93\u5165\uFF08\u66FF\u4EE3 "kind:days" \u624B\u5199\u5B57\u7B26\u4E32\uFF09 */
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
/* \u5BFC\u5165 / \u8FC1\u79FB */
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
/* \u4FA7\u680F footer \u6309\u94AE\uFF1A\u6574\u884C\u5BBD + \u56FE\u6807 + \u6587\u5B57\uFF08footerActions \u5BB9\u5668\u9700\u8981 :has() \u6491\u884C\uFF0C\u5426\u5219\u88AB\u88C1\u5207\uFF09 */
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
/* \u5F39\u7A97\u5185\u753B\u5E03\u7528\u7EDD\u5BF9\u5B9A\u4F4D\u94FA\u6EE1 header \u4EE5\u4E0B\u533A\u57DF \u2014\u2014 \u4E0D\u4F9D\u8D56 vh/flex \u7684\u53C2\u4E0E\u8BA1\u7B97\uFF0C\u4E0D\u53EF\u80FD\u7B97\u77EE */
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
    const lang = activeUiLanguage;
    return { ok: false, error: translate(lang, "error.network", { detail: e && e.message ? e.message : translate(lang, "error.networkDetail") }) };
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
var KIND_LABEL2 = { knowledge: "kind.knowledge", decision: "kind.decision", mistake: "kind.mistake", preference: "kind.preference", goal: "kind.goal", trait: "kind.trait", event: "kind.event", fact: "kind.fact" };
var KIND_COLOR2 = { knowledge: "#3B82F6", decision: "#10B981", mistake: "#EF4444", preference: "#A855F7", goal: "#F59E0B", trait: "#EC4899", event: "#6B7280", fact: "#06B6D4" };
var STATUS_LABEL = { active: "status.active", pending: "status.pending", sleeping: "status.sleeping", rejected: "status.rejected", deleted: "status.deleted", restore: "status.restore" };
var LAYER_LABEL = { ltm: "layer.ltm", stm: "layer.stm" };
var SOURCE_LABEL = { manual: "source.manual", agent: "source.agent", auto: "source.auto", "auto-fallback": "source.auto-fallback", promotion: "source.promotion", migration: "source.migration", import: "source.import" };
var fmtDate = (iso, lang = DEFAULT_LANGUAGE) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return String(iso).slice(0, 10);
  try {
    return new Intl.DateTimeFormat(intlLocale(lang), { year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  } catch {
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
};
var fmtStamp = (v, lang = DEFAULT_LANGUAGE) => {
  if (!v) return "";
  const s = String(v);
  const d = new Date(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s) ? s.replace(" ", "T") + "Z" : s);
  if (isNaN(d)) return s.slice(0, 16).replace("T", " ");
  try {
    return new Intl.DateTimeFormat(intlLocale(lang), { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  } catch {
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
};
var formatScheduleTime = (v, lang = DEFAULT_LANGUAGE) => {
  if (v === null || v === void 0) return "";
  const s = String(v).trim();
  if (!s) return "";
  let d;
  const sqliteUtc = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)$/.exec(s);
  if (sqliteUtc) d = /* @__PURE__ */ new Date(sqliteUtc[1] + "T" + sqliteUtc[2] + "Z");
  else if (/^\d{4}-\d{2}-\d{2}T/.test(s) || /^\d{4}-\d{2}-\d{2}$/.test(s)) d = new Date(s);
  else return "";
  if (!(d instanceof Date) || isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  } catch {
    const p = (x) => String(x).padStart(2, "0");
    return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
};
var PERSONA_TRIGGER_LABEL = { manual: "trigger.manual", scheduled: "trigger.scheduled", auto: "trigger.auto", import: "trigger.import", "live-aggregate": "trigger.live-aggregate", "exclusion-refresh": "trigger.exclusion-refresh", "scheduled-fallback": "trigger.scheduled-fallback", "manual-fallback": "trigger.manual-fallback" };
var strengthChipClass = (v) => {
  const n = Number(v) || 0;
  return n >= 2 ? "ml-str-high" : n >= 0.6 ? "ml-str-mid" : "ml-str-low";
};
var fmtDec = (n, lang = DEFAULT_LANGUAGE, digits = 2) => {
  const num = Number(n);
  if (!Number.isFinite(num)) return String(n ?? "");
  try {
    return new Intl.NumberFormat(intlLocale(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(num);
  } catch {
    return num.toFixed(digits);
  }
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
  ["updated_desc", "sort.updated_desc"],
  ["created_desc", "sort.created_desc"],
  ["created_asc", "sort.created_asc"],
  ["updated_asc", "sort.updated_asc"],
  ["strength_desc", "sort.strength_desc"],
  ["strength_asc", "sort.strength_asc"]
];
function NodeInfoCard({ node, neighbors, onClose }) {
  const { t, lang } = useI18n();
  if (!node) return null;
  const color = KIND_COLOR2[node.kind] || "#6B7280";
  const st = Number(node.strength) || 0;
  const stPct = Math.max(4, Math.min(100, st / 4 * 100));
  const barColor = st >= 2 ? "var(--ml-ok)" : st >= 0.6 ? "var(--ml-warn)" : "var(--ml-danger)";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card", role: "region", "aria-label": t("node.aria", { id: node.id ?? "" }), style: { borderColor: color + "66" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-node-card-dot", style: { background: color }, "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: node.title || node.label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: onClose, "aria-label": t("node.closeAria"), title: t("node.closeAria"), children: "\xD7" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-chips", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", style: { color: "#dbe6ff", borderColor: color + "88" }, children: t(KIND_LABEL2[node.kind] || node.kind) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", children: t(LAYER_LABEL[node.layer] || node.layer) }),
      node.status && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-node-status-" + node.status, children: t(STATUS_LABEL[node.status] || node.status) }),
      node.source && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", children: t(SOURCE_LABEL[node.source] || node.source) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("node.strength") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-bar", role: "img", "aria-label": t("node.strengthAria", { value: fmtDec(st, lang) }), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { width: stPct + "%", background: barColor } }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: fmtDec(st, lang) })
    ] }),
    node.tags && node.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-node-card-tags", children: node.tags.map((tag) => "#" + tag).join(" ") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-node-card-meta", children: [
      node.created_at ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("node.created", { date: fmtDate(node.created_at, lang) }) }) : null,
      neighbors > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("node.links", { n: formatNumber(neighbors, lang) }) }) : null,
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
  const { t, lang } = useI18n();
  const W = 640, H = 200, PAD = 44;
  const pts = (curve || []).filter((c) => c.weeks_ago >= 0 && c.n > 0).slice(0, 5);
  if (!pts.length) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-curve-empty", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: t("curve.emptyTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("curve.emptyDesc") })
    ] });
  }
  const maxW = Math.max(...pts.map((p) => p.weeks_ago), 4);
  const { maxS } = curveScale(pts);
  const x = (w) => PAD + w / maxW * (W - PAD * 2);
  const y = (s) => curveY(s, maxS, H, PAD);
  const actual = pts.map((p, i) => `${i ? "L" : "M"}${x(p.weeks_ago).toFixed(1)},${y(p.avg_strength).toFixed(1)}`).join(" ");
  const firstPt = pts[0], lastPt = pts[pts.length - 1];
  const area = pts.length > 1 ? `${actual} L ${x(lastPt.weeks_ago).toFixed(1)},${y(0).toFixed(1)} L ${x(firstPt.weeks_ago).toFixed(1)},${y(0).toFixed(1)} Z` : "";
  const theory = [];
  for (let d = 0; d <= maxW * 7; d += 2) {
    const s = Math.exp(-d / 2.5);
    theory.push(`${theory.length ? "L" : "M"}${x(d / 7).toFixed(1)},${y(s).toFixed(1)}`);
  }
  const midS = maxS / 2;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-curve-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-curve-legend", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
        t("curve.legendActual")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "ml-theory" }),
        t("curve.legendTheory")
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: `0 0 ${W} ${H}`, className: "ml-curve", role: "img", "aria-label": t("curve.aria"), children: [
      [maxS, midS, 0].map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: PAD, y1: y(s), x2: W - PAD, y2: y(s), stroke: "var(--ml-border)", strokeDasharray: i === 1 ? "2 4" : void 0 }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { x: PAD - 8, y: y(s) + 4, fontSize: "11", textAnchor: "end", fill: "var(--ml-text-2)", children: formatNumber(s.toFixed(1), lang) })
      ] }, s + "-" + i)),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: PAD, y1: PAD, x2: PAD, y2: H - PAD, stroke: "var(--ml-border)" }),
      area && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: area, fill: "var(--ml-accent-soft)", stroke: "none" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: theory.join(" "), fill: "none", strokeDasharray: "4 3", stroke: "var(--ml-border-strong)", strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: actual, fill: "none", stroke: "var(--ml-accent)", strokeWidth: "2", strokeLinejoin: "round", strokeLinecap: "round" }),
      pts.map((p, i) => {
        const first = i === 0;
        const last = !first && i === pts.length - 1 && p.weeks_ago >= maxW;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: x(p.weeks_ago), cy: y(p.avg_strength), r: "4", fill: "var(--ml-accent)", stroke: "var(--ml-surface)", strokeWidth: "1.5" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { x: x(p.weeks_ago), y: H - 10, fontSize: "11", textAnchor: "middle", fill: "var(--ml-text-2)", children: t("curve.weeksAgo", { n: p.weeks_ago }) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "text",
            {
              x: x(p.weeks_ago) + (first ? 6 : last ? -6 : 0),
              y: y(p.avg_strength) - 10,
              fontSize: "11",
              textAnchor: first ? "start" : last ? "end" : "middle",
              fill: "var(--ml-text)",
              children: formatNumber(p.avg_strength, lang)
            }
          )
        ] }, p.weeks_ago);
      })
    ] })
  ] });
}
function StrengthDistribution({ buckets, total }) {
  const { t, lang } = useI18n();
  const items = [
    { key: "high", label: t("strength.high"), range: "\u2265 2", count: Number(buckets?.high) || 0, color: "var(--ml-ok)" },
    { key: "mid", label: t("strength.mid"), range: "0.6\u20132", count: Number(buckets?.mid) || 0, color: "var(--ml-warn)" },
    { key: "low", label: t("strength.low"), range: "< 0.6", count: Number(buckets?.low) || 0, color: "var(--ml-danger)" }
  ];
  const sum = Number(total) || 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-strength", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-strength-bar", role: "img", "aria-label": t("strength.aria", { high: formatNumber(items[0].count, lang), mid: formatNumber(items[1].count, lang), low: formatNumber(items[2].count, lang) }), children: sum > 0 ? items.filter((it) => it.count > 0).map((it) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { width: pct(it.count, sum), background: it.color } }, it.key)) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-strength-empty" }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-strength-legend", children: items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-strength-item", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-strength-name", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { background: it.color } }),
        it.label,
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { children: it.range })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: formatNumber(it.count, lang) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-strength-pct", children: pct(it.count, sum) })
    ] }, it.key)) })
  ] });
}
function MemoryCard({ m, onAct, selectable, onPurge, quickReview = false, detailed = false, reviewSelectable = false, selected = false, onToggleSelect }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = (0, import_react2.useState)(false);
  const kindColor = KIND_COLOR2[m.kind] || "#6B7280";
  const showQuick = quickReview && !open && m.status === "pending";
  const strength = Number(m.strength) || 0;
  const strengthLevel = strength >= 2 ? "high" : strength >= 0.6 ? "mid" : "low";
  const strengthText = fmtDec(strength, lang);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card", "data-layer": m.layer, "data-status": m.status, "data-open": open ? "1" : "0", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card-head-row", children: [
      reviewSelectable && m.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { className: "ml-card-select", title: t("review.selectItemAria", { id: m.id }), onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: !!selected, onChange: () => onToggleSelect?.(m.id), "aria-label": t("review.selectItemAria", { id: m.id }) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-card-head", "aria-expanded": open, title: open ? t("card.collapse") : t("card.expand"), onClick: () => setOpen(!open), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-dot", style: { background: kindColor }, title: t(KIND_LABEL2[m.kind] || m.kind) }),
        detailed ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-card-main", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-card-title", title: m.title, children: m.title }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-card-meta", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-kind", children: t(KIND_LABEL2[m.kind] || m.kind) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: m.layer === "stm" ? "ml-chip ml-chip-stm" : "ml-chip", children: t(LAYER_LABEL[m.layer] || m.layer) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-str ml-str-" + strengthLevel, title: t("card.strength", { value: strengthText }), children: t("card.strength", { value: strengthText }) }),
            m.status !== "active" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-" + m.status, children: t(STATUS_LABEL[m.status] || m.status) })
          ] })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-card-title", title: m.title, children: m.title }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-card-meta", children: [
            m.layer === "stm" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-stm", children: t("card.shortTerm") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", title: t("card.strength", { value: fmtDec(m.strength, lang) }), children: t("card.strength", { value: fmtDec(m.strength, lang) }) }),
            m.status !== "active" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-" + m.status, children: t(STATUS_LABEL[m.status] || m.status) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-card-caret" + (open ? " ml-open" : ""), "aria-hidden": "true", children: "\u25B8" })
      ] }),
      showQuick && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-card-quick", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => onAct("approve", m), "aria-label": t("card.quickApproveAria", { id: m.id }), title: t("card.quickApproveTitle"), children: t("common.approve") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => onAct("reject", m), "aria-label": t("card.quickRejectAria", { id: m.id }), title: t("card.quickRejectTitle"), children: t("common.reject") })
      ] })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card-body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { className: "ml-body", children: m.body }),
      !!m.tags?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-tags", children: m.tags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-tag", children: tag }, tag)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card-actions", children: [
        m.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("approve", m), children: t("common.approve") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("reject", m), children: t("common.reject") })
        ] }),
        m.status === "active" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("reinforce", m), children: t("common.reinforce") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("sleep", m), children: t("common.sleep") })
        ] }),
        m.status === "sleeping" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("awaken", m), children: t("common.awaken") }),
        m.status !== "deleted" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: () => {
          if (!window.confirm(t("card.confirmDelete"))) return;
          onAct("delete", m);
        }, children: t("common.delete") }),
        m.status === "deleted" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => onAct("restore", m), children: t("common.restore") }),
        m.status === "deleted" && onPurge && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: () => {
          if (!window.confirm(t("card.confirmPurge"))) return;
          onPurge(m);
        }, children: t("common.purge") }),
        !detailed && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-dim", children: [
          "#",
          m.id,
          " \xB7 ",
          t(LAYER_LABEL[m.layer] || m.layer),
          " \xB7 ",
          t(KIND_LABEL2[m.kind] || m.kind),
          " \xB7 ",
          t(SOURCE_LABEL[m.source] || m.source || "common.dash"),
          " \xB7 ",
          t("card.reviewed", { n: formatNumber(m.review_count, lang) }),
          " \xB7 ",
          t("card.hits", { n: formatNumber(m.hits, lang) }),
          m.status === "deleted" && m.deleted_at ? ` \xB7 ${t("card.deletedAt", { time: fmtStamp(m.deleted_at, lang) })}` : ""
        ] })
      ] }),
      detailed && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card-foot", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "#",
          m.id
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t(LAYER_LABEL[m.layer] || m.layer) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t(KIND_LABEL2[m.kind] || m.kind) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t(SOURCE_LABEL[m.source] || m.source || "common.dash") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("card.reviewed", { n: formatNumber(m.review_count, lang) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("card.hits", { n: formatNumber(m.hits, lang) }) }),
        m.status === "deleted" && m.deleted_at ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("card.deletedAt", { time: fmtStamp(m.deleted_at, lang) }) }) : null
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
function App({ t, locale }) {
  const [tab, setTab] = (0, import_react2.useState)("overview");
  const [recycleItems, setRecycleItems] = (0, import_react2.useState)([]);
  const [graphFull, setGraphFull] = (0, import_react2.useState)(false);
  const [autoRotate, setAutoRotate] = (0, import_react2.useState)(true);
  const [showLabels, setShowLabels] = (0, import_react2.useState)(true);
  const [graphReset, setGraphReset] = (0, import_react2.useState)(0);
  const [ov, setOv] = (0, import_react2.useState)(null);
  const [items, setItems] = (0, import_react2.useState)([]);
  const [itemsTotal, setItemsTotal] = (0, import_react2.useState)(0);
  const [listLoading, setListLoading] = (0, import_react2.useState)(false);
  const [reviewItems, setReviewItems] = (0, import_react2.useState)([]);
  const [reviewTotal, setReviewTotal] = (0, import_react2.useState)(0);
  const [recycleTotal, setRecycleTotal] = (0, import_react2.useState)(0);
  const [filter, setFilter] = (0, import_react2.useState)({ layer: "", status: "", kind: "", q: "", sort: "updated_desc" });
  const [listQDraft, setListQDraft] = (0, import_react2.useState)("");
  const [reviewFilter, setReviewFilter] = (0, import_react2.useState)({ layer: "", kind: "", q: "", source: "", sort: "updated_desc", range: "" });
  const [qDraft, setQdraft] = (0, import_react2.useState)("");
  const [reviewGroup, setReviewGroup] = (0, import_react2.useState)("kind");
  const [reviewSelected, setReviewSelected] = (0, import_react2.useState)([]);
  const [reviewBatchBusy, setReviewBatchBusy] = (0, import_react2.useState)(false);
  const [reviewBatchResult, setReviewBatchResult] = (0, import_react2.useState)(null);
  const [collapsedGroups, setCollapsedGroups] = (0, import_react2.useState)({});
  const [graphData, setGraphData] = (0, import_react2.useState)(null);
  const [graphLoading, setGraphLoading] = (0, import_react2.useState)(false);
  const [persona, setPersona] = (0, import_react2.useState)(null);
  const [personaLoading, setPersonaLoading] = (0, import_react2.useState)(false);
  const [patrol, setPatrol] = (0, import_react2.useState)(null);
  const [patrolOpen, setPatrolOpen] = (0, import_react2.useState)(false);
  const [queue, setQueue] = (0, import_react2.useState)(null);
  const [queueOpen, setQueueOpen] = (0, import_react2.useState)(false);
  const [working, setWorking] = (0, import_react2.useState)([]);
  const [schedule, setSchedule] = (0, import_react2.useState)(null);
  const [scheduleLoading, setScheduleLoading] = (0, import_react2.useState)(false);
  const [scheduleErr, setScheduleErr] = (0, import_react2.useState)("");
  const [selectedNode, setSelectedNode] = (0, import_react2.useState)(null);
  const [cfg, setCfg] = (0, import_react2.useState)(null);
  const [cfgDirty, setCfgDirty] = (0, import_react2.useState)(false);
  const [pluginInfo, setPluginInfo] = (0, import_react2.useState)(null);
  const [wizardOpen, setWizardOpen] = (0, import_react2.useState)(false);
  const [wizardStep, setWizardStep] = (0, import_react2.useState)(1);
  const [wizardSaving, setWizardSaving] = (0, import_react2.useState)(false);
  const [wizardErr, setWizardErr] = (0, import_react2.useState)("");
  const [wizardProviders, setWizardProviders] = (0, import_react2.useState)([]);
  const [wizardProvidersLoading, setWizardProvidersLoading] = (0, import_react2.useState)(false);
  const [wizardProvidersErr, setWizardProvidersErr] = (0, import_react2.useState)("");
  const [wizardInfo, setWizardInfo] = (0, import_react2.useState)(null);
  const [wizardInfoLoading, setWizardInfoLoading] = (0, import_react2.useState)(false);
  const [wizardInfoErr, setWizardInfoErr] = (0, import_react2.useState)("");
  const [wizardCopied, setWizardCopied] = (0, import_react2.useState)("");
  const [wizardAuditNone, setWizardAuditNone] = (0, import_react2.useState)(false);
  const [wizardAuditConfirm, setWizardAuditConfirm] = (0, import_react2.useState)(false);
  const [connError, setConnError] = (0, import_react2.useState)("");
  const [paneError, setPaneError] = (0, import_react2.useState)("");
  const [toast, setToast] = (0, import_react2.useState)("");
  const toastTimer = (0, import_react2.useRef)(null);
  const [hostLanguage, setHostLanguage] = (0, import_react2.useState)(() => readHostLanguage(locale));
  const [languagePreference, setLanguagePreference] = (0, import_react2.useState)("auto");
  const languageTouchedRef = (0, import_react2.useRef)(false);
  const effectiveLanguage = resolveEffectiveLanguage(languagePreference, hostLanguage);
  const tr = (key, vars) => translate(effectiveLanguage, key, vars);
  activeUiLanguage = effectiveLanguage;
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
    if (!d?.ok) setPaneError(String(d?.error || translate(activeUiLanguage, "error.unknown")));
    return !!d?.ok;
  }, []);
  const loadOverview = (0, import_react2.useCallback)(() => api("/overview").then((d) => {
    if (d.ok) {
      setOv(d);
      setConnError("");
    } else setConnError(d.error || translate(activeUiLanguage, "error.unknown"));
  }), []);
  const loadPatrol = (0, import_react2.useCallback)(() => api("/patrol").then((d) => loadFail(d) && setPatrol(d)), [loadFail]);
  const loadWorking = (0, import_react2.useCallback)(() => api("/working").then((d) => loadFail(d) && setWorking(d.items || [])), [loadFail]);
  const loadSchedule = (0, import_react2.useCallback)(() => {
    setScheduleLoading(true);
    api("/schedule/status").then((d) => {
      if (d && d.ok) {
        setSchedule(d);
        setScheduleErr("");
      } else setScheduleErr(String(d?.error || translate(activeUiLanguage, "error.unknown")));
    }).catch((e) => setScheduleErr(String(e?.message || e || translate(activeUiLanguage, "error.unknown")))).finally(() => setScheduleLoading(false));
  }, []);
  const loadQueue = (0, import_react2.useCallback)(() => api("/patrol/queue").then((d) => loadFail(d) && setQueue(d)), [loadFail]);
  const patrolAct = async (action, payload) => {
    if (action === "delete" && !window.confirm(tr("card.confirmDelete"))) return;
    const r = await api("/patrol/action", { method: "POST", body: { action, ...payload } });
    say(r.ok ? tr("toast.patrolHandled") : tr("error.patrolFailed", { error: errText(r.error) }));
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
    if (!append) setListLoading(true);
    const p = new URLSearchParams(Object.entries(filter).filter(([, v]) => v));
    p.set("offset", String(listPager.current.requestOffset(append)));
    api("/list?" + p).then((d) => {
      if (seq !== listSeq.current) return;
      setListLoading(false);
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
  const loadGraph = (0, import_react2.useCallback)(() => {
    setGraphLoading(true);
    return api("/graph").then((d) => {
      setGraphLoading(false);
      if (loadFail(d)) setGraphData(d);
    });
  }, [loadFail]);
  const loadPersona = (0, import_react2.useCallback)(() => {
    setPersonaLoading(true);
    return api("/persona").then((d) => {
      setPersonaLoading(false);
      if (loadFail(d)) setPersona(d);
    });
  }, [loadFail]);
  const loadCfg = (0, import_react2.useCallback)(() => api("/config").then((d) => {
    if (!loadFail(d)) return;
    setCfg(d);
    setLanguagePreference(normalizeLanguagePreference(d.settings?.uiLang));
  }), [loadFail]);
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
    setHostLanguage(readHostLanguage(locale));
    if (!locale || typeof locale.subscribe !== "function") return;
    let off = null;
    try {
      off = locale.subscribe(() => setHostLanguage(readHostLanguage(locale)));
    } catch {
      off = null;
    }
    return () => {
      try {
        if (typeof off === "function") off();
      } catch {
      }
    };
  }, [locale]);
  (0, import_react2.useEffect)(() => {
    let alive = true;
    api("/config").then((d) => {
      if (!alive || !d?.ok) return;
      if (!languageTouchedRef.current) setLanguagePreference(normalizeLanguagePreference(d.settings?.uiLang));
      if (d.settings && d.settings.onboardingDone !== true && d.isNewInstall === true) setWizardOpen(true);
    }).catch(() => {
    });
    return () => {
      alive = false;
    };
  }, []);
  (0, import_react2.useEffect)(() => {
    if (!wizardOpen || wizardStep !== 2) return;
    let alive = true;
    setWizardProvidersLoading(true);
    setWizardProvidersErr("");
    setWizardInfoLoading(true);
    setWizardInfoErr("");
    setWizardCopied("");
    api("/providers").then((d) => {
      if (!alive) return;
      if (d && d.ok) {
        setWizardProviders(Array.isArray(d.providers) ? d.providers : []);
        setWizardProvidersErr("");
      } else {
        setWizardProviders([]);
        setWizardProvidersErr(errText(d?.error));
      }
    }).catch((e) => {
      if (alive) {
        setWizardProviders([]);
        setWizardProvidersErr(String(e?.message || e || translate(activeUiLanguage, "error.unknown")));
      }
    }).finally(() => {
      if (alive) setWizardProvidersLoading(false);
    });
    api("/plugin-info").then((d) => {
      if (!alive) return;
      if (d && d.ok) {
        setWizardInfo(d);
        setWizardInfoErr("");
      } else setWizardInfoErr(errText(d?.error));
    }).catch((e) => {
      if (alive) setWizardInfoErr(String(e?.message || e || translate(activeUiLanguage, "error.unknown")));
    }).finally(() => {
      if (alive) setWizardInfoLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [wizardOpen, wizardStep]);
  const copyWizardVault = async () => {
    const text = wizardInfo?.vaultDir || "";
    if (!text) return;
    setWizardCopied("");
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        setWizardCopied("failed");
        return;
      }
      await navigator.clipboard.writeText(text);
      setWizardCopied("copied");
    } catch {
      setWizardCopied("failed");
    }
  };
  const saveWizard = async (mode) => {
    if (wizardSaving) return;
    const denyAudit = wizardAuditNone === true && wizardAuditConfirm === true;
    const patch = mode === "skip" ? { onboardingDone: true } : mode === "strict" ? { auditMode: "all", onboardingDone: true } : {
      auditMode: denyAudit ? "none" : "all",
      stmTtlHours: 48,
      vectorRecall: true,
      semanticRecall: false,
      distillEnabled: false,
      embeddingEnabled: false,
      personaAutoSynth: false,
      onboardingDone: true
    };
    setWizardSaving(true);
    setWizardErr("");
    try {
      const r = await api("/config", { method: "POST", body: { patch } });
      if (!r || !r.ok) {
        setWizardErr(tr("onboarding.saveFailed", { error: errText(r && r.error) }));
        return;
      }
      setCfg((c) => c && c.settings ? { ...c, settings: { ...c.settings, ...patch } } : c);
      setWizardOpen(false);
    } catch (e) {
      setWizardErr(tr("onboarding.saveFailed", { error: errText(e?.message || e) }));
    } finally {
      setWizardSaving(false);
    }
  };
  (0, import_react2.useEffect)(() => {
    if (tab === "overview") {
      loadOverview();
      loadPatrol();
      loadWorking();
      loadSchedule();
    }
  }, [tab, loadOverview, loadPatrol, loadWorking, loadSchedule]);
  (0, import_react2.useEffect)(() => {
    if (tab === "list") loadList();
  }, [tab, loadList]);
  (0, import_react2.useEffect)(() => {
    if (tab === "review") loadReview();
  }, [tab, loadReview]);
  (0, import_react2.useEffect)(() => {
    const valid = new Set(reviewItems.filter((m) => m.status === "pending").map((m) => m.id));
    setReviewSelected((prev) => {
      const next = prev.filter((id) => valid.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [reviewItems]);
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
    const actionLabel = tr("action." + action);
    say(r.ok ? tr("action.done", { id: m.id, status: actionLabel }) : tr("error.opFailed", { error: errText(r.error) }));
    loadList();
    loadReview();
    loadOverview();
    loadRecycle();
  };
  const toggleReviewSelect = (id) => setReviewSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  const selectAllReview = () => setReviewSelected(reviewItems.filter((m) => m.status === "pending").map((m) => m.id));
  const runBatchAudit = async (action) => {
    if (reviewBatchBusy) return;
    const ids = reviewItems.filter((m) => m.status === "pending" && reviewSelected.includes(m.id)).map((m) => m.id);
    if (!ids.length) return;
    const okConfirm = window.confirm(tr(action === "approve" ? "review.batchConfirmApprove" : "review.batchConfirmReject", { n: formatNumber(ids.length, effectiveLanguage) }));
    if (!okConfirm) return;
    setReviewBatchBusy(true);
    setReviewBatchResult(null);
    const failures = [];
    let ok = 0;
    for (const id of ids) {
      try {
        const r = await api("/audit", { method: "POST", body: { id, action } });
        if (r?.ok) ok++;
        else failures.push({ id, error: errText(r?.error || tr("error.unknown")) });
      } catch (e) {
        failures.push({ id, error: String(e?.message || e) });
      }
    }
    setReviewBatchResult({ action, ok, failed: failures.length, failures });
    setReviewSelected(failures.map((f) => f.id));
    setReviewBatchBusy(false);
    say(tr("review.batchDone", { ok: formatNumber(ok, effectiveLanguage), failed: formatNumber(failures.length, effectiveLanguage) }));
    loadReview();
    loadOverview();
    loadList();
    loadRecycle();
  };
  const onReinforce = async (m) => {
    const r = await api("/reinforce", { method: "POST", body: { id: m.id, quality: 5 } });
    say(r.ok ? tr("action.reinforced", { id: m.id }) : tr("action.reinforceFailed", { error: errText(r.error) }));
    loadList();
    loadReview();
    loadOverview();
  };
  const purgeOne = async (m) => {
    const r = await api("/purge", { method: "POST", body: { id: m.id } });
    say(r.ok ? tr("action.purged", { id: m.id }) : tr("action.purgeFailed", { error: errText(r.error) }));
    loadRecycle();
    loadOverview();
  };
  const purgeAllRecycle = async () => {
    if (!window.confirm(tr("card.confirmPurgeAll"))) return;
    const r = await api("/purge", { method: "POST", body: { all: true, confirm: "PURGE" } });
    say(r.ok ? tr("action.trashCleared", { n: formatNumber(r.purged, effectiveLanguage) }) : tr("action.trashClearFailed", { error: errText(r.error) }));
    loadRecycle();
    loadOverview();
  };
  const runSweep = async () => {
    const r = await api("/sweep", { method: "POST", body: {} });
    say(r.ok ? tr("toast.sweepDone", { decayed: formatNumber(r.stats.decayed, effectiveLanguage), slept: formatNumber(r.stats.slept, effectiveLanguage), promoted: formatNumber(r.stats.promoted, effectiveLanguage), expired: formatNumber(r.stats.expired, effectiveLanguage) }) : tr("error.sweepFailed", { error: errText(r.error) }));
    loadOverview();
  };
  const synthesize = async () => {
    say(tr("toast.synthStart"));
    const r = await api("/persona/synthesize", { method: "POST", body: {} });
    say(r.ok ? tr("toast.synthDone", { id: r.id, mode: r.mode === "llm" ? tr("toast.synthModeLlm") : tr("toast.synthModeFallback"), note: r.degraded ? " \xB7 " + tr("toast.synthDegraded") : r.note ? " \xB7 " + localizeServerError(r.note, effectiveLanguage) : "" }) : tr("error.synthFailed", { error: errText(r.error) }));
    loadPersona();
  };
  const saveCfg = async (patch) => {
    const r = await api("/config", { method: "POST", body: { patch } });
    say(r.ok ? tr("toast.saved") : tr("error.saveFailed", { error: errText(r.error) }));
    await loadCfg();
    return r;
  };
  const changeUiLanguage = async (value) => {
    const next = normalizeLanguagePreference(value);
    const prev = languagePreference;
    languageTouchedRef.current = true;
    if (next === prev) return;
    setLanguagePreference(next);
    try {
      window.dispatchEvent(new CustomEvent("ml-language-change", { detail: { preference: next } }));
    } catch {
    }
    const r = await api("/config", { method: "POST", body: { patch: { uiLang: next } } });
    if (!r?.ok) {
      setLanguagePreference(prev);
      try {
        window.dispatchEvent(new CustomEvent("ml-language-change", { detail: { preference: prev } }));
      } catch {
      }
      say(translate(resolveEffectiveLanguage(prev, hostLanguage), "language.saveFailed") + (r?.error || ""));
      return;
    }
    say(translate(resolveEffectiveLanguage(next, hostLanguage), "language.saved"));
  };
  const switchTab = (id) => {
    if (id === tab) return;
    if (tab === "config" && cfgDirty && !window.confirm(tr("config.leaveConfirm"))) return;
    setTab(id);
  };
  (0, import_react2.useEffect)(() => {
    if (!(tab === "config" && cfgDirty)) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [tab, cfgDirty]);
  const pendingCount = ov?.totals?.pending ?? 0;
  const recycleCount = ov?.totals?.deleted ?? 0;
  const graphNodes = graphData?.nodes || [];
  const graphHasNodes = graphNodes.length > 0;
  const graphKinds = [...new Set(graphNodes.map((n) => n.kind))];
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
  (0, import_react2.useEffect)(() => {
    if (tab !== "review") return;
    const onKey = (e) => {
      const el = e.target;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && String(e.key).toLowerCase() === "a") {
        e.preventDefault();
        setReviewSelected(reviewItems.filter((m) => m.status === "pending").map((m) => m.id));
        return;
      }
      if (e.key === "Escape") {
        if (reviewSelected.length) {
          setReviewSelected([]);
          setReviewBatchResult(null);
        }
        return;
      }
      if (mod && e.key === "Enter") {
        e.preventDefault();
        runBatchAudit(e.shiftKey ? "reject" : "approve");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, reviewItems, reviewSelected, reviewBatchBusy]);
  const reviewSourceCounts = (() => {
    const map = {};
    for (const m of reviewItems) {
      const s = m.source || "manual";
      map[s] = (map[s] || 0) + 1;
    }
    return map;
  })();
  const reviewDupGroups = (() => {
    const map = /* @__PURE__ */ new Map();
    for (const m of reviewItems) {
      const key = String(m.title || "").trim().toLowerCase().replace(/\s+/g, " ");
      if (!key) continue;
      const arr = map.get(key) || [];
      arr.push(m);
      map.set(key, arr);
    }
    return [...map.entries()].filter(([, arr]) => arr.length > 1).slice(0, 5);
  })();
  const clearReview = () => {
    setQdraft("");
    setReviewGroup("kind");
    setCollapsedGroups({});
    setReviewFilter({ layer: "", kind: "", q: "", source: "", sort: "updated_desc", range: "" });
  };
  const applyReviewQuery = () => setReviewFilter((f) => ({ ...f, q: qDraft.trim() }));
  const TABS = [
    ["overview", tr("tab.overview")],
    ["list", tr("tab.list")],
    ["review", tr("tab.review"), pendingCount],
    ["persona", tr("tab.persona")],
    ["graph", tr("tab.graph")],
    ["config", tr("tab.config")],
    ["recycle", tr("tab.recycle"), recycleCount],
    ["about", tr("tab.about")]
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(I18nContext.Provider, { value: { t: tr, lang: effectiveLanguage }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-tabs", role: "tablist", "aria-label": tr("nav.ariaLabel"), children: TABS.map(([id, label, count]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", role: "tab", "aria-selected": tab === id, className: "ml-tab" + (tab === id ? " ml-on" : ""), onClick: () => switchTab(id), children: [
      label,
      count ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-tab-count", children: count }) : null
    ] }, id)) }),
    !!connError && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-conn-error", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("error.connFailed", { error: localizeServerError(connError, effectiveLanguage) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: loadOverview, children: tr("common.retry") })
    ] }),
    !!paneError && !(tab === "graph" && !graphData) && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-conn-error", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("error.paneFailed", { error: localizeServerError(paneError, effectiveLanguage) }) }),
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
      }, children: tr("common.retry") })
    ] }),
    tab === "overview" && ov && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane ml-overview", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-page-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("overview.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-page-sub", children: tr("overview.subtitle") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-stats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: tr("stats.ltmTitle"), onClick: () => jumpList({ layer: "ltm", status: "active" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-stat-label", children: tr("stats.ltmLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: formatNumber(ov.totals.ltmActive, effectiveLanguage) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-stat-meta", children: [
            tr("stats.viewList"),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { "aria-hidden": "true", children: "\u2192" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: tr("stats.stmTitle"), onClick: () => jumpList({ layer: "stm", status: "active" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-stat-label", children: tr("stats.stmLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: formatNumber(ov.totals.stmActive, effectiveLanguage) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-stat-meta", children: [
            tr("stats.viewList"),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { "aria-hidden": "true", children: "\u2192" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: tr("stats.pendingTitle"), onClick: () => setTab("review"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-stat-label", children: tr("stats.pendingLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: formatNumber(ov.totals.pending, effectiveLanguage) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-stat-meta", children: [
            tr("stats.pendingMeta"),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { "aria-hidden": "true", children: "\u2192" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-stat ml-stat-static", title: tr("stats.dueTitle"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-stat-label", children: tr("stats.dueLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: formatNumber(ov.due, effectiveLanguage) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-stat-meta", children: tr("stats.dueMeta") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-stat ml-stat-btn", title: tr("stats.sleepingTitle"), onClick: () => jumpList({ status: "sleeping" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-stat-label", children: tr("stats.sleepingLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: formatNumber(ov.totals.sleeping, effectiveLanguage) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-stat-meta", children: [
            tr("stats.viewList"),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { "aria-hidden": "true", children: "\u2192" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-overview-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-overview-col ml-overview-left", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-health-panel", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("health.title") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: runSweep, children: tr("health.sweepNow") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(StrengthDistribution, { buckets: ov.strengthBuckets, total: ov.totals.ltmActive })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-schedule-panel", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("schedule.title") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: loadSchedule, disabled: scheduleLoading, children: tr("schedule.refresh") })
            ] }),
            scheduleLoading && !schedule && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-schedule-meta", children: tr("schedule.loading") }),
            !!scheduleErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-schedule-error", role: "alert", children: tr("schedule.unavailable", { error: errText(scheduleErr) }) }),
            schedule && (() => {
              const rows = [
                { key: "patrol", name: tr("schedule.patrol"), s: schedule.patrol || {}, isPatrol: true },
                { key: "backup", name: tr("schedule.backup"), s: schedule.backup || {} },
                { key: "persona", name: tr("schedule.persona"), s: schedule.persona || {} }
              ];
              const checked = formatScheduleTime(schedule.checkedAt, effectiveLanguage);
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-schedule-rows", children: [
                rows.map(({ key, name, s, isPatrol }) => {
                  const lastTime = formatScheduleTime(s.lastAt, effectiveLanguage);
                  const nextTime = formatScheduleTime(s.nextRunAt, effectiveLanguage);
                  const lastLabel = lastTime ? tr("schedule.lastAt", { time: lastTime }) : isPatrol && s.lastDay ? tr("schedule.lastDay", { day: s.lastDay }) : tr("schedule.never");
                  const hourOk = s.hour !== null && s.hour !== void 0 && s.hour !== "" && Number.isFinite(Number(s.hour));
                  const hoursOk = s.intervalHours !== null && s.intervalHours !== void 0 && s.intervalHours !== "" && Number.isFinite(Number(s.intervalHours));
                  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-schedule-row", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-schedule-row-head", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-schedule-name", children: name }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-schedule-tag" + (s.enabled ? " ml-schedule-on" : ""), children: s.enabled ? tr("schedule.enabled") : tr("schedule.disabled") }),
                      !!s.overdue && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-schedule-overdue", children: tr("schedule.overdue") })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-schedule-meta", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: lastLabel }),
                      isPatrol && hourOk && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("schedule.patrolHour", { hour: s.hour }) }),
                      isPatrol && lastTime && s.lastDay && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("schedule.lastDay", { day: s.lastDay }) }),
                      !isPatrol && hoursOk && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("schedule.intervalHours", { hours: s.intervalHours }) }),
                      s.enabled && nextTime && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("schedule.nextAt", { time: nextTime }) })
                    ] })
                  ] }, key);
                }),
                !!checked && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-schedule-checked", children: tr("schedule.checkedAt", { time: checked }) })
              ] });
            })()
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-curve-panel", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("curvePanel.title") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-panel-sub", children: tr("curvePanel.sub") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CurveChart, { curve: ov.curve })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-overview-col ml-overview-right", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-patrol-panel", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("patrol.titleWithDay", { day: patrol?.latest?.day || tr("patrol.noReport") }) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-graph-tools", children: [
                patrol?.latest && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => setPatrolOpen(!patrolOpen), children: patrolOpen ? tr("patrol.hideReport") : tr("patrol.viewReport") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
                  if (!queueOpen) loadQueue();
                  setQueueOpen(!queueOpen);
                }, children: queueOpen ? tr("patrol.hideQueue") : tr("patrol.processQueue") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
                  const r = await api("/patrol", { method: "POST", body: {} });
                  say(r.ok ? tr("toast.patrolDone", { summary: r.summary }) : tr("toast.patrolFail"));
                  loadPatrol();
                  loadOverview();
                  if (queueOpen) loadQueue();
                }, children: tr("patrol.runNow") })
              ] })
            ] }),
            patrol?.latest ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint", children: patrol.latest.summary }),
              patrolOpen && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { className: "ml-patrol", children: patrol.content })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty-state ml-empty-compact", children: tr("patrol.emptyHint") }),
            queueOpen && queue && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-overview-subsection ml-queue-section", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head ml-subhead", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                  tr("patrol.queueTitle"),
                  queue.truncated ? tr("patrol.queueTruncated", { n: formatNumber(queue.scanLimit, effectiveLanguage) }) : ""
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: loadQueue, children: tr("common.refresh") })
              ] }),
              !queue.neverHit.length && !queue.dups.length && !queue.conflicts.length && !queue.fading.length && !queue.unclassified.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty-state ml-empty-compact", children: tr("patrol.queueEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                !!queue.neverHit.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-q-sec", children: tr("patrol.neverHit", { n: formatNumber(queue.neverHit.length, effectiveLanguage) }) }),
                  queue.neverHit.map((it) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                      "#",
                      it.id
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", title: it.title, children: it.title }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-actions", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("strengthen", { ids: [it.id] }), children: tr("patrol.keepStrengthen") }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: () => patrolAct("delete", { ids: [it.id] }), children: tr("common.delete") })
                    ] })
                  ] }, it.id))
                ] }),
                !!queue.dups.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-q-sec", children: tr("patrol.dups", { n: formatNumber(queue.dups.length, effectiveLanguage) }) }),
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
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("merge", { keep: p.a.id, ids: [p.a.id, p.b.id] }), children: tr("patrol.keepA") }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("merge", { keep: p.b.id, ids: [p.a.id, p.b.id] }), children: tr("patrol.keepB") })
                    ] })
                  ] }, p.a.id + "-" + p.b.id))
                ] }),
                !!queue.conflicts.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-q-sec", children: tr("patrol.conflicts", { n: formatNumber(queue.conflicts.length, effectiveLanguage) }) }),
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
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("delete", { ids: [p.b.id] }), children: tr("patrol.deleteB") }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("delete", { ids: [p.a.id] }), children: tr("patrol.deleteA") }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("sleep", { ids: [p.a.id, p.b.id] }), children: tr("patrol.sleepBoth") })
                    ] })
                  ] }, p.a.id + "-" + p.b.id))
                ] }),
                !!queue.fading.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-q-sec", children: tr("patrol.fading", { n: formatNumber(queue.fading.length, effectiveLanguage) }) }),
                  queue.fading.map((it) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                      "#",
                      it.id
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", title: it.title, children: it.title }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-actions", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("strengthen", { ids: [it.id] }), children: tr("common.reinforce") }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: () => patrolAct("sleep", { ids: [it.id] }), children: tr("patrol.letSleep") })
                    ] })
                  ] }, it.id))
                ] }),
                !!queue.unclassified.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-q-sec", children: tr("patrol.unclassified", { n: formatNumber(queue.unclassified.length, effectiveLanguage) }) }),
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
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { className: "ml-q-tag", name: "tag", placeholder: tr("patrol.tagPlaceholder"), "aria-label": tr("patrol.tagAria", { id: it.id }) }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "submit", children: tr("common.add") })
                    ] }) })
                  ] }, it.id))
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-working-panel", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("working.title") }),
              !!working.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-panel-sub", children: tr("working.pendingCount", { n: formatNumber(working.length, effectiveLanguage) }) })
            ] }),
            working.length ? working.map((w) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-working-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-working-main", children: [
                w.suggested ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-pending", children: tr("working.suggested") }) : null,
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip", children: w.kind === "promise" ? tr("working.promise") : tr("working.todo") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: w.text })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-actions", children: w.suggested ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
                  const r = await api("/working", { method: "POST", body: { action: "confirm", id: w.id } });
                  say(r.ok ? tr("toast.kept") : tr("error.opFailed", { error: errText(r.error) }));
                  loadWorking();
                }, children: tr("working.keep") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-danger", onClick: async () => {
                  const r = await api("/working", { method: "POST", body: { action: "drop", id: w.id } });
                  say(r.ok ? tr("toast.ignored") : tr("error.opFailed", { error: errText(r.error) }));
                  loadWorking();
                }, children: tr("working.ignore") })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: async () => {
                const r = await api("/working", { method: "POST", body: { action: "complete", text: w.text } });
                say(r.ok ? tr("toast.markedDone") : tr("error.opFailed", { error: errText(r.error) }));
                loadWorking();
              }, children: tr("working.complete") }) })
            ] }, w.id)) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-empty-state ml-empty-compact", children: tr("working.empty") })
          ] })
        ] })
      ] })
    ] }),
    tab === "list" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane ml-list-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-page-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("list.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-page-sub", children: tr("list.subtitle") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-list-toolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-list-search", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            placeholder: tr("list.searchPlaceholder"),
            "aria-label": tr("list.searchAria"),
            value: listQDraft,
            onChange: (e) => setListQDraft(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") applyListQuery();
            }
          }
        ) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-list-filters", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.layerAria"), value: filter.layer, onChange: (e) => setFilter({ ...filter, layer: e.target.value }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("filter.allLayers") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "ltm", children: tr("layer.ltm") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "stm", children: tr("layer.stm") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.statusAria"), value: filter.status, onChange: (e) => setFilter({ ...filter, status: e.target.value }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("filter.allStatuses") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "active", children: tr("status.active") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "pending", children: tr("status.pending") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "sleeping", children: tr("status.sleeping") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "rejected", children: tr("status.rejected") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.kindAria"), value: filter.kind, onChange: (e) => setFilter({ ...filter, kind: e.target.value }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("filter.allKinds") }),
            Object.entries(KIND_LABEL2).map(([k, key]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: tr(key) }, k))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("select", { "aria-label": tr("filter.sortAria"), value: filter.sort, onChange: (e) => setFilter({ ...filter, sort: e.target.value }), children: LIST_SORTS.map(([k, key]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: tr(key) }, k)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-list-toolbar-meta", children: [
          listFilterActive && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: clearList, children: tr("common.clearFilters") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-list-count", children: tr(listFilterActive ? "list.countFiltered" : "list.count", { n: formatNumber(itemsTotal, effectiveLanguage) }) })
        ] })
      ] }),
      listLoading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-list-loading", role: "status", "aria-live": "polite", "aria-busy": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("list.loading") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-list-grid", children: [0, 1, 2, 3].map((i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-card ml-card-skeleton", "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-skeleton-line ml-skeleton-title" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-skeleton-line" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-skeleton-line ml-skeleton-short" })
        ] }, i)) })
      ] }) : paneError && !items.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("list.loadErrorTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("list.loadErrorDesc") })
      ] }) : items.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-list-grid", children: items.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, selectable: true, detailed: true, onAct: (a, mm) => a === "reinforce" ? onReinforce(mm) : act(a, mm) }, m.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr(listFilterActive ? "list.emptyFilteredTitle" : "list.emptyTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr(listFilterActive ? "list.emptyFilteredDesc" : "list.emptyDesc") }),
        listFilterActive ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: clearList, children: tr("common.clearFilters") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => setTab("config"), children: tr("list.goConfig") })
      ] }),
      itemsTotal > items.length && !listLoading && !paneError && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-list-more", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("list.shown", { shown: formatNumber(items.length, effectiveLanguage), total: formatNumber(itemsTotal, effectiveLanguage) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => loadList(true), children: tr("common.loadMore") })
      ] })
    ] }),
    tab === "recycle" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("recycle.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-page-sub", children: recycleTotal ? tr("recycle.subtitle", { n: formatNumber(recycleTotal, effectiveLanguage) }) : tr("recycle.subtitleEmpty") })
        ] }),
        (recycleItems.length > 0 || recycleTotal > 0) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-danger", onClick: purgeAllRecycle, children: tr("recycle.emptyBtn") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-recycle-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint", children: tr("recycle.note") }) }),
      recycleItems.length ? recycleItems.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, onAct: act, onPurge: purgeOne }, m.id)) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("recycle.emptyTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("recycle.emptyDesc") })
      ] }),
      recycleTotal > recycleItems.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-list-more", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("recycle.shown", { shown: formatNumber(recycleItems.length, effectiveLanguage), total: formatNumber(recycleTotal, effectiveLanguage) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => loadRecycle(true), children: tr("common.loadMore") })
      ] })
    ] }),
    tab === "review" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-page-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("review.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-page-sub", children: tr("review.subtitle") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-review-summary", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-review-summary-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("review.summaryTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: tr("review.shortcutHint") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", children: tr("review.summarySources", { sources: Object.entries(reviewSourceCounts).map(([s, n]) => tr("review.sourceCount", { source: tr(SOURCE_LABEL[s] || s), n: formatNumber(n, effectiveLanguage) })).join(" \xB7 ") || tr("common.dash") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-dim", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("review.duplicatesTitle") }),
          " ",
          reviewDupGroups.length ? reviewDupGroups.map(([title, arr]) => tr("review.duplicatesGroup", { title, n: formatNumber(arr.length, effectiveLanguage) })).join(" \xB7 ") : tr("review.duplicatesNone")
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-filter", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            placeholder: tr("review.searchPlaceholder"),
            "aria-label": tr("review.searchAria"),
            value: qDraft,
            onChange: (e) => setQdraft(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") applyReviewQuery();
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.layerAria"), value: reviewFilter.layer, onChange: (e) => setReviewFilter({ ...reviewFilter, layer: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("filter.allLayers") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "ltm", children: tr("layer.ltm") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "stm", children: tr("layer.stm") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.kindAria"), value: reviewFilter.kind, onChange: (e) => setReviewFilter({ ...reviewFilter, kind: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("filter.allKinds") }),
          Object.entries(KIND_LABEL2).map(([k, key]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: tr(key) }, k))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.sourceAria"), value: reviewFilter.source, onChange: (e) => setReviewFilter({ ...reviewFilter, source: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("filter.allSources") }),
          Object.entries(SOURCE_LABEL).map(([k, key]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: tr(key) }, k))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.rangeAria"), value: reviewFilter.range, onChange: (e) => setReviewFilter({ ...reviewFilter, range: e.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("filter.allTime") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "today", children: tr("filter.today") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "7d", children: tr("filter.7d") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "30d", children: tr("filter.30d") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("select", { "aria-label": tr("filter.sortAria"), value: reviewFilter.sort, onChange: (e) => {
          const sort = e.target.value;
          setReviewFilter({ ...reviewFilter, sort });
          setReviewGroup(sort === "updated_desc" ? "kind" : "none");
        }, children: LIST_SORTS.map(([k, key]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: k, children: tr(key) }, k)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { "aria-label": tr("filter.groupAria"), value: reviewGroup, onChange: (e) => setReviewGroup(e.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "kind", children: tr("filter.groupKind") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "none", children: tr("filter.groupNone") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: applyReviewQuery, children: tr("list.query") }),
        reviewFilterActive && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: clearReview, children: tr("common.clearFilters") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: tr(reviewFilterActive ? "review.totalPendingFiltered" : "review.totalPending", { n: formatNumber(reviewTotal, effectiveLanguage) }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-review-batch", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          tr("review.batchBar"),
          " \xB7 ",
          tr("review.selectedCount", { n: formatNumber(reviewSelected.length, effectiveLanguage) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: selectAllReview, disabled: reviewBatchBusy || !reviewItems.some((m) => m.status === "pending"), "aria-label": tr("review.selectAllAria"), children: tr("review.selectAll") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => {
          setReviewSelected([]);
          setReviewBatchResult(null);
        }, disabled: reviewBatchBusy || !reviewSelected.length, children: tr("review.clearSelection") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-primary", onClick: () => runBatchAudit("approve"), disabled: reviewBatchBusy || !reviewSelected.length, children: reviewBatchBusy ? tr("review.batchBusy") : tr("review.batchApprove", { n: formatNumber(reviewSelected.length, effectiveLanguage) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-danger", onClick: () => runBatchAudit("reject"), disabled: reviewBatchBusy || !reviewSelected.length, children: tr("review.batchReject", { n: formatNumber(reviewSelected.length, effectiveLanguage) }) })
      ] }),
      reviewBatchResult && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: reviewBatchResult.failed ? "ml-review-batch-fail" : "ml-review-batch-ok", role: reviewBatchResult.failed ? "alert" : "status", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("review.batchDone", { ok: formatNumber(reviewBatchResult.ok, effectiveLanguage), failed: formatNumber(reviewBatchResult.failed, effectiveLanguage) }) }),
        reviewBatchResult.failed > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("review.batchPartialKeep") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { children: reviewBatchResult.failures.map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("review.batchFailedItem", { id: f.id, error: f.error }) }, f.id)) })
        ] })
      ] }),
      reviewItems.length ? reviewGroup === "kind" ? groupByKind(reviewItems).map(([kind, items2]) => {
        const collapsed = !!collapsedGroups[kind];
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-kind-group" + (collapsed ? " ml-group-collapsed" : ""), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "button",
            {
              type: "button",
              className: "ml-kind-group-head",
              "aria-expanded": !collapsed,
              title: tr(collapsed ? "review.expandGroup" : "review.collapseGroup", { kind: tr(KIND_LABEL2[kind] || kind) }),
              onClick: () => setCollapsedGroups((prev) => ({ ...prev, [kind]: !prev[kind] })),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-caret" + (collapsed ? " ml-collapsed" : ""), "aria-hidden": "true", children: "\u25B8" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-dot", style: { background: KIND_COLOR2[kind] || "#6B7280" } }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr(KIND_LABEL2[kind] || kind) }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-kind-count", children: [
                  tr("review.countPending", { n: formatNumber(items2.length, effectiveLanguage) }),
                  collapsed ? tr("review.collapsedSuffix") : ""
                ] })
              ]
            }
          ),
          !collapsed && items2.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, onAct: act, quickReview: true, reviewSelectable: true, selected: reviewSelected.includes(m.id), onToggleSelect: toggleReviewSelect }, m.id))
        ] }, kind);
      }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-kind-group", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-kind-group-head ml-kind-group-flat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-dot", style: { background: "var(--ml-accent)" } }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("review.flatTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-kind-count", children: tr("review.countPending", { n: formatNumber(reviewItems.length, effectiveLanguage) }) })
        ] }),
        reviewItems.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MemoryCard, { m, onAct: act, quickReview: true, reviewSelectable: true, selected: reviewSelected.includes(m.id), onToggleSelect: toggleReviewSelect }, m.id))
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr(reviewFilterActive ? "review.emptyFilteredTitle" : "review.emptyTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr(reviewFilterActive ? "list.emptyFilteredDesc" : "review.emptyDesc") }),
        reviewFilterActive && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: clearReview, children: tr("common.clearFilters") })
      ] }),
      reviewTotal > reviewItems.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-list-more", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          tr("review.shown", { shown: formatNumber(reviewItems.length, effectiveLanguage), total: formatNumber(reviewTotal, effectiveLanguage) }),
          reviewGroup === "kind" ? tr("review.shownGroupedSuffix") : ""
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => loadReview(true), children: tr("common.loadMore") })
      ] })
    ] }),
    tab === "persona" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-pane ml-persona-pane", children: personaLoading && !persona ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-persona-loading", role: "status", "aria-live": "polite", "aria-busy": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-graph-spinner", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("persona.loadingTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.loadingDesc") })
      ] })
    ] }) : !persona ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr(paneError ? "persona.errorTitle" : "persona.emptyTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr(paneError ? "persona.errorDesc" : "persona.emptyDesc") }),
      !paneError && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: synthesize, children: tr("persona.synthesizeNow") })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-head ml-persona-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("persona.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-page-sub ml-persona-head-meta", children: [
            persona.current ? persona.current.exact ? tr("persona.currentSnapshot", { time: fmtStamp(persona.current.createdAt, effectiveLanguage) }) : tr("persona.liveAggregate") : tr("persona.noCurrent"),
            persona.timeline?.length ? tr("persona.historyCount", { n: formatNumber(persona.timeline.length, effectiveLanguage) }) : ""
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: synthesize, children: tr("persona.synthesizeNow") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-persona-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-persona-col", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-persona-current", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.currentTitle") }),
              persona.current && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-panel-sub", children: persona.current.exact ? tr("persona.snapshotVersion") : tr("persona.liveShort") }),
              persona.current?.exact && (persona.current.temporary || persona.current.degraded) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-kind", children: tr(PERSONA_TRIGGER_LABEL[persona.current.trigger] || persona.current.trigger) })
            ] }),
            persona.current ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-md", dangerouslySetInnerHTML: { __html: mdToHtml(persona.current.content) } }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state ml-empty-compact", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("persona.emptyTitle") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.emptyCurrentDesc") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-persona-evidence", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.evidenceTitle") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-panel-sub", children: [
                tr("persona.evidenceInUse", { n: formatNumber(persona.evidence?.length || 0, effectiveLanguage) }),
                persona.excludedEvidence?.length ? tr("persona.evidenceExcludedCount", { n: formatNumber(persona.excludedEvidence.length, effectiveLanguage) }) : ""
              ] })
            ] }),
            persona.evidence?.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-evidence-list", children: persona.evidence.map((e) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-evidence-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-evidence-main", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                  "#",
                  e.id
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", title: e.title, children: e.title }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-evidence-meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-kind", children: tr(KIND_LABEL2[e.kind] || e.kind) }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip " + strengthChipClass(e.strength), children: tr("persona.evidenceStrength", { value: fmtDec(e.strength, effectiveLanguage) }) })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: async () => {
                const r = await api("/persona/exclude", { method: "POST", body: { id: e.id } });
                say(r.ok ? tr("toast.excluded") : tr("error.opFailed", { error: errText(r.error) }));
                loadPersona();
              }, children: tr("persona.evidenceExcludeBtn") }) })
            ] }, e.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state ml-empty-compact", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("persona.evidenceEmptyTitle") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.evidenceEmptyDesc") })
            ] }),
            !!persona.excludedEvidence?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { className: "ml-evidence-excluded", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("summary", { children: tr("persona.excludedSummary", { n: formatNumber(persona.excludedEvidence.length, effectiveLanguage) }) }),
              persona.excludedEvidence.map((e) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-evidence-item", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-evidence-main", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
                    "#",
                    e.id
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", title: e.title, children: e.title }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-evidence-meta", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-kind", children: tr(KIND_LABEL2[e.kind] || e.kind) }) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: async () => {
                  const r = await api("/persona/exclude", { method: "POST", body: { id: e.id, exclude: false } });
                  say(r.ok ? tr("toast.restored") : tr("error.opFailed", { error: errText(r.error) }));
                  loadPersona();
                }, children: tr("common.restore") }) })
              ] }, e.id))
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-persona-col", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-persona-timeline-panel", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.timelineTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-panel-sub", children: tr("persona.timelineCount", { n: formatNumber(persona.timeline?.length || 0, effectiveLanguage) }) })
          ] }),
          persona.timeline?.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-timeline", children: persona.timeline.map((s, idx) => {
            const version = persona.timeline.length - idx;
            const selected = persona.viewing?.id === s.id;
            const isCurrent = !!(persona.current?.exact && persona.current.id === s.id);
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "div",
              {
                className: "ml-snap" + (selected ? " ml-snap-on" : ""),
                role: "button",
                tabIndex: 0,
                "aria-pressed": selected,
                onClick: async () => {
                  const d = await api("/persona/snapshot?id=" + s.id);
                  if (d.ok) setPersona((p) => ({ ...p, viewing: d.snapshot, viewingEvidence: d.evidence || [] }));
                  else say(tr("error.snapshotFailed", { error: errText(d.error) }));
                },
                onKeyDown: (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.currentTarget.click();
                  }
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-snap-top", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-snap-version", children: [
                      "v",
                      version
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { className: "ml-snap-time", children: fmtStamp(s.created_at, effectiveLanguage) }),
                    isCurrent && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-str-high", children: tr("persona.currentBadge") })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-snap-sub", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-kind", children: tr(PERSONA_TRIGGER_LABEL[s.trigger] || s.trigger || "common.unknownSource") }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.materials", { n: formatNumber(s.memory_count, effectiveLanguage) }) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "ml-snap-summary", title: s.summary, children: s.summary || tr("common.noSummary") })
                ]
              },
              s.id
            );
          }) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state ml-empty-compact", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("persona.emptyTimelineTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.emptyTimelineDesc") })
          ] })
        ] }) })
      ] }),
      persona.viewing && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-md ml-snap-view", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-snap-view-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("persona.viewingTitle", { id: persona.viewing.id }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-snap-view-meta", children: [
              fmtStamp(persona.viewing.created_at, effectiveLanguage) || tr("common.timeUnknown"),
              " \xB7 ",
              tr(PERSONA_TRIGGER_LABEL[persona.viewing.trigger] || persona.viewing.trigger || "common.unknownSource"),
              typeof persona.viewing.memory_count === "number" ? tr("persona.materialsDot", { n: formatNumber(persona.viewing.memory_count, effectiveLanguage) }) : ""
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => setPersona((p) => ({ ...p, viewing: null })), children: tr("common.close") })
        ] }),
        persona.current && (() => {
          const d = diffLines(persona.viewing.content, persona.current.content);
          const same = !d.added.length && !d.removed.length;
          return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-diff", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-diff-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("persona.diffTitle") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-diff-counts", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-diff-add", children: tr("persona.diffAdded", { n: formatNumber(d.added.length, effectiveLanguage) }) }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-diff-del", children: tr("persona.diffRemoved", { n: formatNumber(d.removed.length, effectiveLanguage) }) })
              ] })
            ] }),
            same ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-diff-same", children: tr("persona.diffSame") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              d.added.slice(0, 5).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-diff-add", children: [
                "+ ",
                l
              ] }, "a" + i)),
              d.removed.slice(0, 5).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-diff-del", children: [
                "\u2212 ",
                l
              ] }, "r" + i)),
              (d.added.length > 5 || d.removed.length > 5) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-diff-more", children: tr("persona.diffMore", { added: formatNumber(d.added.length, effectiveLanguage), removed: formatNumber(d.removed.length, effectiveLanguage) }) })
            ] })
          ] });
        })(),
        !!persona.viewingEvidence?.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-evidence", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-q-sec", children: tr("persona.evidenceChain", { n: formatNumber(persona.viewingEvidence.length, effectiveLanguage) }) }),
          persona.viewingEvidence.map((e) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-q-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-id", children: [
              "#",
              e.id
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-q-title", children: e.title }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-q-meta", children: [
              tr(KIND_LABEL2[e.kind] || e.kind),
              " \xB7 ",
              tr(SOURCE_LABEL[e.source] || e.source || "common.dash"),
              " \xB7 ",
              tr("persona.evidenceStrength", { value: fmtDec(e.strength, effectiveLanguage) }),
              " \xB7 ",
              tr("persona.evidenceMetaHits", { hits: formatNumber(e.hits, effectiveLanguage), confirmed: formatNumber(e.confirmed, effectiveLanguage) }),
              e.lastReview ? tr("persona.evidenceMetaReview", { date: fmtDate(e.lastReview, effectiveLanguage) }) : ""
            ] })
          ] }, e.id))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { dangerouslySetInnerHTML: { __html: mdToHtml(persona.viewing.content) } })
      ] })
    ] }) }),
    tab === "graph" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane ml-graph-pane", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("graph.title") }),
          graphData ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-page-sub", children: [
            tr("graph.nodesSummary", { n: formatNumber(graphNodes.length, effectiveLanguage) }),
            graphData.truncated ? tr("graph.truncated", { total: formatNumber(graphData.totalNodes, effectiveLanguage), shown: formatNumber(graphNodes.length, effectiveLanguage) }) : ""
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-graph-tools", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: autoRotate ? "ml-tgl-on" : "", "aria-pressed": autoRotate, disabled: !graphHasNodes, onClick: () => setAutoRotate(!autoRotate), children: autoRotate ? tr("graph.autoRotateOn") : tr("graph.autoRotateOff") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: showLabels ? "ml-tgl-on" : "", "aria-pressed": showLabels, disabled: !graphHasNodes, onClick: () => setShowLabels(!showLabels), children: showLabels ? tr("graph.labelsOn") : tr("graph.labelsOff") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: !graphHasNodes, onClick: () => setGraphReset((n) => n + 1), title: tr("graph.resetViewTitle"), children: tr("graph.resetView") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: !graphHasNodes, onClick: () => setGraphFull(true), children: tr("graph.expand") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-graph-wrap ml-graph-nebula ml-graph-main", role: "region", "aria-label": tr("graph.canvasAria"), children: graphLoading && !graphData ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-state ml-graph-loading", role: "status", "aria-live": "polite", "aria-busy": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-graph-spinner", "aria-hidden": "true" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("graph.loadingTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("graph.loadingDesc") })
      ] }) : paneError && !graphData ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-state ml-graph-error", role: "alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("graph.errorTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: localizeServerError(paneError, effectiveLanguage) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => {
          setPaneError("");
          loadGraph();
        }, children: tr("common.retry") })
      ] }) : graphData ? graphHasNodes ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(NebulaGraph, { data: graphData, onSelect: setSelectedNode, selectedId: selectedNode?.id, autoRotate, showLabels, paused: graphFull, resetSignal: graphReset, t: tr }),
        selectedNode && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          NodeInfoCard,
          {
            node: selectedNode,
            neighbors: graphData?.edges ? graphData.edges.filter((e) => e.a === selectedNode.id || e.b === selectedNode.id).length : 0,
            onClose: () => setSelectedNode(null)
          }
        )
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-state ml-graph-empty", role: "status", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("graph.emptyTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("graph.emptyDesc") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: loadGraph, children: tr("graph.reload") })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-state ml-graph-loading", role: "status", "aria-live": "polite", "aria-busy": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-graph-spinner", "aria-hidden": "true" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("graph.loadingTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("graph.loadingDesc") })
      ] }) }),
      graphHasNodes && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-legend", "aria-label": tr("graph.legendAria"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-graph-legend-kinds", children: graphKinds.map((k) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { background: KIND_COLOR2[k] || "#8b95b0" } }),
          tr(KIND_LABEL2[k] || k)
        ] }, k)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: tr("graph.hint") })
      ] }),
      graphHasNodes && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { className: "ml-panel ml-graph-list", style: { marginTop: 8 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("summary", { children: tr("graph.nodeList", { n: formatNumber(graphNodes.length, effectiveLanguage) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-node-picks", style: { marginTop: 8 }, children: graphNodes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-node-pick" + (selectedNode?.id === n.id ? " ml-on" : ""), onClick: () => setSelectedNode(n), "aria-pressed": selectedNode?.id === n.id, children: [
          "#",
          n.id,
          " ",
          n.label || n.title
        ] }, n.id)) })
      ] }),
      graphFull && (0, import_react_dom.createPortal)(
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-modal-mask", onClick: (e) => {
          if (e.target === e.currentTarget) setGraphFull(false);
        }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal ml-modal-graph", role: "dialog", "aria-modal": "true", "aria-label": tr("graph.fullAria"), "data-windows-titlebar": true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("graph.title") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-modal-graph-hint", children: tr("graph.modalHint") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { autoFocus: true, "aria-label": tr("graph.closeFullAria"), onClick: () => setGraphFull(false), children: "\xD7" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-graph-wrap ml-graph-full ml-graph-nebula", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(NebulaGraph, { data: graphData, onSelect: setSelectedNode, selectedId: selectedNode?.id, autoRotate, showLabels, resetSignal: graphReset, t: tr }),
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
    tab === "config" && cfg && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ConfigForm, { cfg, t: tr, languagePreference, effectiveLanguage, onLanguageChange: changeUiLanguage, onSave: saveCfg, onDirtyChange: setCfgDirty, onImported: () => {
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
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("brand.title") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "ml-chip ml-chip-stm", children: pluginInfo.version ? "v" + pluginInfo.version : tr("common.versionUnknown") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: tr("about.tagline") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.card1Title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.card1Desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.card2Title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.card2Desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.card3Title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.card3Desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.card4Title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.card4Desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.card5Title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.card5Desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-about-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.card6Title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.card6Desc") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-panel-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.privacyTitle") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("ul", { className: "ml-about-list", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("about.privacy1") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { children: [
            tr("about.privacy2Prefix"),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { className: "ml-about-path", children: pluginInfo.vaultDir || tr("about.privacy2Fallback") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("about.privacy3") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-about-meta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.license", { license: pluginInfo.license || "MIT" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.author", { author: pluginInfo.author || tr("about.authorFallback") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.backupFormat", { format: pluginInfo.backupFormat || "memory-lattice-export/v3" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("a", { href: pluginInfo.repository || "https://github.com/Lumivox-wiz/memory-lattice", target: "_blank", rel: "noopener noreferrer", children: tr("about.homepage") })
      ] })
    ] }) : paneError ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-empty-state", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.errorTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("persona.errorDesc") })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-persona-loading", role: "status", "aria-live": "polite", "aria-busy": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-graph-spinner", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("about.loadingTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("about.loadingDesc") })
      ] })
    ] }) }),
    toast && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-toast", role: "status", "aria-live": "polite", children: toast }),
    wizardOpen && (0, import_react_dom.createPortal)(
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-modal-mask", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal ml-onboarding", role: "dialog", "aria-modal": "true", "aria-label": tr("onboarding.title"), "data-windows-titlebar": true, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("onboarding.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-onboarding-step", children: tr("onboarding.stepOf", { current: wizardStep, total: 3 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal-body", children: [
          wizardStep === 1 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-title", children: tr("onboarding.step1Title") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.step1Desc") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("ul", { className: "ml-onboarding-list", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.bulletStrict") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.bulletLocal") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.bulletNoOutbound") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-block", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.backupHint") }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => {
              setWizardStep(2);
              setWizardErr("");
            }, children: tr("onboarding.next") }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-skip-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-onboarding-skip-hint", children: tr("onboarding.skipHint") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => saveWizard("skip"), disabled: wizardSaving, children: wizardSaving ? tr("onboarding.saving") : tr("onboarding.skip") })
            ] }),
            !!wizardErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-err", role: "alert", children: wizardErr })
          ] }),
          wizardStep === 2 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-title", children: tr("onboarding.step2Title") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.step2Desc") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-block", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-block-title", children: tr("onboarding.providerTitle") }),
              wizardProvidersLoading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.providerChecking") }) : wizardProvidersErr ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-err", children: tr("onboarding.providerError", { error: errText(wizardProvidersErr) }) }) : wizardProviders.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.providerFound", { count: formatNumber(wizardProviders.length, effectiveLanguage), names: wizardProviders.map((p) => p.name || p.id).join(effectiveLanguage === "en" ? ", " : "\u3001") }) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.providerNone") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-block", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-block-title", children: tr("onboarding.vaultTitle") }),
              wizardInfoLoading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.vaultLoading") }) : wizardInfoErr ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-err", children: tr("onboarding.vaultError", { error: errText(wizardInfoErr) }) }) : wizardInfo?.vaultDir ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-onboarding-path", children: wizardInfo.vaultDir }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", "aria-label": tr("onboarding.copyAria"), onClick: copyWizardVault, children: tr("onboarding.copy") })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.vaultEmpty") }),
              wizardCopied === "copied" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-copy-status", role: "status", children: tr("onboarding.copied") }),
              wizardCopied === "failed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-copy-status ml-onboarding-copy-fail", role: "status", children: tr("onboarding.copyFailed") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => {
                setWizardStep(1);
                setWizardErr("");
              }, children: tr("onboarding.back") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => {
                setWizardStep(3);
                setWizardErr("");
              }, children: tr("onboarding.next") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-skip-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-onboarding-skip-hint", children: tr("onboarding.skipHint") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => saveWizard("skip"), disabled: wizardSaving, children: wizardSaving ? tr("onboarding.saving") : tr("onboarding.skip") })
            ] }),
            !!wizardErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-err", role: "alert", children: wizardErr })
          ] }),
          wizardStep === 3 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-title", children: tr("onboarding.step3Title") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.step3Desc") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-block", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-block-title", children: tr("onboarding.optionStrictTitle") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.optionStrictDesc") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => saveWizard("strict"), disabled: wizardSaving, children: wizardSaving ? tr("onboarding.saving") : tr("onboarding.optionStrictAction") }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-block", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-block-title", children: tr("onboarding.optionRecommendedTitle") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-desc", children: tr("onboarding.optionRecommendedDesc") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("ul", { className: "ml-onboarding-list", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.recommendedAudit") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.recommendedStm") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.recommendedVector") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.recommendedSemantic") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.recommendedDistill") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.recommendedEmbedding") }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: tr("onboarding.recommendedPersona") })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => saveWizard("recommended"), disabled: wizardSaving || wizardAuditNone && !wizardAuditConfirm, children: wizardSaving ? tr("onboarding.saving") : tr("onboarding.optionRecommendedAction") }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-onboarding-check", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: wizardAuditNone, onChange: (e) => {
                const v = e.target.checked;
                setWizardAuditNone(v);
                if (!v) setWizardAuditConfirm(false);
                setWizardErr("");
              } }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("onboarding.auditNoneLabel") })
            ] }),
            wizardAuditNone && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-warn", children: tr("onboarding.auditNoneWarn") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-onboarding-check", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: wizardAuditConfirm, onChange: (e) => {
                  setWizardAuditConfirm(e.target.checked);
                  setWizardErr("");
                } }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("onboarding.auditNoneConfirm") })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => {
              setWizardStep(2);
              setWizardErr("");
            }, disabled: wizardSaving, children: tr("onboarding.back") }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-onboarding-skip-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-onboarding-skip-hint", children: tr("onboarding.skipHint") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => saveWizard("skip"), disabled: wizardSaving, children: wizardSaving ? tr("onboarding.saving") : tr("onboarding.skip") })
            ] }),
            !!wizardErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-onboarding-err", role: "alert", children: wizardErr })
          ] })
        ] })
      ] }) }),
      document.body
    )
  ] }) });
}
function pct(v, total) {
  return total ? Math.min(100, Math.round(v / total * 100)) + "%" : "0%";
}
function configFormFromSettings(s = {}) {
  return {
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
    embeddingEnabled: s.embeddingEnabled === true,
    embeddingProvider: s.embeddingProvider || "",
    embeddingModel: s.embeddingModel || "",
    embeddingModelPath: s.embeddingModelPath || "",
    backupAuto: s.backupAuto === true,
    backupEncrypt: s.backupEncrypt === true,
    backupIntervalHours: String(s.backupIntervalHours ?? 24),
    backupKeep: String(s.backupKeep ?? 7),
    backupDir: s.backupDir || "",
    syncAutoImport: s.syncAutoImport === true
  };
}
function ConfigForm({ cfg, onSave, onDirtyChange, onImported, t, languagePreference = "auto", effectiveLanguage = "zh-CN", onLanguageChange }) {
  const tr = typeof t === "function" ? t : (key, vars) => translate("zh-CN", key, vars);
  const s = cfg.settings || {};
  const [form, setForm] = (0, import_react2.useState)(() => configFormFromSettings(s));
  const [baseline, setBaseline] = (0, import_react2.useState)(() => configFormFromSettings(s));
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);
  const dirtyRef = (0, import_react2.useRef)(dirty);
  dirtyRef.current = dirty;
  const [numErr, setNumErr] = (0, import_react2.useState)("");
  const [saveErr, setSaveErr] = (0, import_react2.useState)("");
  const [saving, setSaving] = (0, import_react2.useState)(false);
  const [collapsedSections, setCollapsedSections] = (0, import_react2.useState)({});
  const toggleSection = (id) => setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  (0, import_react2.useEffect)(() => {
    const next = configFormFromSettings(cfg.settings || {});
    if (!dirtyRef.current) setForm(next);
    setBaseline(next);
  }, [cfg.settings]);
  (0, import_react2.useEffect)(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);
  (0, import_react2.useEffect)(() => () => {
    onDirtyChange?.(false);
  }, [onDirtyChange]);
  const NUM_RULES = {
    stmTtlHours: [1, 720, "config.err.stmTtlHours"],
    maxPerDay: [1, 1e5, "config.err.maxPerDay"],
    captureMinChars: [0, 1e5, "config.err.captureMinChars"],
    dedupThreshold: [0.05, 1, "config.err.dedupThreshold"],
    recallLimit: [1, 20, "config.err.recallLimit"],
    personaIntervalHours: [6, 168, "config.err.personaIntervalHours"],
    maxMemories: [0, 1e7, "config.err.maxMemories"],
    backupIntervalHours: [1, 720, "config.err.backupIntervalHours"],
    backupKeep: [1, 120, "config.err.backupKeep"]
  };
  const save = async () => {
    if (saving) return;
    const patch = { ...form };
    for (const [k, [lo, hi, msgKey]] of Object.entries(NUM_RULES)) {
      const raw = String(form[k] ?? "").trim();
      const n = Number(raw);
      if (raw === "" || !Number.isFinite(n) || n < lo || n > hi) {
        setNumErr(tr(msgKey));
        return;
      }
      patch[k] = n;
    }
    setNumErr("");
    setSaveErr("");
    setSaving(true);
    const r = await onSave(patch);
    setSaving(false);
    if (r?.ok) {
      const canon = configFormFromSettings({ ...s, ...patch });
      setForm(canon);
      setBaseline(canon);
    } else {
      setSaveErr(r?.error ? localizeServerError(r.error, effectiveLanguage) : tr("error.saveFailedPlain"));
    }
  };
  const resetForm = () => {
    setForm(baseline);
    setNumErr("");
    setSaveErr("");
  };
  const [providers, setProviders] = (0, import_react2.useState)([]);
  const [providerNote, setProviderNote] = (0, import_react2.useState)("");
  (0, import_react2.useEffect)(() => {
    api("/providers").then((d) => {
      if (d.ok) {
        setProviders(d.providers || []);
        setProviderNote(d.note ? localizeServerError(d.note, effectiveLanguage) : d.providers?.length ? "" : translate(effectiveLanguage, "config.providerEmpty"));
      }
    });
  }, [effectiveLanguage]);
  const [embedStatus, setEmbedStatus] = (0, import_react2.useState)(null);
  const [statusLoading, setStatusLoading] = (0, import_react2.useState)(false);
  const [statusErr, setStatusErr] = (0, import_react2.useState)("");
  const [testBusy, setTestBusy] = (0, import_react2.useState)(false);
  const [testRes, setTestRes] = (0, import_react2.useState)(null);
  const [testErr, setTestErr] = (0, import_react2.useState)("");
  const [rebuildBusy, setRebuildBusy] = (0, import_react2.useState)(false);
  const [rebuildRes, setRebuildRes] = (0, import_react2.useState)(null);
  const [rebuildErr, setRebuildErr] = (0, import_react2.useState)("");
  const embeddingMountedRef = (0, import_react2.useRef)(true);
  const embedStatusSeq = (0, import_react2.useRef)(0);
  (0, import_react2.useEffect)(() => {
    embeddingMountedRef.current = true;
    return () => {
      embeddingMountedRef.current = false;
    };
  }, []);
  const EMBED_STATUS_KEYS = { disabled: "embedding.stateDisabled", unavailable: "embedding.stateUnavailable", ready: "embedding.stateReady" };
  const EMBED_REASON_KEYS = {
    disabled: "embedding.reason.disabled",
    unavailable: "embedding.reason.unavailable",
    ready: "embedding.reason.ready",
    "provider-not-installed": "embedding.reason.provider-not-installed",
    "missing-provider": "embedding.reason.missing-provider",
    "missing-model-path": "embedding.reason.missing-model-path",
    "optional-package-missing": "embedding.reason.optional-package-missing",
    "model-path-missing": "embedding.reason.model-path-missing",
    "model-path-not-directory": "embedding.reason.model-path-not-directory",
    "model-files-missing": "embedding.reason.model-files-missing",
    "model-config-invalid": "embedding.reason.model-config-invalid",
    "provider-timeout": "embedding.reason.provider-timeout",
    "embed-timeout": "embedding.reason.embed-timeout",
    "provider-load-failed": "embedding.reason.provider-load-failed",
    "provider-unavailable": "embedding.reason.provider-unavailable",
    "local-backend-unavailable": "embedding.reason.local-backend-unavailable",
    "embed-failed": "embedding.reason.embed-failed",
    "invalid-dim": "embedding.reason.invalid-dim",
    "invalid-vector": "embedding.reason.invalid-vector",
    "invalid-vectors": "embedding.reason.invalid-vectors",
    "empty-text": "embedding.reason.empty-text",
    "create-failed": "embedding.reason.create-failed",
    "invalid-service": "embedding.reason.invalid-service",
    "config-failed": "embedding.reason.config-failed",
    "texts-not-array": "embedding.reason.texts-not-array"
  };
  const embStatusText = (raw) => {
    const key = EMBED_STATUS_KEYS[raw];
    if (key) return tr(key);
    return raw ? String(raw) : tr("embedding.stateUnknown");
  };
  const embeddingReasonText = (raw) => {
    const text = String(raw || "").trim();
    if (!text) return tr("embedding.reason.none");
    const base = text.split(":")[0];
    const mappedKey = EMBED_REASON_KEYS[base];
    if (mappedKey) {
      const mapped = tr(mappedKey);
      return text === base ? mapped : tr("embedding.reasonWithDetail", { reason: mapped, detail: text.slice(base.length + 1) });
    }
    const localized = localizeServerError(text, effectiveLanguage);
    if (localized && localized !== text) return localized;
    return tr("embedding.reasonUnknown", { reason: text });
  };
  const resolveEmbeddingError = (raw) => {
    const text = String(raw ?? "").trim();
    if (!text) return tr("error.unknown");
    return localizeServerError(text, effectiveLanguage) || tr("error.unknown");
  };
  const loadEmbeddingStatus = async () => {
    const seq = ++embedStatusSeq.current;
    setStatusLoading(true);
    setStatusErr("");
    try {
      const d = await api("/embedding/status");
      if (!embeddingMountedRef.current || seq !== embedStatusSeq.current) return;
      if (d && d.ok) {
        setEmbedStatus(d);
      } else {
        setEmbedStatus(null);
        setStatusErr(tr("embedding.statusLoadFailed", { error: resolveEmbeddingError(d?.error) }));
      }
    } catch (e) {
      if (!embeddingMountedRef.current || seq !== embedStatusSeq.current) return;
      setEmbedStatus(null);
      setStatusErr(tr("embedding.statusLoadFailed", { error: resolveEmbeddingError(e?.message || e) }));
    } finally {
      if (embeddingMountedRef.current && seq === embedStatusSeq.current) setStatusLoading(false);
    }
  };
  (0, import_react2.useEffect)(() => {
    loadEmbeddingStatus();
  }, [cfg.settings?.embeddingEnabled, cfg.settings?.embeddingProvider, cfg.settings?.embeddingModel, cfg.settings?.embeddingModelPath, effectiveLanguage]);
  const runEmbeddingTest = async () => {
    if (testBusy) return;
    setTestBusy(true);
    setTestErr("");
    setTestRes(null);
    try {
      const d = await api("/embedding/test", { method: "POST", body: {} });
      if (!embeddingMountedRef.current) return;
      if (d && d.ok) {
        setTestRes({ vectorDim: Number(d.vectorDim) || 0 });
      } else {
        const why = d?.reason ? embeddingReasonText(d.reason) : resolveEmbeddingError(d?.error);
        setTestErr(tr("embedding.testFailed", { reason: why }));
      }
      await loadEmbeddingStatus();
    } catch (e) {
      if (embeddingMountedRef.current) setTestErr(tr("embedding.testError", { error: resolveEmbeddingError(e?.message || e) }));
    } finally {
      if (embeddingMountedRef.current) setTestBusy(false);
    }
  };
  const runEmbeddingRebuild = async () => {
    if (rebuildBusy) return;
    setRebuildBusy(true);
    setRebuildErr("");
    setRebuildRes(null);
    try {
      const d = await api("/embedding/rebuild", { method: "POST", body: {} });
      if (!embeddingMountedRef.current) return;
      if (d && d.ok) {
        setRebuildRes({
          indexed: Number(d.indexed) || 0,
          skipped: Number(d.skipped) || 0,
          removed: Number(d.removed) || 0,
          pending: Number(d.pending) || 0,
          total: Number(d.total) || 0
        });
      } else {
        const why = d?.reason ? embeddingReasonText(d.reason) : resolveEmbeddingError(d?.error);
        setRebuildErr(tr("embedding.rebuildFailed", { reason: why }));
      }
      await loadEmbeddingStatus();
    } catch (e) {
      if (embeddingMountedRef.current) setRebuildErr(tr("embedding.rebuildError", { error: resolveEmbeddingError(e?.message || e) }));
    } finally {
      if (embeddingMountedRef.current) setRebuildBusy(false);
    }
  };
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
            setSaveErr("");
          }
        }
      ),
      hint && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: hint })
    ] });
  };
  const bool = (k, label, hint) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field ml-field-check", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: form[k], onChange: (e) => {
      setForm({ ...form, [k]: e.target.checked });
      setSaveErr("");
    } }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: label }),
    hint && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: hint })
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-pane ml-config", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-page-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-page-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("config.title") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-page-sub", children: tr("config.subtitle") })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-panel ml-lang-panel", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-panel-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("prefs.title") }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("language.label") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("select", { "aria-label": tr("language.label"), value: languagePreference, onChange: (e) => onLanguageChange?.(e.target.value), children: LANGUAGE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: opt.value, children: tr(opt.labelKey) }, opt.value)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: tr("language.hint") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-lang-current", children: tr("language.current", { language: translate(effectiveLanguage, effectiveLanguage === "en" ? "language.en" : "language.zhCN") }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", "data-collapsed": collapsedSections.capture ? "1" : "0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-sec-title ml-sec-toggle", "aria-expanded": !collapsedSections.capture, onClick: () => toggleSection("capture"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-sec-head-main", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-sec-caret" + (collapsedSections.capture ? " ml-collapsed" : ""), "aria-hidden": "true", children: "\u25B8" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.auditTitle") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: tr("config.auditHint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-cfg-body", hidden: !!collapsedSections.capture, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field ml-span-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.auditMode") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: form.auditMode, onChange: (e) => setForm({ ...form, auditMode: e.target.value }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "all", children: tr("config.auditAll") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "none", children: tr("config.auditNone") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: tr("config.auditModeHint") })
        ] }),
        bool("autoCapture", tr("config.autoCapture"), tr("config.autoCaptureHint")),
        bool("distillEnabled", tr("config.distillEnabled"), tr("config.distillEnabledHint")),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.distillProvider") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.captureProvider,
              disabled: !form.distillEnabled,
              onChange: (e) => setForm({ ...form, captureProvider: e.target.value, captureModel: "" }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("config.notSelectedNoOutbound") }),
                providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: p.id, children: p.name }, p.id))
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: providerNote || tr("config.distillProviderHint") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.distillModel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.captureModel,
              disabled: !form.distillEnabled || !models.length,
              onChange: (e) => setForm({ ...form, captureModel: e.target.value }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("config.defaultModel") }),
                models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: m.id, children: m.name }, m.id))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint ml-span-2", children: tr("config.privacyHint") })
      ] }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", "data-collapsed": collapsedSections.recall ? "1" : "0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-sec-title ml-sec-toggle", "aria-expanded": !collapsedSections.recall, onClick: () => toggleSection("recall"), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-sec-head-main", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-sec-caret" + (collapsedSections.recall ? " ml-collapsed" : ""), "aria-hidden": "true", children: "\u25B8" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.recallTitle") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-cfg-body", hidden: !!collapsedSections.recall, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        bool("autoRecall", tr("config.autoRecall"), tr("config.autoRecallHint")),
        bool("decayEnabled", tr("config.decayEnabled"), tr("config.decayEnabledHint")),
        bool("personaEnabled", tr("config.personaEnabled"), tr("config.personaEnabledHint")),
        num("stmTtlHours", tr("config.stmTtl")),
        num("maxPerDay", tr("config.maxPerDay")),
        num("captureMinChars", tr("config.captureMinChars")),
        num("dedupThreshold", tr("config.dedupThreshold"), tr("config.dedupThresholdHint")),
        num("recallLimit", tr("config.recallLimit")),
        num("personaIntervalHours", tr("config.personaInterval")),
        bool("personaAutoSynth", tr("config.personaAutoSynth"), tr("config.personaAutoSynthHint")),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.personaProvider") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.personaProvider,
              disabled: !form.personaAutoSynth,
              onChange: (e) => setForm({ ...form, personaProvider: e.target.value, personaModel: "" }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("config.personaProviderNone") }),
                providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: p.id, children: p.name }, p.id))
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: form.personaAutoSynth ? tr("config.personaProviderHintOn") : tr("config.personaProviderHintOff") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.personaModel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "select",
            {
              value: form.personaModel,
              disabled: !form.personaAutoSynth || !personaModels.length,
              onChange: (e) => setForm({ ...form, personaModel: e.target.value }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("config.defaultModel") }),
                personaModels.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: m.id, children: m.name }, m.id))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-embedding-head ml-span-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("config.embeddingTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: tr("config.embeddingDesc") })
        ] }),
        bool("embeddingEnabled", tr("config.embeddingEnabled"), tr("config.embeddingEnabledHint")),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.embeddingProvider") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: form.embeddingProvider, onChange: (e) => {
            setForm({ ...form, embeddingProvider: e.target.value });
            setSaveErr("");
          }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: tr("config.embeddingProviderNone") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "local", children: tr("config.embeddingProviderLocal") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: tr("config.embeddingProviderHint") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.embeddingModel") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              value: form.embeddingModel,
              placeholder: tr("config.embeddingModelPlaceholder"),
              onChange: (e) => {
                setForm({ ...form, embeddingModel: e.target.value });
                setSaveErr("");
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: tr("config.embeddingModelHint") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field ml-span-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.embeddingModelPath") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              value: form.embeddingModelPath,
              placeholder: tr("config.embeddingModelPathPlaceholder"),
              className: "ml-embedding-path",
              onChange: (e) => {
                setForm({ ...form, embeddingModelPath: e.target.value });
                setSaveErr("");
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: tr("config.embeddingModelPathHint") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-embedding-card", role: "status", "aria-live": "polite", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-embedding-status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: tr("embedding.statusTitle") }),
            statusLoading && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("embedding.loading") }),
            statusErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: statusErr }),
            embedStatus && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-embedding-status-row", children: [
                tr("embedding.enabledLabel", { enabled: embedStatus.enabled ? tr("embedding.enabledOn") : tr("embedding.enabledOff") }),
                " \xB7 ",
                tr("embedding.statusLabel", { status: embStatusText(embedStatus.status) })
              ] }),
              embedStatus.reason ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-embedding-status-row", children: tr("embedding.reasonLabel", { reason: embeddingReasonText(embedStatus.reason) }) }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-embedding-status-row", children: tr("embedding.modelDim", { model: embedStatus.model || tr("common.dash"), dim: formatNumber(embedStatus.dim || 0, effectiveLanguage) }) }),
              embedStatus.index && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-embedding-status-row", children: tr("embedding.indexSummary", { indexed: formatNumber(embedStatus.index.indexed ?? 0, effectiveLanguage), total: formatNumber(embedStatus.index.total ?? 0, effectiveLanguage) }) }),
                (embedStatus.index.pending !== void 0 || embedStatus.index.stale !== void 0) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-embedding-status-row", children: tr("embedding.indexExtra", { pending: formatNumber(embedStatus.index.pending ?? 0, effectiveLanguage), stale: formatNumber(embedStatus.index.stale ?? 0, effectiveLanguage) }) })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-embedding-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: testBusy, onClick: runEmbeddingTest, children: testBusy ? tr("embedding.testing") : tr("embedding.testBtn") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: rebuildBusy, onClick: runEmbeddingRebuild, children: rebuildBusy ? tr("embedding.rebuilding") : tr("embedding.rebuildBtn") })
          ] }),
          testRes && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-ok", children: tr("embedding.testOk", { dim: formatNumber(testRes.vectorDim, effectiveLanguage) }) }),
          testErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: testErr }),
          rebuildRes && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-ok", children: tr("embedding.rebuildDone", {
            indexed: formatNumber(rebuildRes.indexed, effectiveLanguage),
            skipped: formatNumber(rebuildRes.skipped, effectiveLanguage),
            removed: formatNumber(rebuildRes.removed, effectiveLanguage),
            pending: formatNumber(rebuildRes.pending, effectiveLanguage),
            total: formatNumber(rebuildRes.total, effectiveLanguage)
          }) }),
          rebuildErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: rebuildErr })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", "data-collapsed": collapsedSections.retention ? "1" : "0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-sec-title ml-sec-toggle", "aria-expanded": !collapsedSections.retention, onClick: () => toggleSection("retention"), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-sec-head-main", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-sec-caret" + (collapsedSections.retention ? " ml-collapsed" : ""), "aria-hidden": "true", children: "\u25B8" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.retentionTitle") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-cfg-body", hidden: !!collapsedSections.retention, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-span-2", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          RetentionGrid,
          {
            daysText: form.retentionPolicy,
            countsText: form.retentionCounts,
            onChangeDays: (v) => setForm({ ...form, retentionPolicy: v }),
            onChangeCounts: (v) => setForm({ ...form, retentionCounts: v })
          }
        ) }),
        num("maxMemories", tr("config.maxMemories"), tr("config.maxMemoriesHint")),
        bool("conflictAutoResolve", tr("config.conflictAutoResolve"), tr("config.conflictAutoResolveHint")),
        bool("vectorRecall", tr("config.vectorRecall"), tr("config.vectorRecallHint")),
        bool("semanticRecall", tr("config.semanticRecall"), tr("config.semanticRecallHint"))
      ] }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", "data-collapsed": collapsedSections.backup ? "1" : "0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ml-sec-title ml-sec-toggle", "aria-expanded": !collapsedSections.backup, onClick: () => toggleSection("backup"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-sec-head-main", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-sec-caret" + (collapsedSections.backup ? " ml-collapsed" : ""), "aria-hidden": "true", children: "\u25B8" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.backupTitle") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: tr("config.backupTitleHint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-cfg-body", hidden: !!collapsedSections.backup, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-grid", children: [
        bool("backupAuto", tr("config.backupAuto"), tr("config.backupAutoHint")),
        bool("backupEncrypt", tr("config.backupEncrypt"), tr("config.backupEncryptHint")),
        num("backupIntervalHours", tr("config.backupInterval")),
        num("backupKeep", tr("config.backupKeep")),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ml-field ml-span-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.backupDir") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              value: form.backupDir,
              placeholder: "backups",
              onChange: (e) => setForm({ ...form, backupDir: e.target.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: tr("config.backupDirHint") })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-cfg-sec", "data-collapsed": collapsedSections.transfer ? "1" : "0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-sec-title ml-sec-toggle", "aria-expanded": !collapsedSections.transfer, onClick: () => toggleSection("transfer"), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ml-sec-head-main", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-sec-caret" + (collapsedSections.transfer ? " ml-collapsed" : ""), "aria-hidden": "true", children: "\u25B8" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.transferTitle") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-cfg-body", hidden: !!collapsedSections.transfer, children: [
        bool("syncAutoImport", tr("config.syncAutoImport"), tr("config.syncAutoImportHint")),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BackupPanel, { cfg }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ImportPanel, { onDone: onImported, cfg })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "ml-danger-zone", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-sec-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: tr("config.dangerTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: tr("config.dangerHint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-hint", children: tr("config.wipeDesc") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-danger", onClick: async () => {
        if (!window.confirm(tr("config.wipeConfirm1"))) return;
        if (!window.confirm(tr("config.wipeConfirm2"))) return;
        const r = await api("/wipe", { method: "POST", body: { confirm: "CLEAR" } });
        alert(r.ok ? tr("config.wipeDone", { memories: formatNumber(r.removed.memories, effectiveLanguage), personas: formatNumber(r.removed.personas, effectiveLanguage) }) : tr("config.wipeFailed", { error: errText(r.error) }));
        if (r.ok) onImported?.();
      }, children: tr("config.wipeBtn") }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-save-bar", children: [
      numErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-note-err", children: tr("config.numErr", { error: numErr }) }),
      saveErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-note-err", children: tr("config.saveErr", { error: saveErr }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: dirty ? "ml-dirty-state" : "ml-note-ok ml-save-state", role: "status", "aria-live": "polite", children: dirty ? tr("config.unsaved") : tr("config.saved") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "ml-primary", disabled: saving || !dirty, onClick: save, children: saving ? tr("config.saving") : tr("config.save") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: saving || !dirty, onClick: resetForm, children: tr("config.reset") })
      ] })
    ] })
  ] });
}
var RETENTION_KINDS = [
  { kind: "knowledge", label: "kind.knowledge" },
  { kind: "decision", label: "kind.decision" },
  { kind: "mistake", label: "kind.mistake" },
  { kind: "event", label: "kind.event" },
  { kind: "fact", label: "kind.fact" },
  { kind: "preference", label: "kind.preference", core: true },
  { kind: "goal", label: "kind.goal", core: true },
  { kind: "trait", label: "kind.trait", core: true }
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
  const { t } = useI18n();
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
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("retention.title") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-retention-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("retention.colKind") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("retention.colDays") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("retention.colMax") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-retention-grid", children: RETENTION_KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-retention-cell" + (k.core ? " ml-retention-core" : ""), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-retention-kind", children: t(k.label) }),
      k.core ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { title: t("retention.coreTitle"), children: t("retention.coreValue") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            type: "number",
            min: "1",
            placeholder: t("retention.unlimited"),
            title: t("retention.daysTitle"),
            value: days[k.kind] ?? "",
            onChange: (e) => {
              setOne(days, k.kind, e.target.value, onChangeDays);
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            type: "number",
            min: "1",
            placeholder: t("retention.unlimited"),
            title: t("retention.maxTitle"),
            value: maxes[k.kind] ?? "",
            onChange: (e) => {
              setOne(maxes, k.kind, e.target.value, onChangeCounts);
            }
          }
        )
      ] })
    ] }, k.kind)) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("retention.footnote") })
  ] });
}
function BackupPanel({ cfg }) {
  const { t, lang } = useI18n();
  const locErr = (raw) => localizeServerError(raw || "", lang) || t("error.unknown");
  const [mode, setMode] = (0, import_react2.useState)("full");
  const [pass, setPass] = (0, import_react2.useState)("");
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [info, setInfo] = (0, import_react2.useState)(null);
  const [err, setErr] = (0, import_react2.useState)("");
  const [statusErr, setStatusErr] = (0, import_react2.useState)("");
  const [watermark, setWatermark] = (0, import_react2.useState)("");
  const [auto, setAuto] = (0, import_react2.useState)(null);
  const [dirInfo, setDirInfo] = (0, import_react2.useState)(null);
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
      const l = activeUiLanguage;
      setStatusErr(translate(l, "backup.statusFailed", { error: localizeServerError(d.error || "", l) || translate(l, "error.unknown") }));
      return;
    }
    setStatusErr("");
    setWatermark(d.watermark || "");
    if (d.auto) setAuto(d.auto);
    setFiles(Array.isArray(d.files) ? d.files : []);
    setDirInfo(d.dirInfo || null);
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
      setErr(t("backup.passTooShort"));
      return;
    }
    setBusy(true);
    setErr("");
    setInfo(null);
    const r = await api("/backup", { method: "POST", body: { full: mode === "full", passphrase: pass } });
    setBusy(false);
    if (!r.ok) {
      setErr(localizeServerError(r.error || "", lang) || t("backup.failed"));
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
    else setErr(t("backup.commitFailed", { error: locErr(c.error) }));
    setPass("");
  };
  const latestFile = files[0];
  const autoPlainWarn = auto && auto.enabled && auto.encrypt === false || cfg?.settings?.backupAuto === true && cfg?.settings?.backupEncrypt !== true;
  const dirInfoErrorText = (code) => {
    if (code === "backup-dir-outside-vault") return t("backup.dirErr.outsideVault");
    if (code === "backup-dir-is-vault") return t("backup.dirErr.isVault");
    if (code === "backup-dir-missing") return t("backup.dirErr.missing");
    if (code === "backup-dir-not-directory") return t("backup.dirErr.notDirectory");
    return t("backup.dirErr.unknown", { error: code || t("common.unknownReason") });
  };
  const kb = (bytes) => formatNumber(Math.max(1, Math.round(bytes / 1024)), lang);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-field ml-import", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("backup.title") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: mode, onChange: (e) => setMode(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "full", children: t("backup.modeFull") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "incremental", children: t("backup.modeIncremental") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "input",
        {
          type: "password",
          placeholder: t("backup.passPlaceholder"),
          value: pass,
          onChange: (e) => setPass(e.target.value),
          autoComplete: "new-password"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "ml-primary", disabled: busy, onClick: run, children: busy ? t("backup.generating") : t("backup.generate") })
    ] }),
    !watermark && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("backup.firstFullHint") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("backup.desc") }),
    watermark && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("backup.watermark", { time: fmtStamp(watermark, lang) || watermark.replace("T", " ").slice(0, 19) }) }),
    info && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-preview", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        info.mode === "incremental" ? t("backup.infoModeIncremental") : t("backup.infoModeFull"),
        t("backup.infoMemories", { n: formatNumber(info.memories, lang) }),
        info.personas ? t("backup.infoPersonas", { n: formatNumber(info.personas, lang) }) : "",
        info.deletions ? t("backup.infoDeletions", { n: formatNumber(info.deletions, lang) }) : "",
        " \xB7 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("b", { children: [
          kb(info.bytes),
          "KB"
        ] }),
        info.encrypted ? t("backup.infoEncrypted") : t("backup.infoPlain")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", children: info.name })
    ] }),
    err && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: err }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-field", style: { marginTop: 10 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("backup.autoTitle") }),
      auto && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-dim", children: [
        auto.enabled ? t("backup.autoStatusOn", { hours: formatNumber(auto.intervalHours, lang), keep: formatNumber(auto.keep, lang), enc: auto.encrypt ? t("backup.encryptLabel") : t("backup.plainLabel") }) : t("backup.autoStatusOff"),
        auto.lastAt ? t("backup.autoLast", { time: fmtStamp(auto.lastAt, lang) || auto.lastAt.replace("T", " ").slice(0, 19) }) : "",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: t("backup.autoDir", { dir: auto.dir }) })
      ] }),
      (dirInfo || auto?.dir) && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-backup-dir-info", children: [
        (dirInfo?.dir || auto?.dir) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", children: t("backup.resolvedDir", { dir: dirInfo?.dir || auto?.dir }) }),
        dirInfo && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-backup-dir-meta", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-backup-dir-pill", children: dirInfo.external ? t("backup.dirExternal") : t("backup.dirInternal") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-backup-dir-pill" + (dirInfo.writable ? "" : " ml-backup-dir-warn"), children: dirInfo.writable ? t("backup.dirWritable") : t("backup.dirNotWritable") })
        ] }),
        dirInfo && !dirInfo.ok && dirInfo.fallback && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-backup-dir-warn", role: "alert", children: [
          t("backup.dirFallback"),
          " ",
          dirInfoErrorText(dirInfo.error)
        ] })
      ] }),
      autoPlainWarn && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-backup-warning", role: "note", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: t("backup.plainWarnTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          t("backup.plainWarnBodyBefore"),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: "MEMORY_LATTICE_BACKUP_PASSPHRASE" }),
          t("backup.plainWarnBodyAfter")
        ] })
      ] }),
      latestFile && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", title: latestFile.name, children: t("backup.latestFile", { count: formatNumber(files.length, lang), name: latestFile.name, size: kb(latestFile.size), time: new Date(latestFile.mtime).toLocaleString(intlLocale(lang)) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { disabled: autoBusy, onClick: runAuto, children: autoBusy ? t("backup.running") : t("backup.runOnce") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", disabled: statusBusy, onClick: () => loadStatus(true), children: statusBusy ? t("backup.refreshing") : t("backup.refreshStatus") })
      ] }),
      statusErr && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: statusErr }),
      autoRes && autoRes.ok && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { className: "ml-note-ok", children: [
        t("backup.autoDoneBefore"),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { title: autoRes.file, children: String(autoRes.file || "").split(/[\\/]/).pop() }),
        t("backup.autoDoneAfter", { size: kb(autoRes.bytes), kept: formatNumber(autoRes.kept, lang), removed: autoRes.removed?.length ? t("backup.removedSuffix", { n: formatNumber(autoRes.removed.length, lang) }) : "" })
      ] }),
      autoRes && !autoRes.ok && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-err", children: autoRes.skipped === "passphrase-missing" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        t("backup.passMissingBefore"),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: "MEMORY_LATTICE_BACKUP_PASSPHRASE" }),
        t("backup.passMissingAfter")
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: t("backup.notRun", { reason: localizeServerError(autoRes.error || "", lang) || autoRes.skipped || t("common.unknownReason") }) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
        t("backup.autoHintBefore"),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: "backups/" }),
        t("backup.autoHintAfter")
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("backup.cryptoHint") })
  ] });
}
function ImportPanel({ onDone, cfg }) {
  const { t, lang } = useI18n();
  const [payload, setPayload] = (0, import_react2.useState)("");
  const [fileName, setFileName] = (0, import_react2.useState)("");
  const [mode, setMode] = (0, import_react2.useState)("skip");
  const [preview, setPreview] = (0, import_react2.useState)(null);
  const [confirmText, setConfirmText] = (0, import_react2.useState)("");
  const [pass, setPass] = (0, import_react2.useState)("");
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [msg, setMsg] = (0, import_react2.useState)("");
  const [msgErr, setMsgErr] = (0, import_react2.useState)(false);
  const [src, setSrc] = (0, import_react2.useState)({ kind: "local", name: "" });
  const [dirFiles, setDirFiles] = (0, import_react2.useState)([]);
  const [dirPath, setDirPath] = (0, import_react2.useState)("");
  const [dirInfo, setDirInfo] = (0, import_react2.useState)(null);
  const [dirTotal, setDirTotal] = (0, import_react2.useState)(0);
  const [dirTruncated, setDirTruncated] = (0, import_react2.useState)(false);
  const showMsg = (text, isErr = true) => {
    setMsg(text);
    setMsgErr(isErr);
  };
  const [autoImportBusy, setAutoImportBusy] = (0, import_react2.useState)(false);
  const [autoImportRes, setAutoImportRes] = (0, import_react2.useState)(null);
  const autoImportEnabled = cfg?.settings?.syncAutoImport === true;
  const conflictReasonText = (reason) => {
    if (reason === "same-id-different-content") return t("import.conflictReason.same-id-different-content");
    if (reason === "different-source") return t("import.conflictReason.different-source");
    if (reason === "delete-conflict") return t("import.conflictReason.delete-conflict");
    return String(reason || "");
  };
  const runAutoImport = async () => {
    if (!autoImportEnabled || autoImportBusy) return;
    setAutoImportBusy(true);
    setMsg("");
    setMsgErr(false);
    setAutoImportRes(null);
    try {
      const r = await api("/sync/auto-import", { method: "POST", body: { file: src.kind === "dir" ? src.name : "", passphrase: pass } });
      setAutoImportRes(r);
      if (r?.ok && r.imported) {
        setPreview(r.preview || null);
        onDone?.();
      } else if (r?.ok && r.imported === false) {
      } else if (r?.preview) setPreview(r.preview);
    } catch (e) {
      setAutoImportRes({ ok: false, code: "request-failed", error: String(e?.message || e) });
    } finally {
      setAutoImportBusy(false);
    }
  };
  const locErr = (raw) => localizeServerError(raw || "", lang) || t("error.unknown");
  const syncDirErrText = (code) => {
    if (code === "backup-dir-outside-vault") return t("backup.dirErr.outsideVault");
    if (code === "backup-dir-is-vault") return t("backup.dirErr.isVault");
    if (code === "backup-dir-missing") return t("backup.dirErr.missing");
    if (code === "backup-dir-not-directory") return t("backup.dirErr.notDirectory");
    return t("backup.dirErr.unknown", { error: code || t("common.unknownReason") });
  };
  const pick = async (file) => {
    if (!file) return;
    setBusy(true);
    setMsg("");
    setMsgErr(false);
    setPreview(null);
    try {
      const text = await file.text();
      setPayload(text);
      setFileName(file.name);
      setSrc({ kind: "local", name: file.name });
      const r = await api("/import/preview", { method: "POST", body: { payload: text, mode, passphrase: pass } });
      if (r.ok) setPreview(r);
      else showMsg(t("import.parseFailed", { error: locErr(r.error) }));
    } catch (e) {
      showMsg(t("import.readFileFailed", { error: String(e?.message || e) }));
    }
    setBusy(false);
  };
  const loadDir = async () => {
    const r = await api("/sync/files");
    if (!r.ok) {
      setDirFiles([]);
      setDirInfo(r.dirInfo || null);
      setDirPath(r.dirInfo?.dir || "");
      setDirTotal(0);
      setDirTruncated(false);
      showMsg(t("import.syncDirFailed", { error: syncDirErrText(r.error) }));
      return;
    }
    setDirInfo(r.dirInfo || null);
    setDirFiles(Array.isArray(r.files) ? r.files : []);
    setDirPath(r.dirInfo?.dir || "");
    setDirTotal(Number(r.total) || 0);
    setDirTruncated(r.truncated === true);
    if (!(Array.isArray(r.files) && r.files.length)) showMsg(t("import.dirEmpty"));
  };
  const pickDir = async (name) => {
    if (!name) return;
    setBusy(true);
    setMsg("");
    setMsgErr(false);
    setPreview(null);
    setPayload("");
    setFileName("");
    setSrc({ kind: "dir", name });
    const r = await api("/sync/preview", { method: "POST", body: { file: name, mode, passphrase: pass } });
    if (r.ok) setPreview(r);
    else showMsg(t("import.parseFailed", { error: locErr(r.error) }));
    setBusy(false);
  };
  const reqBody = (extra) => src.kind === "dir" ? { file: src.name, ...extra } : { payload, ...extra };
  const shortName = (name, max = 28) => {
    const s = String(name || "");
    if (s.length <= max) return s;
    const ext = (s.match(/\.[A-Za-z0-9]+$/) || [""])[0];
    return s.slice(0, Math.max(8, max - ext.length - 1)) + "\u2026" + ext;
  };
  const pickedDirFile = src.kind === "dir" ? dirFiles.find((f) => f.name === src.name) : null;
  const rePreview = async (nextMode) => {
    setMode(nextMode);
    setPreview(null);
    if (!payload && src.kind !== "dir") return;
    const r = src.kind === "dir" ? await api("/sync/preview", { method: "POST", body: { file: src.name, mode: nextMode, passphrase: pass } }) : await api("/import/preview", { method: "POST", body: reqBody({ mode: nextMode, passphrase: pass }) });
    if (r.ok) setPreview(r);
    else showMsg(t("import.parseFailed", { error: localizeServerError(r.error || "", lang) }));
  };
  const run = async () => {
    if (mode === "replace" && confirmText !== "REPLACE") {
      showMsg(t("import.needReplace"));
      return;
    }
    setBusy(true);
    setMsg("");
    setMsgErr(false);
    const r = await api("/import", { method: "POST", body: reqBody({ mode, confirm: confirmText, passphrase: pass }) });
    setBusy(false);
    if (r.ok) {
      showMsg(t("import.done", { created: formatNumber(r.created, lang), skipped: formatNumber(r.skipped, lang), merged: formatNumber(r.merged, lang), personas: formatNumber(r.personas, lang), wiped: r.wiped ? t("import.wiped", { n: formatNumber(r.wiped, lang) }) : "" }), false);
      setPreview(null);
      setPayload("");
      setFileName("");
      setConfirmText("");
      setSrc({ kind: "local", name: "" });
      onDone?.();
    } else showMsg(t("import.failed", { error: locErr(r.error) }));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-field ml-import", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("import.title") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "file", accept: ".json,application/json", onChange: (e) => {
        pick(e.target.files?.[0]);
        e.target.value = "";
      } }),
      fileName && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", children: fileName })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { onClick: loadDir, children: t("import.fromDir") }),
      dirFiles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: src.kind === "dir" ? src.name : "", onChange: (e) => pickDir(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: t("import.pickFile") }),
        dirFiles.map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: f.name, children: shortName(f.name) }, f.name))
      ] }),
      dirPath && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-dim", title: t("import.dirLabel", { path: dirPath }), children: t("import.dirLabel", { path: dirPath }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: runAutoImport, disabled: !autoImportEnabled || autoImportBusy, title: !autoImportEnabled ? t("import.autoImportDisabled") : "", children: autoImportBusy ? t("import.autoImportRunning") : t("import.autoImportBtn") }),
      !autoImportEnabled && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("import.autoImportDisabled") })
    ] }),
    autoImportRes && autoImportRes.ok && autoImportRes.imported === true && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "ml-note-ok", children: t("import.autoImportDone", {
      created: formatNumber(autoImportRes.result?.created || 0, lang),
      updated: formatNumber(autoImportRes.result?.updated || 0, lang),
      skipped: formatNumber(autoImportRes.result?.skipped || 0, lang),
      personas: formatNumber(autoImportRes.result?.personas || 0, lang)
    }) }),
    autoImportRes && autoImportRes.ok && autoImportRes.imported === false && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("import.autoImportNoChanges") }),
    autoImportRes && !autoImportRes.ok && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-conflict-list", role: "alert", children: autoImportRes.code === "sync-conflict" ? t("import.autoImportConflict") : t("import.autoImportFailed", { error: locErr(autoImportRes.error) }) }),
    dirInfo && (!dirInfo.ok || dirInfo.fallback) && !msg && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-sync-meta", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-note-err", role: "alert", children: t("import.syncDirFailed", { error: syncDirErrText(dirInfo.error) }) }) }),
    dirTruncated && dirTotal > dirFiles.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("import.syncTruncated", { total: formatNumber(dirTotal, lang) }) }),
    pickedDirFile && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-sync-meta", title: pickedDirFile.name, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: pickedDirFile.name }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: new Date(pickedDirFile.mtime).toLocaleString(intlLocale(lang)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        formatNumber(Math.round(pickedDirFile.size / 1024), lang),
        "KB"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: pickedDirFile.encrypted ? t("import.syncEncrypted") : t("import.syncPlain") }),
      pickedDirFile.format ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: pickedDirFile.format }) : null,
      fmtStamp(pickedDirFile.exportedAt, lang) ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: fmtStamp(pickedDirFile.exportedAt, lang) }) : null,
      pickedDirFile.readable === false && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-note-err", role: "alert", children: t("import.syncUnreadable") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "input",
      {
        type: "password",
        placeholder: t("import.passPlaceholder"),
        value: pass,
        autoComplete: "off",
        onChange: (e) => setPass(e.target.value),
        onBlur: () => {
          if (payload || src.kind === "dir") rePreview(mode);
        }
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value: mode, onChange: (e) => rePreview(e.target.value), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "skip", children: t("import.modeSkip") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "merge", children: t("import.modeMerge") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "new", children: t("import.modeNew") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "replace", children: t("import.modeReplace") })
    ] }) }),
    src.kind === "dir" && preview && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("import.syncPreviewNote") }),
    preview && (preview.conflictList && preview.conflictList.length || preview.deleteConflict > 0) && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-conflict-list", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: t("import.conflictListTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { children: (preview.conflictList || []).slice(0, 20).map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: t("import.conflictItem", { id: "#" + (it.id ?? ""), title: it.title || "\u2014", reason: conflictReasonText(it.reason) }) }, (it.id || 0) + "-" + idx)) }),
      (preview.conflictList || []).length > 20 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t("import.conflictMore", { n: formatNumber(preview.conflictList.length - 20, lang) }) }),
      preview.deleteConflict > 0 && !(preview.conflictList || []).some((it) => it.reason === "delete-conflict") && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
        conflictReasonText("delete-conflict"),
        " \xD7 ",
        formatNumber(preview.deleteConflict, lang)
      ] })
    ] }),
    preview && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-import-preview", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        t("import.previewSummary", { total: formatNumber(preview.total, lang), create: formatNumber(preview.create, lang), skip: formatNumber(preview.skip, lang), merge: formatNumber(preview.merge, lang) }),
        preview.update ? t("import.previewUpdate", { n: formatNumber(preview.update, lang) }) : null,
        preview.deleted ? t("import.previewDeleted", { n: formatNumber(preview.deleted, lang) }) : "",
        preview.conflict ? t("import.previewConflict", { n: formatNumber(preview.conflict, lang) }) : "",
        preview.sameSource === false && preview.total ? t("import.previewDiffSource") : "",
        preview.personaTotal ? t("import.previewPersona", { new: formatNumber(preview.personaNew, lang), total: formatNumber(preview.personaTotal, lang) }) : "",
        preview.encrypted ? t("import.previewDecrypted") : ""
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", children: Object.entries(preview.byKind || {}).map(([k, n]) => `${t(KIND_LABEL2[k] || k)} ${formatNumber(n, lang)}`).join(" \xB7 ") }),
      (preview.issues || []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-dim", children: t("import.previewIssues", { issues: preview.issues.map((x) => localizeServerError(x, lang)).join(lang === "en" ? "; " : "\uFF1B") }) }),
      mode === "replace" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { placeholder: t("import.confirmReplacePlaceholder"), value: confirmText, onChange: (e) => setConfirmText(e.target.value) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-import-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: mode === "replace" ? "ml-danger" : "ml-primary", disabled: busy, onClick: run, children: busy ? t("import.importing") : mode === "replace" ? t("import.replaceImport") : t("import.runImport") }) })
    ] }),
    msg && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: msgErr ? "ml-note-err" : "ml-note-ok", children: msg }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
      t("import.footdesc1"),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("br", {}),
      t("import.footdesc2Before"),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: t("import.footdesc2Bold") }),
      t("import.footdesc2After")
    ] })
  ] });
}
function SidebarButton({ locale }) {
  const [hostLanguage, setHostLanguage] = (0, import_react2.useState)(() => readHostLanguage(locale));
  const [preference, setPreference] = (0, import_react2.useState)("auto");
  (0, import_react2.useEffect)(() => {
    setHostLanguage(readHostLanguage(locale));
    if (!locale || typeof locale.subscribe !== "function") return;
    let off = null;
    try {
      off = locale.subscribe(() => setHostLanguage(readHostLanguage(locale)));
    } catch {
      off = null;
    }
    return () => {
      try {
        if (typeof off === "function") off();
      } catch {
      }
    };
  }, [locale]);
  (0, import_react2.useEffect)(() => {
    let alive = true;
    api("/config").then((d) => {
      if (!alive || !d?.ok) return;
      setPreference(normalizeLanguagePreference(d.settings?.uiLang));
    }).catch(() => {
    });
    const onLang = (e) => {
      if (e?.detail?.preference) setPreference(normalizeLanguagePreference(e.detail.preference));
    };
    window.addEventListener("ml-language-change", onLang);
    return () => {
      alive = false;
      window.removeEventListener("ml-language-change", onLang);
    };
  }, []);
  const lang = resolveEffectiveLanguage(preference, hostLanguage);
  const t = (key, vars) => translate(lang, key, vars);
  activeUiLanguage = lang;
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
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "ml-footer-btn", title: t("brand.footerTitle"), onClick: () => setOpen(true), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-footer-ico", children: "\u{1F9E0}" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ml-footer-label", children: t("brand.memory") })
    ] }),
    open && (0, import_react_dom.createPortal)(
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-modal-mask", onClick: (e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal", role: "dialog", "aria-modal": "true", "aria-label": t("brand.modalTitle"), "data-windows-titlebar": true, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ml-modal-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("brand.footerTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { autoFocus: true, "aria-label": t("sidebar.modalCloseAria"), onClick: () => setOpen(false), children: "\xD7" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ml-modal-body", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(App, { locale }) })
      ] }) }),
      document.body
    )
  ] });
}
var inject = ["slots", "locale"];
function apply(ctx) {
  let localeService = ctx.locale || null;
  if (!localeService && typeof ctx.get === "function") {
    try {
      localeService = ctx.get("locale") || null;
    } catch {
      localeService = null;
    }
  }
  activeUiLanguage = resolveEffectiveLanguage("auto", readHostLanguage(localeService));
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
      label: () => translate(activeUiLanguage, "brand.memory"),
      locale: PLUGIN_ID,
      inject: () => ({})
    }, () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(App, { locale: localeService }))
  ), PLUGIN_ID + ": settings section");
  ctx.effect(() => ctx.slots.inject(
    "sidebar.footer.action",
    () => ctx.slots.register({
      name: "sidebar.footer.action",
      id: PLUGIN_ID + ":footer",
      order: 101,
      label: () => translate(activeUiLanguage, "brand.memory"),
      locale: PLUGIN_ID,
      inject: () => ({})
    }, () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SidebarButton, { locale: localeService }))
  ), PLUGIN_ID + ": sidebar entry");
}

})(__module, __module.exports);
return __module.exports;
} });

