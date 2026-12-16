import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { readZip } from '../src/js/zip.js';
import { parseXmind } from '../src/js/xmind.js';
import { addChild, buildDemoDoc, countTopics, getActiveSheet, normalizeSettings } from '../src/js/model.js';
import { buildXlsx, buildXlsxPreview, collectExcelRows } from '../src/js/export-xlsx.js';
import { buildXmind } from '../src/js/export-xmind.js';
import { parseXmlDocument } from '../src/js/xmind.js';
import { renderPngCanvas } from '../src/js/export-png.js';
import { buildSceneLayout } from '../src/js/layout.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Excel rows: one column per level, one row per leaf', () => {
  const doc = buildDemoDoc();
  const sheet = getActiveSheet(doc);
  const data = collectExcelRows(sheet.root, doc.settings);
  assert.deepEqual(data.headers, ['一级主题', '二级主题', '三级主题']);
  assert.ok(data.rows.length >= 15);
  for (const row of data.rows) {
    assert.ok(row.cells[0], 'first column must contain a first-level branch');
    assert.equal(row.cells.length <= 3, true);
  }
  const allCells = data.rows.flatMap((r) => r.cells);
  assert.ok(allCells.includes('.xmind dual parser + rebuilt write-back'));
  assert.ok(allCells.includes('54 built-in markers + custom labels'));
  // markers are appended as text in Excel cells
  assert.ok(data.rows.some((row) => row.cells.some((cell) => cell.includes('★'))));
  assert.ok(data.rows.some((row) => row.cells.some((cell) => cell.includes('✓'))));
  // first branch rows all share branchIndex 0
  assert.ok(data.rows.some((row) => row.cells[0] === 'Core features 1' && row.branchIndex === 0));
  assert.ok(data.rows.some((row) => row.cells[0].startsWith('Use cases ') && row.branchIndex === 3));
  // exported tree ignores visual collapse (data completeness)
  sheet.root.children[0].collapsed = true;
  const full = collectExcelRows(sheet.root, doc.settings);
  assert.ok(full.rows.some((r) => r.cells.includes('.xmind dual parser + rebuilt write-back')));
});

test('Excel rows for the English sample XMind', async () => {
  const bytes = fs.readFileSync(path.join(rootDir, 'docs', 'samples', 'mindmap-demo-en.xmind'));
  const { doc } = await parseXmind(bytes);
  const sheet = getActiveSheet(doc);
  const data = collectExcelRows(sheet.root, doc.settings);
  assert.equal(data.maxDepth, 3);
  assert.equal(data.rows.length, 31);
  const headers = data.headers;
  assert.equal(headers.length, data.maxDepth);
  assert.equal(headers[0], '一级主题');
  assert.ok(headers.every((h) => /级主题$/.test(h)));
  for (const row of data.rows) assert.equal(row.cells.length <= data.maxDepth, true);
});

test('XLSX package is valid zip with all required parts and styled branch stripes', () => {
  const doc = buildDemoDoc();
  const sheet = getActiveSheet(doc);
  const result = buildXlsx(sheet, doc.settings);
  assert.equal(result.headers.length, 3);
  assert.ok(result.bytes instanceof Uint8Array);
  assert.ok(result.bytes.length > 3000);

  return readZip(result.bytes).then((zip) => {
    const names = [...zip.keys()].sort();
    assert.deepEqual(names, [
      '[Content_Types].xml',
      '_rels/.rels',
      'xl/_rels/workbook.xml.rels',
      'xl/styles.xml',
      'xl/workbook.xml',
      'xl/worksheets/sheet1.xml',
    ]);
    const decoder = new TextDecoder();
    for (const name of names) {
      const xml = decoder.decode(zip.get(name));
      const parsed = parseXmlDocument(xml);
      assert.ok(parsed.children.length >= 1, name + ' should parse as XML');
    }
    const sheetXml = decoder.decode(zip.get('xl/worksheets/sheet1.xml'));
    const stylesXml = decoder.decode(zip.get('xl/styles.xml'));
    const workbookXml = decoder.decode(zip.get('xl/workbook.xml'));
    assert.ok(sheetXml.includes('<pane ySplit="1"'));
    assert.ok(sheetXml.includes('A1:C'));
    assert.ok(sheetXml.includes('一级主题'));
    assert.ok(sheetXml.includes('.xmind dual parser + rebuilt write-back'));
    assert.ok(sheetXml.includes('t="inlineStr"'));
    assert.ok(workbookXml.includes('name="Sheet 1"'));
    assert.ok(stylesXml.includes('patternFill patternType="solid"'));
    assert.ok(stylesXml.includes('left style="medium"'));
    // style index 3+ (first column branch stripe) referenced in worksheet
    assert.match(sheetXml, /<c r="A2" s="3"/);
  });
});

test('Excel export options toggle stripes, markers and vertical tree merges', async () => {
  const doc = buildDemoDoc();
  const sheet = getActiveSheet(doc);
  const plain = buildXlsx(sheet, doc.settings, { branchStripe: false, includeMarkers: false, mergeCells: false });
  const plainZip = await readZip(plain.bytes);
  const decoder = new TextDecoder();
  const plainSheet = decoder.decode(plainZip.get('xl/worksheets/sheet1.xml'));
  assert.equal(plainSheet.includes('<mergeCells'), false);
  assert.equal(plainSheet.includes(' s="3"'), false);
  assert.equal(plainSheet.includes('★'), false);

  const merged = buildXlsx(sheet, doc.settings, { branchStripe: true, includeMarkers: true, mergeCells: true });
  const mergedZip = await readZip(merged.bytes);
  const mergedSheet = decoder.decode(mergedZip.get('xl/worksheets/sheet1.xml'));
  assert.ok(mergedSheet.includes('<mergeCells count="'));
  assert.match(mergedSheet, /<mergeCell ref="A2:A\d+"/);
  assert.ok(mergedSheet.includes('★'));
});

test('XLSX preview returns limited rows while counts stay complete', () => {
  const doc = buildDemoDoc();
  const sheet = getActiveSheet(doc);
  const preview = buildXlsxPreview(sheet, doc.settings, 5);
  assert.equal(preview.headers.length, 3);
  assert.equal(preview.rows.length, 5);
  assert.ok(preview.totalRows > 5);
  // rainbow off uses neutral gray palette
  const gray = buildXlsx(sheet, { ...doc.settings, rainbow: false });
  assert.deepEqual(gray.palette, ['#64748b']);
});

test('XMind writeback builds a valid editable XMind package and round-trips', async () => {
  const source = fs.readFileSync(path.join(rootDir, 'docs', 'samples', 'mindmap-demo-en.xmind'));
  const { doc } = await parseXmind(source, { fileName: 'mindmap-demo-en.xmind' });
  const sheet = getActiveSheet(doc);
  sheet.root.title = '修改后标题';
  sheet.skeleton = 'org';
  const branch = sheet.root.children[0];
  branch.title = 'Core features（改）';
  branch.collapsed = true;
  branch.labels = ['重点', 'Q4'];
  branch.note = '备注 1 < 2 & "b"';
  branch.markers = ['star-red', 'priority-1'];
  const added = addChild(sheet.root, sheet.root.id, '新增分支');
  addChild(added, added.id, '新子主题');

  const bytes = buildXmind(doc);
  assert.ok(bytes instanceof Uint8Array);
  const zip = await readZip(bytes);
  assert.deepEqual([...zip.keys()].sort(), [
    'META-INF/manifest.xml',
    'content.json',
    'content.xml',
    'manifest.json',
    'metadata.json',
  ]);
  const decoder = new TextDecoder();
  for (const name of ['content.json', 'metadata.json', 'manifest.json']) {
    assert.doesNotThrow(() => JSON.parse(decoder.decode(zip.get(name))), name + ' should be valid JSON');
  }
  const content = JSON.parse(decoder.decode(zip.get('content.json')));
  assert.equal(content.length, 1);
  assert.equal(content[0].class, 'sheet');
  assert.equal(content[0].rootTopic.class, 'topic');
  assert.equal(content[0].rootTopic.title, '修改后标题');
  assert.equal(content[0].rootTopic.structureClass, 'org.xmind.ui.org-chart.down');
  assert.deepEqual(content[0].theme, sheet.xmind.theme);
  const branchJson = content[0].rootTopic.children.attached[0];
  assert.equal(branchJson.title, 'Core features（改）');
  assert.equal(branchJson.branch, 'folded');
  assert.deepEqual(branchJson.labels, ['重点', 'Q4']);
  assert.deepEqual(branchJson.markers, [{ markerId: 'star-red' }, { markerId: 'priority-1' }]);
  assert.equal(branchJson.notes.plain.content, '备注 1 < 2 & "b"');
  const manifest = JSON.parse(decoder.decode(zip.get('manifest.json')));
  assert.ok(manifest['file-entries']['content.json']);
  assert.ok(manifest['file-entries']['metadata.json']);

  const xml = decoder.decode(zip.get('content.xml'));
  assert.ok(parseXmlDocument(xml).children.length >= 1);
  assert.ok(xml.includes('structure-class="org.xmind.ui.org-chart.down"'));
  assert.ok(xml.includes('branch="folded"'));

  const reopened = await parseXmind(bytes, { fileName: '保存结果.xmind' });
  assert.equal(reopened.report.format, 'xmind-json');
  assert.equal(reopened.doc.name, '保存结果.xmind');
  const reopenedSheet = getActiveSheet(reopened.doc);
  assert.equal(reopenedSheet.title, sheet.title);
  assert.equal(reopenedSheet.skeleton, 'org');
  assert.equal(reopenedSheet.root.title, '修改后标题');
  assert.equal(countTopics(reopenedSheet.root), countTopics(sheet.root));
  const rb = reopenedSheet.root.children[0];
  assert.equal(rb.collapsed, true);
  assert.deepEqual(rb.labels, ['重点', 'Q4']);
  assert.equal(rb.note, '备注 1 < 2 & "b"');
  assert.deepEqual(rb.markers, ['star-red', 'priority-1']);
});

test('PNG renderer refuses oversized images before touching DOM canvas', () => {
  const scene = { width: 6000, height: 6000, nodes: [], settings: normalizeSettings({}), skeleton: 'logic-right' };
  assert.throws(() => renderPngCanvas(scene, { scale: 2 }), /图片过大/);
});

test('scene builder is importable for browser PNG pipeline', () => {
  const doc = buildDemoDoc();
  const scene = buildSceneLayout(getActiveSheet(doc), doc.settings, (text, font) => {
    const size = Number((String(font).match(/(\d+(?:\.\d+)?)px/) || [0, 13])[1]);
    return Array.from(String(text)).length * size * 0.8;
  });
  assert.ok(scene.nodes.length === 56);
  assert.ok(scene.width > 0 && scene.height > 0);
});
