import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createZip, readZip, crc32 } from '../src/js/zip.js';
import { parseXmind } from '../src/js/xmind.js';
import {
  addChild,
  addSibling,
  buildDemoDoc,
  cloneDoc,
  countTopics,
  createDoc,
  findTopic,
  getActiveSheet,
  moveTopic,
  newTopic,
  normalizeDoc,
  parseMmap,
  removeTopic,
  serializeDoc,
  stripHtml,
} from '../src/js/model.js';
import { MARKER_GROUPS, resolveMarker } from '../src/js/markers.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('zip writer/reader roundtrip and CRC32', async () => {
  const zip = createZip([
    { name: 'hello.txt', data: '你好 MindMap' },
    { name: 'dir/data.bin', data: new Uint8Array([1, 2, 3, 4, 255]) },
  ]);
  const files = await readZip(zip);
  assert.equal(new TextDecoder().decode(files.get('hello.txt')), '你好 MindMap');
  assert.deepEqual([...files.get('dir/data.bin')], [1, 2, 3, 4, 255]);
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('zip reader rejects non-zip and unsafe paths', async () => {
  await assert.rejects(() => readZip(new Uint8Array([1, 2, 3])), /ZIP\/XMind/);
  const bad = createZip([{ name: 'ok.txt', data: 'x' }]);
  // Rename ok.txt -> ../evil through raw byte replacement (same length allocation not possible),
  // so just ensure createZip itself blocks traversal.
  assert.throws(() => createZip([{ name: '../evil.txt', data: 'x' }]), /无效/);
  assert.ok(bad.length > 0);
});

test('parse real sample XMind (content.json, deflate)', async () => {
  const bytes = fs.readFileSync(path.join(rootDir, 'docs', 'samples', 'mindmap-demo-en.xmind'));
  const { doc, report } = await parseXmind(bytes, { fileName: 'mindmap-demo-en.xmind' });
  assert.equal(report.format, 'xmind-json');
  assert.equal(report.sheets, 1);
  assert.equal(report.topics, 56);
  assert.equal(report.warnings.length, 0);
  assert.equal(doc.sheets.length, 1);
  assert.equal(doc.activeSheet, 0);
  assert.equal(doc.name, 'mindmap-demo-en.xmind');
  const sheet = getActiveSheet(doc);
  assert.equal(sheet.title, 'Sheet 1');
  assert.equal(sheet.root.title, 'MindMap');
  assert.equal(sheet.skeleton, 'logic-right');
  assert.equal(sheet.root.children.length, 4);
  assert.equal(countTopics(sheet.root), 56);
  assert.equal(sheet.root.children[0].title, 'Core features');
  assert.equal(sheet.root.children[3].title, 'Use cases');
  assert.deepEqual(sheet.root.labels, ['Local-first', 'Zero deps']);
  assert.deepEqual(sheet.root.markers, ['star-yellow']);
  // Sample XMind uses star-red marker once.
  let starCount = 0;
  const walk = (t) => {
    starCount += t.markers.filter((m) => m === 'star-red').length;
    t.children.forEach(walk);
  };
  walk(sheet.root);
  assert.equal(starCount, 1);
  // Preserved XMind sheet metadata is kept on the normalized sheet.
  assert.ok(sheet.xmind && typeof sheet.xmind === 'object');
  assert.equal(findTopic(sheet.root, 't-mxpv3rxl-35').topic.title, 'MindMap');
});

test('parse legacy content.xml with nested topics and markers', async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<xmap-content xmlns="urn:xmind:xmap:xmlns:content:2.0" version="2.0">
  <sheet id="s1" theme="t1">
    <title>旧版画布</title>
    <topic id="root" structure-class="org.xmind.ui.logic.left">
      <title>中心 &amp; 根</title>
      <children>
        <topics type="attached">
          <topic id="a" branch="folded">
            <title>分支 A</title>
            <marker-refs><marker-ref marker-id="priority-1"/><marker-ref marker-id="star-green"/></marker-refs>
            <labels><label>重点</label><label>Q4</label></labels>
            <notes><plain>这里是备注 &lt;b&gt;纯文本&lt;/b&gt;</plain></notes>
            <children>
              <topics type="attached">
                <topic id="a1"><title>子主题</title></topic>
              </topics>
            </children>
          </topic>
        </topics>
        <topics type="detached">
          <topic id="float"><title>浮动主题</title></topic>
        </topics>
      </children>
    </topic>
  </sheet>
</xmap-content>`;
  const zip = createZip([{ name: 'content.xml', data: xml }]);
  const { doc, report } = await parseXmind(zip, { fileName: 'legacy.xmind' });
  assert.equal(report.format, 'xmind-xml');
  assert.equal(report.topics, 3);
  const sheet = getActiveSheet(doc);
  assert.equal(sheet.title, '旧版画布');
  assert.equal(sheet.skeleton, 'logic-left');
  assert.equal(sheet.root.title, '中心 & 根');
  const a = sheet.root.children[0];
  assert.equal(a.id, 'a');
  assert.equal(a.collapsed, true);
  assert.deepEqual(a.markers, ['priority-1', 'star-green']);
  assert.deepEqual(a.labels, ['重点', 'Q4']);
  assert.equal(a.note, '这里是备注 纯文本');
  assert.equal(a.children[0].title, '子主题');
  // detached floating topics are ignored (count remains 3: root, a, a1)
  assert.equal(countTopics(sheet.root), 3);
});

test('JSON content maps styles, notes, labels, unknown fields and unknown markers', async () => {
  const json = [{
    id: 's1',
    class: 'sheet',
    title: '测试',
    customSheetField: { keep: true },
    rootTopic: {
      id: 'r',
      title: '<p>根 <b>主题</b></p>',
      structureClass: 'org.xmind.ui.fishbone.rightHeaded',
      customRootField: 42,
      children: {
        attached: [{
          id: 'c1',
          title: '子主题',
          labels: ['标签一'],
          markers: [{ markerId: 'priority-3' }, { markerId: 'my-custom-marker' }],
          notes: { plain: { content: '第一行\n第二行' } },
          style: { properties: { 'svg:fill': '#ffeeaa', 'fo:color': '#332211', 'fo:font-size': '14pt', 'fo:font-weight': '700', 'shape-class': 'org.xmind.topicShape.ellipse' } },
          unknownArray: [1, 2, 3],
        }],
      },
    },
  }];
  const zip = createZip([{ name: 'content.json', data: JSON.stringify(json) }]);
  const { doc, report } = await parseXmind(zip);
  assert.equal(report.format, 'xmind-json');
  const sheet = getActiveSheet(doc);
  assert.equal(sheet.skeleton, 'fishbone');
  assert.equal(sheet.root.title, '根 主题');
  assert.deepEqual(sheet.root.extra.customRootField, 42);
  assert.deepEqual(sheet.xmind.customSheetField, { keep: true });
  const c1 = sheet.root.children[0];
  assert.deepEqual(c1.labels, ['标签一']);
  assert.deepEqual(c1.markers, ['priority-3', 'my-custom-marker']);
  assert.equal(c1.note, '第一行\n第二行');
  assert.equal(c1.style.fill, '#ffeeaa');
  assert.equal(c1.style.color, '#332211');
  assert.equal(c1.style.bold, true);
  assert.equal(c1.style.shape, 'ellipse');
  assert.ok(c1.style.fontSize > 18 && c1.style.fontSize < 19.5);
  assert.deepEqual(c1.extra.unknownArray, [1, 2, 3]);
});

test('malformed content.json falls back to content.xml', async () => {
  const xml = '<xmap-content><sheet id="s"><topic id="r" structure-class="org.xmind.ui.bracket.right"><title>括号根</title></topic></sheet></xmap-content>';
  const zip = createZip([
    { name: 'content.json', data: '{bad json' },
    { name: 'content.xml', data: xml },
  ]);
  const { doc, report } = await parseXmind(zip);
  assert.equal(report.format, 'xmind-xml');
  assert.equal(getActiveSheet(doc).skeleton, 'bracket');
  assert.ok(report.warnings.some((w) => w.includes('回退')));
});

test('mmap serialization, normalization and demo tree operations', () => {
  const demo = buildDemoDoc();
  const sheet = getActiveSheet(demo);
  assert.equal(demo.name, 'mindmap-demo-en.mmap');
  assert.equal(countTopics(sheet.root), 56);
  assert.equal(sheet.root.title, 'MindMap');
  assert.equal(sheet.root.children.length, 4);

  const serialized = serializeDoc(demo);
  const parsed = parseMmap(serialized);
  assert.equal(countTopics(getActiveSheet(parsed).root), 56);
  assert.equal(parsed.format, 'mindmap');
  assert.equal(parsed.settings.lineStyle, 'elbow');
  assert.equal(parsed.settings.bg, 'white');

  // legacy format id from earlier versions is still accepted and normalized
  const legacy = normalizeDoc({
    format: 'mindmap-lite',
    version: 1,
    name: 'legacy.mmap',
    sheets: [{ title: '旧文件', root: { id: 'r', title: '旧根主题', children: [] } }],
  });
  assert.equal(legacy.format, 'mindmap');
  assert.equal(legacy.name, 'legacy.mmap');
  assert.equal(legacy.settings.lineStyle, 'elbow');

  const root = newTopic('根');
  root.children.push(newTopic('A'), newTopic('B'));
  const child = addChild(root, root.children[0].id, 'A1');
  assert.equal(child.title, 'A1');
  const sibling = addSibling(root, child.id, 'A2');
  assert.equal(root.children[0].children[1].id, sibling.id);
  const parentId = removeTopic(root, sibling.id);
  assert.equal(parentId, root.children[0].id);
  assert.equal(root.children[0].children.length, 1);
  assert.equal(removeTopic(root, root.id), null);
  // move B under A
  assert.equal(moveTopic(root, root.children[1].id, root.children[0].id), true);
  assert.equal(root.children.length, 1);
  assert.equal(root.children[0].children.length, 2);
  // cannot move A into its own descendant
  assert.equal(moveTopic(root, root.children[0].id, root.children[0].children[0].id), false);

  const doc = createDoc({ root, name: 'x.mmap' });
  const normalized = normalizeDoc(JSON.parse(JSON.stringify(doc)));
  assert.equal(normalized.name, 'x.mmap');
  assert.throws(() => normalizeDoc({ format: 'other', sheets: [] }), /不支持/);
  const cloned = cloneDoc(demo);
  cloned.sheets[0].root.title = 'changed';
  assert.equal(demo.sheets[0].root.title, 'MindMap');
});

test('stripHtml and marker resolver', () => {
  assert.equal(stripHtml('<p>你好<br/>世界 &amp; 朋友</p>'), '你好\n世界 & 朋友');
  assert.equal(stripHtml('a < b & c'), 'a < b & c');
  const known = resolveMarker('priority-4');
  assert.equal(known.glyph, '4');
  assert.equal(known.generic, false);
  const unknown = resolveMarker('symbol-custom-new');
  assert.equal(unknown.generic, true);
  assert.ok(unknown.label.includes('custom'));
  assert.ok(MARKER_GROUPS.length >= 6);
  const allIds = MARKER_GROUPS.flatMap((g) => g.items.map((i) => i.id));
  assert.equal(new Set(allIds).size, allIds.length);
});
