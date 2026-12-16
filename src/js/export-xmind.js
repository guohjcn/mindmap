// XMind (.xmind) writer: regenerate a modern XMind ZIP (content.json + legacy
// content.xml + manifests) from the internal MindMap document model.

import { createZip } from './zip.js';
import { t } from './i18n.js';

export const XMIND_STRUCTURE_CLASSES = {
  'logic-right': 'org.xmind.ui.logic.right',
  'logic-left': 'org.xmind.ui.logic.left',
  org: 'org.xmind.ui.org-chart.down',
  fishbone: 'org.xmind.ui.fishbone.rightHeaded',
  bracket: 'org.xmind.ui.bracket.right',
};

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>';

function clonePlain(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

function xmlEscape(value) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function xmindStyle(style) {
  if (!style || typeof style !== 'object') return null;
  const props = {};
  if (style.fill) props['svg:fill'] = String(style.fill);
  if (style.color) props['fo:color'] = String(style.color);
  if (Number.isFinite(Number(style.fontSize)) && Number(style.fontSize) > 0) {
    props['fo:font-size'] = Number((Number(style.fontSize) * 0.75).toFixed(3)) + 'pt';
  }
  if (style.shape === 'ellipse') props['shape-class'] = 'org.xmind.topicShape.ellipse';
  else if (style.shape === 'rect') props['shape-class'] = 'org.xmind.topicShape.rect';
  else if (style.shape === 'rounded') props['shape-class'] = 'org.xmind.topicShape.roundedRect';
  if (style.bold === true) props['fo:font-weight'] = 'bold';
  return Object.keys(props).length ? { properties: props } : null;
}

function topicToXmind(topic, structureClass) {
  const out = {};
  if (topic.extra && typeof topic.extra === 'object') {
    for (const [key, value] of Object.entries(topic.extra)) {
      if (key === 'children' || key === 'id' || key === 'title' || key === 'class') continue;
      out[key] = clonePlain(value);
    }
  }
  out.id = String(topic.id);
  out.class = 'topic';
  out.title = String(topic.title == null ? '' : topic.title);
  if (structureClass) out.structureClass = structureClass;

  if (Array.isArray(topic.markers) && topic.markers.length) {
    out.markers = topic.markers.map((id) => ({ markerId: String(id) }));
  } else {
    delete out.markers;
  }
  if (Array.isArray(topic.labels) && topic.labels.length) {
    out.labels = topic.labels.slice();
  } else {
    delete out.labels;
  }
  if (topic.note) {
    out.notes = { plain: { content: String(topic.note) } };
  } else {
    delete out.notes;
  }
  if (topic.collapsed) out.branch = 'folded';
  else delete out.branch;

  const style = xmindStyle(topic.style);
  if (style) out.style = style;
  else delete out.style;

  if (Array.isArray(topic.children) && topic.children.length) {
    out.children = { attached: topic.children.map((child) => topicToXmind(child, null)) };
  } else {
    delete out.children;
  }
  return out;
}

function sheetToXmind(sheet) {
  const out = {};
  if (sheet.xmind && typeof sheet.xmind === 'object') {
    for (const [key, value] of Object.entries(sheet.xmind)) {
      if (key === 'format' || key === 'rootTopic' || key === 'id' || key === 'class' || key === 'title') continue;
      out[key] = clonePlain(value);
    }
  }
  const root = sheet.root;
  const title = String(sheet.title || (root && root.title) || t('画布'));
  out.id = String(sheet.id || 'sheet');
  out.class = 'sheet';
  out.title = title;
  out.rootTopic = topicToXmind(root, XMIND_STRUCTURE_CLASSES[sheet.skeleton] || XMIND_STRUCTURE_CLASSES['logic-right']);
  return out;
}

export function buildXmindContent(doc) {
  const sheets = Array.isArray(doc && doc.sheets) ? doc.sheets : [];
  return sheets.map((sheet) => sheetToXmind(sheet));
}

function topicToXml(topic, extraAttrs = '') {
  const attrs = ` id="${xmlEscape(topic.id)}"${extraAttrs}`;
  const branch = topic.collapsed ? ' branch="folded"' : '';
  let body = `<title>${xmlEscape(topic.title)}</title>`;
  if (Array.isArray(topic.markers) && topic.markers.length) {
    body += '<marker-refs>' + topic.markers.map((id) => `<marker-ref marker-id="${xmlEscape(id)}"/>`).join('') + '</marker-refs>';
  }
  if (Array.isArray(topic.labels) && topic.labels.length) {
    body += '<labels>' + topic.labels.map((label) => `<label>${xmlEscape(label)}</label>`).join('') + '</labels>';
  }
  if (topic.note) body += `<notes><plain>${xmlEscape(topic.note)}</plain></notes>`;
  if (Array.isArray(topic.children) && topic.children.length) {
    body +=
      '<children><topics type="attached">' +
      topic.children.map((child) => topicToXml(child)).join('') +
      '</topics></children>';
  }
  return `<topic${attrs}${branch}>${body}</topic>`;
}

function xmlAttrEscape(value) {
  return xmlEscape(value);
}

export function buildXmindXml(doc) {
  const sheets = Array.isArray(doc && doc.sheets) ? doc.sheets : [];
  const sheetXml = sheets
    .map((sheet) => {
      const structure = XMIND_STRUCTURE_CLASSES[sheet.skeleton] || XMIND_STRUCTURE_CLASSES['logic-right'];
      const root = topicToXml(sheet.root || {}, ` structure-class="${xmlAttrEscape(structure)}"`);
      return `<sheet id="${xmlEscape(sheet.id || 'sheet')}"><title>${xmlEscape(sheet.title || (sheet.root && sheet.root.title) || t('画布'))}</title>${root}</sheet>`;
    })
    .join('');
  return XML_HEADER + '<xmap-content xmlns="urn:xmind:xmap:xmlns:content:2.0" version="2.0">' + sheetXml + '</xmap-content>';
}

const LEGACY_MANIFEST =
  XML_HEADER +
  '<manifest xmlns="urn:xmind:xmap:xmlns:manifest:1.0">' +
  '<file-entry full-path="content.xml" media-type="text/xml"/>' +
  '<file-entry full-path="META-INF/" media-type=""/>' +
  '<file-entry full-path="META-INF/manifest.xml" media-type="text/xml"/>' +
  '</manifest>';

/**
 * Build a .xmind (ZIP) from the internal document model.
 * Returns a Uint8Array ready to be written to disk or downloaded.
 */
export function buildXmind(doc) {
  const contentJson = buildXmindContent(doc);
  const metadata = {
    dataStructureVersion: '2',
    creator: { name: 'MindMap', version: '1.0.0' },
  };
  const manifest = {
    'file-entries': {
      'content.json': {},
      'metadata.json': {},
    },
  };
  return createZip([
    { name: 'content.json', data: JSON.stringify(contentJson) },
    { name: 'metadata.json', data: JSON.stringify(metadata) },
    { name: 'manifest.json', data: JSON.stringify(manifest) },
    { name: 'content.xml', data: buildXmindXml(doc) },
    { name: 'META-INF/manifest.xml', data: LEGACY_MANIFEST },
  ]);
}
