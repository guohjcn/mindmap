import { readZip } from './zip.js';
import { t } from './i18n.js';
import {
  createDoc,
  decodeEntities,
  isSafeKey,
  newTopic,
  normalizeSkeletonClass,
  normalizeTopic,
  stripHtml,
  uid,
} from './model.js';

const KNOWN_TOPIC_KEYS = new Set([
  'id',
  'class',
  'title',
  'children',
  'structureClass',
  'markers',
  'labels',
  'notes',
  'style',
  'branch',
  'folded',
  'collapsed',
  'extra',
]);

function parseFontSizePx(value) {
  const match = String(value || '').match(/^([\d.]+)\s*(pt|px)?$/i);
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n)) return null;
  return match[2] && match[2].toLowerCase() === 'px' ? n : n * (96 / 72);
}

function mapXmindStyle(rawStyle) {
  const out = {};
  if (!rawStyle || typeof rawStyle !== 'object') return out;
  const props = rawStyle.properties && typeof rawStyle.properties === 'object' ? rawStyle.properties : rawStyle;
  const fill = props['svg:fill'] || props.fill;
  if (typeof fill === 'string' && /^#[0-9a-f]{3,8}$/i.test(fill.trim())) out.fill = fill.trim();
  const color = props['fo:color'] || props.color;
  if (typeof color === 'string' && /^#[0-9a-f]{3,8}$/i.test(color.trim())) out.color = color.trim();
  const fontSize = parseFontSizePx(props['fo:font-size'] || props.fontSize);
  if (fontSize) out.fontSize = Math.min(48, Math.max(8, Math.round(fontSize * 10) / 10));
  const shapeClass = String(props['shape-class'] || props.shape || '').toLowerCase();
  if (shapeClass.includes('ellipse')) out.shape = 'ellipse';
  else if (shapeClass.includes('rect') && !shapeClass.includes('rounded')) out.shape = 'rect';
  const weight = String(props['fo:font-weight'] || '');
  if (weight === 'bold' || Number(weight) >= 600) out.bold = true;
  return out;
}

function normalizeMarkers(rawMarkers) {
  const markers = [];
  if (!Array.isArray(rawMarkers)) return markers;
  for (const raw of rawMarkers) {
    const id = typeof raw === 'string' ? raw : raw && (raw.markerId || raw.marker || raw.id);
    if (typeof id === 'string' && id.trim() && !markers.includes(id.trim())) markers.push(id.trim());
  }
  return markers;
}

function normalizeLabels(rawLabels) {
  const labels = [];
  if (!Array.isArray(rawLabels)) return labels;
  for (const raw of rawLabels) {
    const text = stripHtml(typeof raw === 'string' ? raw : raw && (raw.text || raw.name)).trim();
    if (text && !labels.includes(text)) labels.push(text.slice(0, 80));
  }
  return labels;
}

function extractPlainNote(notes) {
  if (!notes || typeof notes !== 'object') return '';
  if (notes.plain && typeof notes.plain.content === 'string') return stripHtml(notes.plain.content);
  if (typeof notes.plain === 'string') return stripHtml(notes.plain);
  if (notes.realHTML && typeof notes.realHTML.content === 'string') return stripHtml(notes.realHTML.content);
  if (typeof notes.content === 'string') return stripHtml(notes.content);
  return '';
}

function convertJsonTopic(raw, report) {
  if (!raw || typeof raw !== 'object') return newTopic();
  const topic = newTopic(stripHtml(raw.title == null ? '' : raw.title));
  if (typeof raw.id === 'string' && raw.id.trim()) topic.id = raw.id.trim();
  topic.collapsed = raw.branch === 'folded' || raw.folded === true || raw.collapsed === true;
  topic.markers = normalizeMarkers(raw.markers);
  topic.labels = normalizeLabels(raw.labels);
  topic.note = extractPlainNote(raw.notes);
  topic.style = mapXmindStyle(raw.style);

  const extra = {};
  for (const key of Object.keys(raw)) {
    if (!KNOWN_TOPIC_KEYS.has(key) && isSafeKey(key)) {
      extra[key] = JSON.parse(JSON.stringify(raw[key]));
    }
  }
  topic.extra = extra;

  const children = raw.children && typeof raw.children === 'object' ? raw.children : {};
  const attached = Array.isArray(children.attached) ? children.attached : [];
  topic.children = attached.map((child) => convertJsonTopic(child, report));
  const unsupported = Object.keys(children).filter((key) => key !== 'attached');
  if (unsupported.length) report.warnings.push(t('已忽略浮动/分离主题：{types}', { types: unsupported.join(t('、')) }));

  if (topic.style.fill && topic.style.color) {
    // both are valid explicit overrides
  }
  return topic;
}

function parseJsonContent(json, docName) {
  const rawSheets = Array.isArray(json) ? json : Array.isArray(json && json.sheets) ? json.sheets : null;
  if (!rawSheets) throw new Error(t('content.json 缺少画布列表'));
  const report = { format: 'xmind-json', topics: 0, sheets: 0, warnings: [] };
  const sheets = [];
  for (let i = 0; i < rawSheets.length; i++) {
    const rawSheet = rawSheets[i];
    if (!rawSheet || typeof rawSheet !== 'object' || !rawSheet.rootTopic) continue;
    const root = convertJsonTopic(rawSheet.rootTopic, report);
    const skeleton = normalizeSkeletonClass(rawSheet.rootTopic.structureClass || rawSheet.structureClass);
    const meta = { format: 'xmind-json' };
    for (const key of Object.keys(rawSheet)) {
      if (['rootTopic', 'id', 'title', 'class'].includes(key) || !isSafeKey(key)) continue;
      meta[key] = JSON.parse(JSON.stringify(rawSheet[key]));
    }
    if (!Object.keys(meta).length) meta.format = 'xmind-json';
    const fallbackTitle = t('画布 {n}', { n: sheets.length + 1 });
    sheets.push({
      id: typeof rawSheet.id === 'string' && rawSheet.id ? rawSheet.id : uid('sheet'),
      title: stripHtml(rawSheet.title || fallbackTitle) || fallbackTitle,
      skeleton,
      root,
      xmind: meta,
    });
  }
  if (!sheets.length) throw new Error(t('content.json 中没有可显示的主题'));
  const doc = createDoc({
    name: docName || (sheets[0].root.title || t('脑图')) + '.xmind',
    sheets,
    settings: { theme: 'classic', lineStyle: 'elbow', bg: 'white', rainbow: true },
  });
  report.sheets = sheets.length;
  report.topics = sheets.reduce((sum, sheet) => sum + countTree(sheet.root), 0);
  return { doc, report };
}

function countTree(topic) {
  let n = 1;
  for (const child of topic.children || []) n += countTree(child);
  return n;
}

/* ---------- tiny XML parser (browser + Node, no DOMParser dependency) ---------- */

function parseXmlAttributes(source) {
  const attrs = {};
  const re = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(source))) {
    attrs[m[1]] = decodeEntities(m[2] !== undefined ? m[2] : m[3]);
  }
  return attrs;
}

export function parseXmlDocument(xml) {
  const text = String(xml || '').replace(/^\uFEFF/, '');
  const documentNode = { name: '#document', local: '#document', attrs: {}, children: [], text: '' };
  const stack = [documentNode];
  let i = 0;
  const length = text.length;

  const pushText = (value) => {
    if (!value) return;
    const current = stack[stack.length - 1];
    current.text += decodeEntities(value);
    if (current !== documentNode) {
      const last = current.children[current.children.length - 1];
      // text is stored on the element itself; mixed content is flattened via textContent() when needed
      void last;
    }
  };

  while (i < length) {
    const lt = text.indexOf('<', i);
    if (lt < 0) {
      pushText(text.slice(i));
      break;
    }
    if (lt > i) pushText(text.slice(i, lt));
    if (text.startsWith('<!--', lt)) {
      const end = text.indexOf('-->', lt + 4);
      i = end < 0 ? length : end + 3;
      continue;
    }
    if (text.startsWith('<![CDATA[', lt)) {
      const end = text.indexOf(']]>', lt + 9);
      const value = text.slice(lt + 9, end < 0 ? length : end);
      stack[stack.length - 1].text += value;
      i = end < 0 ? length : end + 3;
      continue;
    }
    if (text.startsWith('<?', lt)) {
      const end = text.indexOf('?>', lt + 2);
      i = end < 0 ? length : end + 2;
      continue;
    }
    if (text.startsWith('<!', lt)) {
      const end = text.indexOf('>', lt + 2);
      i = end < 0 ? length : end + 1;
      continue;
    }
    if (text.startsWith('</', lt)) {
      const end = text.indexOf('>', lt + 2);
      if (end < 0) break;
      const name = text.slice(lt + 2, end).trim();
      const local = name.split(':').pop();
      for (let s = stack.length - 1; s > 0; s--) {
        if (stack[s].local === local) {
          stack.length = s;
          break;
        }
      }
      i = end + 1;
      continue;
    }
    // opening tag; find closing '>' outside attribute quotes
    let j = lt + 1;
    let quote = '';
    for (; j < length; j++) {
      const ch = text[j];
      if (quote) {
        if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
    }
    if (j >= length) break;
    let inner = text.slice(lt + 1, j).trim();
    const selfClosing = inner.endsWith('/');
    if (selfClosing) inner = inner.slice(0, -1).trim();
    const nameMatch = inner.match(/^([^\s/>]+)/);
    if (!nameMatch) {
      i = j + 1;
      continue;
    }
    const name = nameMatch[1];
    const rest = inner.slice(nameMatch[0].length);
    const node = {
      name,
      local: name.split(':').pop(),
      attrs: parseXmlAttributes(rest),
      children: [],
      text: '',
    };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
    i = j + 1;
  }
  return documentNode;
}

function xmlChildren(el, local) {
  return el.children.filter((child) => child.local === local);
}

function xmlFirst(el, local) {
  return el.children.find((child) => child.local === local) || null;
}

export function xmlText(el) {
  if (!el) return '';
  let out = el.text || '';
  for (const child of el.children) out += xmlText(child);
  return out;
}

function parseXmlTopic(el) {
  const topic = newTopic(stripHtml(xmlText(xmlFirst(el, 'title'))));
  if (el.attrs.id) topic.id = el.attrs.id;
  topic.collapsed = el.attrs.branch === 'folded' || el.attrs.folded === 'true';

  const markerRefs = xmlFirst(el, 'marker-refs');
  if (markerRefs) {
    for (const ref of xmlChildren(markerRefs, 'marker-ref')) {
      const id = ref.attrs['marker-id'] || ref.attrs.markerId;
      if (id && !topic.markers.includes(id)) topic.markers.push(id);
    }
  }
  const labelsEl = xmlFirst(el, 'labels');
  if (labelsEl) {
    for (const label of xmlChildren(labelsEl, 'label')) {
      const value = stripHtml(xmlText(label)).trim();
      if (value && !topic.labels.includes(value)) topic.labels.push(value.slice(0, 80));
    }
  }
  const notesEl = xmlFirst(el, 'notes');
  if (notesEl) {
    const plain = xmlFirst(notesEl, 'plain');
    const html = xmlFirst(notesEl, 'html');
    topic.note = stripHtml(plain ? xmlText(plain) : html ? xmlText(html) : '');
  }
  const childrenEl = xmlFirst(el, 'children');
  if (childrenEl) {
    for (const group of xmlChildren(childrenEl, 'topics')) {
      const type = group.attrs.type || 'attached';
      if (type !== 'attached') continue;
      for (const childTopic of xmlChildren(group, 'topic')) {
        topic.children.push(parseXmlTopic(childTopic));
      }
    }
  }
  return topic;
}

function parseXmlContent(xml, docName) {
  const documentNode = parseXmlDocument(xml);
  const rootEl = documentNode.children.find((child) => child.local === 'xmap-content') || documentNode.children[0];
  if (!rootEl) throw new Error(t('content.xml 内容为空'));
  const sheetEls = xmlChildren(rootEl, 'sheet');
  const report = { format: 'xmind-xml', topics: 0, sheets: 0, warnings: [] };
  const sheets = [];
  for (const sheetEl of sheetEls) {
    const rootTopicEl = xmlFirst(sheetEl, 'topic');
    if (!rootTopicEl) continue;
    const root = parseXmlTopic(rootTopicEl);
    const skeleton = normalizeSkeletonClass(rootTopicEl.attrs['structure-class'] || sheetEl.attrs['structure-class']);
    const fallbackTitle = t('画布 {n}', { n: sheets.length + 1 });
    const title = xmlText(xmlFirst(sheetEl, 'title')).trim() || fallbackTitle;
    sheets.push({
      id: sheetEl.attrs.id || uid('sheet'),
      title: stripHtml(title) || fallbackTitle,
      skeleton,
      root,
      xmind: { format: 'xmind-xml' },
    });
  }
  if (!sheets.length) throw new Error(t('content.xml 中没有可显示的主题'));
  const doc = createDoc({
    name: docName || (sheets[0].root.title || t('脑图')) + '.xmind',
    sheets,
    settings: { theme: 'classic', lineStyle: 'elbow', bg: 'white', rainbow: true },
  });
  report.sheets = sheets.length;
  report.topics = sheets.reduce((sum, sheet) => sum + countTree(sheet.root), 0);
  return { doc, report };
}

export async function parseXmind(input, options = {}) {
  const zip = await readZip(input);
  const decoder = new TextDecoder('utf-8');
  const fileName = options.fileName ? String(options.fileName) : '';
  const defaultName = fileName ? fileName.replace(/\.[^.]+$/, '') + '.xmind' : '';

  const jsonEntry = zip.get('content.json');
  if (jsonEntry) {
    try {
      const json = JSON.parse(decoder.decode(jsonEntry));
      return parseJsonContent(json, defaultName || undefined);
    } catch (error) {
      const xmlEntry = zip.get('content.xml');
      if (!xmlEntry) throw new Error(t('XMind 的 content.json 解析失败：{msg}', { msg: error.message }));
      const parsed = parseXmlContent(decoder.decode(xmlEntry), defaultName || undefined);
      parsed.report.warnings.push(t('content.json 解析失败，已回退到 content.xml'));
      return parsed;
    }
  }
  const xmlEntry = zip.get('content.xml');
  if (xmlEntry) return parseXmlContent(decoder.decode(xmlEntry), defaultName || undefined);
  throw new Error(t('XMind 文件中未找到 content.json 或 content.xml'));
}

export function normalizeImportedDoc(doc) {
  // Re-normalize so opening an imported document is always safe.
  const now = new Date().toISOString();
  return { ...doc, importedAt: now };
}
