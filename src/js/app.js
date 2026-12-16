import { parseXmind } from './xmind.js';
import {
  LINE_NAMES,
  SKELETONS,
  addChild,
  addSibling,
  cloneDoc,
  countTopics,
  createBlankDoc,
  createDoc,
  findTopic,
  getActiveSheet,
  maxDepth,
  newTopic,
  normalizeDoc,
  parseMmap,
  removeTopic,
  serializeDoc,
  uid,
} from './model.js';
import { buildSceneLayout } from './layout.js';
import { connectorPath } from './connectors.js';
import { THEMES, FONT_FAMILY, getTheme, getBranchColor, mixColor, resolveVisual } from './themes.js';
import { MARKER_GROUPS, resolveMarker, markersToText } from './markers.js';
import { exportPng, renderPngCanvas } from './export-png.js';
import { buildXlsx, buildXlsxPreview } from './export-xlsx.js';
import { buildXmind } from './export-xmind.js';
import {
  addRecentFile,
  baseName,
  bindCloseRequested,
  bindFileDrop,
  getFileAssociation,
  getLaunchFile,
  isDesktopAvailable,
  loadAssocPrefs,
  loadRecentFiles,
  pickOpenFile,
  readDesktopFile,
  saveAssocPrefs,
  saveFileToDisk,
  saveRecentFiles,
  setFileAssociation,
  syncFileAssociations,
} from './desktop.js';
import {
  DEFAULT_AI_CONFIG,
  generateArticleFromOutline,
  generateMindmapFromText,
  loadAiConfig,
  mindmapToOutline,
  saveAiConfig,
  testConnection,
} from './ai.js';
import { LOCALES, getLocale, initStaticI18n, setLocale as setI18nLocale, t } from './i18n.js';
import { DEMO_SAMPLES } from './demo-samples.js';

const $ = (id) => document.getElementById(id);
const SVG_NS = 'http://www.w3.org/2000/svg';
const LEVEL_KEYS = ['根节点', '一级分支', '二级主题', '三级主题', '四级主题', '五级主题', '六级主题', '七级主题', '八级主题', '九级主题', '十级主题'];
const TAB_IDS = ['style', 'canvas', 'outline', 'export', 'ai'];
const UI_THEME_KEY = 'mindmap-ui-theme';
const DROPPABLE_EXTENSIONS = ['xmind', 'mmap', 'json'];

const state = {
  doc: createBlankDoc(),
  sourceKind: 'mmap',
  desktopDropBound: false,
  selectedId: null,
  activeTab: 'style',
  panelOpen: true,
  zoom: 0.75,
  scene: null,
  nodeEls: new Map(),
  history: [],
  historyIndex: 0,
  dirty: false,
  fileStateLabel: '新建',
  sourceStatus: { key: '未命名脑图' },
  assocStatus: null,
  editingId: null,
  editOriginal: '',
  editCancelled: false,
  editCleanup: null,
  aiConfig: loadAiConfig(),
  aiBusy: false,
  pngScale: 2,
  pngBg: 'white',
  textMode: 'outline',
  exporting: false,
  xlsxOptions: { branchStripe: true, includeMarkers: true, mergeCells: true },
  uiTheme: 'light',
  recentFiles: [],
  assocPrefs: loadAssocPrefs(),
  pendingUnsaved: null,
};

const els = {};
let measureCtx = null;
let toastTimer = null;
let panDrag = null;

/* ---------- measuring & scene ---------- */

function initMeasure() {
  const canvas = document.createElement('canvas');
  measureCtx = canvas.getContext('2d');
}

function measureText(text, font) {
  if (!measureCtx) return Array.from(String(text)).length * 8;
  measureCtx.font = font;
  return measureCtx.measureText(String(text)).width;
}

function buildScene() {
  const sheet = getActiveSheet(state.doc);
  return buildSceneLayout(sheet, state.doc.settings, measureText);
}

/* ---------- rendering ---------- */

function isDarkTextColor(color) {
  const value = String(color || '').trim().toLowerCase();
  return value === '#fff' || value === '#ffffff' || value === 'white';
}

function createNodeElement(node) {
  const el = document.createElement('div');
  const dark = isDarkTextColor(node.visual.textColor);
  el.className =
    'node l' + Math.min(node.level, 3) + (node.level === 0 ? ' root' : '') + (dark ? ' dark' : '') + (node.collapsed ? ' collapsed' : '');
  if (node.id === state.selectedId) el.classList.add('selected');
  el.dataset.id = node.id;
  el.style.left = node.x + 'px';
  el.style.top = node.y + 'px';
  el.style.width = node.w + 'px';
  el.style.height = node.h + 'px';
  el.style.padding = `0 ${node.visual.padX}px`;
  el.style.borderRadius = (node.visual.radius >= 999 ? 999 : node.visual.radius) + 'px';
  el.style.color = node.visual.textColor;
  el.style.fontSize = node.visual.fontSize + 'px';
  el.style.fontWeight = String(node.visual.fontWeight);
  el.style.lineHeight = node.visual.lineHeight + 'px';
  el.style.background = node.visual.fillTop
    ? `linear-gradient(180deg, ${node.visual.fillTop} 0%, ${node.visual.fill} 100%)`
    : node.visual.fill;
  el.style.setProperty('--label-bg', dark ? '#ffffff' : mixColor(node.branchColor, '#ffffff', 0.86));
  el.style.setProperty('--label-ink', mixColor(node.branchColor, '#1f2937', 0.35));

  const txt = document.createElement('span');
  txt.className = 'txt';
  txt.textContent = node.lines.join('\n');
  el.appendChild(txt);

  if (node.markers.length) {
    const wrap = document.createElement('span');
    wrap.className = 'markers';
    for (const marker of node.markers) {
      const span = document.createElement('span');
      span.className = 'mk' + (marker.generic ? ' generic' : marker.glyphMode ? ' glyph' : '');
      if (!marker.generic) span.style.setProperty('--mc', marker.color);
      const markerLabel = markerLabelOf(marker);
      span.textContent = marker.generic ? markerLabel : marker.glyph;
      span.title = markerLabel;
      span.setAttribute('aria-label', markerLabel);
      wrap.appendChild(span);
    }
    el.appendChild(wrap);
  }

  if (node.labels.length) {
    const wrap = document.createElement('span');
    wrap.className = 'labels';
    for (const label of node.labels) {
      const span = document.createElement('span');
      span.className = 'label-chip';
      span.textContent = label;
      wrap.appendChild(span);
    }
    el.appendChild(wrap);
  }

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'add-badge';
  addBtn.dataset.action = 'add-child';
  addBtn.textContent = '+';
  addBtn.title = t('新建子主题 (Tab)');
  addBtn.setAttribute('aria-label', t('新建子主题'));
  addBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    selectNode(node.id);
    addTopic('child');
  });
  el.appendChild(addBtn);

  if (node.hasChildren) {
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'fold-badge';
    badge.dataset.action = 'fold';
    badge.textContent = node.collapsed ? String(node.hiddenCount) : '−';
    badge.title = node.collapsed ? t('展开 {n} 个子主题', { n: node.hiddenCount }) : t('折叠子主题');
    badge.setAttribute('aria-label', badge.title);
    badge.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleCollapse(node.id);
    });
    el.appendChild(badge);
  }

  el.addEventListener('click', () => {
    if (state.editingId) return;
    selectNode(node.id);
  });
  el.addEventListener('dblclick', (event) => {
    event.preventDefault();
    startEditing(node.id);
  });
  return el;
}

function renderMap() {
  const scene = state.scene;
  const settings = state.doc.settings;
  if (!scene) return;

  els.map.style.width = scene.width + 'px';
  els.map.style.height = scene.height + 'px';
  els.map.style.transform = `scale(${state.zoom})`;
  els.wires.setAttribute('width', String(scene.width));
  els.wires.setAttribute('height', String(scene.height));
  els.wires.setAttribute('viewBox', `0 0 ${scene.width} ${scene.height}`);

  const wiresFrag = document.createDocumentFragment();
  for (const node of scene.nodes) {
    if (!node.parent) continue;
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', connectorPath(node.parent, node, scene.skeleton, settings.lineStyle));
    path.setAttribute('stroke', node.branchColor);
    path.setAttribute('stroke-width', String(settings.lineWidth));
    path.setAttribute('opacity', '.95');
    wiresFrag.appendChild(path);
  }
  els.wires.replaceChildren(wiresFrag);

  const nodesFrag = document.createDocumentFragment();
  state.nodeEls = new Map();
  for (const node of scene.nodes) {
    const el = createNodeElement(node);
    state.nodeEls.set(node.id, el);
    nodesFrag.appendChild(el);
  }
  els.nodes.replaceChildren(nodesFrag);
  applyZoom();
}

function applyZoom() {
  const scene = state.scene;
  if (!scene) return;
  const pct = Math.round(state.zoom * 100) + '%';
  els.map.style.transform = `scale(${state.zoom})`;
  els.mapFit.style.width = scene.width * state.zoom + 'px';
  els.mapFit.style.height = scene.height * state.zoom + 'px';
  els.zoomPct.textContent = pct;
  els.zoomStatus.textContent = pct;
}

function updateCanvasBackground() {
  const bg = state.doc.settings.bg;
  els.stage.classList.remove('dots', 'alpha');
  if (bg === 'dots') els.stage.classList.add('dots');
  else if (bg === 'alpha') els.stage.classList.add('alpha');
}

function renderAll() {
  state.scene = buildScene();
  if (!state.scene.byId.has(state.selectedId)) state.selectedId = state.scene.root.id;
  updateCanvasBackground();
  renderMap();
  syncAllUI();
}

/* ---------- selection, inspector, chips ---------- */

function selectNode(id) {
  if (!state.scene || !state.scene.byId.has(id)) return;
  const previous = state.nodeEls.get(state.selectedId);
  if (previous) previous.classList.remove('selected');
  state.selectedId = id;
  const next = state.nodeEls.get(id);
  if (next) next.classList.add('selected');
  syncSelectionUI();
  if (state.activeTab === 'outline') renderOutline();
  if ($('markersPop').classList.contains('show')) renderMarkersPopover();
}

function markerLabelOf(marker) {
  const id = String((marker && marker.id) || '');
  if (/^priority-[1-7]$/.test(id)) return t('优先级 {n}', { n: id.slice(-1) });
  if (marker && marker.label && marker.label !== '标记') return t(marker.label);
  if (marker && marker.generic) return t(marker.label || '标记');
  return t(marker.label);
}

function skeletonName(id) {
  const skeleton = SKELETONS.find((s) => s.id === id);
  return skeleton ? t(skeleton.name) : id;
}

function levelLabel(level) {
  const key = LEVEL_KEYS[level];
  return key ? t(key) : t('{n} 级主题', { n: level });
}

function colorInputValue(color, fallback) {
  let value = String(color || '').trim();
  if (/^#[0-9a-f]{3}$/i.test(value)) value = '#' + value[1] + value[1] + value[2] + value[2] + value[3] + value[3];
  return /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;
}

function syncSelectionUI() {
  const sheet = getActiveSheet(state.doc);
  const found = findTopic(sheet.root, state.selectedId);
  if (!found) return;
  const topic = found.topic;
  const sceneNode = state.scene.byId.get(state.selectedId);
  const level = found.depth;
  const label = levelLabel(level);
  els.selInfo.textContent = `${topic.title || t('未命名主题')} · ${label}`;
  els.selInfo.title = topic.title;
  els.selLevel.textContent = label;
  const childCount = topic.children.length;
  els.selChildInfo.textContent = childCount
    ? topic.collapsed
      ? t('{n} 个（已折叠）', { n: childCount })
      : t('{n} 个', { n: childCount })
    : t('无');
  els.toggleCollapseBtn.disabled = childCount === 0;
  els.toggleCollapseBtn.textContent = topic.collapsed ? t('展开子主题') : t('折叠子主题');

  const visual =
    sceneNode?.visual ||
    resolveVisual(topic, level, level === 0 ? '#26357d' : '#64748b', state.doc.settings);
  els.shapeSelect.value = topic.style.shape || '';
  els.fillColor.value = colorInputValue(visual.fill, '#f16f6f');
  els.clearFill.disabled = !topic.style.fill;
  els.textColor.value = colorInputValue(visual.textColor, '#ffffff');
  els.clearText.disabled = !topic.style.color;
  els.noteInput.value = topic.note || '';
}

function sourceStatusText() {
  const status = state.sourceStatus;
  if (status && typeof status === 'object') return t(status.key, status.vars);
  return t(status || '本地脑图');
}

function updateFileUI() {
  els.fileName.textContent = state.doc.name || t('未命名脑图.mmap');
  els.fileName.title = state.doc.name || '';
  els.fileState.textContent = state.dirty ? t('已修改') : t(state.fileStateLabel);
  els.fileState.classList.toggle('dirty', state.dirty);
  const status = sourceStatusText();
  els.fileStatus.textContent = '● ' + status;
  els.fileStatus.title = status;
}

function syncAllUI() {
  const sheet = getActiveSheet(state.doc);
  const settings = state.doc.settings;
  const theme = getTheme(settings.theme);
  const scene = state.scene;

  updateFileUI();
  els.skName.textContent = skeletonName(sheet.skeleton);
  els.themeName.textContent = settings.rainbow ? t(theme.name) : t('单色分支');
  const total = countTopics(sheet.root);
  const visible = scene ? scene.nodes.length : total;
  els.nodeCount.textContent = t('{n} 个主题', { n: total }) + (visible !== total ? t('（可见 {n}）', { n: visible }) : '');
  els.statusCount.textContent = t('主题 {n}', { n: total }) + (visible !== total ? t(' · 可见 {n}', { n: visible }) : '');
  els.skStatus.textContent = t('骨架：{skeleton} · 连接：{line}', {
    skeleton: skeletonName(sheet.skeleton),
    line: t(LINE_NAMES[settings.lineStyle]),
  });
  els.zoomStatus.textContent = Math.round(state.zoom * 100) + '%';

  // sheet selector
  if (state.doc.sheets.length > 1) {
    els.sheetWrap.hidden = false;
    els.sheetSelect.replaceChildren(
      ...state.doc.sheets.map((s, index) => {
        const option = document.createElement('option');
        option.value = String(index);
        option.textContent = s.title || t('画布 {n}', { n: index + 1 });
        return option;
      }),
    );
    els.sheetSelect.value = String(state.doc.activeSheet);
  } else {
    els.sheetWrap.hidden = true;
  }

  // canvas tab controls
  els.skSelect.value = sheet.skeleton;
  els.lineStyle.value = settings.lineStyle;
  document.querySelectorAll('#lineSeg button').forEach((b) => b.classList.toggle('on', b.dataset.line === settings.lineStyle));
  els.lineWidth.value = settings.lineWidth;
  els.lineWidthVal.textContent = settings.lineWidth;
  document.querySelectorAll('#themeMini button').forEach((b) => b.classList.toggle('active', b.dataset.theme === settings.theme));
  document.querySelectorAll('#bgSeg button').forEach((b) => b.classList.toggle('on', b.dataset.bg === settings.bg));
  els.markerToggle.checked = settings.showMarkers !== false;
  els.labelToggle.checked = settings.showLabels !== false;
  if (els.xlsxStripe) els.xlsxStripe.checked = state.xlsxOptions.branchStripe;
  if (els.xlsxMarkers) els.xlsxMarkers.checked = state.xlsxOptions.includeMarkers;
  if (els.xlsxMerge) els.xlsxMerge.checked = state.xlsxOptions.mergeCells;

  // style tab global controls
  els.radius.value = settings.radius;
  els.radiusVal.textContent = settings.radius;
  els.fontSize.value = settings.fontSize;
  els.fontSizeVal.textContent = settings.fontSize;

  // history
  els.undoBtn.disabled = state.historyIndex <= 0;
  els.redoBtn.disabled = state.historyIndex >= state.history.length - 1;

  // active nav / tabs
  document.querySelectorAll('[data-tab-open]').forEach((b) => b.classList.toggle('active', b.dataset.tabOpen === state.activeTab));
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === state.activeTab));

  syncSelectionUI();
  renderOutline();
  updateExportPreview();
  syncMenuStateUI();
}

function updateExportPreview() {
  if (!els.xlsxPreview) return;
  const sheet = getActiveSheet(state.doc);
  const settings = state.doc.settings;
  let preview;
  try {
    preview = buildXlsxPreview(sheet, settings, 6, state.xlsxOptions);
  } catch {
    return;
  }
  const first = preview.headers[0] || t('一级主题');
  const last = preview.headers[preview.headers.length - 1] || first;
  els.xlsxSummary.textContent = preview.totalRows
    ? t('{first} → {last} · {rows} 行', {
        first: first.replace(/(主题|主題)$/, ''),
        last,
        rows: preview.totalRows,
      })
    : t('空');
  els.xlsxPreview.replaceChildren();
  if (!preview.rows.length) {
    const empty = document.createElement('div');
    empty.className = 'xls-empty';
    empty.textContent = t('当前画布没有可导出的主题');
    els.xlsxPreview.appendChild(empty);
    return;
  }
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  for (const header of preview.headers) {
    const th = document.createElement('th');
    th.textContent = header;
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  const theme = getTheme(settings.theme);
  for (const row of preview.rows) {
    const tr = document.createElement('tr');
    for (let i = 0; i < preview.headers.length; i++) {
      const td = document.createElement('td');
      const value = row.cells[i] || '';
      td.textContent = value;
      td.title = value;
      if (i === 0 && state.xlsxOptions.branchStripe) {
        td.className = 'stripe';
        td.style.setProperty('--c', getBranchColor(theme, row.branchIndex, settings.rainbow));
      }
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  els.xlsxPreview.appendChild(table);
}

/* ---------- history ---------- */

function resetHistory() {
  state.history = [cloneDoc(state.doc)];
  state.historyIndex = 0;
}

function pushHistory() {
  if (state.historyIndex < state.history.length - 1) state.history.splice(state.historyIndex + 1);
  state.history.push(cloneDoc(state.doc));
  if (state.history.length > 80) state.history.shift();
  state.historyIndex = state.history.length - 1;
}

function undo() {
  if (state.editingId) finishEditing();
  if (state.historyIndex <= 0) {
    showToast(t('没有可撤销的操作'));
    return;
  }
  state.historyIndex -= 1;
  state.doc = cloneDoc(state.history[state.historyIndex]);
  state.dirty = true;
  renderAll();
  showToast(t('已撤销'));
}

function redo() {
  if (state.editingId) finishEditing();
  if (state.historyIndex >= state.history.length - 1) {
    showToast(t('没有可重做的操作'));
    return;
  }
  state.historyIndex += 1;
  state.doc = cloneDoc(state.history[state.historyIndex]);
  state.dirty = true;
  renderAll();
  showToast(t('已重做'));
}

/* ---------- editing ---------- */

function startEditing(id) {
  if (state.editingId) finishEditing();
  const sceneNode = state.scene?.byId.get(id);
  const el = state.nodeEls?.get(id);
  if (!sceneNode || !el) return;
  const txt = el.querySelector('.txt');
  if (!txt) return;
  state.editingId = id;
  state.editOriginal = sceneNode.topic.title;
  state.editCancelled = false;
  txt.textContent = sceneNode.topic.title;
  try {
    txt.contentEditable = 'plaintext-only';
  } catch {
    txt.contentEditable = 'true';
  }
  if (txt.contentEditable !== 'plaintext-only') txt.contentEditable = 'true';
  txt.spellcheck = false;
  txt.classList.add('editing');

  const onKeyDown = (event) => {
    event.stopPropagation();
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      finishEditing();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      state.editCancelled = true;
      finishEditing();
    }
  };
  const onBlur = () => finishEditing();
  txt.addEventListener('keydown', onKeyDown);
  txt.addEventListener('blur', onBlur);
  state.editCleanup = () => {
    txt.removeEventListener('keydown', onKeyDown);
    txt.removeEventListener('blur', onBlur);
  };

  ensureNodeVisible(id);
  txt.focus();
  try {
    const range = document.createRange();
    range.selectNodeContents(txt);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  } catch {
    // selection is non-critical
  }
}

function finishEditing(forceCancel = false) {
  const id = state.editingId;
  if (!id) return;
  const el = state.nodeEls?.get(id);
  const txt = el?.querySelector('.txt');
  const cancel = forceCancel || state.editCancelled;
  const original = state.editOriginal;
  const raw = txt ? txt.innerText : original;
  if (state.editCleanup) state.editCleanup();
  state.editCleanup = null;
  state.editingId = null;
  state.editCancelled = false;
  state.editOriginal = '';
  if (txt) {
    txt.contentEditable = 'false';
    txt.classList.remove('editing');
    if (document.activeElement === txt) {
      try {
        txt.blur();
      } catch {
        // ignore
      }
    }
  }
  if (cancel) {
    const node = state.scene?.byId.get(id);
    if (txt && node) txt.textContent = node.lines.join('\n');
    return;
  }
  const title = String(raw || '').replace(/\r/g, '').trim() || t('未命名主题');
  if (title !== original) {
    const root = getActiveSheet(state.doc).root;
    const found = findTopic(root, id);
    if (found) {
      found.topic.title = title;
      if (found.depth === 0) state.doc.title = title;
      pushHistory();
      state.dirty = true;
      renderAll();
      showToast(t('主题已更新'));
      return;
    }
  }
  const node = state.scene?.byId.get(id);
  if (txt && node) txt.textContent = node.lines.join('\n');
}

/* ---------- mutations ---------- */

function addTopic(mode) {
  if (state.editingId) finishEditing();
  const root = getActiveSheet(state.doc).root;
  const target = state.selectedId || root.id;
  let created;
  if (mode === 'child') created = addChild(root, target, t('新主题'));
  else created = addSibling(root, target, t('新主题'));
  pushHistory();
  state.dirty = true;
  state.selectedId = created.id;
  renderAll();
  ensureNodeVisible(created.id);
  requestAnimationFrame(() => startEditing(created.id));
}

function deleteSelected() {
  if (state.editingId) finishEditing();
  const root = getActiveSheet(state.doc).root;
  const id = state.selectedId;
  if (id === root.id) {
    showToast(t('根主题不能删除'));
    return;
  }
  const parentId = removeTopic(root, id);
  if (!parentId) return;
  pushHistory();
  state.dirty = true;
  state.selectedId = parentId;
  renderAll();
  if ($('markersPop').classList.contains('show')) renderMarkersPopover();
  showToast(t('已删除主题'));
}

function toggleCollapse(id = state.selectedId) {
  if (state.editingId) finishEditing();
  const root = getActiveSheet(state.doc).root;
  const found = findTopic(root, id);
  if (!found || !found.topic.children.length) return;
  found.topic.collapsed = !found.topic.collapsed;
  pushHistory();
  state.dirty = true;
  state.selectedId = id;
  renderAll();
  ensureNodeVisible(id);
  if ($('markersPop').classList.contains('show')) renderMarkersPopover();
}

function findPath(root, id) {
  const path = [];
  const visit = (topic) => {
    path.push(topic);
    if (topic.id === id) return true;
    for (const child of topic.children) {
      if (visit(child)) return true;
    }
    path.pop();
    return false;
  };
  return visit(root) ? path : null;
}

function revealTopic(id) {
  const root = getActiveSheet(state.doc).root;
  const path = findPath(root, id);
  if (!path) return false;
  let changed = false;
  for (const topic of path.slice(0, -1)) {
    if (topic.collapsed) {
      topic.collapsed = false;
      changed = true;
    }
  }
  if (changed) {
    pushHistory();
    state.dirty = true;
    renderAll();
  }
  return changed;
}

function applySelectedMutation(mutator, message) {
  if (state.editingId) finishEditing();
  const root = getActiveSheet(state.doc).root;
  const found = findTopic(root, state.selectedId);
  if (!found) return;
  mutator(found.topic, found);
  pushHistory();
  state.dirty = true;
  renderAll();
  if ($('markersPop').classList.contains('show')) renderMarkersPopover();
  if (message) showToast(message);
}

function setNodeStyle(key, value) {
  applySelectedMutation((topic) => {
    if (value == null || value === '') delete topic.style[key];
    else topic.style[key] = value;
  });
}

function toggleMarker(markerId) {
  applySelectedMutation((topic) => {
    const index = topic.markers.indexOf(markerId);
    if (index >= 0) topic.markers.splice(index, 1);
    else topic.markers.push(markerId);
  });
}

function addLabel(text) {
  const label = String(text || '').trim().slice(0, 80);
  if (!label) return;
  const root = getActiveSheet(state.doc).root;
  const found = findTopic(root, state.selectedId);
  if (!found) return;
  if (found.topic.labels.includes(label)) {
    showToast(t('标签已存在'));
    return;
  }
  applySelectedMutation((topic) => topic.labels.push(label));
}

function removeLabel(label) {
  applySelectedMutation((topic) => {
    const index = topic.labels.indexOf(label);
    if (index >= 0) topic.labels.splice(index, 1);
  });
}

/* ---------- zoom & navigation ---------- */

function setZoom(value, options = {}) {
  const next = Math.min(2, Math.max(0.2, Math.round(Number(value) * 1000) / 1000));
  if (!Number.isFinite(next)) return;
  if (next === state.zoom) {
    applyZoom();
    return;
  }
  const pan = els.canvasPan;
  const old = state.zoom;
  const rect = pan.getBoundingClientRect();
  const anchorX = options.clientX != null ? options.clientX - rect.left : pan.clientWidth / 2;
  const anchorY = options.clientY != null ? options.clientY - rect.top : pan.clientHeight / 2;
  const mapX = (pan.scrollLeft + anchorX) / old;
  const mapY = (pan.scrollTop + anchorY) / old;
  state.zoom = next;
  applyZoom();
  if (!options.keepScroll) {
    pan.scrollLeft = Math.max(0, mapX * next - anchorX);
    pan.scrollTop = Math.max(0, mapY * next - anchorY);
  }
}

function chooseInitialView() {
  const pan = els.canvasPan;
  const scene = state.scene;
  if (!scene) return;
  const fitW = Math.max(220, pan.clientWidth - 36) / Math.max(1, scene.width);
  let zoom = Math.min(0.85, Math.max(0.5, fitW));
  zoom = Math.round(zoom * 100) / 100;
  state.zoom = zoom;
  applyZoom();
  scrollRootIntoView();
}

function scrollRootIntoView() {
  const pan = els.canvasPan;
  const scene = state.scene;
  if (!scene) return;
  const zoom = state.zoom;
  const root = scene.root;
  const skeleton = scene.skeleton;
  let left = 0;
  if (skeleton === 'logic-left') left = Math.max(0, scene.width * zoom - pan.clientWidth);
  else if (skeleton === 'org' || skeleton === 'fishbone') {
    left = Math.max(0, (root.x + root.w / 2) * zoom - pan.clientWidth / 2);
  }
  const top = Math.max(0, (root.y + root.h / 2) * zoom - pan.clientHeight / 2 + 8);
  pan.scrollLeft = left;
  pan.scrollTop = top;
}

function scrollNodeIntoView(id, center = false) {
  const node = state.scene?.byId.get(id);
  if (!node) return;
  const pan = els.canvasPan;
  const zoom = state.zoom;
  const left = node.x * zoom;
  const top = node.y * zoom;
  const width = node.w * zoom;
  const height = node.h * zoom;
  const topSafe = 56;
  const bottomSafe = 78;
  const sideSafe = 28;
  const visible =
    left >= pan.scrollLeft + sideSafe &&
    left + width <= pan.scrollLeft + pan.clientWidth - sideSafe &&
    top >= pan.scrollTop + topSafe &&
    top + height <= pan.scrollTop + pan.clientHeight - bottomSafe;
  if (!center && visible) return;
  if (center || !visible) {
    pan.scrollLeft = Math.max(0, left - (pan.clientWidth - width) / 2);
    pan.scrollTop = Math.max(0, top - (pan.clientHeight - height) / 2 - 4);
  }
}

function ensureNodeVisible(id) {
  const node = state.scene?.byId.get(id);
  if (!node) return;
  scrollNodeIntoView(id, false);
}

function fitToCanvas() {
  const pan = els.canvasPan;
  const scene = state.scene;
  if (!scene) return;
  const zoom = Math.min((pan.clientWidth - 36) / scene.width, (pan.clientHeight - 36) / scene.height, 1.5);
  state.zoom = Math.min(2, Math.max(0.2, Math.round(zoom * 100) / 100));
  applyZoom();
  pan.scrollLeft = Math.max(0, (scene.width * state.zoom - pan.clientWidth) / 2);
  pan.scrollTop = Math.max(0, (scene.height * state.zoom - pan.clientHeight) / 2);
}

/* ---------- notifications ---------- */

function showToast(message, duration = 2200) {
  els.toast.textContent = String(message == null ? '' : message);
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), duration);
}

function showError(error) {
  const message = error && error.message ? error.message : error ? String(error) : t('发生错误');
  showToast(message, 3600);
}

/* ---------- tabs & panel ---------- */

function setPanel(open) {
  state.panelOpen = Boolean(open);
  els.inspector.classList.toggle('hidden', !open);
  els.panelToggle.classList.toggle('on', open);
  els.panelToggle.setAttribute('aria-pressed', open ? 'true' : 'false');
  const tip = open ? t('隐藏属性面板') : t('显示属性面板');
  els.panelToggle.setAttribute('data-tip', tip);
  els.panelToggle.setAttribute('aria-label', tip);
}

function activateTab(tab) {
  if (!TAB_IDS.includes(tab)) return;
  state.activeTab = tab;
  setPanel(true);
  for (const key of TAB_IDS) {
    const body = $('tab-' + key);
    if (body) body.hidden = key !== tab;
  }
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
  document.querySelectorAll('[data-tab-open]').forEach((b) => b.classList.toggle('active', b.dataset.tabOpen === tab));
  if (tab === 'export') updateExportPreview();
  if (tab === 'outline') renderOutline();
}

/* ---------- popovers ---------- */

const SKELETON_ICONS = {
  'logic-right': '<svg viewBox="0 0 90 48"><rect x="4" y="19" width="20" height="10" rx="3"/><rect x="56" y="6" width="28" height="8" rx="3"/><rect x="56" y="20" width="28" height="8" rx="3"/><rect x="56" y="34" width="28" height="8" rx="3"/><path d="M24 24 C38 24 42 10 56 10M24 24 H56M24 24 C38 24 42 38 56 38"/></svg>',
  'logic-left': '<svg viewBox="0 0 90 48"><rect x="66" y="19" width="20" height="10" rx="3"/><rect x="6" y="6" width="28" height="8" rx="3"/><rect x="6" y="20" width="28" height="8" rx="3"/><rect x="6" y="34" width="28" height="8" rx="3"/><path d="M66 24 C52 24 48 10 34 10M66 24 H34M66 24 C52 24 48 38 34 38"/></svg>',
  org: '<svg viewBox="0 0 90 48"><rect x="35" y="2" width="20" height="9" rx="3"/><rect x="5" y="30" width="22" height="9" rx="3"/><rect x="34" y="30" width="22" height="9" rx="3"/><rect x="63" y="30" width="22" height="9" rx="3"/><path d="M45 11 V20 M16 20 V30M45 20 V30M74 20 V30M16 20 H74"/></svg>',
  fishbone: '<svg viewBox="0 0 90 48"><rect x="2" y="20" width="18" height="9" rx="3"/><path d="M20 24 H84M26 24 L40 8M40 24 L54 40M54 24 L68 8"/><rect x="70" y="4" width="18" height="7" rx="2"/><rect x="70" y="36" width="18" height="7" rx="2"/></svg>',
  bracket: '<svg viewBox="0 0 90 48"><rect x="6" y="19" width="22" height="10" rx="3"/><path d="M28 24 H38 M38 6 V42 M38 12 H48M38 24 H48M38 36 H48"/><rect x="50" y="8" width="30" height="8" rx="3"/><rect x="50" y="20" width="30" height="8" rx="3"/><rect x="50" y="32" width="30" height="8" rx="3"/></svg>',
};

function renderSkeletonPopover() {
  const current = getActiveSheet(state.doc).skeleton;
  const logic = ['logic-right', 'logic-left', 'org'];
  const other = ['fishbone', 'bracket'];
  const fill = (container, ids) => {
    container.replaceChildren();
    for (const id of ids) {
      const sk = SKELETONS.find((s) => s.id === id);
      if (!sk) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sk-card' + (current === id ? ' active' : '');
      button.dataset.sk = id;
      button.innerHTML = (SKELETON_ICONS[id] || '') + t(sk.name);
      button.addEventListener('click', () => {
        closePops();
        setSkeleton(id);
      });
      container.appendChild(button);
    }
  };
  fill(els.skGridLogic, logic);
  fill(els.skGridOther, other);
}

function renderOutline() {
  if (!els.outlineList) return;
  const root = getActiveSheet(state.doc).root;
  const theme = getTheme(state.doc.settings.theme);
  const rainbow = state.doc.settings.rainbow;
  if (els.outlineCount) els.outlineCount.textContent = t('{n} 个主题', { n: countTopics(root) });
  els.outlineList.replaceChildren();
  const fragment = document.createDocumentFragment();
  const visit = (topic, depth, branchIndex, color) => {
    const row = document.createElement('div');
    row.className = 'outline-row' + (topic.id === state.selectedId ? ' active' : '');
    row.style.paddingLeft = 4 + depth * 12 + 'px';
    row.style.setProperty('--c', color);
    const dot = document.createElement('i');
    const text = document.createElement('span');
    text.textContent = topic.title || t('未命名主题');
    row.appendChild(dot);
    row.appendChild(text);
    row.title = topic.title;
    row.addEventListener('click', () => {
      revealTopic(topic.id);
      selectNode(topic.id);
      scrollNodeIntoView(topic.id, true);
    });
    fragment.appendChild(row);
    topic.children.forEach((child, index) => {
      const childColor = depth === 0 ? getBranchColor(theme, index, rainbow) : color;
      const childBranch = depth === 0 ? index : branchIndex;
      visit(child, depth + 1, childBranch, childColor);
    });
  };
  visit(root, 0, -1, '#26357d');
  els.outlineList.appendChild(fragment);
}

function renderMarkersPopover() {
  const root = getActiveSheet(state.doc).root;
  const found = findTopic(root, state.selectedId);
  els.markersBody.replaceChildren();
  if (!found) return;
  const topic = found.topic;

  const target = document.createElement('div');
  target.className = 'marker-target';
  const targetLabel = document.createElement('span');
  targetLabel.textContent = t('当前主题：');
  const targetName = document.createElement('b');
  targetName.textContent = topic.title || t('未命名主题');
  target.appendChild(targetLabel);
  target.appendChild(targetName);
  els.markersBody.appendChild(target);

  // labels
  const labelTitle = document.createElement('div');
  labelTitle.className = 'mk-section';
  labelTitle.textContent = t('标签');
  els.markersBody.appendChild(labelTitle);

  const editor = document.createElement('div');
  editor.className = 'label-editor';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 80;
  input.placeholder = t('输入标签后回车');
  input.id = 'labelInput';
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.textContent = t('添加');
  const submit = () => {
    const value = input.value.trim();
    if (!value) return;
    addLabel(value);
  };
  addBtn.addEventListener('click', submit);
  input.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    }
  });
  editor.appendChild(input);
  editor.appendChild(addBtn);
  els.markersBody.appendChild(editor);

  if (topic.labels.length) {
    const list = document.createElement('div');
    list.className = 'label-list';
    for (const label of topic.labels) {
      const pill = document.createElement('span');
      pill.className = 'label-pill';
      const text = document.createElement('span');
      text.textContent = label;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.title = t('移除标签');
      remove.setAttribute('aria-label', t('移除标签 {label}', { label }));
      remove.addEventListener('click', () => removeLabel(label));
      pill.appendChild(text);
      pill.appendChild(remove);
      list.appendChild(pill);
    }
    els.markersBody.appendChild(list);
  }

  const addGroup = (label, items) => {
    if (!items.length) return;
    const title = document.createElement('div');
    title.className = 'mk-section';
    title.textContent = label;
    els.markersBody.appendChild(title);
    const row = document.createElement('div');
    row.className = 'mk-row';
    for (const item of items) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mk-opt' + (item.generic ? ' generic' : item.glyphMode ? ' glyph' : '') + (topic.markers.includes(item.id) ? ' on' : '');
      if (!item.generic) button.style.setProperty('--mc', item.color);
      const itemLabel = markerLabelOf(item);
      button.textContent = item.generic ? itemLabel : item.glyph;
      button.title = itemLabel;
      button.setAttribute('aria-label', itemLabel);
      button.addEventListener('click', () => toggleMarker(item.id));
      row.appendChild(button);
    }
    els.markersBody.appendChild(row);
  };

  const knownIds = new Set();
  for (const group of MARKER_GROUPS) {
    group.items.forEach((item) => knownIds.add(item.id));
    addGroup(t(group.label), group.items);
  }
  const unknown = topic.markers.filter((id) => !knownIds.has(id)).map((id) => resolveMarker(id));
  if (unknown.length) addGroup(t('来自 XMind 的其他标记'), unknown);

  if (!topic.markers.length && !unknown.length) {
    const hint = document.createElement('div');
    hint.className = 'marker-empty';
    hint.textContent = t('还没有标记。点击上方图标即可添加或移除。');
    els.markersBody.appendChild(hint);
  }
}

function closePops() {
  document.querySelectorAll('.pop.show').forEach((p) => p.classList.remove('show'));
}

function openPop(id) {
  const pop = $(id);
  if (!pop) return;
  const wasOpen = pop.classList.contains('show');
  closePops();
  if (wasOpen) return;
  if (id === 'skPop') renderSkeletonPopover();
  else if (id === 'markersPop') renderMarkersPopover();
  pop.classList.add('show');
}

/* ---------- theme / skeleton / line settings ---------- */

const THEME_ICONS = {
  light: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  dark: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
};

function loadUiTheme() {
  try {
    return globalThis.localStorage && localStorage.getItem(UI_THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function saveUiTheme(theme) {
  try {
    if (globalThis.localStorage) localStorage.setItem(UI_THEME_KEY, theme);
  } catch {
    // ignore storage failures
  }
}

function syncUiThemeUI() {
  const dark = state.uiTheme === 'dark';
  if (els.themeBtn) {
    const label = t(dark ? '切换为亮色主题' : '切换为暗色主题');
    els.themeBtn.innerHTML = dark ? THEME_ICONS.dark : THEME_ICONS.light;
    els.themeBtn.title = label;
    els.themeBtn.setAttribute('aria-label', label);
  }
  document.querySelectorAll('[data-cmd^="uiTheme:"]').forEach((b) => {
    const mark = b.querySelector('.menu-mark');
    if (mark) mark.textContent = b.dataset.cmd === 'uiTheme:' + state.uiTheme ? '✓' : '';
  });
}

function applyUiTheme(theme) {
  state.uiTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = state.uiTheme;
  document.documentElement.style.colorScheme = state.uiTheme;
  syncUiThemeUI();
}

function setUiTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  if (next === state.uiTheme) {
    syncUiThemeUI();
    return;
  }
  applyUiTheme(next);
  saveUiTheme(state.uiTheme);
  showToast(t(state.uiTheme === 'dark' ? '已切换为暗色主题' : '已切换为亮色主题'));
}

function toggleUiTheme() {
  setUiTheme(state.uiTheme === 'dark' ? 'light' : 'dark');
}

function syncMenuStateUI() {
  const sheet = getActiveSheet(state.doc);
  const settings = state.doc.settings;
  const markFor = (prefix, current) => {
    document.querySelectorAll(`[data-cmd^="${prefix}"]`).forEach((b) => {
      const mark = b.querySelector('.menu-mark');
      if (mark) mark.textContent = b.dataset.cmd === prefix + current ? '✓' : '';
    });
  };
  markFor('sk:', sheet.skeleton);
  markFor('theme:', settings.theme);
  markFor('bg:', settings.bg);
  markFor('line:', settings.lineStyle);
  const markersMark = document.querySelector('[data-cmd="toggleMarkers"] .menu-mark');
  if (markersMark) markersMark.textContent = settings.showMarkers !== false ? '✓' : '';
  const labelsMark = document.querySelector('[data-cmd="toggleLabels"] .menu-mark');
  if (labelsMark) labelsMark.textContent = settings.showLabels !== false ? '✓' : '';
  const currentKind = state.sourceKind === 'xmind' ? 'xmind' : 'mmap';
  const mmapMark = document.querySelector('[data-cmd="saveAsMmap"] .menu-mark');
  if (mmapMark) mmapMark.textContent = currentKind === 'mmap' ? '✓' : '';
  const xmindMark = document.querySelector('[data-cmd="saveAsXmind"] .menu-mark');
  if (xmindMark) xmindMark.textContent = currentKind === 'xmind' ? '✓' : '';
  syncUiThemeUI();
}

function setCanvasBackground(bg) {
  if (!['white', 'dots', 'alpha'].includes(bg)) return;
  if (state.editingId) finishEditing();
  if (state.doc.settings.bg === bg) {
    syncAllUI();
    return;
  }
  state.doc.settings.bg = bg;
  const bgName = t(bg === 'white' ? '纯白' : bg === 'dots' ? '点阵' : '透明');
  commitSettingsChange(t('画布背景：{name}', { name: bgName }));
}

function commitSettingsChange(message) {
  pushHistory();
  state.dirty = true;
  renderAll();
  if (message) showToast(message);
}

function setSkeleton(id) {
  if (!SKELETONS.some((s) => s.id === id)) return;
  if (state.editingId) finishEditing();
  const sheet = getActiveSheet(state.doc);
  if (sheet.skeleton === id) {
    syncAllUI();
    return;
  }
  sheet.skeleton = id;
  pushHistory();
  state.dirty = true;
  renderAll();
  scrollRootIntoView();
  showToast(t('骨架：{name}', { name: skeletonName(id) }));
}

function setLineStyle(value, silent = false) {
  if (!LINE_NAMES[value]) return;
  if (state.editingId) finishEditing();
  const settings = state.doc.settings;
  if (settings.lineStyle === value) {
    syncAllUI();
    return;
  }
  settings.lineStyle = value;
  pushHistory();
  state.dirty = true;
  renderAll();
  if (!silent) showToast(t('连线样式：{line}', { line: t(LINE_NAMES[value]) }));
}

function applyTheme(id) {
  if (!THEMES.some((item) => item.id === id)) return;
  if (state.editingId) finishEditing();
  const settings = state.doc.settings;
  if (settings.theme === id) {
    syncAllUI();
    return;
  }
  settings.theme = id;
  pushHistory();
  state.dirty = true;
  renderAll();
  showToast(t('配色方案：{theme}', { theme: t(getTheme(id).name) }));
}

function buildThemeMini() {
  els.themeMini.replaceChildren();
  for (const theme of THEMES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.theme = theme.id;
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = t(theme.name);
    const bars = document.createElement('div');
    bars.className = 'bars';
    for (const color of theme.colors) {
      const i = document.createElement('i');
      i.style.background = color;
      bars.appendChild(i);
    }
    button.appendChild(name);
    button.appendChild(bars);
    button.addEventListener('click', () => applyTheme(theme.id));
    els.themeMini.appendChild(button);
  }
}

function bindLiveRange(input, apply, afterChange) {
  input.addEventListener('input', () => {
    apply(Number(input.value));
    state.dirty = true;
    renderAll();
  });
  input.addEventListener('change', () => {
    apply(Number(input.value));
    pushHistory();
    state.dirty = true;
    renderAll();
    if (afterChange) afterChange();
  });
}

/* ---------- file operations ---------- */

function sanitizeFileName(name) {
  return (
    String(name || 'mindmap')
      .replace(/[\\/:*?"<>|]+/g, '_')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120) || 'mindmap'
  );
}

function docBaseName() {
  return sanitizeFileName(String(state.doc.name || state.doc.title || 'mindmap').replace(/\.[^.\\/]+$/, '') || 'mindmap');
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ---------- recent files ---------- */

function rememberRecent(filePath, name) {
  if (!filePath || typeof filePath !== 'string') return;
  state.recentFiles = addRecentFile(state.recentFiles, { path: filePath, name: name || baseName(filePath) || filePath });
  saveRecentFiles(state.recentFiles);
  renderRecentMenu();
}

function renderRecentMenu() {
  if (!els.recentMenu) return;
  state.recentFiles = loadRecentFiles();
  els.recentMenu.replaceChildren();
  if (!state.recentFiles.length) {
    const empty = document.createElement('div');
    empty.className = 'menu-empty';
    empty.textContent = t('暂无最近打开');
    els.recentMenu.appendChild(empty);
    return;
  }
  for (const entry of state.recentFiles) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'menu-item recent-item';
    button.title = entry.path;
    const label = document.createElement('span');
    label.textContent = entry.name;
    button.appendChild(label);
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      closeMenus();
      openRecentEntry(entry);
    });
    els.recentMenu.appendChild(button);
  }
}

async function openRecentEntry(entry) {
  if (!entry || !entry.path) {
    showToast(t('该记录缺少文件路径'));
    return;
  }
  if (!isDesktopAvailable()) {
    showToast(t('浏览器预览模式无法直接读取本地路径，请使用“文件 → 打开”选择文件'));
    return;
  }
  try {
    const bytes = await readDesktopFile(entry.path);
    await openBuffer(bytes, entry.name, { path: entry.path });
  } catch (error) {
    showError(error);
  }
}

/**
 * Save a generated file. In the Tauri shell this uses a native save dialog and
 * writes through the Rust side; in a browser it triggers a normal download.
 * Returns { saved, path }; saved is false only when the native dialog is cancelled.
 */
async function deliverFile(filename, content, mime, filterName, ext) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  if (isDesktopAvailable()) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const result = await saveFileToDisk({ defaultName: filename, filterName, extensions: [ext], bytes });
    return { saved: Boolean(result && result.saved), path: result && result.path ? result.path : null };
  }
  downloadBlob(filename, blob);
  return { saved: true, path: null };
}

async function openFilePicker() {
  if (state.editingId) finishEditing();
  if (isDesktopAvailable()) {
    try {
      const picked = await pickOpenFile();
      if (picked) await openBuffer(picked.bytes, picked.name, { path: picked.path });
    } catch (error) {
      showError(error);
    }
    return;
  }
  els.fileInput.value = '';
  els.fileInput.click();
}

async function openBuffer(buffer, fileName = t('未命名文件'), extraMeta = {}) {
  if (state.editingId) finishEditing();
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const isZip = bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  let doc;
  let report = null;
  let sourceKind = 'mmap';
  if (isZip) {
    const parsed = await parseXmind(bytes, { fileName });
    doc = parsed.doc;
    report = parsed.report;
    sourceKind = 'xmind';
  } else {
    const text = new TextDecoder('utf-8').decode(bytes);
    doc = parseMmap(text);
    if (fileName) doc.name = fileName.toLowerCase().endsWith('.mmap') ? fileName : fileName.replace(/\.[^.]+$/, '') + '.mmap';
    sourceKind = 'mmap';
  }
  loadDocument(doc, { sourceKind, fileName, report, path: extraMeta && extraMeta.path ? extraMeta.path : null });
}

function loadDocument(doc, meta = {}) {
  closePops();
  closeMenus();
  state.doc = doc;
  state.sourceKind = meta.sourceKind === 'xmind' ? 'xmind' : 'mmap';
  state.dirty = false;
  state.fileStateLabel = '已打开';
  const openedName = meta.fileName || doc.name;
  state.sourceStatus =
    meta.sourceKind === 'xmind'
      ? { key: 'XMind 已打开：{name}', vars: { name: openedName } }
      : { key: '已打开：{name}', vars: { name: openedName } };
  const sheet = getActiveSheet(state.doc);
  state.selectedId = sheet.root.id;
  resetHistory();
  renderAll();
  activateTab(state.activeTab || 'style');
  chooseInitialView();
  if (meta.path) rememberRecent(meta.path, meta.fileName || baseName(meta.path));
  if (meta.report) {
    const report = meta.report;
    const warn =
      report.warnings && report.warnings.length
        ? t('（{warnings}）', { warnings: report.warnings.slice(0, 2).join(t('；')) })
        : '';
    const template =
      report.format === 'xmind-json'
        ? 'XMind 已打开：{topics} 个主题、{sheets} 个画布{warn}'
        : '旧版 XMind 已打开：{topics} 个主题、{sheets} 个画布{warn}';
    showToast(t(template, { topics: report.topics, sheets: report.sheets, warn }), 3200);
  } else {
    showToast(t('已打开：{name}', { name: openedName }));
  }
}

function newMap() {
  if (state.editingId) finishEditing();
  closePops();
  closeMenus();
  state.doc = createBlankDoc();
  state.sourceKind = 'mmap';
  state.selectedId = state.doc.sheets[0].root.id;
  state.dirty = false;
  state.fileStateLabel = '新建';
  state.sourceStatus = { key: '未命名脑图' };
  resetHistory();
  renderAll();
  activateTab('style');
  chooseInitialView();
  requestAnimationFrame(() => startEditing(state.selectedId));
  showToast(t('已新建脑图，直接输入中心主题'), 2400);
}

function buildCurrentDocument(kind) {
  return kind === 'xmind' ? buildXmind(state.doc) : serializeDoc(state.doc);
}

async function saveMmap() {
  if (state.editingId) finishEditing();
  const kind = state.sourceKind === 'xmind' ? 'xmind' : 'mmap';
  const isXmind = kind === 'xmind';
  const previousName = state.doc.name;
  const suffix = new RegExp('\\.' + kind + '$', 'i');
  const name = suffix.test(previousName || '') ? previousName : docBaseName() + '.' + kind;
  state.doc.name = name;
  const mime = isXmind ? 'application/vnd.xmind.workbook' : 'application/json;charset=utf-8';
  const filterName = isXmind ? t('XMind 文件') : t('MindMap 文件');
  try {
    const content = buildCurrentDocument(kind);
    const result = await deliverFile(name, content, mime, filterName, kind);
    if (!result.saved) {
      state.doc.name = previousName;
      return false;
    }
    state.dirty = false;
    state.fileStateLabel = '已保存';
    state.sourceStatus = isXmind
      ? { key: 'XMind 已保存：{name}', vars: { name } }
      : { key: '已保存：{name}', vars: { name } };
    if (result.path) rememberRecent(result.path, baseName(result.path) || name);
    syncAllUI();
    showToast(t('已保存为 {name}', { name }));
    return true;
  } catch (error) {
    state.doc.name = previousName;
    showError(error);
    return false;
  }
}

async function saveMmapAs(targetKind = null) {
  if (state.editingId) finishEditing();
  const kind = targetKind === 'mmap' || targetKind === 'xmind' ? targetKind : state.sourceKind === 'xmind' ? 'xmind' : 'mmap';
  const isXmind = kind === 'xmind';
  const suffix = new RegExp('\\.' + kind + '$', 'i');
  const name = suffix.test(state.doc.name || '') ? state.doc.name : docBaseName() + '.' + kind;
  const mime = isXmind ? 'application/vnd.xmind.workbook' : 'application/json;charset=utf-8';
  const filterName = isXmind ? t('XMind 文件') : t('MindMap 文件');
  try {
    const content = buildCurrentDocument(kind);
    const result = await deliverFile(name, content, mime, filterName, kind);
    if (!result.saved) {
      showToast(t('已取消另存'));
      return false;
    }
    const targetName = result.path ? baseName(result.path) || name : name;
    if (result.path) rememberRecent(result.path, targetName);
    showToast(t('已另存为 {name}（当前文件保持不变）', { name: targetName }), 3200);
    return true;
  } catch (error) {
    showError(error);
    return false;
  }
}

function switchSheet(index) {
  const next = Number(index);
  if (!Number.isFinite(next) || next < 0 || next >= state.doc.sheets.length) return;
  if (state.editingId) finishEditing();
  state.doc.activeSheet = next;
  state.selectedId = getActiveSheet(state.doc).root.id;
  renderAll();
  chooseInitialView();
  showToast(t('已切换到画布：{title}', { title: getActiveSheet(state.doc).title }));
}

/* ---------- export ---------- */

async function handleExportPng() {
  if (state.exporting) return;
  if (state.editingId) finishEditing();
  state.exporting = true;
  const button = els.exportPngBtn;
  const original = button.textContent;
  button.disabled = true;
  button.textContent = t('正在生成 PNG…');
  try {
    const scene = buildScene();
    const result = await exportPng(scene, { scale: state.pngScale, background: state.pngBg });
    const sheet = getActiveSheet(state.doc);
    const suffix = state.doc.sheets.length > 1 ? '-' + sanitizeFileName(sheet.title) : '';
    const filename = `${docBaseName()}${suffix}.png`;
    const delivery = await deliverFile(filename, result.blob, 'image/png', t('PNG 图片'), 'png');
    if (!delivery.saved) {
      showToast(t('已取消导出'));
      return;
    }
    showToast(
      t('已导出 {filename}（{width}×{height}，{size} KB）', {
        filename,
        width: result.width,
        height: result.height,
        size: Math.max(1, Math.round(result.size / 1024)),
      }),
      3000,
    );
  } catch (error) {
    showError(error);
  } finally {
    state.exporting = false;
    button.disabled = false;
    button.textContent = original;
  }
}

async function handleExportXlsx() {
  if (state.editingId) finishEditing();
  try {
    const sheet = getActiveSheet(state.doc);
    const result = buildXlsx(sheet, state.doc.settings, state.xlsxOptions);
    const suffix = state.doc.sheets.length > 1 ? '-' + sanitizeFileName(sheet.title) : '';
    const filename = `${docBaseName()}${suffix}.xlsx`;
    const delivery = await deliverFile(
      filename,
      result.bytes,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      t('Excel 工作簿'),
      'xlsx',
    );
    if (!delivery.saved) {
      showToast(t('已取消导出'));
      return;
    }
    showToast(t('已导出 {filename}（{rows} 行、{cols} 列）', { filename, rows: result.rows.length, cols: result.maxDepth }), 3000);
  } catch (error) {
    showError(error);
  }
}

/* ---------- AI ---------- */

function currentAiConfig() {
  const config = state.aiConfig || { ...DEFAULT_AI_CONFIG };
  return {
    url: String(config.url || '').trim(),
    model: String(config.model || '').trim(),
    key: String(config.key || ''),
  };
}

async function runAiTask(message, task) {
  if (state.aiBusy) return;
  state.aiBusy = true;
  els.aiProgressText.textContent = message;
  els.aiProgress.classList.add('show');
  const buttons = [els.aiGenerate, els.aiText, els.aiSetTest].filter(Boolean);
  buttons.forEach((b) => (b.disabled = true));
  try {
    await task();
  } catch (error) {
    showError(error);
  } finally {
    state.aiBusy = false;
    els.aiProgress.classList.remove('show');
    buttons.forEach((b) => (b.disabled = false));
  }
}

async function handleAiGenerate() {
  const config = currentAiConfig();
  const input = els.aiInput.value.trim();
  if (!input) {
    showToast(t('请先粘贴要整理的文本'));
    return;
  }
  await runAiTask(t('正在把文本整理为脑图…'), async () => {
    const result = await generateMindmapFromText(config, input);
    if (state.editingId) finishEditing();
    const previous = cloneDoc(state.doc);
    const root = result.root;
    const name = sanitizeFileName(root.title || t('AI 生成脑图')) + (state.sourceKind === 'xmind' ? '.xmind' : '.mmap');
    const nextDoc = createDoc({
      name,
      root,
      skeleton: 'logic-right',
      settings: { ...state.doc.settings },
    });
    state.doc = nextDoc;
    state.selectedId = root.id;
    state.dirty = true;
    state.fileStateLabel = 'AI 生成';
    state.sourceStatus = { key: 'AI 生成脑图：{name}', vars: { name: root.title || t('未命名') } };
    // Keep previous document as an undo snapshot.
    resetHistory();
    state.history.unshift(previous);
    state.historyIndex = 1;
    renderAll();
    chooseInitialView();
    showToast(t('已生成 {count} 个主题：“{title}”', { count: countTopics(root), title: root.title }), 3200);
  });
}

async function handleAiText() {
  const mode = state.textMode;
  const root = getActiveSheet(state.doc).root;
  if (mode === 'outline') {
    const outline = mindmapToOutline(root);
    els.aiOutput.value = outline;
    showToast(t('已按层级生成大纲（本地，{lines} 行）', { lines: outline.split('\n').length }));
    return;
  }
  const config = currentAiConfig();
  const outline = mindmapToOutline(root);
  await runAiTask(t('正在根据大纲生成文章…'), async () => {
    const article = await generateArticleFromOutline(config, outline);
    els.aiOutput.value = article;
    showToast(t('AI 文章已生成'), 2400);
  });
}

async function copyAiOutput() {
  const value = els.aiOutput.value;
  if (!value.trim()) {
    showToast(t('请先生成文本'));
    return;
  }
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      showToast(t('已复制到剪贴板'));
      return;
    }
  } catch {
    // fall through to execCommand
  }
  try {
    els.aiOutput.focus();
    els.aiOutput.select();
    const ok = document.execCommand('copy');
    showToast(ok ? t('已复制到剪贴板') : t('请手动复制'));
  } catch {
    showToast(t('请手动复制'));
  }
}

/* ---------- modal helpers & menus ---------- */

function openModal(modal) {
  if (modal) modal.classList.add('show');
}

function closeModal(modal) {
  if (modal) modal.classList.remove('show');
}

function closeAllModals() {
  for (const modal of [els.helpModal, els.assocModal, els.aiSettingsModal]) closeModal(modal);
}

function closeMenus() {
  document.querySelectorAll('.menu.open').forEach((menu) => {
    menu.classList.remove('open');
    const btn = menu.querySelector('.menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('.menu-group.open').forEach((group) => group.classList.remove('open'));
}

function openMenu(menu) {
  closeMenus();
  if (!menu) return;
  menu.classList.add('open');
  const btn = menu.querySelector('.menu-btn');
  if (btn) btn.setAttribute('aria-expanded', 'true');
  if (menu.dataset.menu === 'file') renderRecentMenu();
}

function toggleMenu(menu) {
  if (!menu) return;
  if (menu.classList.contains('open')) closeMenus();
  else openMenu(menu);
}

function executeMenuCommand(cmd) {
  closeMenus();
  switch (cmd) {
    case 'new':
      newMap();
      break;
    case 'open':
      openFilePicker();
      break;
    case 'save':
      saveMmap();
      break;
    case 'saveAs':
      saveMmapAs();
      break;
    case 'saveAsMmap':
      saveMmapAs('mmap');
      break;
    case 'saveAsXmind':
      saveMmapAs('xmind');
      break;
    case 'exportPng':
      handleExportPng();
      break;
    case 'exportXlsx':
      handleExportXlsx();
      break;
    case 'assoc':
      openAssocModal();
      break;
    case 'aiSettings':
      openAiSettingsModal();
      break;
    case 'undo':
      undo();
      break;
    case 'redo':
      redo();
      break;
    case 'addChild':
      addTopic('child');
      break;
    case 'addSibling':
      addTopic('sibling');
      break;
    case 'editTopic':
      if (state.scene) startEditing(state.selectedId);
      break;
    case 'toggleCollapse':
      toggleCollapse(state.selectedId);
      break;
    case 'markers':
      openPop('markersPop');
      break;
    case 'toggleMarkers':
      if (state.editingId) finishEditing();
      state.doc.settings.showMarkers = state.doc.settings.showMarkers === false;
      commitSettingsChange(t(state.doc.settings.showMarkers ? '已显示标记' : '已隐藏标记'));
      break;
    case 'toggleLabels':
      if (state.editingId) finishEditing();
      state.doc.settings.showLabels = state.doc.settings.showLabels === false;
      commitSettingsChange(t(state.doc.settings.showLabels ? '已显示标签' : '已隐藏标签'));
      break;
    case 'skMore':
      openPop('skPop');
      break;
    case 'delete':
      deleteSelected();
      break;
    case 'uiTheme:light':
      setUiTheme('light');
      break;
    case 'uiTheme:dark':
      setUiTheme('dark');
      break;
    case 'zoomIn':
      setZoom(state.zoom + 0.1);
      break;
    case 'zoomOut':
      setZoom(state.zoom - 0.1);
      break;
    case 'zoomReset':
      setZoom(1);
      break;
    case 'fit':
      fitToCanvas();
      break;
    case 'togglePanel':
      setPanel(!state.panelOpen);
      break;
    case 'intro':
      openIntroWindow();
      break;
    case 'help':
      openHelpModal();
      break;
    case 'about':
      showToast(t('MindMap v1.0.0.0 · byguo · 本地离线思维导图工具'), 2800);
      break;
    default:
      if (String(cmd || '').startsWith('tab:')) activateTab(cmd.slice(4));
      else if (String(cmd || '').startsWith('sk:')) setSkeleton(cmd.slice(3));
      else if (String(cmd || '').startsWith('theme:')) applyTheme(cmd.slice(6));
      else if (String(cmd || '').startsWith('bg:')) setCanvasBackground(cmd.slice(3));
      else if (String(cmd || '').startsWith('line:')) setLineStyle(cmd.slice(5));
  }
}

/* ---------- help / AI settings / associations / close guard ---------- */

function introSampleKey(locale = getLocale()) {
  return String(locale || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function introRequest() {
  try {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search || '');
    if (!params.has('intro')) return null;
    const value = String(params.get('intro') || '').toLowerCase();
    if (value === 'en') return 'en';
    if (value === 'zh' || value === 'zh-cn' || value === 'zh-tw') return 'zh';
    return introSampleKey();
  } catch {
    return null;
  }
}

function openIntroWindow() {
  closeMenus();
  const lang = introSampleKey();
  const tauri = window.__TAURI__;
  const WebviewWindow = tauri && tauri.webviewWindow && tauri.webviewWindow.WebviewWindow;
  if (WebviewWindow) {
    try {
      const label = 'intro-' + lang + '-' + Date.now().toString(36);
      const win = new WebviewWindow(label, {
        url: 'index.html?intro=' + lang,
        title: t('软件介绍') + ' · MindMap',
        width: 1280,
        height: 820,
        minWidth: 760,
        minHeight: 540,
        center: true,
        resizable: true,
      });
      if (win && typeof win.once === 'function') {
        win.once('tauri://error', () => {
          showToast(t('无法打开介绍窗口，请检查是否允许弹出窗口'), 3000);
        });
      }
      return;
    } catch (error) {
      console.warn('打开介绍窗口失败', error);
    }
  }
  let url = 'index.html?intro=' + lang;
  try {
    const target = new URL(window.location.href);
    target.search = '?intro=' + lang;
    target.hash = '';
    url = target.toString();
  } catch {
    // keep relative fallback
  }
  let win = null;
  try {
    win = window.open(url, '_blank', 'width=1280,height=820,resizable=yes');
  } catch {
    win = null;
  }
  if (!win) {
    showToast(t('无法打开介绍窗口，请检查是否允许弹出窗口'), 3000);
  } else {
    try {
      win.opener = null;
    } catch {
      // ignore
    }
  }
}

function openHelpModal() {
  if (state.editingId) finishEditing();
  closeMenus();
  openModal(els.helpModal);
}

function closeHelpModal() {
  closeModal(els.helpModal);
}

function fillAiSettingsForm() {
  const config = state.aiConfig || { ...DEFAULT_AI_CONFIG };
  els.aiSetUrl.value = config.url || '';
  els.aiSetModel.value = config.model || '';
  els.aiSetKey.value = config.key || '';
  els.aiSetKey.type = 'password';
  els.aiSetShow.textContent = t('显示');
}

function openAiSettingsModal() {
  if (state.editingId) finishEditing();
  closeMenus();
  fillAiSettingsForm();
  openModal(els.aiSettingsModal);
}

function saveAiSettings() {
  const config = {
    url: els.aiSetUrl.value.trim(),
    model: els.aiSetModel.value.trim(),
    key: els.aiSetKey.value.trim(),
  };
  state.aiConfig = config;
  saveAiConfig(config);
  closeModal(els.aiSettingsModal);
  showToast(t('AI API 设置已保存'));
}

async function handleModalTestApi() {
  const config = {
    url: els.aiSetUrl.value.trim(),
    model: els.aiSetModel.value.trim(),
    key: els.aiSetKey.value.trim(),
  };
  await runAiTask(t('正在测试接口连接…'), async () => {
    const reply = await testConnection(config);
    showToast(reply ? t('连接成功：{reply}', { reply: String(reply).slice(0, 24) }) : t('连接成功'), 2800);
  });
}

function renderAssocStatus() {
  const status = state.assocStatus;
  if (!els.assocStatus || !status) return;
  if (status.readError != null) {
    els.assocStatus.textContent = t('读取当前关联状态失败：{msg}', { msg: status.readError });
  } else if (status.applyError != null) {
    els.assocStatus.textContent = t('应用失败：{msg}', { msg: status.applyError });
  } else if (status.state) {
    els.assocStatus.textContent = t('当前状态：.mmap {mmap} · .xmind {xmind}', {
      mmap: t(status.state.mmap ? '已关联' : '未关联'),
      xmind: t(status.state.xmind ? '已关联' : '未关联'),
    });
  } else if (status.key) {
    els.assocStatus.textContent = t(status.key);
  }
}

async function openAssocModal() {
  if (state.editingId) finishEditing();
  closeMenus();
  const supported = isDesktopAvailable();
  els.assocMmap.checked = Boolean(state.assocPrefs.mmap);
  els.assocXmind.checked = Boolean(state.assocPrefs.xmind);
  els.assocMmap.disabled = !supported;
  els.assocXmind.disabled = !supported;
  els.assocSave.disabled = !supported;
  state.assocStatus = supported
    ? { key: '正在读取当前关联状态…' }
    : { key: '浏览器预览模式下不可用，请在桌面版 MindMap 中配置。' };
  renderAssocStatus();
  openModal(els.assocModal);
  if (!supported) return;
  try {
    const [mmap, xmind] = await Promise.all([getFileAssociation('mmap'), getFileAssociation('xmind')]);
    if (!els.assocModal.classList.contains('show')) return;
    els.assocMmap.checked = mmap;
    els.assocXmind.checked = xmind;
    state.assocStatus = { state: { mmap, xmind } };
    renderAssocStatus();
  } catch (error) {
    state.assocStatus = { readError: error && error.message ? error.message : String(error) };
    renderAssocStatus();
  }
}

async function saveAssocSettings() {
  if (!isDesktopAvailable()) {
    showToast(t('仅桌面版支持文件关联设置'));
    return;
  }
  const wantMmap = els.assocMmap.checked;
  const wantXmind = els.assocXmind.checked;
  els.assocSave.disabled = true;
  try {
    const mmap = await setFileAssociation('mmap', wantMmap);
    const xmind = await setFileAssociation('xmind', wantXmind);
    state.assocPrefs = { mmap, xmind };
    saveAssocPrefs(state.assocPrefs);
    els.assocMmap.checked = mmap;
    els.assocXmind.checked = xmind;
    state.assocStatus = { state: { mmap, xmind } };
    renderAssocStatus();
    closeModal(els.assocModal);
    showToast(
      t('文件关联已更新：.mmap {mmap} · .xmind {xmind}', {
        mmap: t(mmap ? '已关联' : '未关联'),
        xmind: t(xmind ? '已关联' : '未关联'),
      }),
      3000,
    );
  } catch (error) {
    state.assocStatus = { applyError: error && error.message ? error.message : String(error) };
    renderAssocStatus();
    showError(error);
  } finally {
    els.assocSave.disabled = !isDesktopAvailable();
  }
}

function askUnsaved() {
  if (state.pendingUnsaved) return Promise.resolve('cancel');
  return new Promise((resolve) => {
    state.pendingUnsaved = resolve;
    openModal(els.unsavedModal);
  });
}

function resolveUnsaved(choice) {
  const resolve = state.pendingUnsaved;
  state.pendingUnsaved = null;
  closeModal(els.unsavedModal);
  if (resolve) resolve(choice);
}

async function confirmClose() {
  if (state.editingId) finishEditing();
  if (!state.dirty) return true;
  const choice = await askUnsaved();
  if (choice === 'cancel') return false;
  if (choice === 'save') {
    const saved = await saveMmap();
    return Boolean(saved) && !state.dirty;
  }
  return choice === 'discard';
}

async function initDesktopIntegration() {
  if (!isDesktopAvailable()) return;
  // File associations: .mmap registered by default, .xmind only when enabled in settings.
  try {
    const prefs = loadAssocPrefs();
    state.assocPrefs = { mmap: prefs.mmap, xmind: prefs.xmind };
    const result = await syncFileAssociations(state.assocPrefs);
    if (result && result.error) console.warn('文件关联同步失败：' + result.error);
  } catch (error) {
    console.warn('文件关联同步失败', error);
  }
  // A file opened through the association / command line.
  try {
    const launchPath = await getLaunchFile();
    if (launchPath) {
      const bytes = await readDesktopFile(launchPath);
      await openBuffer(bytes, baseName(launchPath) || t('未命名文件'), { path: launchPath });
    }
  } catch (error) {
    showError(error);
  }
}

function showDropMask(show) {
  if (els.dropMask) els.dropMask.classList.toggle('show', Boolean(show));
  document.body.classList.toggle('drop-active', Boolean(show));
}

function droppedFileExtension(name) {
  const text = String(name || '').toLowerCase();
  const dot = text.lastIndexOf('.');
  return dot >= 0 ? text.slice(dot + 1) : '';
}

function hasFileDrag(event) {
  const dt = event && event.dataTransfer;
  if (!dt) return false;
  if (dt.files && dt.files.length) return true;
  const types = dt.types;
  if (!types) return false;
  try {
    return Array.from(types).includes('Files');
  } catch {
    return false;
  }
}

async function openDroppedFile(file) {
  const name = file && file.name ? String(file.name) : '';
  if (!DROPPABLE_EXTENSIONS.includes(droppedFileExtension(name))) {
    showToast(t('仅支持打开 .xmind 或 .mmap 文件'));
    return;
  }
  try {
    const buffer = await file.arrayBuffer();
    await openBuffer(buffer, name);
  } catch (error) {
    showError(error);
  }
}

async function openDesktopDroppedPaths(paths) {
  const list = (Array.isArray(paths) ? paths : []).filter((p) => typeof p === 'string' && p);
  if (!list.length) return;
  const chosen = list.find((p) => DROPPABLE_EXTENSIONS.includes(droppedFileExtension(baseName(p)))) || list[0];
  const name = baseName(chosen) || t('未命名文件');
  if (!DROPPABLE_EXTENSIONS.includes(droppedFileExtension(name))) {
    showToast(t('仅支持打开 .xmind 或 .mmap 文件'));
    return;
  }
  try {
    const bytes = await readDesktopFile(chosen);
    await openBuffer(bytes, name, { path: chosen });
  } catch (error) {
    showError(error);
  }
}

async function initDesktopFileDrop() {
  if (!isDesktopAvailable()) return;
  try {
    const unlisten = await bindFileDrop({
      onActive: (active) => showDropMask(active),
      onDrop: (paths) => openDesktopDroppedPaths(paths),
    });
    if (unlisten) state.desktopDropBound = true;
  } catch (error) {
    console.warn('拖拽打开初始化失败', error);
  }
}

async function initCloseGuard() {
  if (!isDesktopAvailable()) return;
  try {
    await bindCloseRequested(() => confirmClose());
  } catch (error) {
    console.warn('关闭提醒初始化失败', error);
  }
}

/* ---------- event binding ---------- */

function isFormTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function bindEvents() {
  // file actions
  els.fileChip.addEventListener('click', openFilePicker);
  els.helpBtn.addEventListener('click', openHelpModal);
  if (els.themeBtn) els.themeBtn.addEventListener('click', toggleUiTheme);
  if (els.langSelect) {
    els.langSelect.addEventListener('change', () => {
      if (els.langSelect.value !== getLocale()) applyLocale(els.langSelect.value);
    });
  }
  // Suppress the native webview context menu (Print / Share / Save as) outside text fields.
  window.addEventListener('contextmenu', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA'].includes(target.tagName))) return;
    event.preventDefault();
  });
  els.fileInput.addEventListener('change', async () => {
    const file = els.fileInput.files && els.fileInput.files[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      await openBuffer(buffer, file.name);
    } catch (error) {
      showError(error);
    } finally {
      els.fileInput.value = '';
    }
  });

  // tabs & panel
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
  });
  document.querySelectorAll('[data-tab-open]').forEach((button) => {
    button.addEventListener('click', () => activateTab(button.dataset.tabOpen));
  });
  els.panelToggle.addEventListener('click', () => {
    const open = !state.panelOpen;
    setPanel(open);
    showToast(t(open ? '属性面板已展开' : '属性面板已收起，画布更宽敞'));
  });
  els.foldBtn.addEventListener('click', () => {
    setPanel(false);
    showToast(t('属性面板已收起，点击画布右上角「面板」恢复'));
  });

  // popovers
  document.querySelectorAll('[data-pop]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      openPop(button.dataset.pop);
    });
  });
  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', closePops);
  });
  // Clicks inside a popover must not reach the outside-click closer, even when the
  // clicked control is re-rendered (detached) while its handler runs.
  document.querySelectorAll('.pop').forEach((pop) => {
    pop.addEventListener('click', (event) => event.stopPropagation());
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.pop') && !event.target.closest('[data-pop]')) closePops();
    if (!event.target.closest('.menu')) closeMenus();
  });

  // menu bar
  document.querySelectorAll('.menu').forEach((menu) => {
    const btn = menu.querySelector('.menu-btn');
    if (btn) {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleMenu(menu);
      });
    }
    menu.addEventListener('mouseenter', () => {
      if (document.querySelector('.menu.open') && !menu.classList.contains('open')) openMenu(menu);
    });
  });
  document.querySelectorAll('.menu-item[data-cmd]').forEach((item) => {
    item.addEventListener('click', (event) => {
      event.stopPropagation();
      executeMenuCommand(item.dataset.cmd);
    });
  });
  document.querySelectorAll('.menu-group').forEach((group) => {
    const trigger = group.querySelector('.has-sub');
    if (trigger) {
      trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const willOpen = !group.classList.contains('open');
        document.querySelectorAll('.menu-group.open').forEach((g) => g.classList.remove('open'));
        if (willOpen) group.classList.add('open');
      });
    }
    group.addEventListener('mouseenter', () => {
      if (group.closest('.menu').classList.contains('open')) {
        document.querySelectorAll('.menu-group.open').forEach((g) => {
          if (g !== group) g.classList.remove('open');
        });
        group.classList.add('open');
      }
    });
  });

  // canvas tab controls
  els.skSelect.addEventListener('change', () => setSkeleton(els.skSelect.value));
  els.lineStyle.addEventListener('change', () => setLineStyle(els.lineStyle.value));
  document.querySelectorAll('#lineSeg button').forEach((button) => {
    button.addEventListener('click', () => setLineStyle(button.dataset.line));
  });
  document.querySelectorAll('#bgSeg button').forEach((button) => {
    button.addEventListener('click', () => setCanvasBackground(button.dataset.bg));
  });
  els.markerToggle.addEventListener('change', () => {
    if (state.editingId) finishEditing();
    state.doc.settings.showMarkers = els.markerToggle.checked;
    commitSettingsChange(t(els.markerToggle.checked ? '已显示标记' : '已隐藏标记'));
  });
  els.labelToggle.addEventListener('change', () => {
    if (state.editingId) finishEditing();
    state.doc.settings.showLabels = els.labelToggle.checked;
    commitSettingsChange(t(els.labelToggle.checked ? '已显示标签' : '已隐藏标签'));
  });

  // design tab controls
  els.shapeSelect.addEventListener('change', () => setNodeStyle('shape', els.shapeSelect.value || null));
  els.fillColor.addEventListener('change', () => setNodeStyle('fill', els.fillColor.value));
  els.textColor.addEventListener('change', () => setNodeStyle('color', els.textColor.value));
  els.clearFill.addEventListener('click', () => setNodeStyle('fill', null));
  els.clearText.addEventListener('click', () => setNodeStyle('color', null));
  els.toggleCollapseBtn.addEventListener('click', () => toggleCollapse(state.selectedId));
  els.noteInput.addEventListener('change', () => {
    const value = els.noteInput.value.trim();
    applySelectedMutation((topic) => {
      topic.note = value;
    });
    showToast(t(value ? '备注已保存' : '备注已清除'));
  });
  bindLiveRange(els.radius, (value) => {
    state.doc.settings.radius = Math.min(22, Math.max(2, value));
  });
  bindLiveRange(els.fontSize, (value) => {
    state.doc.settings.fontSize = Math.min(20, Math.max(10, value));
  });
  bindLiveRange(els.lineWidth, (value) => {
    state.doc.settings.lineWidth = Math.min(5, Math.max(1, value));
  });

  // dock
  els.undoBtn.addEventListener('click', undo);
  els.redoBtn.addEventListener('click', redo);
  els.addChildBtn.addEventListener('click', () => addTopic('child'));
  els.addSiblingBtn.addEventListener('click', () => addTopic('sibling'));
  els.fitBtn.addEventListener('click', fitToCanvas);

  // zoom controls
  els.zoomIn.addEventListener('click', () => setZoom(state.zoom + 0.1));
  els.zoomOut.addEventListener('click', () => setZoom(state.zoom - 0.1));
  els.zoomReset.addEventListener('click', () => setZoom(1));
  els.canvasPan.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0015);
      setZoom(state.zoom * factor, { clientX: event.clientX, clientY: event.clientY });
    },
    { passive: false },
  );
  els.canvasPan.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.button !== 1) return;
    if (event.target.closest('.node')) return;
    panDrag = { x: event.clientX, y: event.clientY, left: els.canvasPan.scrollLeft, top: els.canvasPan.scrollTop, id: event.pointerId };
    try {
      els.canvasPan.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    els.canvasPan.classList.add('panning');
    event.preventDefault();
  });
  els.canvasPan.addEventListener('pointermove', (event) => {
    if (!panDrag) return;
    els.canvasPan.scrollLeft = panDrag.left - (event.clientX - panDrag.x);
    els.canvasPan.scrollTop = panDrag.top - (event.clientY - panDrag.y);
  });
  const endPan = () => {
    if (!panDrag) return;
    try {
      els.canvasPan.releasePointerCapture(panDrag.id);
    } catch {
      // ignore
    }
    panDrag = null;
    els.canvasPan.classList.remove('panning');
  };
  els.canvasPan.addEventListener('pointerup', endPan);
  els.canvasPan.addEventListener('pointercancel', endPan);

  // sheet selector
  els.sheetSelect.addEventListener('change', () => switchSheet(els.sheetSelect.value));

  // export tab
  document.querySelectorAll('.exp-choice button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.exp-choice button').forEach((b) => b.classList.toggle('on', b === button));
      const isExcel = button.dataset.exp === 'excel';
      els.pngSettings.hidden = isExcel;
      els.excelSettings.hidden = !isExcel;
    });
  });
  document.querySelectorAll('#scaleSeg button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('#scaleSeg button').forEach((b) => b.classList.toggle('on', b === button));
      state.pngScale = Number(button.dataset.scale) || 2;
    });
  });
  document.querySelectorAll('#pngBg button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('#pngBg button').forEach((b) => b.classList.toggle('on', b === button));
      state.pngBg = button.dataset.bg === 'transparent' ? 'transparent' : 'white';
    });
  });
  els.exportPngBtn.addEventListener('click', handleExportPng);
  els.exportXlsxBtn.addEventListener('click', handleExportXlsx);

  // export options
  if (els.xlsxStripe) {
    els.xlsxStripe.addEventListener('change', () => {
      state.xlsxOptions.branchStripe = els.xlsxStripe.checked;
      updateExportPreview();
    });
  }
  if (els.xlsxMarkers) {
    els.xlsxMarkers.addEventListener('change', () => {
      state.xlsxOptions.includeMarkers = els.xlsxMarkers.checked;
      updateExportPreview();
    });
  }
  if (els.xlsxMerge) {
    els.xlsxMerge.addEventListener('change', () => {
      state.xlsxOptions.mergeCells = els.xlsxMerge.checked;
    });
  }

  // AI tab
  els.aiGenerate.addEventListener('click', handleAiGenerate);
  els.aiText.addEventListener('click', handleAiText);
  els.aiCopy.addEventListener('click', copyAiOutput);
  document.querySelectorAll('#textMode button').forEach((button) => {
    button.addEventListener('click', () => {
      state.textMode = button.dataset.tm === 'article' ? 'article' : 'outline';
      document.querySelectorAll('#textMode button').forEach((b) => b.classList.toggle('on', b === button));
      syncAiTextHint();
    });
  });

  // modals: help, file association, AI settings, unsaved close reminder
  els.closeHelp.addEventListener('click', closeHelpModal);
  [els.helpModal, els.assocModal, els.aiSettingsModal].forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal(modal);
    });
  });
  els.assocClose.addEventListener('click', () => closeModal(els.assocModal));
  els.assocCancel.addEventListener('click', () => closeModal(els.assocModal));
  els.assocSave.addEventListener('click', saveAssocSettings);
  els.aiSetClose.addEventListener('click', () => closeModal(els.aiSettingsModal));
  els.aiSetCancel.addEventListener('click', () => closeModal(els.aiSettingsModal));
  els.aiSetSave.addEventListener('click', saveAiSettings);
  els.aiSetShow.addEventListener('click', () => {
    const showing = els.aiSetKey.type === 'text';
    els.aiSetKey.type = showing ? 'password' : 'text';
    els.aiSetShow.textContent = t(showing ? '显示' : '隐藏');
  });
  els.aiSetTest.addEventListener('click', handleModalTestApi);
  els.unsavedSave.addEventListener('click', () => resolveUnsaved('save'));
  els.unsavedDiscard.addEventListener('click', () => resolveUnsaved('discard'));
  els.unsavedCancel.addEventListener('click', () => resolveUnsaved('cancel'));
  els.unsavedClose.addEventListener('click', () => resolveUnsaved('cancel'));
  els.unsavedModal.addEventListener('click', (event) => {
    if (event.target === els.unsavedModal) resolveUnsaved('cancel');
  });
  window.addEventListener('beforeunload', (event) => {
    if (!state.dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  // drag & drop file (browser window-wide; Tauri native drop is bound below)
  let dragDepth = 0;
  window.addEventListener('dragenter', (event) => {
    if (state.desktopDropBound || !hasFileDrag(event)) return;
    event.preventDefault();
    dragDepth += 1;
    showDropMask(true);
  });
  window.addEventListener('dragover', (event) => {
    if (state.desktopDropBound || !hasFileDrag(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    showDropMask(true);
  });
  window.addEventListener('dragleave', (event) => {
    if (state.desktopDropBound || !hasFileDrag(event)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) showDropMask(false);
  });
  window.addEventListener('drop', (event) => {
    dragDepth = 0;
    showDropMask(false);
    const dt = event.dataTransfer;
    const files = dt && dt.files ? Array.from(dt.files) : [];
    if (!files.length && !hasFileDrag(event)) return;
    event.preventDefault();
    if (state.desktopDropBound) return;
    if (files.length) openDroppedFile(files[0]);
  });

  // commit an active inline edit when clicking anywhere outside its text
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!state.editingId) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target && target.closest('.txt.editing')) return;
      const nodeId = target && target.closest('.node') ? target.closest('.node').dataset.id : null;
      finishEditing();
      if (nodeId && state.scene && state.scene.byId.has(nodeId)) selectNode(nodeId);
    },
    true,
  );

  // keyboard
  document.addEventListener('keydown', onGlobalKeyDown);
}

function navigateSelection(key) {
  const sheet = getActiveSheet(state.doc);
  const skeleton = sheet.skeleton;
  const current = state.scene?.byId.get(state.selectedId);
  if (!current) return false;
  const parentKey =
    skeleton === 'logic-left' ? 'ArrowRight' : skeleton === 'org' ? 'ArrowUp' : 'ArrowLeft';
  const childKey =
    skeleton === 'logic-left' ? 'ArrowLeft' : skeleton === 'org' ? 'ArrowDown' : 'ArrowRight';

  if (key === parentKey) {
    if (current.parent) {
      selectNode(current.parent.id);
      scrollNodeIntoView(current.parent.id);
      return true;
    }
    return false;
  }
  if (key === childKey) {
    if (current.topic.collapsed && current.topic.children.length) {
      toggleCollapse(current.id);
      return true;
    }
    const first = current.children[0];
    if (first) {
      selectNode(first.id);
      scrollNodeIntoView(first.id);
      return true;
    }
    return false;
  }
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    if (!current.parent) return false;
    const siblings = current.parent.children;
    const index = siblings.findIndex((n) => n.id === current.id);
    const next = index + (key === 'ArrowDown' ? 1 : -1);
    if (next >= 0 && next < siblings.length) {
      const target = siblings[next];
      selectNode(target.id);
      scrollNodeIntoView(target.id);
      return true;
    }
  }
  return false;
}

function onGlobalKeyDown(event) {
  const key = event.key;
  const ctrl = event.ctrlKey || event.metaKey;
  const target = event.target;

  if (key === 'Escape') {
    if (els.unsavedModal.classList.contains('show')) {
      resolveUnsaved('cancel');
      return;
    }
    if (document.querySelector('.modal.show')) {
      closeAllModals();
      return;
    }
    if (document.querySelector('.menu.open')) {
      closeMenus();
      return;
    }
    if (document.querySelector('.pop.show')) {
      closePops();
      return;
    }
  }

  if (key === 'F1') {
    event.preventDefault();
    if (!document.querySelector('.modal.show')) openHelpModal();
    return;
  }

  if (document.querySelector('.modal.show')) return;

  if (ctrl && event.shiftKey && key.toLowerCase() === 's') {
    event.preventDefault();
    saveMmapAs();
    return;
  }
  if (ctrl && key.toLowerCase() === 's') {
    event.preventDefault();
    saveMmap();
    return;
  }
  if (ctrl && key.toLowerCase() === 'o') {
    event.preventDefault();
    openFilePicker();
    return;
  }
  if (ctrl && key.toLowerCase() === 'n') {
    event.preventDefault();
    newMap();
    return;
  }

  if (state.editingId) return;
  if (isFormTarget(target)) return;

  const lower = ctrl ? key.toLowerCase() : '';
  if (ctrl && (key === '=' || key === '+')) {
    event.preventDefault();
    setZoom(state.zoom + 0.1);
    return;
  }
  if (ctrl && key === '-') {
    event.preventDefault();
    setZoom(state.zoom - 0.1);
    return;
  }
  if (ctrl && key === '0') {
    event.preventDefault();
    setZoom(1);
    return;
  }
  if (ctrl && lower === 'z' && !event.shiftKey) {
    event.preventDefault();
    undo();
    return;
  }
  if ((ctrl && lower === 'y') || (ctrl && event.shiftKey && lower === 'z')) {
    event.preventDefault();
    redo();
    return;
  }

  if (key === 'Tab') {
    event.preventDefault();
    addTopic('child');
    return;
  }
  if (key === 'Enter') {
    event.preventDefault();
    addTopic('sibling');
    return;
  }
  if (key === 'F2') {
    event.preventDefault();
    startEditing(state.selectedId);
    return;
  }
  if (key === 'Delete' || key === 'Backspace') {
    event.preventDefault();
    deleteSelected();
    return;
  }
  if (key === ' ') {
    event.preventDefault();
    toggleCollapse(state.selectedId);
    return;
  }
  if (key.startsWith('Arrow')) {
    if (navigateSelection(key)) event.preventDefault();
  }
}

/* ---------- language ---------- */

function syncAiTextHint() {
  if (!els.textHint) return;
  els.textHint.textContent = t(state.textMode === 'outline' ? '按层级缩进，标记以符号显示' : '根据脑图大纲调用接口生成连贯文章');
}

function populateLanguageSelect() {
  if (!els.langSelect) return;
  els.langSelect.replaceChildren(
    ...LOCALES.map((locale) => {
      const option = document.createElement('option');
      option.value = locale.id;
      option.textContent = locale.nativeName;
      option.lang = locale.id;
      return option;
    }),
  );
  els.langSelect.value = getLocale();
}

function syncLanguageUI() {
  if (els.langSelect) els.langSelect.value = getLocale();
  setPanel(state.panelOpen);
  buildThemeMini();
  syncAiTextHint();
  if (!state.aiBusy && els.aiProgressText) els.aiProgressText.textContent = t('正在生成…');
  if (els.aiSetShow && els.aiSetKey) els.aiSetShow.textContent = t(els.aiSetKey.type === 'text' ? '隐藏' : '显示');
  if (els.assocModal && els.assocModal.classList.contains('show')) renderAssocStatus();
  if (els.recentMenu) renderRecentMenu();
  if (els.markersPop && els.markersPop.classList.contains('show')) renderMarkersPopover();
  if (els.skPop && els.skPop.classList.contains('show')) renderSkeletonPopover();
  syncAllUI();
}

function applyLocale(locale) {
  const next = setI18nLocale(locale);
  syncLanguageUI();
  return next;
}

/* ---------- boot ---------- */

function collectEls() {
  const ids = [
    'stage', 'canvasPan', 'mapFit', 'map', 'wires', 'nodes', 'view-chip', 'fileName', 'fileState', 'fileChip', 'fileStatus', 'langSelect',
    'menuBar', 'menuFile', 'menuFilePop', 'menuEdit', 'menuView', 'menuHelp', 'recentMenu', 'helpBtn', 'themeBtn', 'fitBtn', 'zoomOut',
    'zoomIn', 'zoomReset', 'zoomPct', 'zoomStatus', 'panelToggle', 'foldBtn', 'inspector', 'skName', 'themeName', 'nodeCount',
    'sheetWrap', 'sheetSelect', 'dockMarkersBtn', 'dockSkBtn', 'dockAiBtn', 'undoBtn', 'redoBtn', 'addChildBtn', 'addSiblingBtn',
    'skStatus', 'statusCount', 'skSelect', 'skMore', 'skMenu', 'lineStyle', 'lineSeg', 'lineWidth', 'lineWidthVal',
    'themeMini', 'bgSeg', 'markerToggle', 'labelToggle', 'radius', 'radiusVal', 'fontSize', 'fontSizeVal',
    'selInfo', 'selLevel', 'selChildInfo', 'toggleCollapseBtn', 'shapeSelect', 'fillColor', 'clearFill', 'textColor',
    'clearText', 'noteInput', 'xlsxSummary', 'xlsxPreview', 'pngSettings', 'excelSettings', 'scaleSeg', 'pngBg',
    'xlsxStripe', 'xlsxMarkers', 'xlsxMerge',
    'exportPngBtn', 'exportXlsxBtn', 'aiInput', 'aiProgress',
    'aiProgressText', 'aiGenerate', 'aiOutput', 'aiText', 'aiCopy', 'textMode', 'textHint', 'outlineList', 'outlineCount',
    'skPop', 'skGridLogic', 'skGridOther', 'markersPop', 'markersBody', 'helpModal', 'closeHelp', 'assocModal', 'assocClose',
    'assocMmap', 'assocXmind', 'assocStatus', 'assocSave', 'assocCancel', 'aiSettingsModal', 'aiSetUrl', 'aiSetModel',
    'aiSetKey', 'aiSetShow', 'aiSetTest', 'aiSetSave', 'aiSetClose', 'aiSetCancel', 'unsavedModal', 'unsavedSave',
    'unsavedDiscard', 'unsavedCancel', 'unsavedClose', 'toast', 'dropMask', 'fileInput', 'tab-style', 'tab-canvas', 'tab-outline',
    'tab-export', 'tab-ai',
  ];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) els[id] = el;
  }
  els.inspector = $('inspector');
  els.bgSeg = $('bgSeg');
}

function init() {
  collectEls();
  initStaticI18n(document.body);
  populateLanguageSelect();
  initMeasure();
  buildThemeMini();
  state.uiTheme = loadUiTheme();
  applyUiTheme(state.uiTheme);

  state.selectedId = state.doc.sheets[0].root.id;
  resetHistory();
  bindEvents();
  renderAll();
  activateTab('style');
  setPanel(true);
  syncLanguageUI();
  // expose a small debug surface for automated verification / local inspection
  window.__mindmap = {
    getState: () => ({
      doc: state.doc,
      selectedId: state.selectedId,
      zoom: state.zoom,
      scene: state.scene
        ? {
            width: state.scene.width,
            height: state.scene.height,
            nodes: state.scene.nodes.map((n) => ({
              id: n.id,
              title: n.title,
              level: n.level,
              x: n.x,
              y: n.y,
              w: n.w,
              h: n.h,
              parent: n.parent ? n.parent.id : null,
              branchColor: n.branchColor,
              markers: n.markers.length,
              labels: n.labels.length,
              collapsed: n.collapsed,
            })),
          }
        : null,
      historyIndex: state.historyIndex,
      historyLength: state.history.length,
      dirty: state.dirty,
      activeTab: state.activeTab,
      panelOpen: state.panelOpen,
      sourceKind: state.sourceKind,
      uiTheme: state.uiTheme,
      xlsxOptions: { ...state.xlsxOptions },
      recentFiles: state.recentFiles.map((entry) => ({ ...entry })),
      assocPrefs: { ...state.assocPrefs },
    }),
    openBuffer: (buffer, name, meta) => openBuffer(buffer, name || 'test.xmind', meta || {}),
    openText: (text, name) => loadDocument(parseMmap(text), { sourceKind: 'mmap', fileName: name || 'test.mmap' }),
    selectNode,
    addTopic,
    setZoom,
    fitToCanvas,
    newMap,
    confirmClose,
    resolveUnsaved,
    openHelpModal,
    openAssocModal,
    openAiSettingsModal,
    executeMenuCommand,
    activateTab,
    saveMmap,
    saveMmapAs,
    setLocale: (locale) => applyLocale(locale),
    getLocale,
    getLocales: () => LOCALES.map((item) => ({ ...item })),
    buildXmindBytes: () => buildXmind(state.doc),
    setUiTheme,
    toggleUiTheme,
    setCanvasBackground,
    updateExportPreview,
    exportPngBlob: async (options = {}) => {
      const result = await exportPng(buildScene(), options);
      return { size: result.size, width: result.width, height: result.height, type: result.blob.type };
    },
    renderPngCanvas: (options = {}) => renderPngCanvas(buildScene(), options).canvas,
    buildXlsx: () => {
      const sheet = getActiveSheet(state.doc);
      const result = buildXlsx(sheet, state.doc.settings, state.xlsxOptions);
      return {
        bytes: result.bytes,
        headers: result.headers,
        rows: result.rows.length,
        maxDepth: result.maxDepth,
        range: result.range,
      };
    },
  };
  initDesktopFileDrop();
  const introLang = introRequest();
  if (introLang) {
    const sample = DEMO_SAMPLES[introLang === 'en' ? 'en' : 'zh'];
    const doc = normalizeDoc(JSON.parse(JSON.stringify(sample)));
    loadDocument(doc, { sourceKind: 'mmap', fileName: doc.name });
    document.title = t('软件介绍') + ' · MindMap';
  } else {
    initDesktopIntegration();
  }
  initCloseGuard();
}

init();
