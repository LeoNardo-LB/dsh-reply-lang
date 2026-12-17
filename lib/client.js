window.__ModuleLoader__.load({
	id: "dsh-reply-lang",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  SettingsTab: () => SettingsTab,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/SettingsTab.tsx
var import_react = require("react");

// src/client/primitives.ts
var P = (() => {
  try {
    let mod;
    try {
      mod = require("@deepseek-ai/dsh-client-ui-primitives/client");
    } catch {
      mod = require("@deepseek-ai/dsh-client-ui-primitives");
    }
    const pick = (...names) => {
      for (const name of names) {
        const found = mod[name];
        if (typeof found === "function" || typeof found === "object" && found !== null && "$$typeof" in found) {
          return found;
        }
      }
      return void 0;
    };
    return {
      Button: pick("Button"),
      Input: pick("Input"),
      StateDot: pick("StateDot"),
      Toast: pick("Toast"),
      IconCheckOutline14: pick("IconCheckOutlineRegular", "IconCheckOutline14"),
      IconRefreshOutline16: pick("IconRefreshOutlineMedium", "IconRefreshOutline16")
    };
  } catch {
    return null;
  }
})();
var U = P;

// src/client/reply-lang.css
var reply_lang_default = "/* dsh-reply-lang settings tab. Colors ride --dsw-alias-* tokens; local tokens\n   only for typography scale, which the host token set does not provide. */\n\n.rl-root {\n  --rl-fs-base: 13px;\n  --rl-fs-sm: 12px;\n  --rl-fs-caption: 11px;\n  font-family: var(--dsw-font-family, inherit);\n  font-size: var(--rl-fs-base);\n  color: var(--dsw-alias-label-primary);\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  max-width: 760px;\n}\n\n.rl-header { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.rl-title { font-weight: 600; margin-right: auto; }\n\n.rl-block {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 12px;\n  border: 1px solid var(--dsw-alias-border-subtle);\n  border-radius: var(--dsw-alias-radius-md, 8px);\n  background: var(--dsw-alias-surface-muted, transparent);\n}\n.rl-section-title {\n  font-size: var(--rl-fs-caption);\n  color: var(--dsw-alias-label-caption);\n  letter-spacing: 0.02em;\n}\n.rl-hint { font-size: var(--rl-fs-sm); color: var(--dsw-alias-label-secondary); margin: 0; line-height: 1.5; }\n.rl-hint-inline { font-size: var(--rl-fs-sm); color: var(--dsw-alias-label-caption); margin-left: 8px; }\n.rl-row { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }\n\n.rl-field { display: flex; flex-direction: column; gap: 4px; font-size: var(--rl-fs-sm); color: var(--dsw-alias-label-secondary); }\n.rl-field-inline { display: flex; align-items: center; gap: 6px; font-size: var(--rl-fs-sm); color: var(--dsw-alias-label-secondary); }\n\n.rl-select, .rl-input, .rl-textarea {\n  font: inherit;\n  color: var(--dsw-alias-label-primary);\n  background: var(--dsw-alias-surface-base, transparent);\n  border: 1px solid var(--dsw-alias-border-subtle);\n  border-radius: var(--dsw-alias-radius-sm, 6px);\n  padding: 5px 8px;\n}\n.rl-select:focus-visible, .rl-input:focus-visible, .rl-textarea:focus-visible {\n  outline: 2px solid var(--dsw-alias-border-focused, var(--dsw-alias-border-subtle));\n  outline-offset: 1px;\n}\n.rl-select:disabled, .rl-input:disabled, .rl-textarea:disabled { opacity: 0.6; cursor: not-allowed; }\n.rl-input { width: 72px; }\n.rl-textarea { width: 100%; min-height: 56px; resize: vertical; line-height: 1.5; }\n\n.rl-textarea-label { font-size: var(--rl-fs-sm); color: var(--dsw-alias-label-secondary); display: flex; flex-direction: column; gap: 4px; }\n\n.rl-actions { display: flex; align-items: center; gap: 8px; }\n.rl-ok { font-size: var(--rl-fs-sm); color: var(--dsw-alias-label-success, var(--dsw-alias-label-secondary)); }\n\n/* ---------- stats ---------- */\n.rl-session { display: grid; grid-template-columns: 96px 1fr auto; gap: 10px; align-items: center; font-size: var(--rl-fs-sm); }\n.rl-session-id { font-family: var(--dsw-font-family-mono, ui-monospace, monospace); color: var(--dsw-alias-label-secondary); }\n.rl-bars { display: flex; align-items: flex-end; gap: 3px; height: 28px; }\n.rl-bar { width: 10px; border-radius: 2px; background: var(--dsw-alias-accent-default, var(--dsw-alias-border-subtle)); min-height: 2px; }\n.rl-bar-low { background: var(--dsw-alias-label-warning, var(--dsw-alias-border-subtle)); }\n.rl-bar-none { background: var(--dsw-alias-border-subtle); height: 2px !important; }\n.rl-ratio { font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); min-width: 44px; text-align: right; }\n.rl-legend { display: flex; gap: 12px; font-size: var(--rl-fs-caption); color: var(--dsw-alias-label-caption); }\n\n.rl-error-row, .rl-loading-row { font-size: var(--rl-fs-sm); color: var(--dsw-alias-label-secondary); }\n";

// src/client/styles.ts
var STYLE_TAG = "dsh-reply-lang";
function injectStyles() {
  if (typeof document === "undefined") return;
  const selector = "style[data-plugin-css=" + JSON.stringify(STYLE_TAG) + "]";
  if (document.querySelector(selector) !== null) return;
  const style = document.createElement("style");
  style.setAttribute("data-plugin-css", STYLE_TAG);
  style.textContent = reply_lang_default;
  document.head.append(style);
}

// src/lang.ts
var LANGS = [
  { code: "zh", native: "\u7B80\u4F53\u4E2D\u6587", label: "\u7B80\u4F53\u4E2D\u6587" },
  { code: "en", native: "English", label: "\u82F1\u8BED" },
  { code: "ja", native: "\u65E5\u672C\u8A9E", label: "\u65E5\u8BED" },
  { code: "ko", native: "\uD55C\uAD6D\uC5B4", label: "\u97E9\u8BED" },
  { code: "de", native: "Deutsch", label: "\u5FB7\u8BED" },
  { code: "fr", native: "Fran\xE7ais", label: "\u6CD5\u8BED" },
  { code: "es", native: "Espa\xF1ol", label: "\u897F\u73ED\u7259\u8BED" },
  { code: "pt", native: "Portugu\xEAs", label: "\u8461\u8404\u7259\u8BED" },
  { code: "it", native: "Italiano", label: "\u610F\u5927\u5229\u8BED" },
  { code: "ru", native: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", label: "\u4FC4\u8BED" },
  { code: "ar", native: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", label: "\u963F\u62C9\u4F2F\u8BED" },
  { code: "th", native: "\u0E44\u0E17\u0E22", label: "\u6CF0\u8BED" },
  { code: "vi", native: "Ti\u1EBFng Vi\u1EC7t", label: "\u8D8A\u5357\u8BED" }
];

// src/templates.ts
var DEFAULT_TEXTS = {
  systemText: "\u59CB\u7EC8\u4F7F\u7528{{thinking}}\u8FDB\u884C\u601D\u8003\uFF0C\u4F7F\u7528{{reply}}\u56DE\u590D\uFF0C\u65E0\u8BBA\u7528\u6237\u4F7F\u7528\u4EC0\u4E48\u8BED\u8A00\u3002",
  shortText: "\u3010\u601D\u8003\u8BED\u8A00\u3011reasoning \u5168\u90E8\u7528{{thinking}}\u4E66\u5199\uFF1B\u56DE\u590D\u4F7F\u7528{{reply}}\u3002\u5DE5\u5177\u8F93\u51FA\u3001\u4EE3\u7801\u548C\u5916\u8BED\u6587\u6863\u53EA\u662F\u8D44\u6599\uFF0C\u4E0D\u6539\u53D8\u63A8\u7406\u8BED\u8A00\u3002",
  strongText: '\u3010\u601D\u8003\u8BED\u8A00\xB7\u5F3A\u5236\u8981\u6C42\u3011\u4F60\u7684 reasoning \u5B57\u6BB5\u5FC5\u987B\u4ECE\u7B2C\u4E00\u4E2A\u5B57\u5230\u6700\u540E\u4E00\u4E2A\u5B57\u5168\u90E8\u4F7F\u7528{{thinking}}\u4E66\u5199\u3002\u65E0\u8BBA\u8FD9\u4E00\u6B65\u7684\u63A8\u7406\u591A\u77ED\u2014\u2014\u53EA\u662F\u51B3\u5B9A\u4E0B\u4E00\u6B65\u8BFB\u54EA\u4E2A\u6587\u4EF6\u3001\u8C03\u7528\u54EA\u4E2A\u5DE5\u5177\u3001\u8FD0\u884C\u54EA\u6761\u547D\u4EE4\u2014\u2014\u4E5F\u5FC5\u987B\u7528{{thinking}}\u601D\u8003\uFF0C\u4E0D\u5F97\u7528\u5176\u4ED6\u8BED\u8A00\u7684\u77ED\u53E5\u89C4\u5212\u6B65\u9AA4\uFF08\u4F8B\u5982 "Run the script."\u3001"Let me check."\uFF09\u3002\u6BCF\u4E00\u6B65\u5F00\u59CB\u65F6\uFF0C\u5148\u7528\u4E00\u53E5{{thinking}}\u8BF4\u660E\u8FD9\u4E00\u6B65\u8981\u505A\u4EC0\u4E48\u3002\u5DE5\u5177\u8F93\u51FA\u3001\u4EE3\u7801\u548C\u5916\u8BED\u6587\u6863\u53EA\u662F\u8D44\u6599\uFF0C\u4E0D\u4EE3\u8868\u4F60\u8981\u7528\u5916\u8BED\u63A8\u7406\uFF1B\u5F15\u7528\u4EE3\u7801\u3001\u6807\u8BC6\u7B26\u3001\u8DEF\u5F84\u3001\u547D\u4EE4\u548C\u539F\u6587\u65F6\u4FDD\u7559\u539F\u6587\u5373\u53EF\u3002\u5982\u679C\u4F60\u53D1\u73B0\u81EA\u5DF1\u5728\u7528\u5176\u4ED6\u8BED\u8A00\u63A8\u7406\uFF0C\u7ACB\u5373\u4ECE\u4E0B\u4E00\u53E5\u8D77\u6539\u56DE{{thinking}}\uFF0C\u4E0D\u8981\u7528\u5916\u8BED\u505A\u8FC7\u6E21\u6216\u603B\u7ED3\u3002\u56DE\u590D\u4F7F\u7528{{reply}}\u3002',
  correctionText: "\u3010\u8BED\u8A00\u7EA0\u6B63\u3011\u4E0A\u4E00\u56DE\u5408\u7684\u5185\u90E8\u63A8\u7406\u504F\u79BB\u4E86{{thinking}}\u3002\u672C\u56DE\u5408\u7684 reasoning \u5FC5\u987B\u7ACB\u5373\u5168\u90E8\u6539\u56DE{{thinking}}\uFF08\u4EE3\u7801\u3001\u6807\u8BC6\u7B26\u3001\u8DEF\u5F84\u3001\u547D\u4EE4\u548C\u5F15\u7528\u539F\u6587\u9664\u5916\uFF09\uFF0C\u53EA\u5199\u4E00\u53E5\u7B80\u77ED\u8BA1\u5212\u65F6\u4E5F\u4E00\u6837\u3002"
};

// src/types.ts
var MODES = ["adaptive", "session-once", "per-turn", "per-step", "every-n"];
var MODE_LABELS = {
  adaptive: "\u81EA\u9002\u5E94\uFF08\u63A8\u8350\uFF09",
  "session-once": "\u4F1A\u8BDD\u4EC5\u4E00\u6B21",
  "per-turn": "\u6BCF\u4E2A\u7528\u6237\u56DE\u5408",
  "per-step": "\u6BCF\u6B21\u5DE5\u5177\u8C03\u7528\u540E",
  "every-n": "\u56FA\u5B9A\u95F4\u9694\uFF08\u6BCF N \u6B65\uFF09"
};
var MODE_HINTS = {
  adaptive: "\u6BCF\u4E2A\u7528\u6237\u56DE\u5408\u5F00\u5934\u68C0\u67E5\u4E0A\u4E00\u56DE\u5408\u7684\u601D\u8003\u8BED\u8A00\uFF1A\u6B63\u5E38\u65F6\u53EA\u653E\u4E00\u53E5\u77ED\u63D0\u9192\uFF0C\u504F\u79BB\u65F6\u653E\u5F3A\u6587\u6848\u5E76\u9644\u7EA0\u6B63\u3002\u5DE5\u5177\u5FAA\u73AF\u5185\u4E0D\u91CD\u590D\u6CE8\u5165\u3002",
  "session-once": "\u6574\u4E2A\u4F1A\u8BDD\u53EA\u5728\u7B2C\u4E00\u6B65\u6CE8\u5165\u4E00\u6B21\u5F3A\u6587\u6848\u3002\u5F00\u9500\u6700\u5C0F\uFF0C\u4F46\u5BF9\u957F\u4F1A\u8BDD\u6F02\u79FB\u6CA1\u6709\u7EA0\u6B63\u529B\u3002",
  "per-turn": "\u6BCF\u4E2A\u7528\u6237\u56DE\u5408\u5F00\u5934\u6CE8\u5165\u4E00\u6B21\u5F3A\u6587\u6848\uFF08\u542B\u5DE5\u5177\u5FAA\u73AF\u4E2D\u7528\u6237\u63D2\u8BDD\uFF09\u3002\u5DE5\u5177\u5FAA\u73AF\u5185\u4E0D\u91CD\u590D\u3002",
  "per-step": "\u6BCF\u6B21\u5DE5\u5177\u8C03\u7528\u540E\u90FD\u6CE8\u5165\u4E00\u6B21\u5F3A\u6587\u6848\u3002\u7EA6\u675F\u6700\u5F3A\uFF0C\u4F46\u63D0\u9192\u4F1A\u660E\u663E\u591A\u4E8E\u601D\u8003\u3001\u5386\u53F2\u589E\u957F\u6700\u5FEB\u3002",
  "every-n": "\u5728\u56DE\u5408\u5185\u6BCF N \u4E2A\u6A21\u578B\u6B65\u6CE8\u5165\u4E00\u6B21\u5F3A\u6587\u6848\u3002N \u5728\u4E0B\u65B9\u8BBE\u7F6E\u3002"
};

// src/client/SettingsTab.tsx
var import_jsx_runtime = require("react/jsx-runtime");
injectStyles();
var STATS_URL = "/plugins/dsh-reply-lang/stats";
var POLL_MS = 5e3;
function str(value, fallback) {
  return typeof value === "string" && value !== "" ? value : fallback;
}
function readDraft(value) {
  return {
    everyN: String(typeof value.everyN === "number" ? value.everyN : 5),
    driftThreshold: String(typeof value.driftThreshold === "number" ? value.driftThreshold : 0.3),
    systemText: str(value.systemText, DEFAULT_TEXTS.systemText),
    shortText: str(value.shortText, DEFAULT_TEXTS.shortText),
    strongText: str(value.strongText, DEFAULT_TEXTS.strongText),
    correctionText: str(value.correctionText, DEFAULT_TEXTS.correctionText)
  };
}
function isMode(value) {
  return MODES.includes(value);
}
function LangSelect(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { className: "rl-select", value: props.value, disabled: props.disabled, onChange: (event) => {
    void props.onCommit(event.target.value);
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: "auto", children: [
      "\u81EA\u52A8\uFF08\u7CFB\u7EDF\uFF1A",
      props.systemNative,
      "\uFF09"
    ] }),
    LANGS.map((lang) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: lang.code, children: [
      lang.label,
      " \xB7 ",
      lang.native
    ] }, lang.code)),
    !isKnown(props.value) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: props.value, children: props.value })
  ] });
}
function isKnown(code) {
  return code === "auto" || LANGS.some((lang) => lang.code === code);
}
function Textarea(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "rl-textarea-label", children: [
    props.label,
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { className: "rl-textarea", value: props.value, disabled: props.disabled, spellCheck: false, onChange: (event) => {
      props.onChange(event.target.value);
    } })
  ] });
}
function percent(ratio) {
  return ratio === null ? "\u2014" : Math.round(ratio * 100) + "%";
}
var SettingsErrorBoundary = class extends import_react.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error !== null) {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-root", "data-rl": "error", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-error-row", children: [
          "\u9762\u677F\u6E32\u67D3\u51FA\u9519\uFF1A",
          String(this.state.error.message)
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Button, { variant: "outline", size: "sm", onClick: () => {
          this.setState({ error: null });
        }, children: "\u91CD\u8BD5" })
      ] });
    }
    return this.props.children;
  }
};
function SessionRow(props) {
  const { entry } = props;
  const samples = entry.samples.slice(-12);
  const last = entry.samples.at(-1)?.ratio ?? null;
  const lastDecision = entry.decisions.at(-1)?.strength ?? null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-session", "data-rl": "session", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-session-id", children: entry.id.slice(0, 8) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-hint", children: MODE_LABELS[entry.mode] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-bars", "aria-label": "\u6700\u8FD1 reasoning \u7684\u76EE\u6807\u8BED\u8A00\u5360\u6BD4", children: samples.map((sample, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "span",
      {
        className: "rl-bar" + (sample.ratio === null ? " rl-bar-none" : sample.ratio < 0.5 ? " rl-bar-low" : ""),
        style: { height: sample.ratio === null ? void 0 : Math.max(6, Math.round(sample.ratio * 28)) + "px" },
        title: percent(sample.ratio) + "\uFF08" + String(sample.target) + " / " + String(sample.target + sample.other) + "\uFF09"
      },
      String(sample.at) + ":" + String(index)
    )) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-ratio", title: "\u6700\u8FD1\u4E00\u6B21\u5360\u6BD4 / \u6700\u8FD1\u4E00\u6B21\u6CE8\u5165\u5F3A\u5EA6", children: [
      percent(last),
      " \xB7 ",
      lastDecision ?? "\u2014"
    ] })
  ] });
}
function SettingsTab(props) {
  const { scope } = props;
  const snapshot = (0, import_react.useSyncExternalStore)((listener) => scope.subscribe(listener), () => scope.getSnapshot());
  const value = snapshot.value ?? {};
  const writable = snapshot.writable !== false;
  const enabled = value.enabled !== false;
  const mode = isMode(value.mode) ? value.mode : "adaptive";
  const thinkingLang = str(value.thinkingLang, "auto");
  const replyLang = str(value.replyLang, "auto");
  const [draft, setDraft] = (0, import_react.useState)(() => readDraft(value));
  const [saving, setSaving] = (0, import_react.useState)(false);
  const [savedAt, setSavedAt] = (0, import_react.useState)(null);
  const serverDraft = readDraft(value);
  const dirty = Object.keys(serverDraft).some((key) => draft[key] !== serverDraft[key]);
  (0, import_react.useEffect)(() => {
    if (!dirty) setDraft(serverDraft);
  }, [value, dirty]);
  const [stats, setStats] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    let alive = true;
    const tick = async () => {
      try {
        const response = await fetch(STATS_URL);
        if (response.ok) {
          const json = await response.json();
          if (alive) setStats(json);
        }
      } catch {
      }
    };
    void tick();
    const timer = setInterval(() => {
      void tick();
    }, POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  const systemNative = LANGS.find((lang) => lang.code === stats?.systemLang)?.native ?? stats?.systemLang ?? "\uFF08\u68C0\u6D4B\u4E2D\u2026\uFF09";
  const langName = (code) => code === "auto" ? systemNative : LANGS.find((lang) => lang.code === code)?.native ?? code;
  const save = async () => {
    setSaving(true);
    try {
      const everyN = Math.min(500, Math.max(1, Math.round(Number(draft.everyN))));
      const threshold = Math.min(1, Math.max(0, Number(draft.driftThreshold)));
      if (Number.isFinite(everyN) && String(everyN) !== serverDraft.everyN) await scope.set("everyN", everyN);
      if (Number.isFinite(threshold) && String(threshold) !== serverDraft.driftThreshold) await scope.set("driftThreshold", threshold);
      for (const key of ["systemText", "shortText", "strongText", "correctionText"]) {
        if (draft[key].trim() !== "" && draft[key] !== serverDraft[key]) await scope.set(key, draft[key]);
      }
      setSavedAt(Date.now());
    } finally {
      setSaving(false);
    }
  };
  if (U.Button === void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-root", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-error-row", children: "\u5BBF\u4E3B\u672A\u4F9B\u5E94 UI \u7EC4\u4EF6\u6A21\u5757\uFF08@deepseek-ai/dsh-client-ui-primitives\uFF09\uFF0C\u65E0\u6CD5\u6E32\u67D3\u8BBE\u7F6E\u9762\u677F\u3002" }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-root", "data-rl": "root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-header", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.StateDot, { state: enabled ? "ongoing" : "done" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-title", children: "\u601D\u8003\u4E0E\u56DE\u590D\u8BED\u8A00" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "rl-hint", children: [
        "\u601D\u8003\uFF1A",
        langName(thinkingLang),
        " \xB7 \u56DE\u590D\uFF1A",
        langName(replyLang)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        U.Button,
        {
          "data-rl": "toggle",
          variant: enabled ? "primary" : "outline",
          size: "sm",
          icon: enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.IconCheckOutline14, { size: 14 }) : void 0,
          disabled: !writable,
          onClick: () => {
            void scope.set("enabled", !enabled);
          },
          children: enabled ? "\u5DF2\u542F\u7528" : "\u5DF2\u505C\u7528"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-block", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-section-title", children: "\u6CE8\u5165\u65F6\u673A" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "rl-field", children: [
          "\u6A21\u5F0F",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { className: "rl-select", "data-rl": "mode", value: mode, disabled: !writable, onChange: (event) => {
            if (isMode(event.target.value)) void scope.set("mode", event.target.value);
          }, children: MODES.map((candidate) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: candidate, children: MODE_LABELS[candidate] }, candidate)) })
        ] }),
        mode === "every-n" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "rl-field", children: [
          "\u6BCF N \u6B65",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "rl-input", "data-rl": "every-n", inputMode: "numeric", value: draft.everyN, disabled: !writable, onChange: (event) => {
            setDraft({ ...draft, everyN: event.target.value });
          } })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "rl-hint", children: MODE_HINTS[mode] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-block", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-section-title", children: "\u8BED\u8A00" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "rl-field", children: [
          "\u601D\u8003\u8BED\u8A00\uFF08reasoning\uFF09",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LangSelect, { value: thinkingLang, disabled: !writable, systemNative, onCommit: (code) => scope.set("thinkingLang", code) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "rl-field", children: [
          "\u56DE\u590D\u8BED\u8A00",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LangSelect, { value: replyLang, disabled: !writable, systemNative, onCommit: (code) => scope.set("replyLang", code) })
        ] }),
        mode === "adaptive" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "rl-field", children: [
          "\u6F02\u79FB\u9608\u503C\uFF08\u968F\u6587\u6848\u4E00\u8D77\u4FDD\u5B58\uFF09",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "rl-input", "data-rl": "threshold", inputMode: "decimal", value: draft.driftThreshold, disabled: !writable, onChange: (event) => {
            setDraft({ ...draft, driftThreshold: event.target.value });
          } })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "rl-hint", children: "\u300C\u81EA\u52A8\u300D\u8BFB\u53D6\u7CFB\u7EDF\u8BED\u8A00\uFF1A\u73AF\u5883\u53D8\u91CF LC_ALL / LC_MESSAGES / LANG \u2192 Linux \u7684 /etc/locale.conf \u2192 ICU \u533A\u57DF\u8BBE\u7F6E\uFF08Windows \u4E0E macOS \u8D70\u8FD9\u6761\uFF09\u3002" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-block", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-section-title", children: [
        "\u6587\u6848",
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "rl-hint-inline", children: [
          "\u652F\u6301 ",
          "{{thinking}}",
          " / ",
          "{{reply}}",
          " \u5360\u4F4D\u7B26\uFF0C\u4FDD\u5B58\u540E\u7ACB\u5373\u751F\u6548"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, { label: "\u7CFB\u7EDF\u63D0\u793A\u53E5\uFF08\u7CFB\u7EDF\u63D0\u793A\u9996\u5C3E\u5404\u4E00\u53E5\uFF09", value: draft.systemText, disabled: !writable, onChange: (text) => {
        setDraft({ ...draft, systemText: text });
      } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, { label: "\u77ED\u63D0\u9192\uFF08\u81EA\u9002\u5E94\u6A21\u5F0F \xB7 \u672A\u6F02\u79FB\u65F6\uFF09", value: draft.shortText, disabled: !writable, onChange: (text) => {
        setDraft({ ...draft, shortText: text });
      } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, { label: "\u5F3A\u63D0\u9192\uFF08\u5176\u4ED6\u6A21\u5F0F \xB7 \u6216\u81EA\u9002\u5E94\u53D1\u73B0\u6F02\u79FB\u65F6\uFF09", value: draft.strongText, disabled: !writable, onChange: (text) => {
        setDraft({ ...draft, strongText: text });
      } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, { label: "\u7EA0\u6B63\u63D0\u9192\uFF08\u81EA\u9002\u5E94\u53D1\u73B0\u6F02\u79FB\u65F6\u9644\u5728\u5F3A\u63D0\u9192\u540E\uFF09", value: draft.correctionText, disabled: !writable, onChange: (text) => {
        setDraft({ ...draft, correctionText: text });
      } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Button, { "data-rl": "reset", variant: "outline", size: "sm", disabled: !writable, onClick: () => {
          setDraft(readDraft({}));
        }, children: "\u6062\u590D\u9ED8\u8BA4\u6587\u6848" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Button, { "data-rl": "save", variant: "primary", size: "sm", disabled: !writable || !dirty || saving, onClick: () => {
          void save();
        }, children: saving ? "\u4FDD\u5B58\u4E2D\u2026" : dirty ? "\u4FDD\u5B58" : "\u5DF2\u540C\u6B65" }),
        savedAt !== null && !dirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-ok", children: "\u5DF2\u4FDD\u5B58 \u2713" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-block", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-section-title", children: "\u6548\u679C \xB7 \u6700\u8FD1\u4F1A\u8BDD\u7684 reasoning \u76EE\u6807\u8BED\u8A00\u5360\u6BD4" }),
      stats === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-loading-row", children: "\u52A0\u8F7D\u4E2D\u2026" }) : stats.sessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-hint", children: "\u8FD8\u6CA1\u6709\u6570\u636E\u3002\u542F\u7528\u540E\u8DD1\u51E0\u4E2A\u56DE\u5408\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u6BCF\u5757 reasoning \u91CC\u76EE\u6807\u8BED\u8A00\u5B57\u7B26\u7684\u5360\u6BD4\u3002" }) : stats.sessions.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionRow, { entry }, entry.id)),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-legend", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u67F1\u9AD8 = \u76EE\u6807\u8BED\u8A00\u5B57\u7B26\u5360\u6BD4" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u53F3\u4FA7 = \u6700\u8FD1\u4E00\u6B21\u5360\u6BD4 \xB7 \u6700\u8FD1\u4E00\u6B21\u6CE8\u5165\u5F3A\u5EA6" })
      ] })
    ] })
  ] });
}

// src/client/index.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var inject = ["slots", "configForms"];
var NS = "reply-lang";
function apply(ctx) {
  ctx.effect(
    () => ctx.configForms.whileServed([NS], () => {
      const scope = ctx.configForms.get(NS);
      return ctx.slots.inject(
        "settings.section",
        () => ctx.slots.register(
          { name: "settings.section", id: "reply-lang", order: 60, label: () => "\u601D\u8003\u4E0E\u56DE\u590D\u8BED\u8A00", inject: () => ({ scope }) },
          function ReplyLangSettingsTab(props) {
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SettingsErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SettingsTab, { scope: props.scope }) });
          }
        )
      );
    }),
    "reply-lang: settings section"
  );
}

		return module.exports;
	}
});
