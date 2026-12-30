export const PLUGIN_VERSION = '1.0.0';

/**
 * Ordered subagent role classification rules.
 * First matching rule wins; unmatched roles fall back to DEFAULT_CATEGORY.
 */
export const ROLE_CATEGORIES = [
  {
    id: 'browser',
    label: 'Browser',
    colorDark: '#ffd27a',
    colorLight: '#b45309',
    roleColorDark: '#f8ecd4',
    roleColorLight: '#5c3415',
    rgbDark: '255, 210, 122',
    rgbLight: '180, 83, 9',
    patterns: [
      'browser', 'playwright', 'puppeteer', 'chrome', 'chromium',
      'webview', 'webpage', 'web\\s+agent', 'ui\\s+tester',
      '浏览器', '网页',
    ],
    // Globe icon (16x16 viewBox)
    iconPaths: [
      'M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z',
      'M1.8 8h12.4',
      'M8 1.5c1.9 1.8 2.8 4.1 2.8 6.5S9.9 12.7 8 14.5C6.1 12.7 5.2 10.4 5.2 8S6.1 3.3 8 1.5Z',
    ],
  },
  {
    id: 'research',
    label: 'Research',
    colorDark: '#6ee7f7',
    colorLight: '#0369a1',
    roleColorDark: '#d2f1f8',
    roleColorLight: '#18445c',
    rgbDark: '110, 231, 247',
    rgbLight: '3, 105, 161',
    patterns: [
      'research', 'explor', 'search', 'survey', 'investigat',
      'analy', 'discover', 'lookup', 'reader', 'inspect', 'scout',
      '研究', '调研', '检索', '探索', '分析', '排查资料',
    ],
    // Magnifying glass icon (16x16 viewBox)
    iconPaths: [
      'M7.2 2.2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
      'M10.9 10.9 14 14',
    ],
  },
  {
    id: 'verify',
    label: 'Verify',
    colorDark: '#7be0b8',
    colorLight: '#047857',
    roleColorDark: '#d4f0e4',
    roleColorLight: '#164b3a',
    rgbDark: '123, 224, 184',
    rgbLight: '4, 120, 87',
    patterns: [
      'test', 'verif', 'debug', 'audit', 'review', '\\bqa\\b',
      'check', 'lint', 'validat', 'security', 'benchmark',
      '测试', '验证', '审查', '排错', '调试', '巡检', '校验',
    ],
    // Shield-check icon (16x16 viewBox)
    iconPaths: [
      'M8 1.6 13.2 3.8v3.9c0 3.2-2.2 5.7-5.2 6.7-3-1-5.2-3.5-5.2-6.7V3.8L8 1.6Z',
      'M5.6 8.1 7.3 9.8 10.6 6.4',
    ],
  },
  {
    id: 'planner',
    label: 'Planner',
    colorDark: '#ff9ec2',
    colorLight: '#be185d',
    roleColorDark: '#f8dfea',
    roleColorLight: '#5d1f3a',
    rgbDark: '255, 158, 194',
    rgbLight: '190, 24, 93',
    patterns: [
      'plan', 'architect', 'design', 'coordinat', 'orchestrat',
      'strateg', 'lead', 'manager', 'spec', 'triage', 'roadmap',
      '规划', '架构', '设计', '协调', '编排', '方案',
    ],
    // Four-point star icon (16x16 viewBox)
    iconPaths: [
      'M8 1.5 9.8 6.2 14.5 8 9.8 9.8 8 14.5 6.2 9.8 1.5 8 6.2 6.2Z',
    ],
  },
  {
    id: 'editor',
    label: 'Editor',
    colorDark: '#a78bfa',
    colorLight: '#6d28d9',
    roleColorDark: '#e3dcfa',
    roleColorLight: '#3a2266',
    rgbDark: '167, 139, 250',
    rgbLight: '109, 40, 217',
    patterns: [
      'edit', 'code', 'coder', 'author', 'implement', 'build',
      '\\bfix\\b', 'refactor', 'writ', '\\bdocs?\\b', '\\bdev\\b', 'engineer',
      'patch', 'migrat', 'frontend', 'backend', 'fullstack',
      'worker', 'script', 'config', 'style', 'theme',
      '编辑', '编写', '实现', '修复', '重构', '开发', '文档', '修改',
    ],
    // Pen / code-edit nib icon (16x16 viewBox)
    iconPaths: [
      'M11.6 2.1a1.7 1.7 0 0 1 2.4 2.4L6.1 12.4 2.5 13.5l1.1-3.6 8-7.8Z',
      'M9.9 3.8 12.3 6.2',
    ],
  },
];

export const DEFAULT_CATEGORY = {
  id: 'subagent',
  label: 'Subagent',
  colorDark: '#93c5fd',
  colorLight: '#1d4ed8',
  roleColorDark: '#dae8fc',
  roleColorLight: '#1e356b',
  rgbDark: '147, 197, 253',
  rgbLight: '29, 78, 216',
  patterns: [],
  // Connected nodes / sparkle icon (16x16 viewBox)
  iconPaths: [
    'M8 2.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z',
    'M3.5 10.4a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z',
    'M12.5 10.4a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z',
    'M7 5.5 4.5 10.4',
    'M9 5.5 11.5 10.4',
  ],
};

export const MESSAGE_BANANA_CATEGORY = {
  id: 'banana',
  label: 'Banana',
  colorDark: '#facc15',
  colorLight: '#b45309',
  rgbDark: '250, 204, 21',
  rgbLight: '180, 83, 9',
};

const COMPILED_RULES = ROLE_CATEGORIES.map(cat => ({
  ...cat,
  regex: new RegExp(cat.patterns.join('|'), 'i'),
}));

export function parseMessageFrom(rawText) {
  if (typeof rawText !== 'string') return null;
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  const match = cleaned.match(/^Message from\s+(.+?)\s+\(([^()]+)\)\s*$/i);
  if (!match) return null;
  const role = match[1].trim();
  const type = match[2].trim();
  if (!role || !type) return null;
  return { role, type };
}

export function classifyMessageType(role, type) {
  const t = typeof type === 'string' ? type.trim() : '';
  const r = typeof role === 'string' ? role.trim() : '';
  if (/(?:image[-_\s]?generator|(?:nano|neon)[-_\s]?banana)/i.test(t)) {
    return MESSAGE_BANANA_CATEGORY;
  }
  if (/^browser$/i.test(t)) {
    return ROLE_CATEGORIES.find(cat => cat.id === 'browser') || DEFAULT_CATEGORY;
  }
  if (/^research$/i.test(t)) {
    return ROLE_CATEGORIES.find(cat => cat.id === 'research') || DEFAULT_CATEGORY;
  }
  const byRole = classifyRole(r);
  if (byRole.id !== DEFAULT_CATEGORY.id) return byRole;
  if (t && !/^(?:self|worker)$/i.test(t)) {
    const byType = classifyRole(t);
    if (byType.id !== DEFAULT_CATEGORY.id) return byType;
  }
  return DEFAULT_CATEGORY;
}

export function isBatchGroupHeader(rawText) {
  if (typeof rawText !== 'string') return false;
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  return /^(?:Started|Starting)\s+\d+\s+subagents?$/i.test(cleaned)
    || /^(?:已启动|正在启动|启动了?)\s*\d+\s*个?子(?:代理|智能体)$/i.test(cleaned);
}

const TRAILING_PAREN_RE = /\s*[\(（]([^()（）]{1,32})[\)）]\s*$/;

export function extractRoleName(rawText) {
  if (typeof rawText !== 'string') return '';
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (isBatchGroupHeader(cleaned)) return '';
  const match = cleaned.match(/^(?:Started|Starting|已启动|正在启动|启动了?)\s+(.+)$/i);
  if (!match) return '';
  const rawRole = match[1].trim();
  const stripped = rawRole.replace(TRAILING_PAREN_RE, '').trim();
  return stripped || rawRole;
}

export function isNanoBananaText(rawText) {
  if (typeof rawText !== 'string') return false;
  return /(?:nano|neon)\s*banana/i.test(rawText) || rawText.includes('\u{1F34C}');
}

export function classifyRole(roleName) {
  const normalized = typeof roleName === 'string' ? roleName.trim() : '';
  if (!normalized) return DEFAULT_CATEGORY;
  for (const rule of COMPILED_RULES) {
    if (rule.regex.test(normalized)) {
      return rule;
    }
  }
  return DEFAULT_CATEGORY;
}

export function serializeRulesForBrowser() {
  const serialize = cat => ({
    id: cat.id,
    label: cat.label,
    colorDark: cat.colorDark,
    colorLight: cat.colorLight,
    roleColorDark: cat.roleColorDark,
    roleColorLight: cat.roleColorLight,
    rgbDark: cat.rgbDark,
    rgbLight: cat.rgbLight,
    patterns: cat.patterns,
    iconPaths: cat.iconPaths,
  });
  return {
    version: PLUGIN_VERSION,
    categories: ROLE_CATEGORIES.map(serialize),
    defaultCategory: serialize(DEFAULT_CATEGORY),
    bananaCategory: { ...MESSAGE_BANANA_CATEGORY },
  };
}
