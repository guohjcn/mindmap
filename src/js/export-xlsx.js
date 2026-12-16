// Excel (.xlsx) export: one hierarchy level per column, one row per leaf.

import { createZip } from './zip.js';
import { getTheme, getBranchColor, mixColor } from './themes.js';
import { resolveMarker } from './markers.js';
import { t } from './i18n.js';

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const LEVEL_NAMES = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function levelHeader(index) {
  const single = LEVEL_NAMES[index];
  if (single) return t(single + '级主题');
  return t('{n} 级主题', { n: index + 1 });
}

function cellText(topic, settings, options) {
  const title = String(topic.title || '');
  const includeMarkers =
    options && typeof options.includeMarkers === 'boolean' ? options.includeMarkers : settings.showMarkers !== false;
  if (!includeMarkers) return title;
  const markers = (topic.markers || []).map((id) => resolveMarker(id));
  if (!markers.length) return title;
  const suffix = markers.map((m) => (m.generic ? m.label : m.glyph || m.label)).join(' ');
  return title ? title + ' ' + suffix : suffix;
}

function columnLetter(index) {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function displayWidth(text) {
  let w = 0;
  for (const ch of Array.from(String(text || ''))) {
    w += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? 2 : 1;
  }
  return w;
}

export function collectExcelRows(root, settings = {}, options = {}) {
  const rows = [];
  if (!root) return { headers: [levelHeader(0)], rows, maxDepth: 1 };

  const children = Array.isArray(root.children) ? root.children : [];
  if (!children.length) {
    rows.push({ cells: [cellText(root, settings, options)], pathIds: [root.id], branchIndex: 0, leafId: root.id });
  } else {
    const walk = (topic, path, ids, branchIndex) => {
      const kids = Array.isArray(topic.children) ? topic.children : [];
      if (!kids.length) {
        rows.push({
          cells: path.map((item) => cellText(item, settings, options)),
          pathIds: ids,
          branchIndex,
          leafId: topic.id,
        });
        return;
      }
      for (const child of kids) walk(child, path.concat(child), ids.concat(child.id), branchIndex);
    };
    children.forEach((child, index) => walk(child, [child], [child.id], index));
  }
  const maxDepth = Math.max(1, ...rows.map((row) => row.cells.length));
  const headers = Array.from({ length: maxDepth }, (_, i) => levelHeader(i));
  return { headers, rows, maxDepth };
}

function buildStylesXml(colors, palette) {
  const n = palette.length;
  const fonts = [
    '<font><sz val="11"/><color rgb="FF33405A"/><name val="Microsoft YaHei"/></font>',
    '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Microsoft YaHei"/></font>',
  ];
  for (let i = 0; i < n; i++) {
    const color = mixColor(palette[i], '#1e2636', 0.42);
    fonts.push(`<font><b/><sz val="11"/><color rgb="FF${color.slice(1).toUpperCase()}"/><name val="Microsoft YaHei"/></font>`);
  }

  const fills = [
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FF4F5EF2"/><bgColor indexed="64"/></patternFill></fill>',
  ];
  for (let i = 0; i < n; i++) {
    const tint = mixColor(palette[i], '#ffffff', 0.85);
    fills.push(`<fill><patternFill patternType="solid"><fgColor rgb="FF${tint.slice(1).toUpperCase()}"/><bgColor indexed="64"/></patternFill></fill>`);
  }

  const thin = '<color rgb="FFE2E8F2"/>';
  const borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>'];
  borders.push(`<border><left style="thin">${thin}</left><right style="thin">${thin}</right><top style="thin">${thin}</top><bottom style="thin">${thin}</bottom><diagonal/></border>`);
  for (let i = 0; i < n; i++) {
    const color = palette[i].slice(1).toUpperCase();
    borders.push(
      `<border><left style="medium"><color rgb="FF${color}"/></left><right style="thin">${thin}</right><top style="thin">${thin}</top><bottom style="thin">${thin}</bottom><diagonal/></border>`,
    );
  }

  const xfs = [
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>',
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>',
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>',
  ];
  for (let i = 0; i < n; i++) {
    xfs.push(
      `<xf numFmtId="0" fontId="${2 + i}" fillId="${3 + i}" borderId="${2 + i}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>`,
    );
  }

  return (
    XML_HEADER +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<fonts count="${fonts.length}">${fonts.join('')}</fonts>` +
    `<fills count="${fills.length}">${fills.join('')}</fills>` +
    `<borders count="${borders.length}">${borders.join('')}</borders>` +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    `<cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs>` +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '<dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>' +
    '</styleSheet>'
  );
}

function computeVerticalMerges(rows, columnCount) {
  const merges = [];
  for (let ci = 0; ci < columnCount; ci++) {
    let start = 0;
    while (start < rows.length) {
      const ids = rows[start].pathIds || [];
      const key = ids[ci];
      if (key === undefined) {
        start += 1;
        continue;
      }
      let end = start + 1;
      while (end < rows.length && rows[end].pathIds && rows[end].pathIds[ci] === key) end += 1;
      if (end - start > 1) merges.push({ start, end: end - 1, col: ci });
      start = end;
    }
  }
  return merges;
}

function buildWorksheetXml(headers, rows, palette, options = {}) {
  const columnCount = headers.length;
  const rowsCount = rows.length + 1;
  const branchStripe = options.branchStripe !== false;
  const mergeEnabled = options.mergeCells !== false;
  const merges = mergeEnabled ? computeVerticalMerges(rows, columnCount) : [];
  const mergedAway = new Set();
  for (const merge of merges) {
    for (let ri = merge.start + 1; ri <= merge.end; ri++) mergedAway.add(ri + ':' + merge.col);
  }

  const widths = Array(columnCount).fill(10);
  headers.forEach((h, i) => {
    widths[i] = Math.max(widths[i], displayWidth(h) + 2);
  });
  rows.forEach((row) => {
    row.cells.forEach((cell, i) => {
      const w = Math.max(...String(cell).split('\n').map(displayWidth));
      widths[i] = Math.max(widths[i], Math.min(46, w + 3));
    });
  });

  const cols = widths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(11, Math.min(48, Math.ceil(w)))}" customWidth="1"/>`)
    .join('');

  const headerCells = headers
    .map((h, i) => `<c r="${columnLetter(i)}1" s="1" t="inlineStr"><is><t xml:space="preserve">${esc(h)}</t></is></c>`)
    .join('');

  const sheetRows = rows
    .map((row, ri) => {
      const rowNum = ri + 2;
      const stripeIndex = ((row.branchIndex % palette.length) + palette.length) % palette.length;
      const cells = [];
      for (let ci = 0; ci < columnCount; ci++) {
        const ref = columnLetter(ci) + rowNum;
        const style = branchStripe && ci === 0 ? 3 + stripeIndex : 2;
        if (mergedAway.has(ri + ':' + ci)) {
          cells.push(`<c r="${ref}" s="${style}"/>`);
          continue;
        }
        const value = row.cells[ci];
        if (value === undefined || value === '') cells.push(`<c r="${ref}" s="${style}"/>`);
        else cells.push(`<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`);
      }
      return `<row r="${rowNum}" ht="22" customHeight="1">${cells.join('')}</row>`;
    })
    .join('');

  const mergeXml = merges.length
    ? `<mergeCells count="${merges.length}">${merges
        .map((merge) => {
          const col = columnLetter(merge.col);
          return `<mergeCell ref="${col}${merge.start + 2}:${col}${merge.end + 2}"/>`;
        })
        .join('')}</mergeCells>`
    : '';

  const lastCol = columnLetter(columnCount - 1);
  return (
    XML_HEADER +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="18"/>' +
    `<cols>${cols}</cols>` +
    `<sheetData><row r="1" ht="24" customHeight="1">${headerCells}</row>${sheetRows}</sheetData>` +
    `<autoFilter ref="A1:${lastCol}${rowsCount}"/>` +
    mergeXml +
    '</worksheet>'
  );
}

function sanitizeSheetName(name) {
  const fallback = t('脑图');
  const cleaned = String(name || fallback).replace(/[\\/?*[\]:]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 31);
  return cleaned || fallback;
}

function resolvePalette(theme, settings) {
  if (settings.rainbow === false) return ['#64748b'];
  return theme.colors;
}

export function buildXlsx(sheet, settings, options = {}) {
  const theme = getTheme(settings.theme);
  const palette = resolvePalette(theme, settings);
  const { headers, rows, maxDepth } = collectExcelRows(sheet.root, settings, options);
  let sheetName = sanitizeSheetName(sheet.title || sheet.root.title || t('脑图'));
  if (sheetName.toLowerCase() === 'history') sheetName = t('脑图');
  const lastCol = columnLetter(maxDepth - 1);
  const lastRow = rows.length + 1;

  const contentTypes =
    XML_HEADER +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    '</Types>';

  const rootRels =
    XML_HEADER +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>';

  const workbook =
    XML_HEADER +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    `<sheets><sheet name="${esc(sheetName)}" sheetId="1" r:id="rId1"/></sheets>` +
    '</workbook>';

  const workbookRels =
    XML_HEADER +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>';

  const worksheet = buildWorksheetXml(headers, rows, palette, options);
  const styles = buildStylesXml(palette, palette);
  const bytes = createZip([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rootRels },
    { name: 'xl/workbook.xml', data: workbook },
    { name: 'xl/_rels/workbook.xml.rels', data: workbookRels },
    { name: 'xl/styles.xml', data: styles },
    { name: 'xl/worksheets/sheet1.xml', data: worksheet },
  ]);

  return {
    bytes,
    headers,
    rows,
    maxDepth,
    sheetName,
    range: `A1:${lastCol}${lastRow}`,
    palette,
  };
}

export function buildXlsxPreview(sheet, settings, limit = 6, options = {}) {
  const result = collectExcelRows(sheet.root, settings, options);
  return {
    headers: result.headers,
    rows: result.rows.slice(0, limit),
    totalRows: result.rows.length,
    maxDepth: result.maxDepth,
  };
}
