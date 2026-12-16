// Internal document model for MindMap (.mmap).

import { t } from './i18n.js';
import { DEMO_SAMPLES } from './demo-samples.js';

export const DOC_FORMAT = 'mindmap';
export const LEGACY_DOC_FORMATS = ['mindmap-lite'];
export const DOC_VERSION = 1;

export const SKELETONS = [
  { id: 'logic-right', name: '逻辑图 · 向右' },
  { id: 'logic-left', name: '逻辑图 · 向左' },
  { id: 'org', name: '组织结构图' },
  { id: 'fishbone', name: '鱼骨图' },
  { id: 'bracket', name: '括号图' },
];

export const LINE_NAMES = {
  curve: '曲线连接',
  elbow: '折线连接',
  straight: '直线连接',
};

export const DEFAULT_SETTINGS = {
  lineStyle: 'elbow',
  theme: 'classic',
  rainbow: true,
  showMarkers: true,
  showLabels: true,
  bg: 'white',
  lineWidth: 2,
  radius: 10,
  fontSize: 13,
};

const SKELETON_IDS = new Set(SKELETONS.map((s) => s.id));
const LINE_IDS = new Set(Object.keys(LINE_NAMES));
const BG_IDS = new Set(['white', 'dots', 'alpha']);
const THEME_IDS = new Set(['classic', 'soft', 'business', 'mono']);
const STYLE_KEYS = new Set(['fill', 'color', 'fontSize', 'shape', 'border', 'bold']);

let idCounter = 0;

export function uid(prefix = 't') {
  try {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
      return prefix + '-' + globalThis.crypto.randomUUID();
    }
  } catch {
    // ignore and fall through
  }
  idCounter += 1;
  return prefix + '-' + Date.now().toString(36) + '-' + idCounter.toString(36);
}

export function isSafeKey(key) {
  return key !== '__proto__' && key !== 'prototype' && key !== 'constructor';
}

export function stripHtml(input) {
  if (input == null) return '';
  let text = String(input);
  if (typeof document !== 'undefined' && /<[a-z!/]/i.test(text)) {
    try {
      const box = document.createElement('div');
      box.innerHTML = text.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6])>/gi, '\n');
      text = box.textContent || '';
    } catch {
      // fall back to regex below
    }
  }
  if (/<[a-z!/]/i.test(text)) {
    text = text
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, '');
  }
  return decodeEntities(text).replace(/\r\n?/g, '\n').trim();
}

export function decodeEntities(text) {
  return String(text)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&amp;/gi, '&');
}

function normalizeTextLines(text) {
  return String(text == null ? '' : text)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function normalizeSettings(input) {
  const source = input && typeof input === 'object' ? input : {};
  const settings = { ...DEFAULT_SETTINGS };
  if (LINE_IDS.has(source.lineStyle)) settings.lineStyle = source.lineStyle;
  if (THEME_IDS.has(source.theme)) settings.theme = source.theme;
  if (typeof source.rainbow === 'boolean') settings.rainbow = source.rainbow;
  if (typeof source.showMarkers === 'boolean') settings.showMarkers = source.showMarkers;
  if (typeof source.showLabels === 'boolean') settings.showLabels = source.showLabels;
  if (BG_IDS.has(source.bg)) settings.bg = source.bg;
  const lw = Number(source.lineWidth);
  if (Number.isFinite(lw)) settings.lineWidth = Math.min(5, Math.max(1, lw));
  const rad = Number(source.radius);
  if (Number.isFinite(rad)) settings.radius = Math.min(22, Math.max(2, rad));
  const fs = Number(source.fontSize);
  if (Number.isFinite(fs)) settings.fontSize = Math.min(20, Math.max(10, fs));
  return settings;
}

export function normalizeSkeleton(value, fallback = 'logic-right') {
  return SKELETON_IDS.has(value) ? value : fallback;
}

export function normalizeSkeletonClass(value, fallback = 'logic-right') {
  const s = String(value || '').toLowerCase();
  if (!s) return fallback;
  if (s.includes('logic.left') || s.includes('logic-left') || s.includes('logicleft')) return 'logic-left';
  if (s.includes('org-chart') || s.includes('orgchart') || s.includes('tree.down') || s.includes('tree-down')) return 'org';
  if (s.includes('fishbone')) return 'fishbone';
  if (s.includes('bracket')) return 'bracket';
  if (s.includes('logic.right') || s.includes('logic-right') || s.includes('logicright')) return 'logic-right';
  return fallback;
}

export function newTopic(title = t('新主题')) {
  return {
    id: uid(),
    title: String(title == null ? '' : title),
    children: [],
    collapsed: false,
    markers: [],
    labels: [],
    note: '',
    style: {},
    extra: {},
  };
}

function normalizeStyle(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(raw)) {
    if (!STYLE_KEYS.has(key)) continue;
    const value = raw[key];
    if (key === 'fill' || key === 'color' || key === 'shape' || key === 'border') {
      if (typeof value === 'string' && value.trim()) out[key] = value.trim().slice(0, 80);
    } else if (key === 'fontSize') {
      const n = Number(value);
      if (Number.isFinite(n)) out.fontSize = Math.min(48, Math.max(8, n));
    } else if (key === 'bold') {
      out.bold = Boolean(value);
    }
  }
  if (out.shape && !['rounded', 'rect', 'ellipse'].includes(out.shape)) delete out.shape;
  return out;
}

export function normalizeTopic(raw, depth = 0, seen = new WeakSet()) {
  if (!raw || typeof raw !== 'object') return newTopic();
  if (seen.has(raw)) throw new Error(t('脑图数据包含循环引用'));
  if (depth > 60) throw new Error(t('脑图层级过深'));
  seen.add(raw);
  const topic = {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : uid(),
    title: stripHtml(raw.title == null ? (raw.t == null ? '' : raw.t) : raw.title),
    children: [],
    collapsed: raw.collapsed === true || raw.branch === 'folded' || raw.folded === true,
    markers: [],
    labels: [],
    note: stripHtml(typeof raw.note === 'string' ? raw.note : raw.note == null ? '' : raw.note),
    style: normalizeStyle(raw.style),
    extra: {},
  };
  if (Array.isArray(raw.markers)) {
    for (const marker of raw.markers) {
      if (typeof marker === 'string' && marker.trim() && !topic.markers.includes(marker.trim())) {
        topic.markers.push(marker.trim());
      }
    }
  }
  if (Array.isArray(raw.labels)) {
    for (const label of raw.labels) {
      const text = stripHtml(label).trim();
      if (text && !topic.labels.includes(text)) topic.labels.push(text.slice(0, 80));
    }
  }
  if (raw.note && typeof raw.note === 'object') {
    const plain = raw.note.plain && raw.note.plain.content;
    if (typeof plain === 'string') topic.note = stripHtml(plain);
  }
  if (Array.isArray(raw.children)) {
    topic.children = raw.children.map((child) => normalizeTopic(child, depth + 1, seen));
  } else if (raw.children && typeof raw.children === 'object') {
    const attached = Array.isArray(raw.children.attached) ? raw.children.attached : [];
    topic.children = attached.map((child) => normalizeTopic(child, depth + 1, seen));
  }
  if (raw.extra && typeof raw.extra === 'object' && !Array.isArray(raw.extra)) {
    for (const key of Object.keys(raw.extra)) {
      if (!isSafeKey(key)) continue;
      topic.extra[key] = clonePlain(raw.extra[key]);
    }
  }
  seen.delete(raw);
  return topic;
}

export function normalizeSheet(raw, index = 0) {
  if (!raw || typeof raw !== 'object') throw new Error(t('脑图画布数据无效'));
  const root = normalizeTopic(raw.root || raw.rootTopic || newTopic(t('中心主题')));
  const fallbackTitle = t('画布 {n}', { n: index + 1 });
  const sheet = {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid('sheet'),
    title: stripHtml(raw.title || fallbackTitle) || fallbackTitle,
    skeleton: normalizeSkeleton(raw.skeleton, 'logic-right'),
    root,
  };
  if (raw.xmind && typeof raw.xmind === 'object') sheet.xmind = clonePlain(raw.xmind);
  return sheet;
}

function clonePlain(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

export function createDoc({ name = t('未命名脑图.mmap'), root = null, skeleton = 'logic-right', settings = null, sheets = null } = {}) {
  const normalizedSheets = Array.isArray(sheets) && sheets.length
    ? sheets.map((sheet, index) => normalizeSheet(sheet, index))
    : [{ id: uid('sheet'), title: t('画布 {n}', { n: 1 }), skeleton: normalizeSkeleton(skeleton), root: root || newTopic(t('中心主题')) }];
  const firstRoot = normalizedSheets[0].root;
  const unnamed = t('未命名脑图');
  return {
    format: DOC_FORMAT,
    version: DOC_VERSION,
    name: String(name || (firstRoot.title || unnamed) + '.mmap'),
    title: stripHtml(firstRoot.title || unnamed) || unnamed,
    activeSheet: 0,
    settings: normalizeSettings(settings),
    sheets: normalizedSheets,
  };
}

export function normalizeDoc(raw) {
  if (!raw || typeof raw !== 'object') throw new Error(t('文件内容不是有效的脑图数据'));
  if (raw.format && raw.format !== DOC_FORMAT && !LEGACY_DOC_FORMATS.includes(raw.format)) {
    throw new Error(t('不支持的脑图文件格式'));
  }
  if (!Array.isArray(raw.sheets) || !raw.sheets.length) throw new Error(t('脑图文件缺少画布数据'));
  const sheets = raw.sheets.map((sheet, index) => normalizeSheet(sheet, index));
  const active = Math.min(sheets.length - 1, Math.max(0, Number(raw.activeSheet) || 0));
  const unnamed = t('未命名脑图');
  return {
    format: DOC_FORMAT,
    version: DOC_VERSION,
    name: typeof raw.name === 'string' && raw.name ? raw.name : t('未命名脑图.mmap'),
    title: stripHtml(raw.title || sheets[active].root.title || unnamed) || unnamed,
    activeSheet: active,
    settings: normalizeSettings(raw.settings),
    sheets,
  };
}

export function parseMmap(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error(t('无法解析 .mmap 文件（不是有效的 JSON）'));
  }
  return normalizeDoc(raw);
}

export function cloneDoc(doc) {
  return clonePlain(doc);
}

export function serializeDoc(doc) {
  return JSON.stringify(doc, null, 2);
}

export function getActiveSheet(doc) {
  return doc.sheets[Math.min(doc.sheets.length - 1, Math.max(0, doc.activeSheet || 0))];
}

export function walkTopics(root, callback, depth = 0, parent = null, index = 0) {
  callback(root, depth, parent, index);
  if (!Array.isArray(root.children)) return;
  root.children.forEach((child, i) => walkTopics(child, callback, depth + 1, root, i));
}

export function findTopic(root, id) {
  let found = null;
  const visit = (topic, depth, parent, index) => {
    if (found) return;
    if (topic.id === id) {
      found = { topic, depth, parent, index };
      return;
    }
    for (let i = 0; i < (topic.children || []).length; i++) {
      visit(topic.children[i], depth + 1, topic, i);
      if (found) return;
    }
  };
  visit(root, 0, null, 0);
  return found;
}

export function countTopics(root) {
  let count = 0;
  walkTopics(root, () => {
    count += 1;
  });
  return count;
}

export function maxDepth(root) {
  let max = 0;
  walkTopics(root, (_topic, depth) => {
    if (depth > max) max = depth;
  });
  return max;
}

export function countDescendants(topic) {
  let count = 0;
  for (const child of topic.children || []) {
    count += 1;
    count += countDescendants(child);
  }
  return count;
}

export function addChild(root, parentId, title = t('新主题')) {
  const found = findTopic(root, parentId);
  if (!found) throw new Error(t('找不到父主题'));
  found.topic.collapsed = false;
  const child = newTopic(title);
  found.topic.children.push(child);
  return child;
}

export function addSibling(root, nodeId, title = t('新主题')) {
  const found = findTopic(root, nodeId);
  if (!found) throw new Error(t('找不到当前主题'));
  if (!found.parent) {
    return addChild(root, root.id, title);
  }
  const sibling = newTopic(title);
  found.parent.children.splice(found.index + 1, 0, sibling);
  return sibling;
}

export function removeTopic(root, nodeId) {
  const found = findTopic(root, nodeId);
  if (!found || !found.parent) return null;
  found.parent.children.splice(found.index, 1);
  return found.parent.id;
}

/**
 * Reorder/reparent a topic using id-based newParentId and optional beforeId.
 * Used by drag & drop; guards against moving a topic into its own descendant.
 */
export function moveTopic(root, nodeId, newParentId, beforeId = null) {
  const source = findTopic(root, nodeId);
  const target = findTopic(root, newParentId);
  if (!source || !target || !source.parent) return false;
  if (nodeId === newParentId) return false;
  const isDescendant = (topic, id) => {
    if (topic.id === id) return true;
    return (topic.children || []).some((child) => isDescendant(child, id));
  };
  if (isDescendant(source.topic, newParentId)) return false;
  source.parent.children.splice(source.index, 1);
  target.topic.collapsed = false;
  let insertAt = target.topic.children.length;
  if (beforeId) {
    const idx = target.topic.children.findIndex((child) => child.id === beforeId);
    if (idx >= 0) insertAt = idx;
  }
  target.topic.children.splice(insertAt, 0, source.topic);
  return true;
}

export function buildDemoDoc() {
  return normalizeDoc(JSON.parse(JSON.stringify(DEMO_SAMPLES.en)));
}

export function createBlankDoc() {
  return createDoc({ name: t('未命名脑图.mmap'), root: newTopic(t('中心主题')), settings: { bg: 'white' } });
}
