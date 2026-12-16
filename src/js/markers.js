// XMind marker id -> built-in visual mapping.

const COLORS = {
  red: '#e74c3c',
  orange: '#e67e22',
  yellow: '#d4a017',
  green: '#27ae60',
  blue: '#3498db',
  purple: '#8e44ad',
  gray: '#95a5a6',
};

const COLOR_NAMES = [
  ['red', '红'],
  ['orange', '橙'],
  ['yellow', '黄'],
  ['green', '绿'],
  ['blue', '蓝'],
  ['purple', '紫'],
  ['gray', '灰'],
];

const GROUPS = [];
const REGISTRY = new Map();

function registerGroup(id, label, items) {
  GROUPS.push({ id, label, items });
  for (const item of items) {
    item.group = id;
    item.groupLabel = label;
    if (!REGISTRY.has(item.id)) REGISTRY.set(item.id, item);
  }
}

registerGroup(
  'priority',
  '优先级',
  Array.from({ length: 7 }, (_, i) => ({
    id: 'priority-' + (i + 1),
    glyph: String(i + 1),
    color: [COLORS.red, COLORS.orange, COLORS.yellow, COLORS.green, COLORS.blue, COLORS.purple, COLORS.gray][i],
    label: '优先级 ' + (i + 1),
  })),
);

registerGroup('task', '任务', [
  { id: 'task-start', glyph: '▶', color: '#4f7df0', label: '开始' },
  { id: 'task-oct', glyph: '◔', color: '#27ae60', label: '1/8 进度' },
  { id: 'task-quarter', glyph: '◑', color: '#27ae60', label: '1/4 进度' },
  { id: 'task-3oct', glyph: '◕', color: '#27ae60', label: '3/8 进度' },
  { id: 'task-half', glyph: '◐', color: '#27ae60', label: '1/2 进度' },
  { id: 'task-3quar', glyph: '◕', color: '#27ae60', label: '3/4 进度' },
  { id: 'task-done', glyph: '✓', color: '#27ae60', label: '已完成' },
  { id: 'task-pause', glyph: 'Ⅱ', color: '#f39c12', label: '暂停' },
]);

registerGroup(
  'flag',
  '旗帜',
  COLOR_NAMES.map(([key, cn]) => ({
    id: 'flag-' + key,
    glyph: '⚑',
    color: COLORS[key],
    glyphMode: true,
    label: cn + '旗',
  })),
);

registerGroup(
  'star',
  '星星',
  COLOR_NAMES.map(([key, cn]) => ({
    id: 'star-' + key,
    glyph: '★',
    color: COLORS[key],
    glyphMode: true,
    label: cn + '星',
  })),
);

registerGroup(
  'people',
  '人像',
  COLOR_NAMES.map(([key, cn]) => ({
    id: 'people-' + key,
    glyph: '♟',
    color: COLORS[key],
    glyphMode: true,
    label: cn + '色人像',
  })),
);

registerGroup(
  'symbol',
  '符号',
  [
    ['symbol-plus', '＋', '加号', '#27ae60'],
    ['symbol-minus', '－', '减号', '#e74c3c'],
    ['symbol-question', '?', '问号', '#3498db'],
    ['symbol-exclam', '!', '感叹号', '#e74c3c'],
    ['symbol-info', 'i', '信息', '#3498db'],
    ['symbol-right', '→', '向右', '#3498db'],
    ['symbol-left', '←', '向左', '#3498db'],
    ['symbol-up', '↑', '向上', '#27ae60'],
    ['symbol-down', '↓', '向下', '#e67e22'],
    ['symbol-attention', '⚠', '注意', '#f39c12'],
    ['symbol-wrong', '✕', '错误', '#e74c3c'],
    ['symbol-yes', '✓', '正确', '#27ae60'],
    ['symbol-phone', '☎', '电话', '#3498db'],
    ['symbol-mail', '✉', '邮件', '#3498db'],
    ['symbol-calendar', '▦', '日历', '#8e44ad'],
    ['symbol-clock', '◷', '时间', '#8e44ad'],
    ['symbol-lock', '🔒', '锁定', '#7f8c8d'],
    ['symbol-key', '⚿', '钥匙', '#e67e22'],
  ].map(([id, glyph, label, color]) => ({ id, glyph, color, glyphMode: true, label })),
);

export const MARKER_GROUPS = GROUPS;

export function resolveMarker(id) {
  const key = String(id || '');
  const known = REGISTRY.get(key);
  if (known) return { ...known, generic: false };
  const short = key
    .replace(/^(symbol|marker|star|flag|people|priority|task)[-_]/i, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return {
    id: key,
    glyph: '',
    color: '#8490a6',
    glyphMode: false,
    generic: true,
    label: short || key || '标记',
  };
}

export function markerLabel(id) {
  return resolveMarker(id).label;
}

export function markersToText(markers) {
  if (!Array.isArray(markers) || !markers.length) return '';
  return markers
    .map((id) => {
      const m = resolveMarker(id);
      return '[' + (m.generic ? m.label : m.glyph || m.label) + ']';
    })
    .join('');
}

export function nextPriorityMarker(markers) {
  const current = (markers || []).find((id) => /^priority-[1-7]$/.test(id));
  if (!current) return 'priority-1';
  const n = Number(current.slice(-1));
  return 'priority-' + (n >= 7 ? 1 : n + 1);
}
