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
      Switch: pick("Switch"),
      Menu: pick("Menu"),
      IconChevronDownOutline14: pick("IconChevronDownOutlineRegular", "IconChevronDownOutline14"),
      IconCheckOutline14: pick("IconCheckOutlineRegular", "IconCheckOutline14"),
      IconRefreshOutline16: pick("IconRefreshOutlineMedium", "IconRefreshOutline16")
    };
  } catch {
    return null;
  }
})();
var U = P;

// src/client/reply-lang.css
var reply_lang_default = "/* dsh-reply-lang settings tab \u2014 the same visual grammar as DSH's built-in\n * Settings page: page title, one rounded card per group, a divider per row\n * (16px padding; 14/22 title + 12/18 description on the left, control on the\n * right) and real --dsw-* tokens throughout. No literal colours. */\n\n.rl-root {\n  display: flex;\n  flex-direction: column;\n  gap: 28px;\n  width: 100%;\n  min-width: 0;\n  padding: 8px 0;\n  color: var(--dsw-alias-label-primary);\n  font-family: var(--dsw-font-family, inherit);\n  font-size: 14px;\n  line-height: 22px;\n}\n\n.rl-head { display: flex; flex-direction: column; gap: 4px; }\n.rl-title { margin: 0 0 -4px; font-size: 18px; line-height: 28px; font-weight: 500; }\n.rl-subtitle { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }\n\n.rl-group { display: flex; flex-direction: column; gap: 10px; min-width: 0; }\n.rl-group-title { margin: 0; font-size: 13px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }\n\n.rl-card {\n  min-width: 0;\n  padding: 0 16px;\n  border: 0.5px solid var(--dsw-alias-settings-card-stroke);\n  border-radius: var(--dsw-radius-xl);\n  background: var(--dsw-alias-settings-card-fill);\n}\n\n.rl-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 16px 0;\n  border-bottom: 0.5px solid var(--dsw-alias-border-l2);\n}\n.rl-row:last-child { border-bottom: none; }\n.rl-row-block { flex-direction: column; align-items: stretch; gap: 8px; }\n\n.rl-row-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; padding-right: 48px; }\n.rl-row-title { font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }\n.rl-row-desc { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }\n\n.rl-control { flex: none; display: flex; align-items: center; gap: 8px; }\n\n/* Same shape as a built-in Settings selector: borderless pill, module fill. */\n.rl-select {\n  display: inline-flex;\n  align-items: center;\n  gap: 12px;\n  height: 36px;\n  padding: 0 14px;\n  border: none;\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-module-platform);\n  font: inherit;\n  font-size: 14px;\n  line-height: 22px;\n  color: var(--dsw-alias-label-primary);\n  cursor: pointer;\n}\n@media (hover: hover) { .rl-select:hover { background: var(--dsw-alias-interactive-bg-hover); } }\n.rl-select:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }\n.rl-select:disabled { opacity: 0.5; cursor: default; }\n.rl-select-value { white-space: nowrap; }\n.rl-select-chevron { flex: none; color: var(--dsw-alias-label-tertiary); }\n\n.rl-number { display: inline-flex; width: 72px; flex: none; }\n.rl-number > * { width: 100%; box-sizing: border-box; }\n\n/* Same frame as the host Input primitive, for the multiline copy fields. */\n.rl-textarea {\n  width: 100%;\n  box-sizing: border-box;\n  min-height: 72px;\n  padding: 8px 10px;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 14px;\n  line-height: 22px;\n  resize: vertical;\n}\n.rl-textarea:focus { outline: none; border-color: var(--dsw-alias-state-business-primary); }\n.rl-textarea:disabled { opacity: 0.5; }\n\n.rl-actions { display: flex; align-items: center; gap: 8px; }\n.rl-ok { font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-success-primary); }\n\n/* stats */\n.rl-bars { display: flex; align-items: flex-end; gap: 2px; height: 28px; flex: none; }\n.rl-bar { width: 6px; border-radius: 1px; background: var(--dsw-alias-brand-primary); min-height: 2px; }\n.rl-bar-low { background: var(--dsw-alias-state-warn-primary); }\n.rl-bar-none { background: var(--dsw-alias-border-l2); height: 2px; }\n.rl-stat-value { font-variant-numeric: tabular-nums; font-size: 13px; color: var(--dsw-alias-label-tertiary); min-width: 44px; text-align: right; }\n.rl-stat-id { font-family: var(--dsw-font-markdown-code-font-family, ui-monospace, monospace); }\n.rl-empty { padding: 16px 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }\n\n.rl-error-row { display: flex; align-items: center; gap: 8px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }\n";

// src/client/styles.ts
var STYLE_TAG = "dsh-reply-lang";
function injectStyles() {
  if (typeof document === "undefined") return;
  const selector = "style[data-plugin-css=" + JSON.stringify(STYLE_TAG) + "]";
  const existing = document.querySelector(selector);
  if (existing !== null) {
    if (existing.textContent !== reply_lang_default) existing.textContent = reply_lang_default;
    return;
  }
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
  correctionText: "\u3010\u8BED\u8A00\u7EA0\u6B63\u3011\u4E0A\u4E00\u6B65\u6A21\u578B\u7684\u601D\u8003\u6216\u56DE\u590D\u4E2D\uFF0C\u5176\u4ED6\u8BED\u8A00\u5360\u6BD4\u8D85\u8FC7\u4E86\u9608\u503C\uFF08\u504F\u79BB\u4E86{{thinking}}\uFF09\u3002\u4E0B\u4E00\u6B65\u7684 reasoning \u4E0E\u56DE\u590D\u5FC5\u987B\u7ACB\u5373\u5168\u90E8\u6539\u56DE{{thinking}}\uFF08\u4EE3\u7801\u3001\u6807\u8BC6\u7B26\u3001\u8DEF\u5F84\u3001\u547D\u4EE4\u548C\u5F15\u7528\u539F\u6587\u9664\u5916\uFF09\u3002"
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
  adaptive: "\u6BCF\u4E00\u6B65\u4E4B\u524D\u68C0\u67E5\u4E0A\u4E00\u6B65\u6A21\u578B\u7684\u601D\u8003\u4E0E\u56DE\u590D\uFF1A\u5176\u4ED6\u8BED\u8A00\u5360\u6BD4\u4E0D\u8D85\u8FC7\u9608\u503C\u65F6\u53EA\u653E\u4E00\u53E5\u77ED\u63D0\u9192\uFF1B\u8D85\u8FC7\u5219\u7ACB\u523B\u653E\u5F3A\u6587\u6848\u5E76\u9644\u7EA0\u6B63\u3002",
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
    driftThreshold: String(typeof value.driftThreshold === "number" ? value.driftThreshold : 0.4),
    exemptAfter: String(typeof value.exemptAfter === "number" ? value.exemptAfter : 3),
    systemText: str(value.systemText, DEFAULT_TEXTS.systemText),
    shortText: str(value.shortText, DEFAULT_TEXTS.shortText),
    strongText: str(value.strongText, DEFAULT_TEXTS.strongText),
    correctionText: str(value.correctionText, DEFAULT_TEXTS.correctionText)
  };
}
function isMode(value) {
  return MODES.includes(value);
}
function isKnown(code) {
  return code === "auto" || LANGS.some((lang) => lang.code === code);
}
function SelectControl(props) {
  const [open, setOpen] = (0, import_react.useState)(false);
  const current = props.items.find((item) => item.id === props.value)?.label ?? props.value;
  if (U.Menu === void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { className: "rl-select", "data-rl": props.dataAttr, value: props.value, disabled: props.disabled, onChange: (event) => {
      void props.onCommit(event.target.value);
    }, children: props.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: item.id, children: item.label }, item.id)) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    U.Menu,
    {
      open,
      onClose: () => {
        setOpen(false);
      },
      align: "end",
      portal: true,
      selectedId: props.value,
      items: props.items,
      onSelect: (id) => {
        setOpen(false);
        void props.onCommit(id);
      },
      anchor: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          className: "rl-select",
          "data-rl": props.dataAttr,
          "aria-haspopup": "menu",
          "aria-expanded": open,
          "aria-label": props.label,
          disabled: props.disabled,
          onClick: () => {
            setOpen(!open);
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-select-value", children: current }),
            U.IconChevronDownOutline14 !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.IconChevronDownOutline14, { size: 14, className: "rl-select-chevron" })
          ]
        }
      )
    }
  );
}
function LangSelect(props) {
  const items = [
    { id: "auto", label: "\u81EA\u52A8\uFF08\u7CFB\u7EDF\uFF1A" + props.systemNative + "\uFF09" },
    ...LANGS.map((lang) => ({ id: lang.code, label: lang.label + " \xB7 " + lang.native }))
  ];
  if (!isKnown(props.value)) items.push({ id: props.value, label: props.value });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectControl, { label: "\u8BED\u8A00", value: props.value, disabled: props.disabled, items, onCommit: props.onCommit });
}
function Row(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: props.block === true ? "rl-row rl-row-block" : "rl-row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-row-text", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-row-title", children: props.title }),
      props.desc !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-row-desc", children: props.desc })
    ] }),
    props.children
  ] });
}
function percent(ratio) {
  return ratio === null ? "\u2014" : Math.round(ratio * 100) + "%";
}
var STRENGTH_LABELS = { none: "\u5DF2\u8C41\u514D", short: "\u77ED\u63D0\u9192", strong: "\u5F3A\u63D0\u9192", "strong+correction": "\u5F3A\u63D0\u9192 + \u7EA0\u6B63" };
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
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    Row,
    {
      title: entry.title !== void 0 && entry.title !== "" ? entry.title : entry.id.replace(/^session-/, "").slice(0, 8),
      desc: MODE_LABELS[entry.mode] + " \xB7 " + (lastDecision === null ? "\u2014" : STRENGTH_LABELS[lastDecision] ?? lastDecision),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-bars", "aria-label": "\u6700\u8FD1 reasoning \u7684\u76EE\u6807\u8BED\u8A00\u5360\u6BD4", children: samples.map((sample, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "span",
          {
            className: "rl-bar" + (sample.ratio === null ? " rl-bar-none" : sample.ratio < 0.5 ? " rl-bar-low" : ""),
            style: { height: sample.ratio === null ? void 0 : Math.max(6, Math.round(sample.ratio * 28)) + "px" },
            title: percent(sample.ratio) + "\uFF08" + String(sample.target) + " / " + String(sample.target + sample.other) + "\uFF09"
          },
          String(sample.at) + ":" + String(index)
        )) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-stat-value", title: "\u6700\u8FD1\u4E00\u6B21\u5360\u6BD4", children: percent(last) })
      ]
    }
  );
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
      const exemptAfter = Math.min(50, Math.max(0, Math.round(Number(draft.exemptAfter))));
      if (Number.isFinite(everyN) && String(everyN) !== serverDraft.everyN) await scope.set("everyN", everyN);
      if (Number.isFinite(threshold) && String(threshold) !== serverDraft.driftThreshold) await scope.set("driftThreshold", threshold);
      if (Number.isFinite(exemptAfter) && String(exemptAfter) !== serverDraft.exemptAfter) await scope.set("exemptAfter", exemptAfter);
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
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "rl-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { className: "rl-title", children: "\u601D\u8003\u4E0E\u56DE\u590D\u8BED\u8A00" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "rl-subtitle", children: "\u63A7\u5236\u6A21\u578B\u7528\u54EA\u79CD\u8BED\u8A00\u601D\u8003\u4E0E\u56DE\u590D\uFF0C\u4EE5\u53CA\u8BED\u8A00\u63D0\u9192\u7684\u6CE8\u5165\u65F6\u673A\u4E0E\u6587\u6848\u3002" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-group", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-card", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      Row,
      {
        title: "\u542F\u7528\u8BED\u8A00\u63D0\u9192",
        desc: enabled ? "\u601D\u8003 " + langName(thinkingLang) + " \xB7 \u56DE\u590D " + langName(replyLang) : "\u5DF2\u505C\u7528\uFF0C\u4E0D\u4F1A\u5411\u6A21\u578B\u6CE8\u5165\u4EFB\u4F55\u5185\u5BB9\u3002",
        children: U.Switch !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Switch, { checked: enabled, onChange: (next) => {
          void scope.set("enabled", next);
        }, label: "\u542F\u7528\u8BED\u8A00\u63D0\u9192", disabled: !writable }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Button, { "data-rl": "toggle", variant: enabled ? "primary" : "outline", size: "sm", disabled: !writable, onClick: () => {
          void scope.set("enabled", !enabled);
        }, children: enabled ? "\u5DF2\u542F\u7528" : "\u5DF2\u505C\u7528" })
      }
    ) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-group", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "rl-group-title", children: "\u8BED\u8A00" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { title: "\u601D\u8003\u8BED\u8A00", desc: "\u6A21\u578B\u5185\u90E8\u63A8\u7406\uFF08reasoning\uFF09\u4F7F\u7528\u7684\u8BED\u8A00\uFF1B\u9ED8\u8BA4\u8DDF\u968F\u7CFB\u7EDF\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-control", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LangSelect, { value: thinkingLang, disabled: !writable, systemNative, onCommit: (code) => scope.set("thinkingLang", code) }) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { title: "\u56DE\u590D\u8BED\u8A00", desc: "\u6700\u7EC8\u56DE\u590D\u7ED9\u7528\u6237\u65F6\u4F7F\u7528\u7684\u8BED\u8A00\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-control", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LangSelect, { value: replyLang, disabled: !writable, systemNative, onCommit: (code) => scope.set("replyLang", code) }) }) }),
        mode === "adaptive" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { title: "\u6F02\u79FB\u9608\u503C", desc: "\u81EA\u9002\u5E94\u6A21\u5F0F\uFF1A\u4E0A\u4E00\u6B65\u6A21\u578B\u7684\u601D\u8003\u6216\u56DE\u590D\u4E2D\uFF0C\u5176\u4ED6\u8BED\u8A00\u5360\u6BD4\u9AD8\u4E8E\u6B64\u503C\uFF080\u20131\uFF09\u5373\u89C6\u4E3A\u504F\u79BB\uFF0C\u7ACB\u523B\u6539\u7528\u5F3A\u63D0\u9192\u5E76\u9644\u7EA0\u6B63\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-control", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-number", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Input, { "data-rl": "threshold", inputMode: "decimal", value: draft.driftThreshold, disabled: !writable, onChange: (event) => {
          setDraft({ ...draft, driftThreshold: event.target.value });
        } }) }) }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-group", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "rl-group-title", children: "\u6CE8\u5165\u65F6\u673A" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { title: "\u6A21\u5F0F", desc: MODE_HINTS[mode], children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-control", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          SelectControl,
          {
            label: "\u6CE8\u5165\u65F6\u673A",
            dataAttr: "mode",
            value: mode,
            disabled: !writable,
            items: MODES.map((candidate) => ({ id: candidate, label: MODE_LABELS[candidate] })),
            onCommit: (id) => {
              if (isMode(id)) void scope.set("mode", id);
            }
          }
        ) }) }),
        mode === "every-n" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { title: "\u6BCF N \u6B65", desc: "\u56FA\u5B9A\u95F4\u9694\u6A21\u5F0F\uFF1A\u56DE\u5408\u5185\u6BCF\u5B8C\u6210 N \u4E2A\u6A21\u578B\u6B65\u6CE8\u5165\u4E00\u6B21\u5F3A\u63D0\u9192\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-control", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-number", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Input, { "data-rl": "every-n", inputMode: "numeric", value: draft.everyN, disabled: !writable, onChange: (event) => {
          setDraft({ ...draft, everyN: event.target.value });
        } }) }) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { title: "\u5931\u6548\u8C41\u514D", desc: "\u6700\u5F3A\u63D0\u9192\u53D1\u51FA\u540E\u4ECD\u8FDE\u7EED N \u6B21\u601D\u8003\u6216\u56DE\u590D\u504F\u79BB\u76EE\u6807\u8BED\u8A00\uFF0C\u5C31\u505C\u6B62\u63D0\u9192\uFF080 \u5173\u95ED\uFF09\uFF1B\u8BED\u8A00\u56DE\u5230\u76EE\u6807\u540E\u81EA\u52A8\u6062\u590D\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-control", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-number", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Input, { "data-rl": "exempt-after", inputMode: "numeric", value: draft.exemptAfter, disabled: !writable, onChange: (event) => {
          setDraft({ ...draft, exemptAfter: event.target.value });
        } }) }) }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-group", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "rl-group-title", children: "\u6587\u6848" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { block: true, title: "\u7CFB\u7EDF\u63D0\u793A\u53E5", desc: "\u5199\u5728\u7CFB\u7EDF\u63D0\u793A\u5F00\u5934\u548C\u7ED3\u5C3E\u5404\u4E00\u53E5\u7684\u56FA\u5B9A\u53E5\uFF0C\u4F1A\u88AB\u63D0\u793A\u7F13\u5B58\u547D\u4E2D\u3002\u652F\u6301 {{thinking}} / {{reply}} \u5360\u4F4D\u7B26\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { className: "rl-textarea", "data-rl": "systemText", value: draft.systemText, disabled: !writable, spellCheck: false, onChange: (event) => {
          setDraft({ ...draft, systemText: event.target.value });
        } }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { block: true, title: "\u77ED\u63D0\u9192", desc: "\u81EA\u9002\u5E94\u6A21\u5F0F \xB7 \u4E0A\u4E00\u6B65\u601D\u8003\u6216\u56DE\u590D\u6CA1\u6709\u504F\u79BB\u65F6\uFF0C\u4E0B\u4E00\u6B65\u4F7F\u7528\u7684\u4E00\u53E5\u77ED\u63D0\u9192\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { className: "rl-textarea", "data-rl": "shortText", value: draft.shortText, disabled: !writable, spellCheck: false, onChange: (event) => {
          setDraft({ ...draft, shortText: event.target.value });
        } }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { block: true, title: "\u5F3A\u63D0\u9192", desc: "\u5176\u4ED6\u6A21\u5F0F \xB7 \u6216\u81EA\u9002\u5E94\u53D1\u73B0\u504F\u79BB\u65F6\u4F7F\u7528\u7684\u63D0\u9192\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { className: "rl-textarea", "data-rl": "strongText", value: draft.strongText, disabled: !writable, spellCheck: false, onChange: (event) => {
          setDraft({ ...draft, strongText: event.target.value });
        } }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { block: true, title: "\u7EA0\u6B63\u63D0\u9192", desc: "\u81EA\u9002\u5E94\u53D1\u73B0\u504F\u79BB\u65F6\u9644\u5728\u5F3A\u63D0\u9192\u540E\uFF0C\u8981\u6C42\u7ACB\u523B\u6539\u56DE\u76EE\u6807\u8BED\u8A00\u3002", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { className: "rl-textarea", "data-rl": "correctionText", value: draft.correctionText, disabled: !writable, spellCheck: false, onChange: (event) => {
          setDraft({ ...draft, correctionText: event.target.value });
        } }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-row-text", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "rl-row-desc", children: [
            "\u4FEE\u6539\u6587\u6848\u540E\u70B9\u51FB\u4FDD\u5B58\u7ACB\u5373\u751F\u6548\uFF1B\u5360\u4F4D\u7B26\u53EF\u7528 ",
            "{{thinking}}",
            " \u4E0E ",
            "{{reply}}",
            "\u3002"
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rl-control", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Button, { "data-rl": "reset", variant: "outline", size: "sm", disabled: !writable, onClick: () => {
              setDraft(readDraft({}));
            }, children: "\u6062\u590D\u9ED8\u8BA4" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(U.Button, { "data-rl": "save", variant: "primary", size: "sm", disabled: !writable || !dirty || saving, onClick: () => {
              void save();
            }, children: saving ? "\u4FDD\u5B58\u4E2D\u2026" : dirty ? "\u4FDD\u5B58" : "\u5DF2\u540C\u6B65" }),
            savedAt !== null && !dirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rl-ok", children: "\u5DF2\u4FDD\u5B58" })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "rl-group", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "rl-group-title", children: "\u6548\u679C \xB7 \u6700\u8FD1\u4F1A\u8BDD\u7684 reasoning \u76EE\u6807\u8BED\u8A00\u5360\u6BD4" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-card", children: stats === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-empty", children: "\u52A0\u8F7D\u4E2D\u2026" }) : stats.sessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rl-empty", children: "\u8FD8\u6CA1\u6709\u6570\u636E\u3002\u542F\u7528\u540E\u8DD1\u51E0\u4E2A\u56DE\u5408\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u6BCF\u5757 reasoning \u91CC\u76EE\u6807\u8BED\u8A00\u5B57\u7B26\u7684\u5360\u6BD4\u3002" }) : stats.sessions.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionRow, { entry }, entry.id)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "rl-subtitle", children: "\u67F1\u9AD8 = \u76EE\u6807\u8BED\u8A00\u5B57\u7B26\u5360\u6BD4\uFF08\u7EFF\u8272\u6B63\u5E38\u3001\u6A59\u8272\u504F\u4F4E\uFF09\uFF1B\u53F3\u4FA7\u6570\u503C\u662F\u6700\u8FD1\u4E00\u6B21\u7684\u5360\u6BD4\u3002" })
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
