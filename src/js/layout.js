// Deterministic tree layout + scene sizing for all five skeleton templates.

import { FONT_FAMILY, ROOT_FILL, getBranchColor, getTheme, resolveVisual } from './themes.js';
import { resolveMarker } from './markers.js';

const MARGIN = 44;
// Extra room at the top keeps small maps clear of the floating view chips.
const TOP_MARGIN = 78;
const MIN_MARKER = 18;
const MARKER_GAP = 3;
const FOLD_GAP = 6;

function isCjkChar(ch) {
  return /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/.test(ch);
}

export function wrapText(text, font, maxWidth, measureText) {
  const paragraphs = String(text == null ? '' : text).split('\n');
  const lines = [];
  for (const paragraph of paragraphs) {
    if (paragraph === '') {
      lines.push('');
      continue;
    }
    // Split into breakable tokens: CJK characters break anywhere, Latin words stay intact.
    const tokens = [];
    let word = '';
    for (const ch of Array.from(paragraph)) {
      if (/\s/.test(ch) || isCjkChar(ch)) {
        if (word) {
          tokens.push(word);
          word = '';
        }
        tokens.push(ch);
      } else {
        word += ch;
      }
    }
    if (word) tokens.push(word);

    let line = '';
    for (const token of tokens) {
      if (/^\s+$/.test(token)) {
        if (line && !line.endsWith(' ')) line += ' ';
        continue;
      }
      const candidate = line + token;
      if (candidate.trim().length <= token.length ? measureText(token, font) <= maxWidth : measureText(candidate, font) <= maxWidth) {
        if (!line.trim()) line = token;
        else line = candidate;
        continue;
      }
      if (line.trim()) {
        lines.push(line.replace(/\s+$/, ''));
        line = '';
      }
      if (measureText(token, font) <= maxWidth) {
        line = token;
        continue;
      }
      // A single word wider than maxWidth: hard-wrap it by characters.
      let chunk = '';
      for (const ch of Array.from(token)) {
        const next = chunk + ch;
        if (chunk && measureText(next, font) > maxWidth) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk = next;
        }
      }
      line = chunk;
    }
    lines.push(line.replace(/\s+$/, ''));
  }
  return lines.length ? lines : [''];
}

function measureNode(topic, level, visual, settings, measureText) {
  const font = `${visual.fontWeight} ${visual.fontSize}px ${FONT_FAMILY}`;
  const maxTextWidth = level === 0 ? 320 : level === 1 ? 270 : 240;
  const lines = wrapText(topic.title, font, maxTextWidth, measureText);
  const lineWidths = lines.map((line) => measureText(line, font));
  const textW = Math.max(0, ...lineWidths);

  const showMarkers = settings.showMarkers !== false;
  const markers = showMarkers && Array.isArray(topic.markers) && topic.markers.length
    ? topic.markers.map((id) => resolveMarker(id))
    : [];
  const markerWidths = markers.map((marker) =>
    marker.generic ? Math.max(24, Math.ceil(measureText(marker.label, `600 9px ${FONT_FAMILY}`)) + 12) : MIN_MARKER,
  );
  const markerWidth = markerWidths.length
    ? markerWidths.reduce((sum, w) => sum + w, 0) + MARKER_GAP * (markerWidths.length - 1)
    : 0;

  const showLabels = settings.showLabels !== false;
  const labels = showLabels && Array.isArray(topic.labels) ? topic.labels : [];
  const labelWidths = labels.map((label) =>
    Math.max(20, Math.ceil(measureText(label, `500 9.5px ${FONT_FAMILY}`)) + 12),
  );
  const labelWidth = labelWidths.length
    ? labelWidths.reduce((sum, w) => sum + w, 0) + MARKER_GAP * (labelWidths.length - 1)
    : 0;

  let contentW = textW;
  if (markerWidth) contentW += (textW ? FOLD_GAP : 0) + markerWidth;
  if (labelWidth) contentW += (contentW ? FOLD_GAP : 0) + labelWidth;

  const minW = level === 0 ? 84 : level === 1 ? 64 : 44;
  const width = Math.max(minW, Math.ceil(contentW + visual.padX * 2));
  const height = Math.max(visual.minH, lines.length * visual.lineHeight + visual.padY * 2);

  return {
    lines,
    lineWidths,
    textW,
    font,
    markers,
    markerWidths,
    markerWidth,
    labels,
    labelWidths,
    labelWidth,
    contentW,
    w: width,
    h: height,
  };
}

export function buildScene(sheet, settings, measureText) {
  const theme = getTheme(settings.theme);
  const measure = typeof measureText === 'function' ? measureText : (text, font) => approximateWidth(text, font);

  const decorate = (topic, level, parent, branchIndex, inheritedColor) => {
    let index = branchIndex;
    let color = inheritedColor;
    if (level === 0) {
      index = -1;
      color = ROOT_FILL;
    } else if (level === 1) {
      index = parent.children.length;
      color = getBranchColor(theme, index, settings.rainbow);
    }
    const visual = resolveVisual(topic, level, color, settings);
    const metrics = measureNode(topic, level, visual, settings, measure);
    const node = {
      id: topic.id,
      topic,
      title: topic.title,
      level,
      parent,
      visual,
      branchIndex: index,
      branchColor: color,
      children: [],
      x: 0,
      y: 0,
      ...metrics,
      hasChildren: (topic.children || []).length > 0,
      collapsed: Boolean(topic.collapsed),
      hiddenCount: (topic.children || []).length,
    };
    if (!topic.collapsed) {
      for (const child of topic.children || []) {
        node.children.push(decorate(child, level + 1, node, index, color));
      }
    }
    node.hiddenCount = countHidden(node);
    return node;
  };

  const root = decorate(sheet.root, 0, null, -1, ROOT_FILL);
  return { theme, root, sheet, settings };
}

function countHidden(node) {
  let count = 0;
  if (node.collapsed) {
    for (const child of node.topic.children || []) {
      count += 1 + countAll(child);
    }
  }
  return count;
}

function countAll(topic) {
  let n = 0;
  for (const child of topic.children || []) n += 1 + countAll(child);
  return n;
}

/* ---------- layouts (positions relative to 0,0; normalized afterwards) ---------- */

function layoutHorizontal(root) {
  const measureH = (node, depth) => {
    const gapY = depth === 0 ? 28 : depth === 1 ? 16 : 10;
    const gapX = depth === 0 ? 72 : depth === 1 ? 52 : 42;
    node._gapX = gapX;
    node._gapY = gapY;
    if (!node.children.length) {
      node._subH = node.h;
      node._subW = node.w;
      node._childrenH = 0;
      return;
    }
    let childrenH = 0;
    let childrenW = 0;
    node.children.forEach((child, index) => {
      measureH(child, depth + 1);
      childrenH += child._subH + (index ? gapY : 0);
      childrenW = Math.max(childrenW, child._subW);
    });
    node._childrenH = childrenH;
    node._subH = Math.max(node.h, childrenH);
    node._subW = node.w + gapX + childrenW;
  };

  const placeH = (node, left, top, depth) => {
    node.x = left;
    node.y = top + (node._subH - node.h) / 2;
    if (!node.children.length) return;
    const childLeft = left + node.w + node._gapX;
    let cursor = top + (node._subH - node._childrenH) / 2;
    node.children.forEach((child) => {
      placeH(child, childLeft, cursor, depth + 1);
      cursor += child._subH + node._gapY;
    });
  };

  measureH(root, 0);
  placeH(root, 0, 0, 0);
}

function layoutOrg(root) {
  const measureV = (node, depth) => {
    const gapX = depth === 0 ? 26 : 16;
    const gapY = depth === 0 ? 54 : 34;
    node._gapX = gapX;
    node._gapY = gapY;
    if (!node.children.length) {
      node._subW = node.w;
      node._subH = node.h;
      node._childrenW = 0;
      return;
    }
    let childrenW = 0;
    let childrenH = 0;
    node.children.forEach((child, index) => {
      measureV(child, depth + 1);
      childrenW += child._subW + (index ? gapX : 0);
      childrenH = Math.max(childrenH, child._subH);
    });
    node._childrenW = childrenW;
    node._childrenH = childrenH;
    node._subW = Math.max(node.w, childrenW);
    node._subH = node.h + gapY + childrenH;
  };

  const placeV = (node, left, top, depth) => {
    node.x = left + (node._subW - node.w) / 2;
    node.y = top;
    if (!node.children.length) return;
    let cursor = left + (node._subW - node._childrenW) / 2;
    const childTop = top + node.h + node._gapY;
    node.children.forEach((child) => {
      placeV(child, cursor, childTop, depth + 1);
      cursor += child._subW + node._gapX;
    });
  };

  measureV(root, 0);
  placeV(root, 0, 0, 0);
}

function layoutFishbone(root) {
  const measureH = (node, depth) => {
    const gapY = depth === 0 ? 28 : depth === 1 ? 16 : 10;
    const gapX = depth === 0 ? 72 : depth === 1 ? 52 : 42;
    node._gapX = gapX;
    node._gapY = gapY;
    if (!node.children.length) {
      node._subH = node.h;
      node._subW = node.w;
      node._childrenH = 0;
      return;
    }
    let childrenH = 0;
    let childrenW = 0;
    node.children.forEach((child, index) => {
      measureH(child, depth + 1);
      childrenH += child._subH + (index ? gapY : 0);
      childrenW = Math.max(childrenW, child._subW);
    });
    node._childrenH = childrenH;
    node._subH = Math.max(node.h, childrenH);
    node._subW = node.w + gapX + childrenW;
  };

  const placeH = (node, left, top, depth) => {
    node.x = left;
    node.y = top + (node._subH - node.h) / 2;
    if (!node.children.length) return;
    const childLeft = left + node.w + node._gapX;
    let cursor = top + (node._subH - node._childrenH) / 2;
    node.children.forEach((child) => {
      placeH(child, childLeft, cursor, depth + 1);
      cursor += child._subH + node._gapY;
    });
  };

  if (!root.children.length) {
    root.x = 0;
    root.y = 0;
    return;
  }
  const branchGap = 18;
  let cursorY = 0;
  let maxBranchW = 0;
  const childrenX = root.w + 78;
  for (const branch of root.children) {
    measureH(branch, 1);
    placeH(branch, childrenX, cursorY, 1);
    cursorY += branch._subH + branchGap;
    maxBranchW = Math.max(maxBranchW, branch._subW);
  }
  const totalH = cursorY - branchGap;
  root.x = 0;
  root.y = Math.max(0, (totalH - root.h) / 2);
  void maxBranchW;
}

function collectNodes(root) {
  const nodes = [];
  const visit = (node) => {
    nodes.push(node);
    node.children.forEach(visit);
  };
  visit(root);
  return nodes;
}

export function finalizeLayout(root, margin = MARGIN, topMargin = TOP_MARGIN) {
  const nodes = collectNodes(root);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + node.w);
    maxY = Math.max(maxY, node.y + node.h);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 0;
    maxY = 0;
  }
  const dx = margin - minX;
  const dy = topMargin - minY;
  const byId = new Map();
  for (const node of nodes) {
    node.x = round1(node.x + dx);
    node.y = round1(node.y + dy);
    byId.set(node.id, node);
  }
  return {
    nodes,
    byId,
    width: Math.ceil(maxX - minX + margin * 2),
    height: Math.ceil(maxY - minY + topMargin + margin),
    margin,
  };
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

export function layoutTree(root, skeleton) {
  if (skeleton === 'org') {
    layoutOrg(root);
    return finalizeLayout(root);
  }
  if (skeleton === 'fishbone') {
    layoutFishbone(root);
    return finalizeLayout(root);
  }
  layoutHorizontal(root);
  const finalized = finalizeLayout(root);
  if (skeleton === 'logic-left') mirrorLayout(finalized);
  return finalized;
}

export function buildSceneLayout(sheet, settings, measureText) {
  const scene = buildScene(sheet, settings, measureText);
  const layout = layoutTree(scene.root, sheet.skeleton);
  return { ...scene, ...layout, skeleton: sheet.skeleton };
}

/** Apply logic-left mirroring after horizontal layout. */
export function mirrorLayout(layout) {
  const width = layout.width;
  for (const node of layout.nodes) node.x = round1(width - node.x - node.w);
  return layout;
}

function approximateWidth(text, font) {
  const sizeMatch = String(font).match(/(\d+(?:\.\d+)?)px/);
  const size = sizeMatch ? Number(sizeMatch[1]) : 13;
  let width = 0;
  for (const ch of Array.from(String(text))) {
    width += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? size : size * 0.58;
  }
  return width;
}
