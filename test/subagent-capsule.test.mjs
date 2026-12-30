import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  classifyMessageType,
  classifyRole,
  DEFAULT_CATEGORY,
  extractRoleName,
  isBatchGroupHeader,
  isNanoBananaText,
  MESSAGE_BANANA_CATEGORY,
  parseMessageFrom,
  PLUGIN_VERSION,
  serializeRulesForBrowser,
} from '../sidecars/agy_subagent_capsule/rules.mjs';
import {
  buildProbeExpression,
  buildRendererScript,
} from '../sidecars/agy_subagent_capsule/renderer.mjs';
import {
  filterChatPages,
  readDevToolsPort,
  syncOnce,
} from '../sidecars/agy_subagent_capsule/server.mjs';

test('extractRoleName parses English and Chinese Started rows cleanly and skips batch headers', () => {
  assert.equal(extractRoleName('Started Docs Norm Editor'), 'Docs Norm Editor');
  assert.equal(extractRoleName('Started Greeting Subagent'), 'Greeting Subagent');
  assert.equal(extractRoleName('Starting Codebase Researcher'), 'Codebase Researcher');
  assert.equal(extractRoleName('Started Docs Norm Editor (worker)'), 'Docs Norm Editor');
  assert.equal(extractRoleName('Started Research Greeting Agent (research)'), 'Research Greeting Agent');
  assert.equal(extractRoleName('已启动 Research Greeting Agent（research）'), 'Research Greeting Agent');
  assert.equal(extractRoleName('已启动 Alpha Helper（self）'), 'Alpha Helper');
  assert.equal(extractRoleName('已启动 架构规划助手'), '架构规划助手');
  assert.equal(extractRoleName('Started 4 subagents'), '');
  assert.equal(isBatchGroupHeader('Started 4 subagents'), true);
  assert.equal(isBatchGroupHeader('已启动 4 个子智能体'), true);
  assert.equal(isBatchGroupHeader('Started Greeting Subagent'), false);
  assert.equal(extractRoleName('Message from Docs Norm Editor (worker)'), '');
  assert.equal(extractRoleName('Random chat text'), '');
});

test('isNanoBananaText skips Nano Banana, Neon Banana, and banana emoji rows', () => {
  assert.equal(isNanoBananaText('Started Chibi Pet Art Refiner Nano Banana'), true);
  assert.equal(isNanoBananaText('Started Chibi Pet Art Refiner Neon Banana'), true);
  assert.equal(isNanoBananaText('Started Chibi Pet Art Refiner neonbanana'), true);
  assert.equal(isNanoBananaText('Started \u{1F34C} Chibi Pet Art Refiner'), true);
  assert.equal(isNanoBananaText('Started Docs Norm Editor'), false);
});

test('classifyRole maps roles to expected categories and falls back cleanly', () => {
  assert.equal(PLUGIN_VERSION, '1.0.0');
  const serialized = serializeRulesForBrowser();
  const allCategories = [...serialized.categories, serialized.defaultCategory];
  for (const cat of allCategories) {
    assert.match(cat.roleColorDark, /^#[0-9a-f]{6}$/i);
    assert.match(cat.roleColorLight, /^#[0-9a-f]{6}$/i);
    assert.notEqual(cat.roleColorDark.toLowerCase(), cat.colorDark.toLowerCase());
    assert.notEqual(cat.roleColorLight.toLowerCase(), cat.colorLight.toLowerCase());
  }
  assert.equal(classifyRole('Docs Norm Editor').id, 'editor');
  assert.equal(classifyRole('Conventions & Rules Auditor').id, 'verify');
  assert.equal(classifyRole('Codebase Researcher').id, 'research');
  assert.equal(classifyRole('Batch DOM Researcher').id, 'research');
  assert.equal(classifyRole('Research Greeter').id, 'research');
  assert.equal(classifyRole('Banter Plugin Analyst').id, 'research');
  assert.equal(classifyRole('Database Debugger').id, 'verify');
  assert.equal(classifyRole('Playwright Browser Runner').id, 'browser');
  assert.equal(classifyRole('Browser Greeter').id, 'browser');
  assert.equal(classifyRole('Release Architect').id, 'planner');
  assert.equal(classifyRole('前端文档编辑').id, 'editor');
  assert.equal(classifyRole('Self Greeter').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyRole('Greeting Subagent').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyRole('Mystery Helper').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyRole('').id, DEFAULT_CATEGORY.id);
  // Word boundaries prevent short-token false positives.
  assert.equal(classifyRole('Prefix Helper').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyRole('Device Greeter').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyRole('Doctor Greeter').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyRole('Qantas Greeter').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyRole('Bug Fix Greeter').id, 'editor');
  assert.equal(classifyRole('QA Greeter').id, 'verify');
  assert.equal(classifyRole('Dev Greeter').id, 'editor');
  assert.equal(classifyRole('Doc Greeter').id, 'editor');
});

test('parseMessageFrom and classifyMessageType resolve completion message type colors cleanly', () => {
  assert.deepEqual(parseMessageFrom('Message from Batch DOM Researcher (self)'), {
    role: 'Batch DOM Researcher',
    type: 'self',
  });
  assert.deepEqual(parseMessageFrom('Message from Image Generator Fareweller (image-generator)'), {
    role: 'Image Generator Fareweller',
    type: 'image-generator',
  });
  assert.equal(parseMessageFrom('来自 Browser Fareweller 的消息'), null);
  assert.equal(parseMessageFrom('Started Batch DOM Researcher'), null);

  assert.equal(classifyMessageType('Image Generator Fareweller', 'image-generator').colorDark, '#facc15');
  assert.equal(classifyMessageType('Image Generator Fareweller', 'image-generator').colorLight, '#b45309');
  assert.equal(classifyMessageType('Art Helper', 'nano-banana').id, MESSAGE_BANANA_CATEGORY.id);
  assert.equal(classifyMessageType('Art Helper', 'neon-banana').id, MESSAGE_BANANA_CATEGORY.id);
  assert.equal(classifyMessageType('Mystery Helper', 'browser').colorDark, '#ffd27a');
  assert.equal(classifyMessageType('Mystery Helper', 'research').colorDark, '#6ee7f7');
  assert.equal(classifyMessageType('Batch DOM Researcher', 'self').colorDark, '#6ee7f7');
  assert.equal(classifyMessageType('Capsule Patch Editor', 'self').colorDark, '#a78bfa');
  assert.equal(classifyMessageType('Capsule Patch Editor', 'worker').colorDark, '#a78bfa');
  assert.equal(classifyMessageType('Mystery Helper', 'self').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyMessageType('Mystery Helper', 'worker').id, DEFAULT_CATEGORY.id);
  assert.equal(classifyMessageType('Mystery Helper', 'verify').id, 'verify');
});

test('buildRendererScript and buildProbeExpression produce syntactically valid JS', () => {
  const probe = buildProbeExpression(PLUGIN_VERSION);
  const script = buildRendererScript(serializeRulesForBrowser());
  assert.doesNotThrow(() => new Function(probe));
  assert.doesNotThrow(() => new Function(script));
  assert.match(script, /__AGY_SUBAGENT_CAPSULE__/);
  assert.match(script, /agy-sc-badge/);
  assert.match(script, /\(\?:nano\|neon\)\\s\*banana/i);
  assert.match(script, /color:\s*var\(--agy-sc-role-fg\)\s*!important;/);
  assert.match(script, /font-weight:\s*inherit\s*!important;/);
  assert.match(script, /padding:\s*1px 8px;/);
  assert.match(script, /font-size:\s*var\(--text-xs,\s*11px\);/);
  assert.match(script, /font-weight:\s*var\(--font-weight-semibold,\s*600\);/);
  assert.match(script, /letter-spacing:\s*0\.015em;/);
  assert.match(script, /border:\s*1px solid rgba\(var\(--agy-sc-rgb\),\s*0\.56\);/);
  assert.match(script, /background:\s*rgba\(var\(--agy-sc-rgb\),\s*0\.09\);/);
  assert.match(script, /agy-sc-role-bright \*:not/);
});

test('readDevToolsPort reads valid port and rejects invalid files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-sc-test-'));
  try {
    const validFile = join(dir, 'DevToolsActivePort');
    writeFileSync(validFile, '9222\n/devtools/browser/abc\n', 'utf8');
    assert.equal(readDevToolsPort(validFile), 9222);

    const badFile = join(dir, 'BadPort');
    writeFileSync(badFile, 'not-a-port\n', 'utf8');
    assert.equal(readDevToolsPort(badFile), null);

    assert.equal(readDevToolsPort(join(dir, 'Missing')), null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('filterChatPages strictly enforces loopback page origin and expected WS origin', () => {
  const targets = [
    {
      id: 'ok-1',
      type: 'page',
      url: 'http://127.0.0.1:9425/#t=1',
      webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/ok-1',
    },
    {
      id: 'bad-host',
      type: 'page',
      url: 'https://example.com/',
      webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/bad-host',
    },
    {
      id: 'bad-ws-port',
      type: 'page',
      url: 'http://127.0.0.1:9425/',
      webSocketDebuggerUrl: 'ws://127.0.0.1:9999/devtools/page/bad-ws-port',
    },
    {
      id: 'worker',
      type: 'service_worker',
      url: 'http://127.0.0.1:9425/sw.js',
      webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/worker',
    },
  ];
  const filtered = filterChatPages(targets, 9222);
  assert.deepEqual(filtered.map(t => t.id), ['ok-1']);
});

test('syncOnce mounts ready and upgrade pages while skipping mounted pages', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-sc-sync-'));
  try {
    const portFile = join(dir, 'DevToolsActivePort');
    writeFileSync(portFile, '9222\n/devtools/browser/abc\n', 'utf8');

    const mockFetch = async () => ({
      ok: true,
      json: async () => ([
        { id: 'p1', type: 'page', url: 'http://127.0.0.1:9425/', webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/p1' },
        { id: 'p2', type: 'page', url: 'http://localhost:9425/', webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/p2' },
        { id: 'p3', type: 'page', url: 'http://127.0.0.1:9425/', webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/p3' },
      ]),
    });

    const evalCalls = [];
    const mockEvaluate = async (wsUrl, expr) => {
      evalCalls.push({ wsUrl, isProbe: expr === 'PROBE' });
      if (expr === 'PROBE') {
        if (wsUrl.endsWith('/p1')) return 'ready';
        if (wsUrl.endsWith('/p2')) return 'upgrade';
        return 'mounted';
      }
      return 'mounted';
    };

    const result = await syncOnce({
      portFile,
      probe: 'PROBE',
      script: 'SCRIPT',
      fetchImpl: mockFetch,
      evaluate: mockEvaluate,
    });

    assert.deepEqual(result, { status: 'ok', mounted: 2, skipped: 1, pages: 3 });
    assert.equal(evalCalls.length, 5);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

function createMiniDom() {
  class MiniClassList {
    constructor(el) {
      this._el = el;
    }
    _items() {
      const raw = this._el._attrs.get('class') || '';
      return raw.split(/\s+/).filter(Boolean);
    }
    _save(items) {
      this._el._attrs.set('class', items.join(' '));
    }
    contains(cls) {
      return this._items().includes(cls);
    }
    add(...classes) {
      const set = new Set(this._items());
      for (const c of classes) if (c) set.add(c);
      this._save(Array.from(set));
    }
    remove(...classes) {
      const drop = new Set(classes);
      this._save(this._items().filter(c => !drop.has(c)));
    }
  }

  class MiniStyle {
    constructor() {
      this._map = new Map();
    }
    setProperty(k, v) {
      this._map.set(k, String(v));
    }
    getPropertyValue(k) {
      return this._map.get(k) || '';
    }
    removeProperty(k) {
      this._map.delete(k);
    }
  }

  function matchSingleSelector(el, rawSel) {
    const sel = rawSel.trim();
    if (!sel || el.nodeType !== 1) return false;
    // Handle chained tag/class/attr tokens without combinators.
    let rest = sel;
    const tagMatch = rest.match(/^[a-zA-Z][a-zA-Z0-9-]*/);
    if (tagMatch) {
      if (el.tagName.toLowerCase() !== tagMatch[0].toLowerCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    while (rest.length > 0) {
      const clsMatch = rest.match(/^\.([a-zA-Z0-9_-]+)/);
      if (clsMatch) {
        if (!el.classList.contains(clsMatch[1])) return false;
        rest = rest.slice(clsMatch[0].length);
        continue;
      }
      const attrMatch = rest.match(/^\[([a-zA-Z0-9_-]+)(?:(=|\^=)(?:'([^']*)'|"([^"]*)"|([^\]]*)))?\]/);
      if (attrMatch) {
        const [, name, op, sq, dq, bare] = attrMatch;
        if (!el.hasAttribute(name)) return false;
        if (op) {
          const expected = sq ?? dq ?? bare ?? '';
          const actual = el.getAttribute(name) || '';
          if (op === '=' && actual !== expected) return false;
          if (op === '^=' && !actual.startsWith(expected)) return false;
        }
        rest = rest.slice(attrMatch[0].length);
        continue;
      }
      return false;
    }
    return true;
  }

  function matchesSelectorList(el, selectorList) {
    return selectorList.split(',').some(part => matchSingleSelector(el, part));
  }

  class MiniNode {
    constructor(nodeType) {
      this.nodeType = nodeType;
      this.parentNode = null;
      this.childNodes = [];
    }
    get parentElement() {
      return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
    }
    get firstChild() {
      return this.childNodes[0] || null;
    }
    get nextSibling() {
      if (!this.parentNode) return null;
      const idx = this.parentNode.childNodes.indexOf(this);
      return idx >= 0 ? (this.parentNode.childNodes[idx + 1] || null) : null;
    }
    appendChild(child) {
      if (child.parentNode) child.remove();
      child.parentNode = this;
      this.childNodes.push(child);
      return child;
    }
    insertBefore(newNode, refNode) {
      if (!refNode) return this.appendChild(newNode);
      if (newNode.parentNode) newNode.remove();
      const idx = this.childNodes.indexOf(refNode);
      if (idx === -1) return this.appendChild(newNode);
      newNode.parentNode = this;
      this.childNodes.splice(idx, 0, newNode);
      return newNode;
    }
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.childNodes.indexOf(this);
      if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
      this.parentNode = null;
    }
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }
  }

  class MiniText extends MiniNode {
    constructor(value) {
      super(3);
      this.nodeValue = String(value);
    }
  }

  class MiniRange {
    constructor() {
      this.startContainer = null;
      this.startOffset = 0;
      this.endContainer = null;
      this.endOffset = 0;
    }
    setStart(node, offset) {
      this.startContainer = node;
      this.startOffset = offset;
    }
    setEnd(node, offset) {
      this.endContainer = node;
      this.endOffset = offset;
    }
    toString() {
      if (this.startContainer && this.startContainer === this.endContainer && this.startContainer.nodeType === 3) {
        return this.startContainer.nodeValue.slice(this.startOffset, this.endOffset);
      }
      return '';
    }
  }

  class MiniHighlight {
    constructor(...ranges) {
      this.ranges = ranges;
    }
  }

  class MiniElement extends MiniNode {
    constructor(tagName, attrs = {}) {
      super(1);
      this.tagName = tagName.toUpperCase();
      this._attrs = new Map();
      this.style = new MiniStyle();
      this.dataset = {};
      this.classList = new MiniClassList(this);
      this.textContentCache = null;
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) this.setAttribute(k, v);
      }
    }
    get id() {
      return this.getAttribute('id') || '';
    }
    set id(v) {
      this.setAttribute('id', v);
    }
    get className() {
      return this.getAttribute('class') || '';
    }
    set className(v) {
      this.setAttribute('class', v);
    }
    get children() {
      return this.childNodes.filter(n => n.nodeType === 1);
    }
    get lastElementChild() {
      const ch = this.children;
      return ch[ch.length - 1] || null;
    }
    get textContent() {
      let out = '';
      for (const c of this.childNodes) {
        out += c.nodeType === 3 ? c.nodeValue : c.textContent;
      }
      return out;
    }
    set textContent(v) {
      this.childNodes = [];
      if (v !== '' && v !== null && v !== undefined) {
        this.appendChild(new MiniText(String(v)));
      }
    }
    setAttribute(k, v) {
      this._attrs.set(k, String(v));
    }
    getAttribute(k) {
      return this._attrs.has(k) ? this._attrs.get(k) : null;
    }
    hasAttribute(k) {
      return this._attrs.has(k);
    }
    removeAttribute(k) {
      this._attrs.delete(k);
    }
    matches(selectorList) {
      return matchesSelectorList(this, selectorList);
    }
    closest(selectorList) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (matchesSelectorList(cur, selectorList)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelectorAll(selectorList) {
      const out = [];
      const walk = node => {
        for (const c of node.childNodes) {
          if (c.nodeType !== 1) continue;
          if (matchesSelectorList(c, selectorList)) out.push(c);
          walk(c);
        }
      };
      walk(this);
      return out;
    }
    querySelector(selectorList) {
      return this.querySelectorAll(selectorList)[0] || null;
    }
  }

  function h(tag, attrs = {}, ...kids) {
    const el = new MiniElement(tag, attrs);
    for (const k of kids) {
      if (k === null || k === undefined) continue;
      el.appendChild(typeof k === 'string' ? new MiniText(k) : k);
    }
    return el;
  }

  const head = new MiniElement('head');
  const body = new MiniElement('body');
  const html = new MiniElement('html', { class: 'dark' });
  html.appendChild(head);
  html.appendChild(body);

  const document = {
    documentElement: html,
    head,
    body,
    createElement: tag => new MiniElement(tag),
    createElementNS: (_ns, tag) => new MiniElement(tag),
    getElementById: id => {
      const walk = node => {
        for (const c of node.childNodes) {
          if (c.nodeType !== 1) continue;
          if (c.id === id) return c;
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(html);
    },
    createRange: () => new MiniRange(),
    querySelectorAll: sel => html.querySelectorAll(sel),
    querySelector: sel => html.querySelector(sel),
  };

  const CSS = {
    highlights: new Map(),
  };

  class NoopObserver {
    observe() {}
    disconnect() {}
  }

  const window = {
    top: null,
    location: { hostname: '127.0.0.1' },
    document,
    MutationObserver: NoopObserver,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    getComputedStyle: () => ({ backgroundColor: 'rgb(20, 20, 24)' }),
  };
  window.top = window;

  return { h, window, document, body, CSS, Highlight: MiniHighlight };
}

test('renderer enhances semantic running spinner rows, deep batch groups, and skips Nano Banana and prose', () => {
  const { h, window, document, body, CSS, Highlight } = createMiniDom();

  // (a) Single row with semantic button and running status-loading-spinner
  const spinner = h(
    'span',
    { 'data-testid': 'status-loading-spinner', class: 'grid opacity-70' },
    h('span', { class: 'rounded-full bg-current' }),
    h('span', { class: 'rounded-full bg-current' }),
    h('span', { class: 'rounded-full bg-current' }),
    h('span', { class: 'rounded-full bg-current' }),
  );
  const runningRoleSpan = h('span', { class: 'truncate text-muted-foreground' }, 'Batch DOM Researcher');
  const runningBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Batch DOM Researcher' },
    spinner,
    runningRoleSpan,
  );
  const singleRunningRow = h('div', { class: 'flex' }, h('span', {}, 'Started'), runningBtn);

  // (b) Expanded "Started 2 subagents" group wrapped in 7 nested shimmer-text-* spans + header chevron SVG + 2 child rows WITHOUT aria-label (fallback path)
  const headerChevron = h('svg', { class: 'chevron' });
  const headerLeaf = h('span', {}, 'Started 2 subagents');
  let wrappedHeader = headerLeaf;
  for (let i = 7; i >= 1; i--) {
    wrappedHeader = h('span', { class: `shimmer-text-${i}` }, wrappedHeader);
  }
  const headerRow = h('div', { class: 'header-row' }, wrappedHeader, headerChevron);
  const child1Svg = h('svg', { 'data-testid': 'agent-status-done' });
  const child1Span = h('span', {}, 'Self Greeter');
  const child1Row = h('div', { class: 'child-row' }, child1Svg, child1Span);
  const child2Svg = h('svg', { 'data-testid': 'agent-status-done' });
  const child2Span = h('span', {}, 'Research Greeter');
  const child2Row = h('div', { class: 'child-row' }, child2Svg, child2Span);
  const batchGroup = h('div', { class: 'batch-group' }, headerRow, h('div', { class: 'child-list' }, child1Row, child2Row));

  // (c) Nano Banana row (should be skipped completely)
  const nanoBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Chibi Pet Art Refiner' },
    h('svg', { 'data-testid': 'agent-status-done' }),
    h('span', {}, 'Chibi Pet Art Refiner'),
  );
  const nanoRow = h('div', { class: 'flex' }, h('span', {}, 'Started'), nanoBtn, h('span', {}, 'Nano Banana'));

  // (c2) Neon Banana row with banana SVG and native pill badge (should be skipped completely)
  const neonIcon = h('svg', { class: 'image-gen-mascot' });
  const neonBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Chibi Pet Art Refiner' },
    neonIcon,
    h('span', {}, 'Chibi Pet Art Refiner'),
  );
  const neonRow = h(
    'div',
    { class: 'flex' },
    h('span', {}, 'Started'),
    neonBtn,
    h('span', { class: 'image-gen-pair-pill rounded-full border' }, 'Neon Banana'),
  );

  // (c3) Future native pill badge row without banana text (should be skipped completely)
  const nativePillIcon = h('svg', { 'data-testid': 'agent-status-done' });
  const nativePillBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Future Special Agent' },
    nativePillIcon,
    h('span', {}, 'Future Special Agent'),
  );
  const nativePillRow = h(
    'div',
    { class: 'flex' },
    h('span', {}, 'Started'),
    nativePillBtn,
    h('span', { class: 'rounded-full border border-amber-400 px-2' }, 'Official'),
  );

  // (d) Inline semantic button inside .prose (should be skipped completely)
  const proseBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Greeting Subagent' },
    h('svg', { 'data-testid': 'agent-status-done' }),
    h('span', {}, 'Greeting Subagent'),
  );
  const proseBlock = h('div', { class: 'prose' }, proseBtn);

  // (e) Single row with combined Chinese verb + role text ("已启动 Browser Greeter")
  const zhDoneSvg = h('svg', { 'data-testid': 'agent-status-done' });
  const zhSpan = h('span', { class: 'text-muted-foreground' }, '已启动 Browser Greeter');
  const zhRow = h('div', { class: 'flex' }, zhDoneSvg, zhSpan);

  // (f) Single row with separate Started verb span and stale outer enhancement attribute
  const verifyDoneSvg = h('svg', { 'data-testid': 'agent-status-done' });
  const startedVerb = h('span', { class: 'text-muted-foreground' }, 'Started');
  const verifyRoleSpan = h('span', { class: 'text-muted-foreground' }, 'Conventions & Rules Auditor');
  const verifyBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Conventions & Rules Auditor' },
    verifyDoneSvg,
    verifyRoleSpan,
  );
  const verifyOuterRow = h(
    'div',
    { class: 'flex', 'data-agy-sc-enhanced': 'research|done|I1|B1|D' },
    startedVerb,
    verifyBtn,
  );

  const conv = h('div', { 'data-testid': 'conversation-view' }, singleRunningRow, batchGroup, nanoRow, neonRow, nativePillRow, proseBlock, zhRow, verifyOuterRow);
  body.appendChild(conv);

  // Simulate an installed v1.0.2 instance that wrongly enhanced the Neon Banana row
  neonIcon.classList.add('agy-sc-hidden-icon');
  neonBtn.setAttribute('data-agy-sc-enhanced', 'subagent|done|I1|B1|D');
  neonBtn.style.setProperty('--agy-sc-accent', '#93c5fd');
  neonBtn.style.setProperty('--agy-sc-role-fg', '#eceaf9');
  neonBtn.appendChild(h('span', { 'data-agy-subagent-capsule': 'badge', class: 'agy-sc-badge' }, 'Subagent'));
  window.__AGY_SUBAGENT_CAPSULE__ = {
    version: '1.0.2',
    cleanup() {
      for (const n of document.querySelectorAll('[data-agy-subagent-capsule]')) n.remove();
      for (const el of document.querySelectorAll('.agy-sc-hidden-icon')) el.classList.remove('agy-sc-hidden-icon');
      for (const r of document.querySelectorAll('[data-agy-sc-enhanced]')) {
        r.removeAttribute('data-agy-sc-enhanced');
        r.style.removeProperty('--agy-sc-accent');
        r.style.removeProperty('--agy-sc-role-fg');
      }
    },
  };

  const script = buildRendererScript(serializeRulesForBrowser());
  const mountResult = vm.runInNewContext(script, {
    window,
    document,
    location: window.location,
    MutationObserver: window.MutationObserver,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
    setInterval: window.setInterval,
    clearInterval: window.clearInterval,
    getComputedStyle: window.getComputedStyle,
    CSS,
    Highlight,
  });
  assert.equal(mountResult, 'mounted');

  // Verify (a): running spinner tinted, NO duplicate static icon, badge = Research, accent = #6ee7f7, role-fg = #d2f1f8
  assert.equal(spinner.classList.contains('agy-sc-spin-tint'), true);
  assert.equal(runningBtn.querySelector("[data-agy-subagent-capsule='icon']"), null);
  assert.equal(runningBtn.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Research');
  assert.equal(runningBtn.style.getPropertyValue('--agy-sc-accent'), '#6ee7f7');
  assert.equal(runningBtn.style.getPropertyValue('--agy-sc-role-fg'), '#d2f1f8');
  assert.equal(runningRoleSpan.classList.contains('agy-sc-role-bright'), true);

  // Verify (b): header chevron untouched, BOTH child rows enhanced (Subagent & Research)
  assert.equal(headerChevron.classList.contains('agy-sc-hidden-icon'), false);
  assert.equal(headerChevron.classList.contains('agy-sc-spin-tint'), false);
  assert.equal(headerRow.querySelector("[data-agy-subagent-capsule='badge']"), null);
  assert.equal(child1Row.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Subagent');
  assert.equal(child1Row.style.getPropertyValue('--agy-sc-accent'), '#93c5fd');
  assert.equal(child1Row.style.getPropertyValue('--agy-sc-role-fg'), '#dae8fc');
  assert.equal(child1Span.classList.contains('agy-sc-role-bright'), true);
  assert.equal(child1Svg.classList.contains('agy-sc-hidden-icon'), true);
  assert.equal(child2Row.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Research');
  assert.equal(child2Row.style.getPropertyValue('--agy-sc-accent'), '#6ee7f7');
  assert.equal(child2Row.style.getPropertyValue('--agy-sc-role-fg'), '#d2f1f8');
  assert.equal(child2Span.classList.contains('agy-sc-role-bright'), true);
  assert.equal(child2Svg.classList.contains('agy-sc-hidden-icon'), true);

  // Verify (c): Nano Banana row untouched
  assert.equal(nanoBtn.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(nanoRow.querySelector("[data-agy-subagent-capsule='badge']"), null);

  // Verify (c2): Neon Banana row cleaned up from v1.0.2 and left completely untouched
  assert.equal(neonBtn.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(neonRow.querySelector("[data-agy-subagent-capsule='badge']"), null);
  assert.equal(neonIcon.classList.contains('agy-sc-hidden-icon'), false);

  // Verify (c3): Native pill badge row untouched
  assert.equal(nativePillBtn.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(nativePillRow.querySelector("[data-agy-subagent-capsule='badge']"), null);
  assert.equal(nativePillIcon.classList.contains('agy-sc-hidden-icon'), false);

  // Verify (d): .prose button untouched
  assert.equal(proseBtn.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(proseBlock.querySelector("[data-agy-subagent-capsule='badge']"), null);

  // Verify (e): "已启动 Browser Greeter" uses React-safe split-label with muted verb, Browser icon, bright role, and Browser badge
  assert.equal(zhSpan.classList.contains('agy-sc-hidden-text'), true);
  assert.equal(zhSpan.classList.contains('agy-sc-role-bright'), false);
  const zhSplit = zhRow.querySelector("[data-agy-subagent-capsule='split-label']");
  assert.ok(zhSplit);
  assert.equal(zhSplit.querySelector('.agy-sc-verb')?.textContent, '已启动');
  assert.ok(zhSplit.querySelector("[data-agy-subagent-capsule='icon']"));
  assert.equal(zhSplit.querySelector('.agy-sc-role-bright')?.textContent, 'Browser Greeter');
  assert.equal(zhRow.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Browser');
  assert.equal(zhRow.style.getPropertyValue('--agy-sc-accent'), '#ffd27a');
  assert.equal(zhRow.style.getPropertyValue('--agy-sc-role-fg'), '#f8ecd4');

  // Verify (f): Conventions & Rules Auditor gets Verify accent, Started verb untouched, stale outer attr cleared
  assert.equal(verifyOuterRow.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(startedVerb.classList.contains('agy-sc-role-bright'), false);
  assert.equal(verifyBtn.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Verify');
  assert.equal(verifyBtn.style.getPropertyValue('--agy-sc-accent'), '#7be0b8');
  assert.equal(verifyBtn.style.getPropertyValue('--agy-sc-role-fg'), '#d4f0e4');
  assert.equal(verifyRoleSpan.classList.contains('agy-sc-role-bright'), true);

  // Verify stats count all 5 enhanced rows and match exact [data-agy-sc-enhanced] count (no zombie outer rows)
  const stats = window.__AGY_SUBAGENT_CAPSULE__.stats();
  assert.deepEqual({ ...stats }, { version: '1.0.0', enhancedCount: 5, batchGroups: 1, messageTypeCount: 0 });
  assert.equal(document.querySelectorAll('[data-agy-sc-enhanced]').length, 5);

  // Verify spinner -> done transition swaps tint for category icon cleanly
  spinner.remove();
  const nowDoneSvg = h('svg', { 'data-testid': 'agent-status-done' });
  runningBtn.insertBefore(nowDoneSvg, runningRoleSpan);
  window.__AGY_SUBAGENT_CAPSULE__.scan();
  assert.equal(nowDoneSvg.classList.contains('agy-sc-hidden-icon'), true);
  assert.ok(runningBtn.querySelector("[data-agy-subagent-capsule='icon']"));
  assert.equal(runningBtn.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Research');

  // Verify stale outer wrapper added later is automatically cleaned up on rescan
  verifyOuterRow.setAttribute('data-agy-sc-enhanced', 'subagent|done|I1|B1|D');
  verifyOuterRow.style.setProperty('--agy-sc-accent', '#93c5fd');
  window.__AGY_SUBAGENT_CAPSULE__.scan();
  assert.equal(verifyOuterRow.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(verifyBtn.getAttribute('data-agy-sc-enhanced'), 'verify|done|I1|B1|D');
  assert.equal(document.querySelectorAll('[data-agy-sc-enhanced]').length, 5);
});

test('renderer blocks collapsed batch group leakage and highlights only type tokens on Message from rows', () => {
  const { h, window, document, body, CSS, Highlight } = createMiniDom();

  // Collapsed "Started 2 subagents >" group WITHOUT aria-expanded="false" next to sibling "来自 Browser Fareweller 的消息"
  const collapsedHeader = h('div', { class: 'header-row' }, h('span', {}, 'Started 2 subagents'), h('svg', { class: 'chevron' }));
  const collapsedWrapper = h('div', { class: 'collapsed-batch' }, collapsedHeader);
  const zhMsgIcon = h('svg', { 'data-testid': 'agent-status-done' });
  const zhMsgSpan = h('span', { class: 'truncate text-muted-foreground' }, '来自 Browser Fareweller 的消息');
  const zhMsgRow = h('div', { class: 'msg-step' }, zhMsgIcon, zhMsgSpan);
  const timelineTurn = h('div', { class: 'timeline-turn' }, collapsedWrapper, zhMsgRow);

  // Also test collapsed batch group WITH aria-expanded="false" next to a sibling non-Chinese row
  const ariaCollapsedBtn = h('button', { 'aria-expanded': 'false' }, h('span', {}, 'Started 2 subagents'), h('svg', { class: 'chevron' }));
  const unrelatedSibling = h('div', { class: 'unrelated' }, h('svg', { 'data-testid': 'agent-status-done' }), h('span', {}, 'Browser Fareweller'));
  const ariaTimeline = h('div', { class: 'timeline-turn-2' }, ariaCollapsedBtn, unrelatedSibling);

  // Live-DOM-shaped Message from rows (single plain #text node inside truncate span)
  const makeMsgRow = text => h(
    'div',
    { class: 'w-full my-0.5', 'data-testid': 'system-message-row' },
    h(
      'div',
      { class: 'relative' },
      h(
        'button',
        { class: 'group flex items-center' },
        h('div', { class: 'flex flex-row' }, h('span', { class: 'truncate text-muted-foreground' }, text)),
        h('svg', { class: 'chevron' }),
      ),
    ),
  );
  const msgResearch = makeMsgRow('Message from Research Fareweller (research)');
  const msgDomResearch = makeMsgRow('Message from Batch DOM Researcher (self)');
  const msgPatchEditor = makeMsgRow('Message from Capsule Patch Editor (self)');
  const msgImgGen = makeMsgRow('Message from Image Generator Fareweller (image-generator)');

  // Separate-span Message from row (Path A: <type> in its own <span>)
  const sepTypeSpan = h('span', { class: 'native-type' }, 'image-generator');
  const msgSeparate = h(
    'div',
    { class: 'w-full my-0.5', 'data-testid': 'system-message-row' },
    h('button', {}, h('span', {}, 'Message from Art Helper ('), sepTypeSpan, h('span', {}, ')')),
  );

  // Separate-span Message from row with parens included in the span
  const parenTypeSpan = h('span', { class: 'native-paren-type' }, '(browser)');
  const msgParenSeparate = h(
    'div',
    { class: 'w-full my-0.5', 'data-testid': 'system-message-row' },
    h('button', {}, h('span', {}, 'Message from Web Helper '), parenTypeSpan),
  );

  // Excluded Message from mentions inside .prose and user-message
  const proseMsg = h('div', { class: 'prose' }, h('span', {}, 'Message from Browser Fareweller (browser)'));
  const userMsg = h('div', { 'data-testid': 'user-message' }, h('span', {}, 'Message from Research Helper (research)'));

  const conv = h(
    'div',
    { 'data-testid': 'conversation-view' },
    timelineTurn,
    ariaTimeline,
    msgResearch,
    msgDomResearch,
    msgPatchEditor,
    msgImgGen,
    msgSeparate,
    msgParenSeparate,
    proseMsg,
    userMsg,
  );
  body.appendChild(conv);

  const script = buildRendererScript(serializeRulesForBrowser());
  vm.runInNewContext(script, {
    window,
    document,
    location: window.location,
    MutationObserver: window.MutationObserver,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
    setInterval: window.setInterval,
    clearInterval: window.clearInterval,
    getComputedStyle: window.getComputedStyle,
    CSS,
    Highlight,
  });

  // Zero enhancement / leakage on "来自 Browser Fareweller 的消息" and aria-expanded="false" sibling
  assert.equal(zhMsgRow.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(zhMsgRow.querySelector('[data-agy-subagent-capsule]'), null);
  assert.equal(zhMsgIcon.classList.contains('agy-sc-hidden-icon'), false);
  assert.equal(zhMsgSpan.classList.contains('agy-sc-role-bright'), false);
  assert.equal(zhMsgSpan.classList.contains('agy-sc-msg-type'), false);
  assert.equal(zhMsgSpan.getAttribute('data-agy-sc-msg-type-hl'), null);
  assert.equal(unrelatedSibling.getAttribute('data-agy-sc-enhanced'), null);
  assert.equal(unrelatedSibling.querySelector('[data-agy-subagent-capsule]'), null);

  // Zero icons, badges, or row enhancement on ALL Message from rows
  for (const row of [msgResearch, msgDomResearch, msgPatchEditor, msgImgGen, msgSeparate, msgParenSeparate]) {
    assert.equal(row.querySelector('[data-agy-subagent-capsule]'), null);
    assert.equal(row.querySelector('[data-agy-sc-enhanced]'), null);
    assert.equal(row.getAttribute('data-agy-sc-enhanced'), null);
    assert.equal(row.querySelector('.agy-sc-role-bright'), null);
  }

  // Verify React text nodes were NOT split or replaced on single-text-node Message from rows
  assert.equal(msgResearch.querySelector('span').childNodes.length, 1);
  assert.equal(msgResearch.querySelector('span').firstChild.nodeType, 3);
  assert.equal(msgDomResearch.querySelector('span').childNodes.length, 1);
  assert.equal(msgPatchEditor.querySelector('span').childNodes.length, 1);
  assert.equal(msgImgGen.querySelector('span').childNodes.length, 1);

  // Verify CSS Highlight buckets contain ONLY the exact type tokens
  const researchRanges = CSS.highlights.get('agy-sc-msg-type-research')?.ranges || [];
  assert.deepEqual(
    researchRanges.map(r => `${r.startContainer.nodeValue} => [${r.toString()}]`),
    [
      'Message from Research Fareweller (research) => [research]',
      'Message from Batch DOM Researcher (self) => [self]',
    ],
  );
  const editorRanges = CSS.highlights.get('agy-sc-msg-type-editor')?.ranges || [];
  assert.deepEqual(
    editorRanges.map(r => `${r.startContainer.nodeValue} => [${r.toString()}]`),
    ['Message from Capsule Patch Editor (self) => [self]'],
  );
  const bananaRanges = CSS.highlights.get('agy-sc-msg-type-banana')?.ranges || [];
  assert.deepEqual(
    bananaRanges.map(r => `${r.startContainer.nodeValue} => [${r.toString()}]`),
    ['Message from Image Generator Fareweller (image-generator) => [image-generator]'],
  );
  const browserRanges = CSS.highlights.get('agy-sc-msg-type-browser')?.ranges || [];
  assert.deepEqual(
    browserRanges.map(r => `${r.startContainer.nodeValue} => [${r.toString()}]`),
    ['(browser) => [browser]'],
  );

  // Verify highlight stylesheet uses exact dark theme colors
  const hlStyle = document.getElementById('agy-subagent-capsule-hl-style');
  assert.ok(hlStyle);
  assert.match(hlStyle.textContent, /::highlight\(agy-sc-msg-type-banana\) \{ color: #facc15; \}/);
  assert.match(hlStyle.textContent, /::highlight\(agy-sc-msg-type-research\) \{ color: #6ee7f7; \}/);
  assert.match(hlStyle.textContent, /::highlight\(agy-sc-msg-type-editor\) \{ color: #a78bfa; \}/);
  assert.match(hlStyle.textContent, /::highlight\(agy-sc-msg-type-browser\) \{ color: #ffd27a; \}/);

  // Verify Path A (separate <span>image-generator</span>) receives .agy-sc-msg-type + banana accent
  assert.equal(sepTypeSpan.classList.contains('agy-sc-msg-type'), true);
  assert.equal(sepTypeSpan.getAttribute('data-agy-sc-msg-type'), 'banana');
  assert.equal(sepTypeSpan.style.getPropertyValue('--agy-sc-accent'), '#facc15');
  assert.equal(parenTypeSpan.classList.contains('agy-sc-msg-type'), false);
  assert.equal(parenTypeSpan.getAttribute('data-agy-sc-msg-type-hl'), 'browser');

  // Excluded .prose and user-message rows remain untouched
  assert.equal(proseMsg.querySelector('[data-agy-sc-msg-type], [data-agy-sc-msg-type-hl]'), null);
  assert.equal(userMsg.querySelector('[data-agy-sc-msg-type], [data-agy-sc-msg-type-hl]'), null);

  assert.deepEqual({ ...window.__AGY_SUBAGENT_CAPSULE__.stats() }, {
    version: '1.0.0',
    enhancedCount: 0,
    batchGroups: 0,
    messageTypeCount: 6,
  });

  // Switch to light mode and verify highlight colors update
  document.documentElement.classList.remove('dark');
  document.documentElement.classList.add('light');
  window.__AGY_SUBAGENT_CAPSULE__.scan();
  assert.match(hlStyle.textContent, /::highlight\(agy-sc-msg-type-banana\) \{ color: #b45309; \}/);
  assert.match(hlStyle.textContent, /::highlight\(agy-sc-msg-type-research\) \{ color: #0369a1; \}/);
  assert.match(hlStyle.textContent, /::highlight\(agy-sc-msg-type-editor\) \{ color: #6d28d9; \}/);
  assert.equal(sepTypeSpan.style.getPropertyValue('--agy-sc-accent'), '#b45309');

  // Verify cleanup removes all highlights, attributes, classes, CSS vars, and style tags
  window.__AGY_SUBAGENT_CAPSULE__.cleanup();
  assert.equal(CSS.highlights.size, 0);
  assert.equal(document.querySelector('.agy-sc-msg-type'), null);
  assert.equal(document.querySelector('[data-agy-sc-msg-type]'), null);
  assert.equal(document.querySelector('[data-agy-sc-msg-type-hl]'), null);
  assert.equal(sepTypeSpan.style.getPropertyValue('--agy-sc-accent'), '');
  assert.equal(document.getElementById('agy-subagent-capsule-hl-style'), null);
});

test('renderer fixes v1.0.5 parenthetical aria suffixes, hint fallback, and Browser split-label order', () => {
  const { h, window, document, body, CSS, Highlight } = createMiniDom();

  // (1) Research Greeting Agent with full-width （research） suffix in aria-label
  const researchSvg = h('svg', { 'data-testid': 'agent-status-done' });
  const researchSpan = h('span', { class: 'truncate text-muted-foreground' }, 'Research Greeting Agent');
  const researchBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Research Greeting Agent（research）' },
    researchSvg,
    researchSpan,
  );

  // (2) Alpha Helper classified via stripped （research） suffix hint while preserving clean display role
  const alphaSvg = h('svg', { 'data-testid': 'agent-status-done' });
  const alphaSpan = h('span', { class: 'truncate text-muted-foreground' }, 'Alpha Helper');
  const alphaBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Alpha Helper（research）' },
    alphaSvg,
    alphaSpan,
  );

  // (3) Beta Helper skips generic （worker） suffix hint -> Subagent (not Editor)
  const betaSvg = h('svg', { 'data-testid': 'agent-status-done' });
  const betaSpan = h('span', { class: 'truncate text-muted-foreground' }, 'Beta Helper');
  const betaBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Beta Helper（worker）' },
    betaSvg,
    betaSpan,
  );

  // (4) Semantic button whose visible text span differs from aria-label -> fallback brightens .truncate span
  const fallbackSvg = h('svg', { 'data-testid': 'agent-status-done' });
  const fallbackVerb = h('span', { class: 'text-muted-foreground' }, '已启动');
  const fallbackLabel = h('span', { class: 'truncate text-muted-foreground' }, 'Custom Visible Label');
  const fallbackBtn = h(
    'div',
    { role: 'button', 'aria-label': '打开子代理：Different Aria Title（research）' },
    fallbackSvg,
    fallbackVerb,
    fallbackLabel,
  );

  // (5) Combined Browser row with leading globe SVG, single text span, and trailing chevron SVG
  const globeSvg = h('svg', { class: 'globe' });
  const browserTextSpan = h('span', { class: 'text-muted-foreground' }, '正在启动 Browser Greeting Agent');
  const chevronSvg = h('svg', { class: 'chevron' });
  const browserBtn = h('button', { class: 'flex items-center' }, globeSvg, browserTextSpan, chevronSvg);

  // (6) Separate-span Browser row with leading globe SVG before "已启动"
  const sepGlobeSvg = h('svg', { class: 'globe' });
  const sepVerbSpan = h('span', { class: 'text-muted-foreground' }, '已启动');
  const sepRoleSpan = h('span', { class: 'text-muted-foreground' }, 'Browser Greeting Agent');
  const sepChevronSvg = h('svg', { class: 'chevron' });
  const sepBrowserBtn = h('button', { class: 'flex items-center' }, sepGlobeSvg, sepVerbSpan, sepRoleSpan, sepChevronSvg);

  // (7) Combined spinning Browser row -> spinner tinted & visible, no duplicate icon in split-label
  const browserSpinner = h('span', { 'data-testid': 'status-loading-spinner', class: 'grid opacity-70' });
  const spinBrowserSpan = h('span', { class: 'text-muted-foreground' }, '正在启动 Browser Greeting Agent');
  const spinBrowserChevron = h('svg', { class: 'chevron' });
  const spinBrowserBtn = h('button', { class: 'flex items-center' }, browserSpinner, spinBrowserSpan, spinBrowserChevron);

  const conv = h(
    'div',
    { 'data-testid': 'conversation-view' },
    researchBtn,
    alphaBtn,
    betaBtn,
    fallbackBtn,
    browserBtn,
    sepBrowserBtn,
    spinBrowserBtn,
  );
  body.appendChild(conv);

  const script = buildRendererScript(serializeRulesForBrowser());
  vm.runInNewContext(script, {
    window,
    document,
    location: window.location,
    MutationObserver: window.MutationObserver,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
    setInterval: window.setInterval,
    clearInterval: window.clearInterval,
    getComputedStyle: window.getComputedStyle,
    CSS,
    Highlight,
  });

  // Check (1): Research Greeting Agent colored #6ee7f7 accent / #d2f1f8 role-fg with Research badge
  assert.equal(researchSpan.classList.contains('agy-sc-role-bright'), true);
  assert.equal(researchBtn.style.getPropertyValue('--agy-sc-accent'), '#6ee7f7');
  assert.equal(researchBtn.style.getPropertyValue('--agy-sc-role-fg'), '#d2f1f8');
  assert.equal(researchBtn.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Research');

  // Check (2): Alpha Helper classified via （research） hint
  assert.equal(alphaSpan.classList.contains('agy-sc-role-bright'), true);
  assert.equal(alphaBtn.style.getPropertyValue('--agy-sc-accent'), '#6ee7f7');
  assert.equal(alphaBtn.style.getPropertyValue('--agy-sc-role-fg'), '#d2f1f8');
  assert.equal(alphaBtn.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Research');
  assert.equal(alphaSpan.textContent, 'Alpha Helper');

  // Check (3): Beta Helper skips generic （worker） hint -> Subagent
  assert.equal(betaSpan.classList.contains('agy-sc-role-bright'), true);
  assert.equal(betaBtn.style.getPropertyValue('--agy-sc-accent'), '#93c5fd');
  assert.equal(betaBtn.style.getPropertyValue('--agy-sc-role-fg'), '#dae8fc');
  assert.equal(betaBtn.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Subagent');

  // Check (4): fallback brightens .truncate span (NOT verb) and places icon after verb
  assert.equal(fallbackVerb.classList.contains('agy-sc-role-bright'), false);
  assert.equal(fallbackLabel.classList.contains('agy-sc-role-bright'), true);
  assert.equal(fallbackBtn.style.getPropertyValue('--agy-sc-accent'), '#6ee7f7');
  assert.equal(fallbackBtn.querySelector("[data-agy-subagent-capsule='badge']")?.textContent, 'Research');
  const fallbackKids = fallbackBtn.children;
  assert.ok(fallbackKids.indexOf(fallbackVerb) < fallbackKids.findIndex(el => el.getAttribute('data-agy-subagent-capsule') === 'icon'));
  assert.ok(fallbackKids.findIndex(el => el.getAttribute('data-agy-subagent-capsule') === 'icon') < fallbackKids.indexOf(fallbackLabel));

  // Check (5): Combined Browser row order and React-safe hidden classes
  assert.equal(globeSvg.classList.contains('agy-sc-hidden-icon'), true);
  assert.equal(browserTextSpan.classList.contains('agy-sc-hidden-text'), true);
  assert.equal(browserTextSpan.childNodes.length, 1);
  assert.equal(browserTextSpan.firstChild.nodeType, 3);
  const splitLabel = browserBtn.querySelector("[data-agy-subagent-capsule='split-label']");
  assert.ok(splitLabel);
  assert.equal(splitLabel.children.length, 3);
  assert.equal(splitLabel.children[0].className, 'agy-sc-verb');
  assert.equal(splitLabel.children[0].textContent, '正在启动');
  assert.equal(splitLabel.children[1].getAttribute('data-agy-subagent-capsule'), 'icon');
  assert.equal(splitLabel.children[2].className, 'agy-sc-role-bright');
  assert.equal(splitLabel.children[2].textContent, 'Browser Greeting Agent');
  const browserBadge = browserBtn.querySelector("[data-agy-subagent-capsule='badge']");
  assert.equal(browserBadge?.textContent, 'Browser');
  assert.equal(browserBtn.style.getPropertyValue('--agy-sc-accent'), '#ffd27a');
  const bKids = browserBtn.children;
  assert.deepEqual(
    bKids.map(el => el.getAttribute('data-agy-subagent-capsule') || el.tagName),
    ['SVG', 'SPAN', 'split-label', 'badge', 'SVG'],
  );
  assert.equal(bKids[4], chevronSvg);

  // Updating hidden span text from 正在启动 -> 已启动 updates verb on rescan
  browserTextSpan.firstChild.nodeValue = '已启动 Browser Greeting Agent';
  window.__AGY_SUBAGENT_CAPSULE__.scan();
  const updatedSplit = browserBtn.querySelector("[data-agy-subagent-capsule='split-label']");
  assert.equal(updatedSplit.children[0].textContent, '已启动');
  assert.equal(updatedSplit.children[2].textContent, 'Browser Greeting Agent');

  // Check (6): Separate-span Browser row places icon after 已启动 and before Browser Greeting Agent
  assert.equal(sepGlobeSvg.classList.contains('agy-sc-hidden-icon'), true);
  assert.equal(sepVerbSpan.classList.contains('agy-sc-role-bright'), false);
  assert.equal(sepRoleSpan.classList.contains('agy-sc-role-bright'), true);
  assert.deepEqual(
    sepBrowserBtn.children.map(el => el.getAttribute('data-agy-subagent-capsule') || (el === sepVerbSpan ? 'VERB' : el === sepRoleSpan ? 'ROLE' : el.tagName)),
    ['SVG', 'VERB', 'icon', 'ROLE', 'badge', 'SVG'],
  );

  // Check (7): Spinning combined row keeps tinted spinner visible and omits duplicate icon
  assert.equal(browserSpinner.classList.contains('agy-sc-spin-tint'), true);
  assert.equal(browserSpinner.classList.contains('agy-sc-hidden-icon'), false);
  assert.equal(spinBrowserSpan.classList.contains('agy-sc-hidden-text'), true);
  const spinSplit = spinBrowserBtn.querySelector("[data-agy-subagent-capsule='split-label']");
  assert.equal(spinSplit.children.length, 2);
  assert.equal(spinSplit.children[0].textContent, '正在启动');
  assert.equal(spinSplit.children[1].textContent, 'Browser Greeting Agent');
  assert.equal(spinBrowserBtn.querySelector("[data-agy-subagent-capsule='icon']"), null);

  // Switch to light mode and verify --agy-sc-role-fg updates to deep tinted colors
  document.documentElement.classList.remove('dark');
  document.documentElement.classList.add('light');
  window.__AGY_SUBAGENT_CAPSULE__.scan();
  assert.equal(researchBtn.style.getPropertyValue('--agy-sc-accent'), '#0369a1');
  assert.equal(researchBtn.style.getPropertyValue('--agy-sc-role-fg'), '#18445c');
  assert.equal(browserBtn.style.getPropertyValue('--agy-sc-accent'), '#b45309');
  assert.equal(browserBtn.style.getPropertyValue('--agy-sc-role-fg'), '#5c3415');
  assert.equal(betaBtn.style.getPropertyValue('--agy-sc-role-fg'), '#1e356b');

  // Cleanup restores original DOM with 0 leftovers
  window.__AGY_SUBAGENT_CAPSULE__.cleanup();
  assert.equal(document.querySelector('[data-agy-subagent-capsule]'), null);
  assert.equal(document.querySelector('[data-agy-sc-enhanced]'), null);
  assert.equal(document.querySelector('.agy-sc-hidden-icon'), null);
  assert.equal(document.querySelector('.agy-sc-hidden-text'), null);
  assert.equal(document.querySelector('.agy-sc-spin-tint'), null);
  assert.equal(document.querySelector('.agy-sc-role-bright'), null);
  assert.equal(document.getElementById('agy-subagent-capsule-style'), null);
  assert.equal(researchBtn.style.getPropertyValue('--agy-sc-role-fg'), '');
  assert.equal(browserTextSpan.textContent, '已启动 Browser Greeting Agent');
});
