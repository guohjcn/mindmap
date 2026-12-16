// OpenAI-compatible AI helpers: text -> mind map and mind map -> text.
// Pure network layer shared by the browser UI; keys stay in localStorage on the local machine.

import { newTopic, stripHtml } from './model.js';
import { markersToText } from './markers.js';
import { t } from './i18n.js';

export const DEFAULT_AI_CONFIG = {
  url: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  key: '',
};

export function normalizeEndpoint(url) {
  let value = String(url || '').trim();
  if (!value) throw new Error(t('请填写接口地址'));
  if (!/^https?:\/\//i.test(value)) throw new Error(t('接口地址需以 http:// 或 https:// 开头'));
  value = value.replace(/\/+$/, '');
  if (/\/chat\/completions$/i.test(value)) return value;
  return value + '/chat/completions';
}

function extractContent(data) {
  const choice = data && Array.isArray(data.choices) ? data.choices[0] : null;
  if (!choice) {
    const message = data && data.error && data.error.message ? data.error.message : t('接口未返回 choices');
    throw new Error(message);
  }
  const content = choice.message ? choice.message.content : choice.text;
  if (Array.isArray(content)) {
    return content.map((part) => (typeof part === 'string' ? part : part && (part.text || part.content) ? part.text || part.content : '')).join('');
  }
  if (typeof content !== 'string') return '';
  return content;
}

export async function chatCompletion(config, messages, options = {}) {
  const endpoint = normalizeEndpoint(config.url);
  const model = String(config.model || '').trim();
  const key = String(config.key || '').trim();
  if (!model) throw new Error(t('请填写模型名称'));
  if (!key) throw new Error(t('请填写 API Key'));
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error(t('当前环境不支持网络请求'));

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || 90000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const body = {
      model,
      messages,
      temperature: options.temperature == null ? 0.2 : options.temperature,
      stream: false,
    };
    if (options.maxTokens) body.max_tokens = options.maxTokens;
    let response;
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + key,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      if (error && error.name === 'AbortError') throw new Error(t('接口请求超时，请检查网络或服务地址'));
      throw new Error(
        t('请求失败：{detail}（请检查地址、网络或接口是否允许跨域）', {
          detail: error && error.message ? error.message : t('网络错误'),
        }),
      );
    }
    const rawText = await response.text();
    let data = null;
    try {
      data = rawText ? JSON.parse(rawText) : null;
    } catch {
      data = null;
    }
    if (!response.ok) {
      const detail = data && data.error && data.error.message ? data.error.message : rawText.slice(0, 180);
      throw new Error(
        detail
          ? t('接口返回 {status}：{detail}', { status: response.status, detail })
          : t('接口返回 {status}', { status: response.status }),
      );
    }
    if (!data) throw new Error(t('接口返回的不是有效 JSON'));
    if (data.error && data.error.message) throw new Error(data.error.message);
    return extractContent(data).trim();
  } finally {
    clearTimeout(timer);
  }
}

export async function testConnection(config, options = {}) {
  const reply = await chatCompletion(
    config,
    [
      { role: 'system', content: 'You are a connectivity test. Reply with OK only.' },
      { role: 'user', content: 'ping' },
    ],
    { ...options, maxTokens: 8, timeoutMs: options.timeoutMs || 30000 },
  );
  return reply || 'OK';
}

export function extractJsonFromReply(reply) {
  let text = String(reply || '').trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) text = fenced[1].trim();
  let start = -1;
  let end = -1;
  const arrStart = text.indexOf('[');
  const objStart = text.indexOf('{');
  if (arrStart >= 0 && (objStart < 0 || arrStart < objStart)) {
    start = arrStart;
    end = text.lastIndexOf(']');
  } else if (objStart >= 0) {
    start = objStart;
    end = text.lastIndexOf('}');
  }
  if (start < 0 || end <= start) throw new Error(t('AI 回复中没有找到 JSON 结构'));
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch (error) {
    throw new Error(t('AI 返回的 JSON 解析失败：{msg}', { msg: error.message }));
  }
}

function toTopic(raw, depth, budget) {
  if (!raw || typeof raw !== 'object') return null;
  if (depth > 12 || budget.count >= 600) return null;
  const rawTitle = raw.title != null ? raw.title : raw.name != null ? raw.name : raw.topic != null ? raw.topic : raw.text;
  const title = stripHtml(rawTitle == null ? '' : rawTitle).trim() || t('未命名主题');
  budget.count += 1;
  const topic = newTopic(title.slice(0, 400));
  const rawChildren = Array.isArray(raw.children)
    ? raw.children
    : Array.isArray(raw.topics)
      ? raw.topics
      : Array.isArray(raw.subtopics)
        ? raw.subtopics
        : [];
  for (const child of rawChildren) {
    const converted = toTopic(child, depth + 1, budget);
    if (converted) topic.children.push(converted);
  }
  return topic;
}

export function treeFromAiReply(reply) {
  const json = extractJsonFromReply(reply);
  let rawRoot = json;
  if (Array.isArray(json)) rawRoot = { title: t('AI 生成脑图'), children: json };
  else if (json && typeof json === 'object' && !('title' in json) && !('name' in json) && !('topic' in json)) {
    rawRoot = json.root || json.mindmap || json.data || json;
  }
  const budget = { count: 0 };
  const root = toTopic(rawRoot, 0, budget);
  if (!root) throw new Error(t('AI 返回的脑图结构为空'));
  return root;
}

const MINDMAP_SYSTEM_PROMPT = [
  '你是思维导图整理助手。请把用户提供的文本整理成层次清晰的思维导图。',
  '只输出一个合法的 JSON 对象，不要 Markdown 代码块，不要任何解释文字。',
  'JSON 格式：{"title":"中心主题","children":[{"title":"一级分支","children":[{"title":"子主题","children":[]}]}]}。',
  '要求：1) 保留原文关键信息，不要臆造数据；2) 一级分支 3–7 个，层级不超过 6 层，总节点不超过 200 个；',
  '3) 每个 title 简洁（一般不超过 28 个汉字），纯文本，不含 HTML；4) 没有子节点时 children 为空数组。',
].join('\n');

export async function generateMindmapFromText(config, text, options = {}) {
  const input = String(text || '').trim();
  if (!input) throw new Error(t('请先粘贴要整理的文本'));
  const reply = await chatCompletion(
    config,
    [
      { role: 'system', content: MINDMAP_SYSTEM_PROMPT },
      { role: 'user', content: input.slice(0, 12000) },
    ],
    { temperature: 0.2, ...options },
  );
  const root = treeFromAiReply(reply);
  return { root, title: root.title || t('AI 生成脑图'), rawReply: reply };
}

export function mindmapToOutline(root) {
  const lines = [];
  const walk = (topic, depth) => {
    const markerSuffix = markersToText(topic.markers);
    const labelsSuffix = (topic.labels || []).length ? ' #' + topic.labels.join(' #') : '';
    lines.push('  '.repeat(depth) + (depth ? '· ' : '') + String(topic.title || '') + (markerSuffix ? ' ' + markerSuffix : '') + labelsSuffix);
    for (const child of topic.children || []) walk(child, depth + 1);
  };
  walk(root, 0);
  return lines.join('\n');
}

const ARTICLE_SYSTEM_PROMPT = [
  '你是严谨的中文文档助手。根据给定的思维导图大纲，输出一篇结构清晰、语言连贯的中文说明文章。',
  '使用简短的小标题和自然段落，层级与大纲一致；不要编造大纲中没有的数据或事实；直接输出文章正文，不要解释过程。',
].join('\n');

export async function generateArticleFromOutline(config, outlineText, options = {}) {
  const input = String(outlineText || '').trim();
  if (!input) throw new Error(t('当前脑图为空，无法生成文章'));
  return chatCompletion(
    config,
    [
      { role: 'system', content: ARTICLE_SYSTEM_PROMPT },
      { role: 'user', content: input.slice(0, 12000) },
    ],
    { temperature: 0.35, ...options },
  );
}

export const AI_CONFIG_KEY = 'mindmap-ai-config';
export const LEGACY_AI_CONFIG_KEY = 'mindmap-lite-ai-config';

export function loadAiConfig(storage) {
  try {
    const store = storage || globalThis.localStorage;
    if (!store) return { ...DEFAULT_AI_CONFIG };
    const rawText = store.getItem(AI_CONFIG_KEY) || store.getItem(LEGACY_AI_CONFIG_KEY);
    const raw = JSON.parse(rawText || 'null');
    if (!raw || typeof raw !== 'object') return { ...DEFAULT_AI_CONFIG };
    return {
      url: typeof raw.url === 'string' && raw.url ? raw.url : DEFAULT_AI_CONFIG.url,
      model: typeof raw.model === 'string' && raw.model ? raw.model : DEFAULT_AI_CONFIG.model,
      key: typeof raw.key === 'string' ? raw.key : '',
    };
  } catch {
    return { ...DEFAULT_AI_CONFIG };
  }
}

export function saveAiConfig(config, storage) {
  try {
    const store = storage || globalThis.localStorage;
    if (!store) return;
    store.setItem(
      AI_CONFIG_KEY,
      JSON.stringify({ url: config.url || '', model: config.model || '', key: config.key || '' }),
    );
  } catch {
    // Storage may be unavailable (private mode); the AI panel still works for this session.
  }
}
