import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_AI_CONFIG,
  chatCompletion,
  extractJsonFromReply,
  generateArticleFromOutline,
  generateMindmapFromText,
  loadAiConfig,
  mindmapToOutline,
  normalizeEndpoint,
  saveAiConfig,
  testConnection,
  treeFromAiReply,
} from '../src/js/ai.js';
import { buildDemoDoc, getActiveSheet } from '../src/js/model.js';

test('normalizeEndpoint handles base and full chat endpoints', () => {
  assert.equal(normalizeEndpoint('https://api.openai.com/v1/chat/completions/'), 'https://api.openai.com/v1/chat/completions');
  assert.equal(normalizeEndpoint('https://api.openai.com/v1'), 'https://api.openai.com/v1/chat/completions');
  assert.equal(normalizeEndpoint('http://localhost:11434/v1/'), 'http://localhost:11434/v1/chat/completions');
  assert.throws(() => normalizeEndpoint(''), /接口地址/);
  assert.throws(() => normalizeEndpoint('ftp://x'), /http/);
});

test('extractJsonFromReply and treeFromAiReply parse fenced and plain JSON', () => {
  const reply = '```json\n{"title":"项目复盘","children":[{"title":"背景","children":[]},{"title":"成果","children":[{"title":"效率提升"}]}]}\n```';
  const root = treeFromAiReply(reply);
  assert.equal(root.title, '项目复盘');
  assert.equal(root.children.length, 2);
  assert.equal(root.children[1].children[0].title, '效率提升');
  const arrayRoot = treeFromAiReply('[{"title":"一"},{"title":"二","children":[{"title":"二.1"}]}]');
  assert.equal(arrayRoot.title, 'AI 生成脑图');
  assert.equal(arrayRoot.children.length, 2);
  assert.throws(() => extractJsonFromReply('no json here'), /没有找到 JSON/);
  assert.throws(() => extractJsonFromReply('{bad json}'), /解析失败/);
});

test('treeFromAiReply guards depth and node count', () => {
  let node = { title: 'leaf' };
  for (let i = 0; i < 20; i++) node = { title: 'n' + i, children: [node] };
  const root = treeFromAiReply(JSON.stringify(node));
  let depth = 0;
  let cur = root;
  while (cur.children.length) {
    depth += 1;
    cur = cur.children[0];
  }
  assert.ok(depth <= 12);
  const huge = { title: 'root', children: Array.from({ length: 700 }, (_, i) => ({ title: 't' + i })) };
  const limited = treeFromAiReply(JSON.stringify(huge));
  const count = (n) => 1 + n.children.reduce((s, c) => s + count(c), 0);
  assert.ok(count(limited) <= 601);
});

test('chatCompletion sends OpenAI-compatible request and extracts reply', async () => {
  let captured = null;
  const fetchImpl = async (url, init) => {
    captured = { url, init, body: JSON.parse(init.body) };
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: 'OK' } }] }),
    };
  };
  const reply = await chatCompletion(
    { url: 'https://example.test/v1', model: 'test-model', key: 'sk-secret' },
    [{ role: 'user', content: 'hi' }],
    { fetchImpl, maxTokens: 5 },
  );
  assert.equal(reply, 'OK');
  assert.equal(captured.url, 'https://example.test/v1/chat/completions');
  assert.equal(captured.init.headers.Authorization, 'Bearer sk-secret');
  assert.equal(captured.body.model, 'test-model');
  assert.equal(captured.body.max_tokens, 5);
  assert.equal(captured.body.stream, false);
});

test('chatCompletion surfaces HTTP, network and validation errors', async () => {
  await assert.rejects(
    () => chatCompletion({ url: 'https://x/v1', model: 'm', key: '' }, [{ role: 'user', content: 'x' }], { fetchImpl: async () => ({}) }),
    /API Key/,
  );
  await assert.rejects(
    () => chatCompletion({ url: 'https://x/v1', model: 'm', key: 'k' }, [{ role: 'user', content: 'x' }], { fetchImpl: async () => ({ ok: false, status: 401, text: async () => '{"error":{"message":"invalid key"}}' }) }),
    /401.*invalid key/,
  );
  await assert.rejects(
    () => chatCompletion({ url: 'https://x/v1', model: 'm', key: 'k' }, [{ role: 'user', content: 'x' }], { fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }),
    /请求失败.*Failed to fetch/,
  );
  await assert.rejects(
    () => chatCompletion({ url: 'https://x/v1', model: 'm', key: 'k' }, [{ role: 'user', content: 'x' }], { fetchImpl: async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ foo: 1 }) }) }),
    /未返回 choices/,
  );
});

test('chatCompletion reports a friendly timeout when the request is aborted', async () => {
  const fetchImpl = (url, init) =>
    new Promise((resolve, reject) => {
      init.signal.addEventListener('abort', () => {
        const error = new Error('aborted');
        error.name = 'AbortError';
        reject(error);
      });
    });
  await assert.rejects(
    () =>
      chatCompletion(
        { url: 'https://x/v1', model: 'm', key: 'k' },
        [{ role: 'user', content: 'x' }],
        { fetchImpl, timeoutMs: 15 },
      ),
    /超时/,
  );
});

test('testConnection, generateMindmapFromText and generateArticle use configured endpoint', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    let content = 'OK';
    if (body.messages[0].content.includes('思维导图整理助手')) {
      content = '```json\n{"title":"AI 结果","children":[{"title":"A","children":[]}]}\n```';
    } else if (body.messages[0].content.includes('中文文档助手')) {
      content = '这是生成的文章。';
    }
    return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content } }] }) };
  };
  const config = { url: 'https://example.test/v1/chat/completions', model: 'm', key: 'k' };
  assert.equal(await testConnection(config, { fetchImpl }), 'OK');
  const map = await generateMindmapFromText(config, '一段需要整理的文本', { fetchImpl });
  assert.equal(map.root.title, 'AI 结果');
  assert.equal(map.root.children[0].title, 'A');
  const article = await generateArticleFromOutline(config, '根\n· A', { fetchImpl });
  assert.equal(article, '这是生成的文章。');
  assert.equal(calls.length, 3);
  await assert.rejects(() => generateMindmapFromText(config, '   ', { fetchImpl }), /粘贴/);
});

test('mindmapToOutline keeps hierarchy, markers and labels', () => {
  const doc = buildDemoDoc();
  const root = getActiveSheet(doc).root;
  root.labels = ['重点'];
  root.children[0].markers = ['priority-1', 'star-red'];
  const outline = mindmapToOutline(root);
  const lines = outline.split('\n');
  assert.equal(lines[0], 'MindMap [★] #重点');
  assert.ok(lines[1].startsWith('  · Core features'));
  assert.ok(lines[1].includes('[1][★]') || lines[1].includes('[1]') && lines[1].includes('[★]'));
  assert.ok(outline.includes('      · .xmind dual parser + rebuilt write-back'));
  assert.ok(outline.includes('[★]'));
});

test('AI config roundtrips through storage', () => {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };
  assert.deepEqual(loadAiConfig(storage), { ...DEFAULT_AI_CONFIG });
  saveAiConfig({ url: 'http://localhost:11434/v1', model: 'llama3', key: 'local-key' }, storage);
  const loaded = loadAiConfig(storage);
  assert.equal(loaded.url, 'http://localhost:11434/v1');
  assert.equal(loaded.key, 'local-key');
  store.set('mindmap-ai-config', 'not json');
  assert.deepEqual(loadAiConfig(storage), { ...DEFAULT_AI_CONFIG });
  // legacy key written by older builds is still read when the new key is absent
  store.delete('mindmap-ai-config');
  store.set('mindmap-lite-ai-config', JSON.stringify({ url: 'http://legacy.test/v1', model: 'old', key: 'k' }));
  assert.equal(loadAiConfig(storage).url, 'http://legacy.test/v1');
  saveAiConfig({ url: 'http://new.test/v1', model: 'new', key: 'n' }, storage);
  assert.ok(store.has('mindmap-ai-config'));
  assert.equal(loadAiConfig(storage).model, 'new');
});
