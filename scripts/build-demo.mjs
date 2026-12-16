// Build the showcase mind maps used by README screenshots and sample files.
// Outputs:
//   docs/samples/mindmap-demo.mmap / .xmind       (Simplified Chinese)
//   docs/samples/mindmap-demo-en.mmap / .xmind    (English)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { countTopics, createDoc, getActiveSheet, newTopic, parseMmap, serializeDoc } from '../src/js/model.js';
import { buildXmind } from '../src/js/export-xmind.js';
import { parseXmind } from '../src/js/xmind.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(rootDir, 'docs', 'samples');

const node = (title, children = [], extra = {}) => ({ ...newTopic(title), children, ...extra });

const SETTINGS = { lineStyle: 'elbow', theme: 'classic', rainbow: true, bg: 'white' };

function zhDoc() {
  const root = node(
    'MindMap',
    [
      node(
        '核心功能',
        [
          node(
            '打开与保存',
            [node('.xmind 双解析 + 重建式回存'), node('.mmap 自有格式，另存为可跨格式')],
            { markers: ['symbol-yes'] },
          ),
          node(
            '编辑与骨架',
            [node('Tab / Enter / F2 快捷键，80 步撤销'), node('5 种骨架 · 折线 / 曲线 / 直线')],
            { markers: ['task-done'] },
          ),
          node(
            '样式与外观',
            [node('4 套配色 · 彩虹继承'), node('亮色 / 暗色界面，节点样式可覆写')],
            { markers: ['star-blue'] },
          ),
          node(
            '标记 · 标签 · 备注',
            [node('54 个内置标记 + 自定义标签'), node('每个主题备注随手记')],
            {
              markers: ['priority-1', 'flag-red'],
              labels: ['高频'],
              note: '标记分为优先级 / 任务 / 旗帜 / 星星 / 人像 / 符号 6 类；标签可自由输入；备注保存在设计面板中。',
            },
          ),
          node(
            '导出',
            [node('PNG 1x / 2x / 3x 离屏重绘'), node('Excel 每层一列 + 树状合并')],
            { labels: ['导出'] },
          ),
          node(
            'AI 与多语言',
            [node('文本 ↔ 脑图（OpenAI 兼容，可选）'), node('8 种界面语言，默认简体中文')],
            { labels: ['可选'] },
          ),
        ],
        {
          markers: ['priority-1'],
          labels: ['功能'],
          note: '浏览器与 Windows 桌面双模式，打开 .xmind / .mmap 后即可编辑、换骨架与配色并导出。',
        },
      ),
      node(
        '使用注意事项',
        [
          node(
            '.xmind 为重建式回写',
            [node('重要文件请先备份', [], { markers: ['star-red'], labels: ['必读'] })],
            { markers: ['symbol-attention'] },
          ),
          node(
            '高级内容不完整保留',
            [node('分离 / 浮动主题、概要、关系线等')],
            { markers: ['symbol-wrong'] },
          ),
          node(
            '新建 / 打开会替换当前文档',
            [node('请先 Ctrl+S 保存', [], { labels: ['必读'] })],
            { markers: ['symbol-attention'] },
          ),
          node('暂不支持', [node('拖拽改父子、多选、搜索', [], { markers: ['symbol-minus'] })]),
          node('备注不在节点上显示', [node('不进入 PNG / Excel 导出')]),
          node(
            '桌面版边界',
            [node('文件关联仅 Windows 当前用户'), node('暂未实现单实例转发')],
            { markers: ['symbol-info'] },
          ),
          node('AI 需自备 Key', [node('离线仅可用本地功能')]),
        ],
        {
          markers: ['flag-orange', 'symbol-attention'],
          labels: ['注意事项'],
          note: '首次使用建议先另存一份副本，再尝试骨架、配色与导出；XMind 回写并非无损编辑。',
        },
      ),
      node(
        '核心优势',
        [
          node('零运行时依赖', [node('纯前端自研渲染、布局与 ZIP')], { markers: ['symbol-plus'] }),
          node('本地优先', [node('数据只存本机，不联网不上传')], { markers: ['symbol-lock'] }),
          node('小巧快速', [node('Windows 单文件 exe 约 9 MB')], { markers: ['symbol-clock'] }),
          node('双模式运行', [node('Tauri 2 桌面壳 + 任意现代浏览器')]),
          node('导出零第三方库', [node('离屏 PNG · 分层 Excel')]),
          node('简单易用', [node('打开到导出 PNG ≤ 5 次点击')], { markers: ['task-done'] }),
          node('界面友好', [node('8 种语言 · 亮暗主题 · 响应式')]),
        ],
        {
          markers: ['star-green'],
          labels: ['优点'],
          note: '与 XMind 相比：不收费、无账号、无云依赖，文件与数据完全由自己掌控。',
        },
      ),
      node(
        '适用场景',
        [
          node('会议纪要与行动项', [], { markers: ['flag-blue'] }),
          node('项目拆解与排期', [], { markers: ['task-start'] }),
          node('读书笔记与知识整理', [], { markers: ['star-purple'] }),
          node('方案对比与头脑风暴', [], { markers: ['people-blue'] }),
        ],
        { markers: ['people-green'], labels: ['场景'] },
      ),
    ],
    {
      markers: ['star-yellow'],
      labels: ['本地优先', '零依赖'],
      note: '零运行时依赖的 XMind 风格脑图工具：支持多画布、标记标签、主题配色、PNG / Excel 导出与可选 AI 增强，数据完全保存在本机。\n提示：打开 docs/samples/mindmap-demo.mmap 或 .xmind 可直接查看本脑图。',
    },
  );
  const doc = createDoc({ name: 'mindmap-demo.mmap', root, skeleton: 'logic-right', settings: SETTINGS });
  doc.sheets[0].title = '画布 1';
  return doc;
}

function enDoc() {
  const root = node(
    'MindMap',
    [
      node(
        'Core features',
        [
          node(
            'Open & save',
            [node('.xmind dual parser + rebuilt write-back'), node('.mmap native format; cross-format Save As')],
            { markers: ['symbol-yes'] },
          ),
          node(
            'Editing & layouts',
            [node('Tab / Enter / F2 shortcuts, 80 undo steps'), node('5 structures · elbow / curve / straight lines')],
            { markers: ['task-done'] },
          ),
          node(
            'Style & appearance',
            [node('4 color themes · rainbow inheritance'), node('Light / dark UI, per-topic style overrides')],
            { markers: ['star-blue'] },
          ),
          node(
            'Markers · labels · notes',
            [node('54 built-in markers + custom labels'), node('Notes for every topic')],
            {
              markers: ['priority-1', 'flag-red'],
              labels: ['Popular'],
              note: 'Markers cover 6 groups: priority / task / flag / star / people / symbol. Labels are free text and notes live in the design panel.',
            },
          ),
          node(
            'Export',
            [node('PNG 1x / 2x / 3x offscreen redraw'), node('Excel: one column per level + tree merge')],
            { labels: ['Export'] },
          ),
          node(
            'AI & languages',
            [node('Text ↔ mind map (OpenAI-compatible, optional)'), node('8 UI languages, Simplified Chinese default')],
            { labels: ['Optional'] },
          ),
        ],
        {
          markers: ['priority-1'],
          labels: ['Features'],
          note: 'Runs in any modern browser and on Windows desktop. Open .xmind / .mmap, edit, switch layouts and themes, then export.',
        },
      ),
      node(
        'Notes & limits',
        [
          node(
            '.xmind write-back is rebuilt',
            [node('Back up important files first', [], { markers: ['star-red'], labels: ['Must read'] })],
            { markers: ['symbol-attention'] },
          ),
          node(
            'Advanced content is not fully kept',
            [node('Detached topics, summaries, relationships…')],
            { markers: ['symbol-wrong'] },
          ),
          node(
            'New / Open replaces current map',
            [node('Press Ctrl+S to save first', [], { labels: ['Must read'] })],
            { markers: ['symbol-attention'] },
          ),
          node('Not supported yet', [node('Drag-to-reparent, multi-select, search', [], { markers: ['symbol-minus'] })]),
          node('Notes stay off the canvas', [node('Not included in PNG / Excel export')]),
          node(
            'Desktop limits',
            [node('File association: current Windows user only'), node('Single-instance forwarding not implemented yet')],
            { markers: ['symbol-info'] },
          ),
          node('AI needs your own key', [node('Offline: local features still work')]),
        ],
        {
          markers: ['flag-orange', 'symbol-attention'],
          labels: ['Cautions'],
          note: 'Save a copy before trying layouts, themes and export; XMind write-back is not lossless editing.',
        },
      ),
      node(
        'Why MindMap',
        [
          node('Zero runtime dependencies', [node('Pure front-end rendering, layout and ZIP')], { markers: ['symbol-plus'] }),
          node('Local-first', [node('Data stays on device, no network or upload')], { markers: ['symbol-lock'] }),
          node('Small & fast', [node('Single Windows exe, about 9 MB')], { markers: ['symbol-clock'] }),
          node('Two run modes', [node('Tauri 2 desktop shell + any modern browser')]),
          node('No third-party export libs', [node('Offscreen PNG · layered Excel')]),
          node('Simple to use', [node('Open to PNG export in ≤ 5 clicks')], { markers: ['task-done'] }),
          node('Friendly UI', [node('8 languages · light/dark · responsive')]),
        ],
        {
          markers: ['star-green'],
          labels: ['Advantages'],
          note: 'Compared with XMind: no license fee, no account, no cloud dependency; files and data stay in your hands.',
        },
      ),
      node(
        'Use cases',
        [
          node('Meeting notes & action items', [], { markers: ['flag-blue'] }),
          node('Project breakdown & planning', [], { markers: ['task-start'] }),
          node('Reading notes & knowledge base', [], { markers: ['star-purple'] }),
          node('Option comparison & brainstorming', [], { markers: ['people-blue'] }),
        ],
        { markers: ['people-green'], labels: ['Scenarios'] },
      ),
    ],
    {
      markers: ['star-yellow'],
      labels: ['Local-first', 'Zero deps'],
      note: 'Zero-runtime-dependency XMind-style mind map editor: multi-sheet, markers and labels, themes, PNG / Excel export and optional AI, with all data kept on your machine.\nTip: open docs/samples/mindmap-demo-en.mmap or .xmind to view this map.',
    },
  );
  const doc = createDoc({ name: 'mindmap-demo-en.mmap', root, skeleton: 'logic-right', settings: SETTINGS });
  doc.sheets[0].title = 'Sheet 1';
  return doc;
}

async function writeSample(doc) {
  const base = doc.name.replace(/\.mmap$/, '');
  const mmapPath = path.join(outDir, base + '.mmap');
  const xmindPath = path.join(outDir, base + '.xmind');
  fs.writeFileSync(mmapPath, serializeDoc(doc), 'utf8');
  fs.writeFileSync(xmindPath, buildXmind(doc));
  const expected = countTopics(doc.sheets[0].root);
  const mmapParsed = parseMmap(fs.readFileSync(mmapPath, 'utf8'));
  const { doc: xmindParsed, report } = await parseXmind(fs.readFileSync(xmindPath));
  const mmapCount = countTopics(getActiveSheet(mmapParsed).root);
  const xmindCount = countTopics(getActiveSheet(xmindParsed).root);
  if (mmapCount !== expected || xmindCount !== expected) {
    throw new Error(`Topic count mismatch for ${base}: expected ${expected}, mmap ${mmapCount}, xmind ${xmindCount}`);
  }
  if (report && Array.isArray(report.warnings) && report.warnings.length) {
    throw new Error('Unexpected XMind import warnings: ' + report.warnings.join('; '));
  }
  let labels = 0;
  let markers = 0;
  let notes = 0;
  const collect = (topic) => {
    labels += topic.labels.length;
    markers += topic.markers.length;
    if (topic.note) notes += 1;
    topic.children.forEach(collect);
  };
  collect(doc.sheets[0].root);
  console.log(`Wrote ${path.relative(rootDir, mmapPath)} (${fs.statSync(mmapPath).size} bytes)`);
  console.log(`Wrote ${path.relative(rootDir, xmindPath)} (${fs.statSync(xmindPath).size} bytes)`);
  console.log(`  ${base}: ${expected} topics, ${labels} labels, ${markers} markers, ${notes} notes`);
}

fs.mkdirSync(outDir, { recursive: true });
const samples = { zh: zhDoc(), en: enDoc() };
await writeSample(samples.zh);
await writeSample(samples.en);

const modulePath = path.join(rootDir, 'src', 'js', 'demo-samples.js');
const moduleSource =
  '// Generated by scripts/build-demo.mjs - do not edit by hand.\n' +
  '// Showcase mind maps embedded into the app (Help menu -> Product tour).\n' +
  'export const DEMO_SAMPLES = ' +
  JSON.stringify(samples, null, 2) +
  ';\n';
fs.writeFileSync(modulePath, moduleSource, 'utf8');
console.log(`Wrote ${path.relative(rootDir, modulePath)} (${fs.statSync(modulePath).size} bytes)`);
