import { PLUGIN_VERSION, serializeRulesForBrowser } from './rules.mjs';

export const MOUNT_GLOBAL = '__AGY_SUBAGENT_CAPSULE__';
export const STYLE_ID = 'agy-subagent-capsule-style';

export function buildProbeExpression(version = PLUGIN_VERSION) {
  return `(() => {
    if (window !== window.top) return "frame";
    if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return "skip-origin";
    const cur = window.${MOUNT_GLOBAL};
    if (cur && cur.version === ${JSON.stringify(version)}) return "mounted";
    if (document.querySelector('[data-testid="conversation-view"], [data-testid="subagent-tab-conversation"], .agy-composer-footer, [data-testid="agent-input-box"]')) {
      return cur ? "upgrade" : "ready";
    }
    return "waiting";
  })()`;
}

export function buildRendererScript(config = serializeRulesForBrowser()) {
  const payload = JSON.stringify(config);
  return `;(() => {
  if (window !== window.top || !["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return "skip-origin";
  const CONFIG = ${payload};
  const prev = window.${MOUNT_GLOBAL};
  if (prev && prev.version === CONFIG.version) return "already-mounted";
  if (prev && typeof prev.cleanup === "function") {
    try { prev.cleanup(); } catch {}
  }

  const STYLE_ID = ${JSON.stringify(STYLE_ID)};
  const HL_STYLE_ID = "agy-subagent-capsule-hl-style";
  const MARK_ATTR = "data-agy-subagent-capsule";
  const ROW_ATTR = "data-agy-sc-enhanced";
  const MSG_TYPE_ATTR = "data-agy-sc-msg-type";
  const MSG_TYPE_HL_ATTR = "data-agy-sc-msg-type-hl";
  const EXCLUDE_SELECTOR = [
    ".prose",
    "[data-testid='markdown-content']",
    "[data-testid='user-message']",
    "[data-testid='user-message-bubble']",
    "[data-testid='user-message-content']",
    "pre",
    "code",
    "textarea",
    "input",
    "[contenteditable='true']",
    "table",
    "blockquote",
    "aside",
    "nav",
    ".agy-composer-footer",
    "[data-testid='agent-input-box']",
    "[data-agy-capsule]",
    "[" + MARK_ATTR + "]"
  ].join(", ");

  const START_RE = /^(?:Started|Starting|\\u5df2\\u542f\\u52a8|\\u6b63\\u5728\\u542f\\u52a8|\\u542f\\u52a8\\u4e86?)\\s+(.+)$/i;
  const START_PARTS_RE = /^(Started|Starting|\\u5df2\\u542f\\u52a8|\\u6b63\\u5728\\u542f\\u52a8|\\u542f\\u52a8\\u4e86?)\\s+(.+)$/i;
  const TRAILING_PAREN_RE = /\\s*[\\(\\uff08]([^()\\uff08\\uff09]{1,32})[\\)\\uff09]\\s*$/;
  const SUBAGENT_ARIA_RE = /^(?:\\u6253\\u5f00\\u5b50\\u4ee3\\u7406\\uff1a|\\u6253\\u5f00\\u5b50\\u667a\\u80fd\\u4f53\\uff1a|Open\\s+subagent\\s*:|Open\\s+subagent\\s+)\\s*(.+)$/i;
  const BATCH_HEADER_RE = /^(?:(?:Started|Starting)\\s+\\d+\\s+subagents?|(?:\\u5df2\\u542f\\u52a8|\\u6b63\\u5728\\u542f\\u52a8|\\u542f\\u52a8\\u4e86?)\\s*\\d+\\s*\\u4e2a?\\u5b50(?:\\u4ee3\\u7406|\\u667a\\u80fd\\u4f53))(?:[\\s\\u00a0:\\uff1a\\u00b7\\u2022\\u2026.\\u3002\\u25b8\\u25be\\u25b6\\u25bc\\u203a\\u02c5\\u02c7]*|\\s*\\(\\d+\\)\\s*)$/i;
  const BATCH_PREFIX_RE = /^(?:(?:Started|Starting)\\s+\\d+\\s+subagents?\\b|(?:\\u5df2\\u542f\\u52a8|\\u6b63\\u5728\\u542f\\u52a8|\\u542f\\u52a8\\u4e86?)\\s*\\d+\\s*\\u4e2a?\\u5b50(?:\\u4ee3\\u7406|\\u667a\\u80fd\\u4f53))/i;
  const IGNORE_CHILD_RE = /^(?:Message from\\b|Started\\b|Starting\\b|Thought for\\b|Worked for\\b|\\u6765\\u81ea|\\u5df2\\u5de5\\u4f5c|\\u601d\\u8003\\u4e86|\\u5df2\\u542f\\u52a8|\\u6b63\\u5728\\u542f\\u52a8|\\u542f\\u52a8\\u4e86?)|\\u7684\\u6d88\\u606f$/i;
  const NON_LAUNCH_ROW_RE = /^(?:Message from\\b|Thought for\\b|Worked for\\b|\\u6765\\u81ea|\\u5df2\\u5de5\\u4f5c|\\u601d\\u8003\\u4e86)|\\u7684\\u6d88\\u606f$/i;
  const MSG_FROM_RE = /^Message from\\s+(.+?)\\s+\\(([^()]+)\\)\\s*$/i;
  const MSG_FROM_NODE_RE = /^(\\s*Message from\\s+)(.+?)(\\s+\\()([^()]+)(\\)\\s*)$/i;
  const MSG_TYPE_BANANA_RE = /(?:image[-_\\s]?generator|(?:nano|neon)[-_\\s]?banana)/i;
  const MSG_TYPE_GENERIC_RE = /^(?:self|worker)$/i;
  const TIMELINE_BOUNDARY_SELECTOR = [
    ".prose",
    "[data-testid='markdown-content']",
    "[data-testid='planner-response-text']",
    "[data-testid='system-message-row']",
    "[data-testid='agent-response']",
    "[data-testid='user-message']",
    "[data-testid='user-input-step']",
    "[data-testid='worked-for-collapsible']",
    "[data-testid='thinking-collapsible-trigger']",
    "[data-testid='changed-files-card']",
    "[data-testid='turn-cards-container']",
    "[data-testid='step-plan']",
    "[data-testid='media-card-frame']",
    "pre"
  ].join(", ");
  const TIMELINE_BOUNDARY_IDS = new Set([
    "agent-response",
    "user-message",
    "user-input-step",
    "turn-cards-container",
    "system-message-row",
    "conversation-view",
    "subagent-tab-conversation",
    "autoscroll-viewport"
  ]);
  const CHILD_EXCLUDE_SELECTOR = [
    "[data-testid='system-message-row']",
    "[data-testid='worked-for-collapsible']",
    "[data-testid='thinking-collapsible-trigger']",
    "[data-testid='changed-files-card']",
    "[data-testid='turn-cards-container']",
    "[data-testid='planner-response-text']",
    "[data-testid='user-message']",
    "[aria-label^='\\u8ba1\\u5212']",
    "[aria-label^='Plan']"
  ].join(", ");
  const NANO_RE = /(?:nano|neon)\\s*banana/i;
  const IMAGE_GEN_SELECTOR = ".image-gen-mascot, .image-gen-pair-pill, .image-gen-title-running, .image-gen-title-done, .image-gen-title-banana-only, .image-gen-shimmer-yellow, .image-gen-shimmer-banana";
  const IMAGE_GEN_CLASS_RE = /\\bimage-gen-(?:mascot|pair-pill|title-running|title-done|title-banana-only|shimmer-yellow|shimmer-banana)\\b/;
  const BORDER_CLASS_RE = /(?:^|\\s)border-(?!0\\b|none\\b)\\S+/;
  const VERB_ONLY_RE = /^(?:Started|Starting|\\u5df2\\u542f\\u52a8|\\u6b63\\u5728\\u542f\\u52a8|\\u542f\\u52a8\\u4e86?)$/i;
  const SPINNER_SELECTOR = "[data-testid='status-loading-spinner']";
  const DONE_SELECTOR = "[data-testid='agent-status-done']";
  const INDICATOR_SELECTOR = SPINNER_SELECTOR + ", " + DONE_SELECTOR + ", svg";
  const COMPILED = CONFIG.categories.map(cat => ({
    ...cat,
    regex: new RegExp(cat.patterns.join("|"), "i"),
  }));

  const BANANA_CAT = CONFIG.bananaCategory || {
    id: "banana",
    label: "Banana",
    colorDark: "#facc15",
    colorLight: "#b45309",
    rgbDark: "250, 204, 21",
    rgbLight: "180, 83, 9",
  };
  const ALL_MSG_CATS = [BANANA_CAT, ...CONFIG.categories, CONFIG.defaultCategory];
  const HL_PREFIX = "agy-sc-msg-type-";

  function classify(roleName, hint) {
    const s = (roleName || "").trim();
    if (s) {
      for (const cat of COMPILED) {
        if (cat.regex.test(s)) return cat;
      }
    }
    const h = (hint || "").trim();
    if (h && !MSG_TYPE_GENERIC_RE.test(h)) {
      for (const cat of COMPILED) {
        if (cat.regex.test(h)) return cat;
      }
    }
    return CONFIG.defaultCategory;
  }

  function classifyMsgType(role, type) {
    const t = (type || "").trim();
    const r = (role || "").trim();
    if (MSG_TYPE_BANANA_RE.test(t)) return BANANA_CAT;
    if (/^browser$/i.test(t)) return CONFIG.categories.find(c => c.id === "browser") || CONFIG.defaultCategory;
    if (/^research$/i.test(t)) return CONFIG.categories.find(c => c.id === "research") || CONFIG.defaultCategory;
    const byRole = classify(r);
    if (byRole.id !== CONFIG.defaultCategory.id) return byRole;
    if (t && !MSG_TYPE_GENERIC_RE.test(t)) {
      const byType = classify(t);
      if (byType.id !== CONFIG.defaultCategory.id) return byType;
    }
    return CONFIG.defaultCategory;
  }

  function hasHighlightApi() {
    return typeof CSS !== "undefined" && Boolean(CSS.highlights) && typeof Highlight === "function" && typeof document.createRange === "function";
  }

  function detectLightMode() {
    try {
      const root = document.documentElement;
      if (root.classList.contains("light") || root.dataset.theme === "light") return true;
      if (root.classList.contains("dark") || root.dataset.theme === "dark") return false;
      const bg = getComputedStyle(document.body || root).backgroundColor || "";
      const m = bg.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/i);
      if (m) {
        const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
        return lum > 0.55;
      }
    } catch {}
    return false;
  }

  function injectStyles() {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = [
      ".agy-sc-hidden-icon { display: none !important; }",
      ".agy-sc-hidden-text { display: none !important; }",
      ".agy-sc-spin-tint { color: var(--agy-sc-accent) !important; stroke: var(--agy-sc-accent) !important; opacity: 1 !important; }",
      ".agy-sc-spin-tint * { color: var(--agy-sc-accent) !important; stroke: var(--agy-sc-accent) !important; }",
      ".agy-sc-split-label {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 5px;",
      "  min-width: 0;",
      "  pointer-events: none;",
      "}",
      ".agy-sc-verb {",
      "  color: inherit;",
      "  white-space: nowrap;",
      "  flex-shrink: 0;",
      "}",
      ".agy-sc-split-label .agy-sc-role-bright {",
      "  overflow: hidden;",
      "  text-overflow: ellipsis;",
      "  white-space: nowrap;",
      "  min-width: 0;",
      "}",
      ".agy-sc-icon {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  width: 15px;",
      "  height: 15px;",
      "  flex-shrink: 0;",
      "  color: var(--agy-sc-accent);",
      "  filter: drop-shadow(0 0 4px rgba(var(--agy-sc-rgb), 0.42));",
      "  vertical-align: middle;",
      "  pointer-events: none;",
      "}",
      ".agy-sc-icon svg { width: 14px; height: 14px; display: block; }",
      ".agy-sc-badge {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  margin-left: 6px;",
      "  padding: 1px 8px;",
      "  border-radius: 9999px;",
      "  font-size: var(--text-xs, 11px);",
      "  font-weight: var(--font-weight-semibold, 600);",
      "  line-height: 1.45;",
      "  letter-spacing: 0.015em;",
      "  white-space: nowrap;",
      "  flex-shrink: 0;",
      "  color: var(--agy-sc-accent);",
      "  border: 1px solid rgba(var(--agy-sc-rgb), 0.56);",
      "  background: rgba(var(--agy-sc-rgb), 0.09);",
      "  text-shadow: 0 0 10px rgba(var(--agy-sc-rgb), 0.32);",
      "  box-shadow: 0 0 10px rgba(var(--agy-sc-rgb), 0.24), inset 0 0 6px rgba(var(--agy-sc-rgb), 0.1);",
      "  transition: background 150ms ease, box-shadow 150ms ease;",
      "  pointer-events: none;",
      "}",
      "[" + ROW_ATTR + "]:hover .agy-sc-badge {",
      "  background: rgba(var(--agy-sc-rgb), 0.16);",
      "  box-shadow: 0 0 12px rgba(var(--agy-sc-rgb), 0.32), inset 0 0 7px rgba(var(--agy-sc-rgb), 0.14);",
      "}",
      "[" + ROW_ATTR + "] .agy-sc-role-bright,",
      "[" + ROW_ATTR + "].agy-sc-role-bright,",
      "[" + ROW_ATTR + "] .agy-sc-role-bright *:not([" + MARK_ATTR + "]) {",
      "  color: var(--agy-sc-role-fg) !important;",
      "  font-weight: inherit !important;",
      "}",
      ".agy-sc-msg-type {",
      "  color: var(--agy-sc-accent) !important;",
      "  font-weight: 500 !important;",
      "}",
    ].join("\\n");
  }

  let lastHighlightTheme = null;
  function ensureHighlightStyles(light) {
    if (!hasHighlightApi()) return;
    if (lastHighlightTheme === light && document.getElementById(HL_STYLE_ID)) return;
    lastHighlightTheme = light;
    let hlStyle = document.getElementById(HL_STYLE_ID);
    if (!hlStyle) {
      hlStyle = document.createElement("style");
      hlStyle.id = HL_STYLE_ID;
      (document.head || document.documentElement).appendChild(hlStyle);
    }
    const rules = [];
    for (const cat of ALL_MSG_CATS) {
      const color = light ? cat.colorLight : cat.colorDark;
      rules.push("::highlight(" + HL_PREFIX + cat.id + ") { color: " + color + "; }");
    }
    const css = rules.join("\\n");
    if (hlStyle.textContent !== css) hlStyle.textContent = css;
  }

  function clearMessageHighlights() {
    if (hasHighlightApi()) {
      for (const cat of ALL_MSG_CATS) {
        try { CSS.highlights.delete(HL_PREFIX + cat.id); } catch {}
      }
    }
    for (const el of document.querySelectorAll("[" + MSG_TYPE_ATTR + "], .agy-sc-msg-type")) {
      el.classList.remove("agy-sc-msg-type");
      el.removeAttribute(MSG_TYPE_ATTR);
      if (!el.hasAttribute(ROW_ATTR) && !el.hasAttribute(MSG_TYPE_HL_ATTR)) {
        el.style.removeProperty("--agy-sc-accent");
      }
    }
    for (const el of document.querySelectorAll("[" + MSG_TYPE_HL_ATTR + "]")) {
      el.removeAttribute(MSG_TYPE_HL_ATTR);
      if (!el.hasAttribute(ROW_ATTR)) {
        el.style.removeProperty("--agy-sc-accent");
      }
    }
  }

  // Insert spaces between sibling text nodes so flex-gap layouts like
  // <span>Started</span><svg/><span>Greeting Subagent</span> read as "Started Greeting Subagent".
  function getCleanText(el) {
    const parts = [];
    const walk = node => {
      if (node.nodeType === 3) {
        const v = (node.nodeValue || "").replace(/\\s+/g, " ").trim();
        if (v) parts.push(v);
        return;
      }
      if (node.nodeType !== 1) return;
      if (node.hasAttribute && node.hasAttribute(MARK_ATTR)) return;
      for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
    };
    walk(el);
    return parts.join(" ").replace(/\\s+/g, " ").trim();
  }

  function isExcluded(el) {
    if (!el || el.nodeType !== 1) return true;
    try { return Boolean(el.closest(EXCLUDE_SELECTOR)); } catch { return true; }
  }

  function nonInjectedIndicators(el) {
    const all = el.querySelectorAll(INDICATOR_SELECTOR);
    const list = [];
    for (const node of all) {
      if (node.closest && node.closest("[" + MARK_ATTR + "]")) continue;
      if (node.tagName && node.tagName.toLowerCase() === "svg" && node.closest && node.closest(SPINNER_SELECTOR)) continue;
      list.push(node);
    }
    return list;
  }

  function findStatusIndicator(row) {
    const indicators = nonInjectedIndicators(row);
    for (const node of indicators) {
      if (node.getAttribute && node.getAttribute("data-testid") === "status-loading-spinner") return node;
    }
    for (const node of indicators) {
      if (node.getAttribute && node.getAttribute("data-testid") === "agent-status-done") return node;
    }
    return indicators[0] || null;
  }

  function isSpinnerEl(el) {
    if (!el) return false;
    if (el.getAttribute && el.getAttribute("data-testid") === "status-loading-spinner") return true;
    const cls = typeof el.className === "string"
      ? el.className
      : (el.className && typeof el.className.baseVal === "string" ? el.className.baseVal : "");
    if (/animate-spin|spin|loader/i.test(cls)) return true;
    const parentCls = el.parentElement && typeof el.parentElement.className === "string" ? el.parentElement.className : "";
    return /animate-spin/i.test(parentCls);
  }

  function parseRoleAndHint(raw) {
    const trimmed = (raw || "").trim();
    if (!trimmed) return { role: "", hint: "" };
    const m = trimmed.match(TRAILING_PAREN_RE);
    if (!m) return { role: trimmed, hint: "" };
    const role = trimmed.slice(0, m.index).trim();
    const hint = (m[1] || "").trim();
    return role ? { role, hint } : { role: trimmed, hint: "" };
  }

  function extractRoleAndHintFromAria(ariaLabel) {
    if (typeof ariaLabel !== "string") return { role: "", hint: "" };
    const m = ariaLabel.trim().match(SUBAGENT_ARIA_RE);
    if (!m) return { role: "", hint: "" };
    return parseRoleAndHint(m[1]);
  }

  function extractRoleFromAria(ariaLabel) {
    return extractRoleAndHintFromAria(ariaLabel).role;
  }

  function hasNanoMarker(text) {
    return NANO_RE.test(text || "") || (text || "").includes("\\uD83C\\uDF4C");
  }

  function hasBorderClass(el) {
    if (!el) return false;
    if (el.classList && typeof el.classList.contains === "function" && el.classList.contains("border")) return true;
    const cls = typeof el.className === "string" ? el.className : "";
    return BORDER_CLASS_RE.test(cls);
  }

  function hasNativePillBadge(container, excludeEl) {
    if (!container || container.nodeType !== 1) return false;
    const cls = typeof container.className === "string" ? container.className : "";
    if (IMAGE_GEN_CLASS_RE.test(cls)) return true;
    if (container.querySelector && container.querySelector(IMAGE_GEN_SELECTOR)) return true;
    const pills = container.querySelectorAll ? container.querySelectorAll(".rounded-full") : [];
    for (const el of pills) {
      if (excludeEl && (el === excludeEl || el.contains(excludeEl))) continue;
      if (el.hasAttribute && (el.hasAttribute(MARK_ATTR) || el.hasAttribute("data-agent-state-dot"))) continue;
      if (el.closest && (el.closest("[" + MARK_ATTR + "]") || el.closest(SPINNER_SELECTOR))) continue;
      if (!hasBorderClass(el)) continue;
      const t = getCleanText(el);
      if (t && t.length <= 40) return true;
    }
    return false;
  }

  function isSingleRowNanoBanana(btn) {
    if (hasNanoMarker(btn.getAttribute("aria-label")) || hasNanoMarker(getCleanText(btn))) return true;
    if (hasNativePillBadge(btn, btn)) return true;
    let cur = btn.parentElement;
    for (let depth = 0; depth < 5 && cur && cur !== document.body; depth++, cur = cur.parentElement) {
      if (isExcluded(cur)) break;
      if (cur.querySelector("p, pre, ul, ol, h1, h2, h3, h4, blockquote, textarea")) break;
      const t = getCleanText(cur);
      if (!t || t.length > 180 || BATCH_HEADER_RE.test(t)) break;
      let subBtnCount = 0;
      for (const b of cur.querySelectorAll("[role='button'][aria-label]")) {
        if (extractRoleFromAria(b.getAttribute("aria-label"))) subBtnCount++;
        if (subBtnCount > 1) break;
      }
      if (subBtnCount > 1) break;
      if (START_RE.test(t)) {
        if (hasNanoMarker(t) || hasNativePillBadge(cur, btn)) return true;
        break;
      }
      if (depth <= 2 && t.length <= 120 && (hasNanoMarker(t) || hasNativePillBadge(cur, btn))) {
        return true;
      }
    }
    return false;
  }

  function buildIconNode(cat) {
    const span = document.createElement("span");
    span.setAttribute(MARK_ATTR, "icon");
    span.className = "agy-sc-icon";
    span.setAttribute("aria-hidden", "true");
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    for (const d of cat.iconPaths) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    }
    span.appendChild(svg);
    return span;
  }

  function buildBadgeNode(cat) {
    const span = document.createElement("span");
    span.setAttribute(MARK_ATTR, "badge");
    span.className = "agy-sc-badge";
    span.textContent = cat.label;
    return span;
  }

  function findSingleRowFromIndicator(ind) {
    if (ind.closest && ind.closest(CHILD_EXCLUDE_SELECTOR)) return null;
    let cur = ind.parentElement;
    for (let depth = 0; depth < 5 && cur && cur !== document.body; depth++, cur = cur.parentElement) {
      if (isExcluded(cur)) return null;
      if (cur.matches && cur.matches(CHILD_EXCLUDE_SELECTOR)) return null;
      const tid = cur.getAttribute && cur.getAttribute("data-testid");
      if (tid && TIMELINE_BOUNDARY_IDS.has(tid)) return null;
      if (cur.querySelector("p, pre, ul, ol, h1, h2, h3, h4, blockquote, textarea")) return null;
      if (cur.querySelector && cur.querySelector(TIMELINE_BOUNDARY_SELECTOR)) return null;
      const inds = nonInjectedIndicators(cur);
      if (inds.length === 0 || inds.length > 4) return null;
      const text = getCleanText(cur);
      if (!text || text.length > 140) continue;
      if (BATCH_HEADER_RE.test(text) || BATCH_PREFIX_RE.test(text)) return null;
      if (NON_LAUNCH_ROW_RE.test(text)) return null;
      if (hasNanoMarker(text) || hasNativePillBadge(cur, null)) return null;
      const m = text.match(START_RE);
      if (m) {
        const parsed = parseRoleAndHint(m[1]);
        const role = parsed.role;
        if (role && role.length <= 100 && !/^\\d+\\s+(?:subagents?|\\u4e2a?\\u5b50(?:\\u4ee3\\u7406|\\u667a\\u80fd\\u4f53))\\b/i.test(role)) {
          return { row: cur, origIcon: findStatusIndicator(cur) || inds[0], role, hint: parsed.hint, semantic: false };
        }
      }
    }
    return null;
  }

  function findChildRowFromIndicator(ind, groupRoot, headerEl) {
    if (ind.closest && ind.closest(CHILD_EXCLUDE_SELECTOR)) return null;
    let cur = ind.parentElement;
    for (let depth = 0; depth < 5 && cur && cur !== groupRoot; depth++, cur = cur.parentElement) {
      if (cur === headerEl || cur.contains(headerEl) || headerEl.contains(cur)) return null;
      if (isExcluded(cur)) return null;
      if (cur.matches && cur.matches(CHILD_EXCLUDE_SELECTOR)) return null;
      if (cur.querySelector("p, pre, ul, ol, h1, h2, h3, h4, blockquote, textarea")) return null;
      const inds = nonInjectedIndicators(cur);
      if (inds.length === 0 || inds.length > 3) return null;
      const text = getCleanText(cur);
      if (!text || text.length < 2 || text.length > 100) continue;
      if (BATCH_HEADER_RE.test(text) || IGNORE_CHILD_RE.test(text)) return null;
      if (hasNanoMarker(text) || hasNativePillBadge(cur, null)) return null;
      const parsed = parseRoleAndHint(text);
      if (parsed.role) {
        return { row: cur, origIcon: findStatusIndicator(cur) || inds[0], role: parsed.role, hint: parsed.hint, semantic: false };
      }
    }
    return null;
  }

  function matchesElement(el, selector) {
    if (!el || el.nodeType !== 1) return false;
    try {
      return typeof el.matches === "function" ? el.matches(selector) : Boolean(el.closest(selector) === el);
    } catch {
      return false;
    }
  }

  function hasForeignSiblingStep(groupRoot, headerEl) {
    if (!groupRoot || groupRoot.nodeType !== 1) return true;
    const tid = groupRoot.getAttribute && groupRoot.getAttribute("data-testid");
    if (tid && TIMELINE_BOUNDARY_IDS.has(tid)) return true;
    if (groupRoot.querySelector && groupRoot.querySelector(TIMELINE_BOUNDARY_SELECTOR)) return true;

    let headerBranch = null;
    for (let child = groupRoot.firstChild; child; child = child.nextSibling) {
      if (child.nodeType !== 1) continue;
      if (child === headerEl || (child.contains && child.contains(headerEl))) {
        headerBranch = child;
        break;
      }
    }

    for (let child = groupRoot.firstChild; child; child = child.nextSibling) {
      if (child.nodeType !== 1 || child === headerBranch) continue;
      if (matchesElement(child, TIMELINE_BOUNDARY_SELECTOR)) return true;
      if (child.querySelector && child.querySelector("p, pre, ul, ol, blockquote")) return true;
      const sibText = getCleanText(child);
      if (sibText && (IGNORE_CHILD_RE.test(sibText) || BATCH_HEADER_RE.test(sibText))) return true;
      // Check descendants so wrapper divs combining unrelated steps cannot slip past start/end anchors.
      if (child.querySelectorAll) {
        for (const sub of child.querySelectorAll("div, span, button, a")) {
          if (sub.hasAttribute && sub.hasAttribute(MARK_ATTR)) continue;
          const st = getCleanText(sub);
          if (!st || st.length > 160) continue;
          if (IGNORE_CHILD_RE.test(st) || BATCH_HEADER_RE.test(st)) return true;
        }
      }
    }
    return false;
  }

  function isNodeBefore(a, b, scope) {
    if (!a || !b || a === b) return false;
    if (typeof a.compareDocumentPosition === "function") {
      return Boolean(a.compareDocumentPosition(b) & 4);
    }
    const root = scope || document.body || document.documentElement;
    let found = 0;
    const walk = node => {
      if (found) return;
      if (node === a) { found = 1; return; }
      if (node === b) { found = 2; return; }
      for (let c = node.firstChild; c; c = c.nextSibling) {
        walk(c);
        if (found) return;
      }
    };
    if (root) walk(root);
    return found === 1;
  }

  function findSeparateVerbSpan(row) {
    let verbEl = null;
    for (const el of row.querySelectorAll("span, div, a")) {
      if (el.hasAttribute(MARK_ATTR) || (el.closest && el.closest("[" + MARK_ATTR + "]"))) continue;
      if (el.closest && el.closest(SPINNER_SELECTOR)) continue;
      if (nonInjectedIndicators(el).length > 0) continue;
      const t = getCleanText(el);
      if (t && VERB_ONLY_RE.test(t)) {
        verbEl = el;
      }
    }
    return verbEl;
  }

  function findCombinedLaunchSpan(row, role) {
    if (findSeparateVerbSpan(row)) return null;
    const roleLower = (role || "").replace(/\\s+/g, " ").trim().toLowerCase();
    let matchEl = null;
    let matchVerb = "";
    let matchRole = "";
    for (const el of row.querySelectorAll("span, div, a")) {
      if (el.hasAttribute(MARK_ATTR) || (el.closest && el.closest("[" + MARK_ATTR + "]"))) continue;
      if (el.closest && el.closest(SPINNER_SELECTOR)) continue;
      if (nonInjectedIndicators(el).length > 0) continue;
      const t = getCleanText(el);
      if (!t || t.length > 140) continue;
      const m = t.match(START_PARTS_RE);
      if (!m) continue;
      const parsed = parseRoleAndHint(m[2]);
      if (roleLower && parsed.role.toLowerCase() !== roleLower) continue;
      let hasRoleChild = false;
      if (el.querySelectorAll) {
        for (const sub of el.querySelectorAll("span, div, a, b, strong, em")) {
          const st = getCleanText(sub);
          if (!st) continue;
          if (VERB_ONLY_RE.test(st) || (roleLower && st.toLowerCase() === roleLower)) {
            hasRoleChild = true;
            break;
          }
        }
      }
      if (hasRoleChild) continue;
      matchEl = el;
      matchVerb = m[1];
      matchRole = parsed.role;
    }
    return matchEl ? { el: matchEl, verb: matchVerb, role: matchRole } : null;
  }

  function buildSplitLabelNode(cat, verb, role, spinning) {
    const wrap = document.createElement("span");
    wrap.setAttribute(MARK_ATTR, "split-label");
    wrap.className = "agy-sc-split-label";
    const verbEl = document.createElement("span");
    verbEl.className = "agy-sc-verb";
    verbEl.textContent = verb;
    wrap.appendChild(verbEl);
    if (!spinning) {
      wrap.appendChild(buildIconNode(cat));
    }
    const roleEl = document.createElement("span");
    roleEl.className = "agy-sc-role-bright";
    roleEl.textContent = role;
    wrap.appendChild(roleEl);
    return wrap;
  }

  function findRoleSpan(row, role, semantic) {
    const els = row.querySelectorAll("span, div, a");
    const roleNorm = (role || "").replace(/\\s+/g, " ").trim();
    const roleLower = roleNorm.toLowerCase();
    let exact = null;
    let exactCi = null;
    let partial = null;
    let fallbackTruncate = null;
    let fallbackLongest = null;
    for (const el of els) {
      if (el.hasAttribute(MARK_ATTR) || (el.closest && el.closest("[" + MARK_ATTR + "]"))) continue;
      if (el.closest && el.closest(SPINNER_SELECTOR)) continue;
      if (nonInjectedIndicators(el).length > 0) continue;
      const t = getCleanText(el);
      if (!t) continue;
      if (t === roleNorm) {
        exact = el;
      } else if (roleLower && t.toLowerCase() === roleLower) {
        exactCi = el;
      } else if (roleLower && !VERB_ONLY_RE.test(t) && t.toLowerCase().includes(roleLower)) {
        if (!partial || t.length <= getCleanText(partial).length) {
          partial = el;
        }
      }
      if (semantic && !VERB_ONLY_RE.test(t)) {
        const isTrunc = el.classList && typeof el.classList.contains === "function" && el.classList.contains("truncate");
        if (isTrunc && (!fallbackTruncate || t.length >= getCleanText(fallbackTruncate).length)) {
          fallbackTruncate = el;
        }
        if (!fallbackLongest || t.length >= getCleanText(fallbackLongest).length) {
          fallbackLongest = el;
        }
      }
    }
    return exact || exactCi || partial || (semantic ? (fallbackTruncate || fallbackLongest) : null);
  }

  function applyThemeVars(row, cat, light) {
    row.style.setProperty("--agy-sc-accent", light ? cat.colorLight : cat.colorDark);
    row.style.setProperty("--agy-sc-rgb", light ? cat.rgbLight : cat.rgbDark);
    row.style.setProperty(
      "--agy-sc-role-fg",
      light ? (cat.roleColorLight || cat.colorLight) : (cat.roleColorDark || cat.colorDark),
    );
  }

  function isInsideAnyRow(node, rows) {
    for (const r of rows) {
      if (r === node || (r.contains && r.contains(node))) return true;
    }
    return false;
  }

  function unenhanceRow(row, activeRows) {
    for (const mark of row.querySelectorAll("[" + MARK_ATTR + "]")) {
      if (!isInsideAnyRow(mark, activeRows)) mark.remove();
    }
    for (const cls of ["agy-sc-hidden-icon", "agy-sc-hidden-text", "agy-sc-spin-tint", "agy-sc-role-bright"]) {
      row.classList.remove(cls);
      for (const el of row.querySelectorAll("." + cls)) {
        if (!isInsideAnyRow(el, activeRows)) el.classList.remove(cls);
      }
    }
    row.removeAttribute(ROW_ATTR);
    row.style.removeProperty("--agy-sc-accent");
    row.style.removeProperty("--agy-sc-rgb");
    row.style.removeProperty("--agy-sc-role-fg");
  }

  function enhanceRow(row, origIcon, role, light, options) {
    const opts = options || {};
    const cat = classify(role, opts.hint);
    const spinning = isSpinnerEl(origIcon);
    const verbSpan = findSeparateVerbSpan(row);
    const combinedInfo = !verbSpan ? findCombinedLaunchSpan(row, role) : null;
    const roleSpan = combinedInfo ? null : findRoleSpan(row, role, Boolean(opts.semantic));
    const hasBright = (combinedInfo || roleSpan) ? "B1" : "B0";
    const hasIcon = origIcon ? "I1" : "I0";
    const baseStateKey = cat.id + "|" + (spinning ? "spin" : "done") + "|" + hasIcon + "|" + hasBright + "|" + (light ? "L" : "D");
    const stateKey = combinedInfo
      ? baseStateKey + "|S|" + combinedInfo.verb + "|" + combinedInfo.role
      : baseStateKey;

    applyThemeVars(row, cat, light);

    const domHasBright = row.classList.contains("agy-sc-role-bright") || Boolean(row.querySelector(".agy-sc-role-bright"));
    const domHasBadge = Boolean(row.querySelector("[" + MARK_ATTR + "='badge']"));
    const domHasIcon = Boolean(row.querySelector("[" + MARK_ATTR + "='icon']"));
    const iconOk = spinning ? !domHasIcon : domHasIcon;
    const splitOk = combinedInfo
      ? (combinedInfo.el.classList.contains("agy-sc-hidden-text")
        && Boolean(row.querySelector("[" + MARK_ATTR + "='split-label']"))
        && (!origIcon || (spinning ? origIcon.classList.contains("agy-sc-spin-tint") : origIcon.classList.contains("agy-sc-hidden-icon"))))
      : !row.querySelector("[" + MARK_ATTR + "='split-label']");
    if (row.getAttribute(ROW_ATTR) === stateKey && domHasBadge && domHasBright && iconOk && splitOk) {
      return;
    }

    for (const old of row.querySelectorAll("[" + MARK_ATTR + "]")) {
      old.remove();
    }
    row.classList.remove("agy-sc-hidden-icon", "agy-sc-hidden-text", "agy-sc-spin-tint", "agy-sc-role-bright");
    for (const el of row.querySelectorAll(".agy-sc-hidden-icon, .agy-sc-hidden-text, .agy-sc-spin-tint, .agy-sc-role-bright")) {
      el.classList.remove("agy-sc-hidden-icon", "agy-sc-hidden-text", "agy-sc-spin-tint", "agy-sc-role-bright");
    }

    const badge = buildBadgeNode(cat);

    if (combinedInfo && combinedInfo.el.parentNode) {
      if (spinning && origIcon) {
        origIcon.classList.add("agy-sc-spin-tint");
      } else if (origIcon) {
        origIcon.classList.add("agy-sc-hidden-icon");
      }
      combinedInfo.el.classList.add("agy-sc-hidden-text");
      const splitLabel = buildSplitLabelNode(cat, combinedInfo.verb, combinedInfo.role, spinning);
      combinedInfo.el.parentNode.insertBefore(splitLabel, combinedInfo.el.nextSibling);
      splitLabel.parentNode.insertBefore(badge, splitLabel.nextSibling);
      row.setAttribute(ROW_ATTR, stateKey);
      return;
    }

    const moveIconBeforeRole = !spinning
      && origIcon
      && verbSpan
      && roleSpan
      && verbSpan !== roleSpan
      && roleSpan.parentNode
      && isNodeBefore(origIcon, verbSpan, row);

    if (spinning) {
      origIcon.classList.add("agy-sc-spin-tint");
    } else if (moveIconBeforeRole) {
      origIcon.classList.add("agy-sc-hidden-icon");
      roleSpan.parentNode.insertBefore(buildIconNode(cat), roleSpan);
    } else if (origIcon && origIcon.parentNode) {
      origIcon.classList.add("agy-sc-hidden-icon");
      origIcon.parentNode.insertBefore(buildIconNode(cat), origIcon.nextSibling);
    } else {
      row.insertBefore(buildIconNode(cat), row.firstChild);
    }

    if (roleSpan) {
      roleSpan.classList.add("agy-sc-role-bright");
    } else {
      row.classList.add("agy-sc-role-bright");
    }

    if (roleSpan && roleSpan.parentNode) {
      roleSpan.parentNode.insertBefore(badge, roleSpan.nextSibling);
    } else {
      const lastEl = row.lastElementChild;
      const lastIsChevron = lastEl && !lastEl.hasAttribute(MARK_ATTR) && lastEl.tagName.toLowerCase() === "svg" && lastEl !== origIcon;
      if (lastIsChevron) row.insertBefore(badge, lastEl);
      else row.appendChild(badge);
    }

    row.setAttribute(ROW_ATTR, stateKey);
  }

  function isBlockedBySet(row, set) {
    if (set.has(row)) return true;
    for (const existing of set) {
      if (existing.contains(row) || row.contains(existing)) return true;
    }
    return false;
  }

  function addUniqueRow(seenRows, skippedRows, hit, light) {
    if (!hit || isBlockedBySet(hit.row, seenRows) || isBlockedBySet(hit.row, skippedRows)) return false;
    seenRows.add(hit.row);
    enhanceRow(hit.row, hit.origIcon, hit.role, light, { hint: hit.hint, semantic: hit.semantic });
    return true;
  }

  function scanSemanticButtons(scope, seenRows, skippedRows, light) {
    const buttons = scope.querySelectorAll("[role='button'][aria-label]");
    for (const btn of buttons) {
      if (isExcluded(btn)) continue;
      const parsed = extractRoleAndHintFromAria(btn.getAttribute("aria-label"));
      const role = parsed.role;
      if (!role || role.length > 100) continue;
      if (isSingleRowNanoBanana(btn)) {
        skippedRows.add(btn);
        continue;
      }
      const origIcon = findStatusIndicator(btn);
      addUniqueRow(seenRows, skippedRows, { row: btn, origIcon, role, hint: parsed.hint, semantic: true }, light);
    }
  }

  function scanBatchGroups(scope, seenRows, skippedRows, light) {
    const candidates = scope.querySelectorAll("button, [role='button'], div, span");
    const headers = [];
    for (const el of candidates) {
      if (isExcluded(el)) continue;
      if (el.querySelector("p, pre, ul, ol, blockquote")) continue;
      const text = getCleanText(el);
      if (BATCH_HEADER_RE.test(text)) {
        headers.push(el);
      }
    }
    // Keep only innermost matching header elements.
    const leafHeaders = headers.filter(h => !headers.some(other => other !== h && h.contains(other)));
    let groupCount = 0;

    for (const headerEl of leafHeaders) {
      const headerBtn = headerEl.closest && headerEl.closest("button, [role='button']");
      if (headerBtn && headerBtn.getAttribute && headerBtn.getAttribute("aria-expanded") === "false") {
        continue;
      }
      const details = headerEl.closest && headerEl.closest("details");
      if (details && typeof details.hasAttribute === "function" && !details.hasAttribute("open")) {
        continue;
      }
      // Walk up past nested shimmer-text-* / truncate wrappers to reach the group wrapper,
      // stopping immediately before escaping into a timeline or sibling-step container.
      let groupRoot = headerEl.parentElement;
      for (let up = 0; up < 10 && groupRoot && groupRoot !== scope; up++) {
        if (hasForeignSiblingStep(groupRoot, headerEl)) break;
        const childIndicators = nonInjectedIndicators(groupRoot).filter(el => !headerEl.contains(el));
        if (childIndicators.length > 0 && childIndicators.length <= 40) {
          let foundInGroup = 0;
          for (const ind of childIndicators) {
            if (isExcluded(ind)) continue;
            const hit = findChildRowFromIndicator(ind, groupRoot, headerEl);
            if (addUniqueRow(seenRows, skippedRows, hit, light)) {
              foundInGroup++;
            }
          }
          let alreadyEnhancedInGroup = 0;
          if (foundInGroup === 0) {
            for (const row of seenRows) {
              if (groupRoot.contains(row) && !headerEl.contains(row) && !row.contains(headerEl)) {
                alreadyEnhancedInGroup++;
              }
            }
          }
          if (foundInGroup > 0 || alreadyEnhancedInGroup > 0) {
            groupCount++;
            break;
          }
        }
        groupRoot = groupRoot.parentElement;
      }
    }
    return groupCount;
  }

  function findMessageTypeSpan(container, trimmedType) {
    const targetLower = trimmedType.toLowerCase();
    const wrappedLower = "(" + targetLower + ")";
    let bareMatch = null;
    let wrappedMatch = null;
    for (const el of container.querySelectorAll("span, em, strong, a, b, i")) {
      if (el.hasAttribute(MARK_ATTR) || (el.closest && el.closest("[" + MARK_ATTR + "]"))) continue;
      if (nonInjectedIndicators(el).length > 0) continue;
      const t = getCleanText(el).toLowerCase();
      if (t === targetLower) bareMatch = el;
      else if (t === wrappedLower) wrappedMatch = el;
    }
    return bareMatch ? { el: bareMatch, hasParens: false } : (wrappedMatch ? { el: wrappedMatch, hasParens: true } : null);
  }

  function addTextRangeToBucket(buckets, catId, textNode, start, end) {
    if (!hasHighlightApi() || !textNode || start < 0 || end <= start) return false;
    try {
      const range = document.createRange();
      range.setStart(textNode, start);
      range.setEnd(textNode, end);
      if (!buckets.has(catId)) buckets.set(catId, []);
      buckets.get(catId).push(range);
      return true;
    } catch {
      return false;
    }
  }

  function scanMessageTypeTokens(scopes, light) {
    const buckets = new Map();
    const activeEls = new Set();
    const activeHlEls = new Set();
    const candidates = [];

    for (const scope of scopes) {
      for (const el of scope.querySelectorAll("[data-testid='system-message-row'], button, [role='button'], span, div")) {
        if (isExcluded(el)) continue;
        if (el.closest && el.closest("[" + ROW_ATTR + "]")) continue;
        if (el.querySelector && el.querySelector("p, pre, ul, ol, blockquote, [" + ROW_ATTR + "]")) continue;
        const text = getCleanText(el);
        if (!text || text.length > 220) continue;
        const parsed = text.match(MSG_FROM_RE);
        if (parsed) candidates.push({ el, role: parsed[1].trim(), type: parsed[2].trim() });
      }
    }

    const leafCandidates = candidates.filter(c => !candidates.some(other => other.el !== c.el && c.el.contains(other.el)));
    let count = 0;

    for (const item of leafCandidates) {
      const cat = classifyMsgType(item.role, item.type);
      const accent = light ? cat.colorLight : cat.colorDark;
      const typeSpanInfo = findMessageTypeSpan(item.el, item.type);

      if (typeSpanInfo && !typeSpanInfo.hasParens) {
        const el = typeSpanInfo.el;
        if (el.style.getPropertyValue("--agy-sc-accent") !== accent) el.style.setProperty("--agy-sc-accent", accent);
        if (el.getAttribute(MSG_TYPE_ATTR) !== cat.id) el.setAttribute(MSG_TYPE_ATTR, cat.id);
        if (!el.classList.contains("agy-sc-msg-type")) el.classList.add("agy-sc-msg-type");
        activeEls.add(el);
        count++;
        continue;
      }

      if (typeSpanInfo && typeSpanInfo.hasParens) {
        const el = typeSpanInfo.el;
        const tn = el.childNodes && el.childNodes.length === 1 && el.firstChild.nodeType === 3 ? el.firstChild : null;
        if (tn && hasHighlightApi()) {
          const raw = tn.nodeValue || "";
          const m = raw.match(/^(\\s*\\()([^()]+)(\\)\\s*)$/);
          if (m) {
            const leading = m[2].length - m[2].trimStart().length;
            const start = m[1].length + leading;
            const end = start + m[2].trim().length;
            if (addTextRangeToBucket(buckets, cat.id, tn, start, end)) {
              if (el.style.getPropertyValue("--agy-sc-accent") !== accent) el.style.setProperty("--agy-sc-accent", accent);
              if (el.getAttribute(MSG_TYPE_HL_ATTR) !== cat.id) el.setAttribute(MSG_TYPE_HL_ATTR, cat.id);
              activeHlEls.add(el);
              count++;
              continue;
            }
          }
        }
        if (el.style.getPropertyValue("--agy-sc-accent") !== accent) el.style.setProperty("--agy-sc-accent", accent);
        if (el.getAttribute(MSG_TYPE_ATTR) !== cat.id) el.setAttribute(MSG_TYPE_ATTR, cat.id);
        if (!el.classList.contains("agy-sc-msg-type")) el.classList.add("agy-sc-msg-type");
        activeEls.add(el);
        count++;
        continue;
      }

      // Single text node inside React-managed span (matches live Antigravity DOM):
      // use CSS Custom Highlight API so React text nodes are never split or replaced.
      let matchedTextNode = null;
      for (let node = item.el.firstChild; node; node = node.nextSibling) {
        if (node.nodeType === 3 && MSG_FROM_NODE_RE.test(node.nodeValue || "")) {
          matchedTextNode = node;
          break;
        }
      }
      if (matchedTextNode) {
        const raw = matchedTextNode.nodeValue || "";
        const m = raw.match(MSG_FROM_NODE_RE);
        if (m) {
          const leading = m[4].length - m[4].trimStart().length;
          const start = m[1].length + m[2].length + m[3].length + leading;
          const end = start + m[4].trim().length;
          if (addTextRangeToBucket(buckets, cat.id, matchedTextNode, start, end)) {
            if (item.el.style.getPropertyValue("--agy-sc-accent") !== accent) item.el.style.setProperty("--agy-sc-accent", accent);
            if (item.el.getAttribute(MSG_TYPE_HL_ATTR) !== cat.id) item.el.setAttribute(MSG_TYPE_HL_ATTR, cat.id);
            activeHlEls.add(item.el);
            count++;
          }
        }
      }
    }

    for (const old of document.querySelectorAll("[" + MSG_TYPE_ATTR + "], .agy-sc-msg-type")) {
      if (!activeEls.has(old)) {
        old.classList.remove("agy-sc-msg-type");
        old.removeAttribute(MSG_TYPE_ATTR);
        if (!activeHlEls.has(old) && !old.hasAttribute(ROW_ATTR)) {
          old.style.removeProperty("--agy-sc-accent");
        }
      }
    }
    for (const old of document.querySelectorAll("[" + MSG_TYPE_HL_ATTR + "]")) {
      if (!activeHlEls.has(old)) {
        old.removeAttribute(MSG_TYPE_HL_ATTR);
        if (!activeEls.has(old) && !old.hasAttribute(ROW_ATTR)) {
          old.style.removeProperty("--agy-sc-accent");
        }
      }
    }

    if (hasHighlightApi()) {
      ensureHighlightStyles(light);
      for (const cat of ALL_MSG_CATS) {
        const key = HL_PREFIX + cat.id;
        const ranges = buckets.get(cat.id);
        if (ranges && ranges.length > 0) {
          try { CSS.highlights.set(key, new Highlight(...ranges)); } catch {}
        } else {
          try { CSS.highlights.delete(key); } catch {}
        }
      }
    }

    return count;
  }

  let rafId = 0;
  let scanning = false;
  let lastStats = { version: CONFIG.version, enhancedCount: 0, batchGroups: 0, messageTypeCount: 0 };

  function scan() {
    rafId = 0;
    if (scanning) return;
    scanning = true;
    try {
      const light = detectLightMode();
      const roots = document.querySelectorAll('[data-testid="conversation-view"], [data-testid="subagent-tab-conversation"]');
      const scopes = roots.length > 0 ? Array.from(roots) : [document.body].filter(Boolean);
      const seenRows = new Set();
      const skippedRows = new Set();
      let batchGroups = 0;

      for (const scope of scopes) {
        scanSemanticButtons(scope, seenRows, skippedRows, light);
        batchGroups += scanBatchGroups(scope, seenRows, skippedRows, light);

        const indicators = nonInjectedIndicators(scope);
        for (const ind of indicators) {
          if (isExcluded(ind)) continue;
          const hit = findSingleRowFromIndicator(ind);
          addUniqueRow(seenRows, skippedRows, hit, light);
        }
      }

      for (const existing of document.querySelectorAll("[" + ROW_ATTR + "]")) {
        if (!seenRows.has(existing)) {
          unenhanceRow(existing, seenRows);
        }
      }

      const messageTypeCount = scanMessageTypeTokens(scopes, light);

      lastStats = { version: CONFIG.version, enhancedCount: seenRows.size, batchGroups, messageTypeCount };
    } finally {
      scanning = false;
    }
  }

  function scheduleScan() {
    if (rafId) return;
    rafId = requestAnimationFrame(scan);
  }

  injectStyles();
  scan();

  const domObserver = new MutationObserver(mutations => {
    if (scanning) return;
    for (const m of mutations) {
      if (m.target && m.target.nodeType === 1) {
        if (m.target.id === STYLE_ID || m.target.id === HL_STYLE_ID) continue;
        if (m.target.closest && m.target.closest("[" + MARK_ATTR + "]")) continue;
      }
      scheduleScan();
      return;
    }
  });
  if (document.body) {
    domObserver.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "aria-label", "data-testid"] });
  }

  const themeObserver = new MutationObserver(scheduleScan);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });

  const intervalId = setInterval(scheduleScan, 2500);

  function cleanup() {
    if (rafId) cancelAnimationFrame(rafId);
    clearInterval(intervalId);
    domObserver.disconnect();
    themeObserver.disconnect();
    for (const node of document.querySelectorAll("[" + MARK_ATTR + "]")) node.remove();
    for (const el of document.querySelectorAll(".agy-sc-hidden-icon")) el.classList.remove("agy-sc-hidden-icon");
    for (const el of document.querySelectorAll(".agy-sc-hidden-text")) el.classList.remove("agy-sc-hidden-text");
    for (const el of document.querySelectorAll(".agy-sc-spin-tint")) el.classList.remove("agy-sc-spin-tint");
    for (const el of document.querySelectorAll(".agy-sc-role-bright")) el.classList.remove("agy-sc-role-bright");
    for (const row of document.querySelectorAll("[" + ROW_ATTR + "]")) {
      row.removeAttribute(ROW_ATTR);
      row.style.removeProperty("--agy-sc-accent");
      row.style.removeProperty("--agy-sc-rgb");
      row.style.removeProperty("--agy-sc-role-fg");
    }
    clearMessageHighlights();
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
    const hlStyle = document.getElementById(HL_STYLE_ID);
    if (hlStyle) hlStyle.remove();
    if (window.${MOUNT_GLOBAL} && window.${MOUNT_GLOBAL}.version === CONFIG.version) {
      delete window.${MOUNT_GLOBAL};
    }
  }

  window.${MOUNT_GLOBAL} = {
    version: CONFIG.version,
    scan,
    cleanup,
    stats: () => ({ ...lastStats }),
  };
  return "mounted";
})();`;
}
