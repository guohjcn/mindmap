import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_LOCALE,
  LOCALE_IDS,
  LOCALES,
  getLocale,
  hasKey,
  normalizeLocale,
  setLocale,
  t,
} from '../src/js/i18n.js';
import { buildDemoDoc, createBlankDoc, getActiveSheet, parseMmap } from '../src/js/model.js';
import { collectExcelRows } from '../src/js/export-xlsx.js';

test('i18n defaults to zh-CN and exposes eight locales', () => {
  assert.equal(DEFAULT_LOCALE, 'zh-CN');
  assert.equal(getLocale(), 'zh-CN');
  assert.equal(t('文件'), '文件');
  assert.equal(t('已生成 {count} 个主题：“{title}”', { count: 3, title: 'Demo' }), '已生成 3 个主题：“Demo”');
  assert.deepEqual(
    LOCALES.map((locale) => locale.id),
    ['zh-CN', 'zh-TW', 'en', 'ja', 'es', 'pt', 'de', 'fr'],
  );
  assert.equal(normalizeLocale('zh'), 'zh-CN');
  assert.equal(normalizeLocale('zh_Hant_TW'), 'zh-TW');
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(normalizeLocale('de-DE'), 'de');
  assert.equal(normalizeLocale('pt_BR'), 'pt');
  assert.equal(normalizeLocale('fr-FR'), 'fr');
  assert.equal(normalizeLocale('ja-JP'), 'ja');
  assert.equal(normalizeLocale('es-ES'), 'es');
  assert.equal(hasKey('文件'), true);
  assert.equal(hasKey('不存在的中文词条'), false);
});

test('switching locale translates keys, placeholders and module output', () => {
  try {
    for (const id of LOCALE_IDS.slice(1)) {
      setLocale(id, { persist: false });
      assert.equal(getLocale(), id);
      assert.notEqual(t('文件'), '文件', id + ' should translate the File menu');
      assert.ok(t('保存').length > 0);
      const text = t('已生成 {count} 个主题：“{title}”', { count: 5, title: 'Sample' });
      assert.ok(text.includes('5') && text.includes('Sample'), id + ' should interpolate placeholders');
      assert.ok(t('界面语言').length > 0);
    }
    setLocale('en', { persist: false });
    assert.equal(t('文件'), 'File');
    assert.equal(t('骨架：{skeleton} · 连接：{line}', { skeleton: t('逻辑图 · 向右'), line: t('折线连接') }), 'Skeleton: Logic chart · Right · Connector: Elbow');
    assert.throws(() => parseMmap('{bad json'), /Cannot parse/);
    const blank = createBlankDoc();
    assert.equal(blank.sheets[0].root.title, 'Central topic');
    assert.equal(blank.name, 'Untitled mind map.mmap');
    const doc = buildDemoDoc();
    const rows = collectExcelRows(getActiveSheet(doc).root, doc.settings);
    assert.equal(rows.headers[0], 'Level 1 topic');
  } finally {
    setLocale('zh-CN', { persist: false });
  }
  assert.equal(t('文件'), '文件');
  assert.throws(() => parseMmap('{bad json'), /无法解析/);
  assert.equal(createBlankDoc().sheets[0].root.title, '中心主题');
});
