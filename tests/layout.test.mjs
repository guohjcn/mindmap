import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseXmind } from '../src/js/xmind.js';
import { buildDemoDoc, createDoc, getActiveSheet, newTopic, normalizeSettings } from '../src/js/model.js';
import { buildSceneLayout, wrapText } from '../src/js/layout.js';
import { connectorPath } from '../src/js/connectors.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function approxMeasure(text, font) {
  const m = String(font).match(/(\d+(?:\.\d+)?)px/);
  const size = m ? Number(m[1]) : 13;
  let w = 0;
  for (const ch of Array.from(String(text))) {
    w += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? size : size * 0.58;
  }
  return w;
}

function overlaps(a, b) {
  const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return x > 0.5 && y > 0.5;
}

function assertNoOverlap(scene, label) {
  const { nodes, width, height } = scene;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    assert.ok(a.x >= 0 && a.y >= 0, `${label}: ${a.title} has negative position`);
    assert.ok(a.x + a.w <= width + 0.5 && a.y + a.h <= height + 0.5, `${label}: ${a.title} exceeds bounds`);
    for (let j = i + 1; j < nodes.length; j++) {
      assert.equal(overlaps(a, nodes[j]), false, `${label}: "${a.title}" overlaps "${nodes[j].title}"`);
    }
  }
}

test('wrapText respects explicit newlines and max width', () => {
  const lines = wrapText('第一行\n第二行很长很长很长', '500 13px sans-serif', 60, approxMeasure);
  assert.ok(lines.length >= 3);
  assert.equal(lines[0], '第一行');
  for (const line of lines) assert.ok(approxMeasure(line, '500 13px sans-serif') <= 60.5);
});

test('wrapText keeps Latin words intact and prefers spaces', () => {
  const measure = (text) => Array.from(text).reduce((sum, ch) => sum + (ch === ' ' ? 4 : 8), 0);
  const font = '500 13px sans-serif';
  const source = 'Powerful local first mind map editor';
  const lines = wrapText(source, font, 100, measure);
  assert.ok(lines.length >= 2);
  for (const line of lines) assert.ok(measure(line, font) <= 100);
  const words = new Set(source.split(' '));
  for (const line of lines) {
    for (const word of line.split(' ')) assert.ok(words.has(word), 'word split: ' + line);
  }
  assert.equal(lines.join(' '), source);
  const hard = wrapText('ABCDEFGHIJ', font, 25, measure);
  assert.ok(hard.length > 1);
  for (const line of hard) assert.ok(measure(line, font) <= 25);
});

test('demo layout works for all five skeletons without overlaps', () => {
  const doc = buildDemoDoc();
  const sheet = getActiveSheet(doc);
  for (const skeleton of ['logic-right', 'logic-left', 'org', 'fishbone', 'bracket']) {
    const current = { ...sheet, skeleton };
    const scene = buildSceneLayout(current, normalizeSettings(doc.settings), approxMeasure);
    assert.equal(scene.nodes.length, 56, skeleton + ' node count');
    assert.equal(scene.root.level, 0);
    assertNoOverlap(scene, skeleton);
    if (skeleton === 'logic-left') {
      assert.ok(scene.root.x > scene.root.children[0].x, 'logic-left root should be right of children');
    } else if (skeleton === 'org') {
      for (const child of scene.root.children) assert.ok(child.y > scene.root.y, 'org children should be below root');
    } else if (skeleton === 'fishbone') {
      assert.ok(scene.root.x < scene.root.children[0].x, 'fishbone root should be on the left');
      // first-level branches align at the same left x
      const xs = scene.root.children.map((c) => c.x);
      assert.equal(new Set(xs).size, 1);
    } else {
      assert.ok(scene.root.x < scene.root.children[0].x, skeleton + ' root should be left of children');
    }
  }
});

test('real 56-topic English sample XMind layouts without node overlap', async () => {
  const bytes = fs.readFileSync(path.join(rootDir, 'docs', 'samples', 'mindmap-demo-en.xmind'));
  const { doc } = await parseXmind(bytes);
  const sheet = getActiveSheet(doc);
  for (const skeleton of ['logic-right', 'logic-left', 'org', 'fishbone', 'bracket']) {
    const scene = buildSceneLayout({ ...sheet, skeleton }, normalizeSettings(doc.settings), approxMeasure);
    assert.equal(scene.nodes.length, 56);
    assertNoOverlap(scene, 'xmind-' + skeleton);
    assert.ok(scene.width > 300 && scene.height > 300);
  }
});

test('collapsed branches hide descendants and labels/markers reserve width', () => {
  const root = newTopic('根');
  const child = newTopic('子');
  const grand = newTopic('孙');
  child.children.push(grand);
  root.children.push(child);
  let doc = createDoc({ root, skeleton: 'logic-right' });
  let scene = buildSceneLayout(getActiveSheet(doc), doc.settings, approxMeasure);
  assert.equal(scene.nodes.length, 3);
  child.collapsed = true;
  scene = buildSceneLayout(getActiveSheet(doc), doc.settings, approxMeasure);
  assert.equal(scene.nodes.length, 2);
  assert.equal(scene.byId.get(child.id).hiddenCount, 1);

  const plainRoot = newTopic('根');
  const plainChild = newTopic('子');
  plainRoot.children.push(plainChild);
  const plainDoc = createDoc({ root: plainRoot, skeleton: 'logic-right' });
  const plainScene = buildSceneLayout(getActiveSheet(plainDoc), plainDoc.settings, approxMeasure);
  const plainWidth = plainScene.byId.get(plainChild.id).w;

  plainChild.markers = ['priority-1'];
  plainChild.labels = ['标签文本'];
  const richScene = buildSceneLayout(getActiveSheet(plainDoc), plainDoc.settings, approxMeasure);
  assert.ok(richScene.byId.get(plainChild.id).w > plainWidth);
  assert.equal(richScene.byId.get(plainChild.id).markerWidth, 18);
  plainDoc.settings.showMarkers = false;
  plainDoc.settings.showLabels = false;
  const hiddenScene = buildSceneLayout(getActiveSheet(plainDoc), plainDoc.settings, approxMeasure);
  assert.equal(hiddenScene.byId.get(plainChild.id).w, plainWidth);
});

test('connectors respect skeleton geometry and line styles', () => {
  const doc = buildDemoDoc();
  const sheet = getActiveSheet(doc);
  const settings = normalizeSettings(doc.settings);
  for (const skeleton of ['logic-right', 'logic-left', 'org', 'bracket', 'fishbone']) {
    const scene = buildSceneLayout({ ...sheet, skeleton }, settings, approxMeasure);
    for (const lineStyle of ['curve', 'elbow', 'straight']) {
      for (const node of scene.nodes) {
        if (!node.parent) continue;
        const d = connectorPath(node.parent, node, skeleton, lineStyle);
        assert.match(d, /^M-?\d/, `${skeleton}/${lineStyle} invalid path`);
        assert.equal(/NaN|undefined/.test(d), false, `${skeleton}/${lineStyle} produced ${d}`);
        if (skeleton === 'logic-left') {
          // logic-left anchors: path starts at parent's left side
          assert.ok(d.startsWith(`M${node.parent.x} `), 'logic-left should start from parent left');
        }
      }
    }
    const curve = connectorPath(scene.root, scene.root.children[0], skeleton, 'curve');
    const elbow = connectorPath(scene.root, scene.root.children[0], skeleton, 'elbow');
    if (skeleton === 'logic-right' || skeleton === 'org' || skeleton === 'bracket') {
      assert.notEqual(curve, elbow);
      assert.ok(curve.includes('C'));
      assert.ok(elbow.includes('Q'));
    }
    if (skeleton === 'fishbone') assert.ok(curve.includes('L'));
  }
});
