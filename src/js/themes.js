// Built-in colour themes and node visual rules.

export const FONT_FAMILY =
  '"Microsoft YaHei", "PingFang SC", "Segoe UI", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif';

export const THEMES = [
  {
    id: 'classic',
    name: '彩虹',
    colors: ['#f16f6f', '#f2a93b', '#e6c83f', '#37b585', '#4f7df0', '#8d70e6', '#e77bb0'],
  },
  {
    id: 'soft',
    name: '柔和',
    colors: ['#e99494', '#e9b574', '#dacb71', '#7cc3a4', '#8aa6e6', '#a68fe0', '#dd9bc0'],
  },
  {
    id: 'business',
    name: '商务',
    colors: ['#355c9a', '#3f7ca8', '#4b93a8', '#4a8f86', '#5d7fa8', '#6b6fa1', '#7a6a9c'],
  },
  {
    id: 'mono',
    name: '单色',
    colors: ['#243159', '#344372', '#455686', '#55699a', '#667aab', '#778bbc', '#889ccc'],
  },
];

export const NEUTRAL_BRANCH_COLOR = '#64748b';
export const ROOT_FILL = '#26357d';
export const ROOT_FILL_TOP = '#1c2a63';

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function parseHex(hex) {
  let value = String(hex || '').trim();
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    value = '#' + value[1] + value[1] + value[2] + value[2] + value[3] + value[3];
  }
  if (!/^#[0-9a-f]{6}$/i.test(value)) return null;
  return {
    r: parseInt(value.slice(1, 3), 16),
    g: parseInt(value.slice(3, 5), 16),
    b: parseInt(value.slice(5, 7), 16),
  };
}

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function toHex(r, g, b) {
  return '#' + [r, g, b].map((n) => clampByte(n).toString(16).padStart(2, '0')).join('');
}

/** Mix colorB into colorA by weight (0 => colorA, 1 => colorB). */
export function mixColor(colorA, colorB, weight) {
  const a = parseHex(colorA);
  const b = parseHex(colorB);
  if (!a) return colorB;
  if (!b) return colorA;
  const w = Math.max(0, Math.min(1, weight));
  return toHex(a.r + (b.r - a.r) * w, a.g + (b.g - a.g) * w, a.b + (b.b - a.b) * w);
}

export function withAlpha(color, alpha) {
  const c = parseHex(color);
  if (!c) return color;
  return `rgba(${c.r},${c.g},${c.b},${alpha})`;
}

export function luminance(color) {
  const c = parseHex(color);
  if (!c) return 0.5;
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
}

export function contrastColor(background) {
  const lum = luminance(background);
  // Most XMind-like colored branches use white text; switch to dark ink only for pale overlays.
  return lum > 0.56 ? '#28324a' : '#ffffff';
}

export function getBranchColor(theme, branchIndex, rainbow) {
  if (!rainbow) return NEUTRAL_BRANCH_COLOR;
  const colors = theme.colors;
  const index = ((branchIndex % colors.length) + colors.length) % colors.length;
  return colors[index];
}

/**
 * Resolve all visual properties for one topic. Explicit node.style overrides theme defaults.
 */
export function resolveVisual(topic, level, branchColor, settings) {
  const baseFont = Number(settings.fontSize) || 13;
  const isRoot = level === 0;
  const isFirst = level === 1;
  let fill;
  let fillTop = null;
  let textColor;
  let fontWeight;
  let fontSize;
  let padX;
  let padY;
  let minH;

  if (isRoot) {
    fill = ROOT_FILL;
    fillTop = ROOT_FILL_TOP;
    textColor = '#ffffff';
    fontWeight = 700;
    fontSize = baseFont + 1.5;
    padX = 18;
    padY = 10;
    minH = 42;
  } else if (isFirst) {
    fill = branchColor;
    fillTop = mixColor(branchColor, '#ffffff', 0.14);
    textColor = '#ffffff';
    fontWeight = 600;
    fontSize = baseFont + 0.2;
    padX = 15;
    padY = 8;
    minH = 35;
  } else {
    const tint = level === 2 ? 0.86 : level === 3 ? 0.93 : 0.95;
    fill = mixColor(branchColor, '#ffffff', tint);
    textColor = level === 2 ? '#323c50' : '#4a5568';
    fontWeight = 500;
    fontSize = Math.max(10.5, baseFont - 0.5);
    padX = 11;
    padY = 6;
    minH = 28;
  }

  const style = topic.style || {};
  if (style.fill) {
    fill = style.fill;
    fillTop = mixColor(style.fill, '#ffffff', 0.12);
    textColor = style.color || contrastColor(style.fill);
  }
  if (style.color) textColor = style.color;
  if (style.fontSize && Number(style.fontSize) > 0) fontSize = Number(style.fontSize);
  if (style.bold === true) fontWeight = 700;

  let shape = style.shape || 'rounded';
  if (isRoot && !style.shape) shape = 'rounded';
  const radius =
    shape === 'rect'
      ? 3
      : shape === 'ellipse'
        ? 999
        : isRoot
          ? 12
          : isFirst
            ? 10
            : Number(settings.radius) || 10;
  const lineHeight = Math.round(fontSize * 1.3);

  return {
    fill,
    fillTop,
    textColor,
    fontWeight,
    fontSize,
    lineHeight,
    padX,
    padY,
    minH,
    radius,
    shape,
    isRoot,
    isFirst,
    border: style.border || null,
    opacity: 1,
  };
}
