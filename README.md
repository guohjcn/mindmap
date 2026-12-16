# MindMap

[English](#english) | [简体中文](#简体中文)

---

## English

A lightweight, local-first XMind-style mind map tool: a zero-runtime-dependency front-end app with an optional Tauri 2 desktop shell. Open `.xmind` / `.mmap`, use 5 layouts, 3 connector styles, 4 color themes, markers / labels / notes, PNG and layered Excel export, optional AI assistance, and 8 UI languages.

![MindMap application interface (English)](docs/screenshots/app-en.png)

> Application screenshot: the built-in English showcase mind map opened in the app via “Help → Product tour”. Showcase source files: [mindmap-demo-en.mmap](docs/samples/mindmap-demo-en.mmap) · [mindmap-demo-en.xmind](docs/samples/mindmap-demo-en.xmind) (Chinese version below).

### Features

- **Open & save**: dual `.xmind` parser (`content.json`, falling back to `content.xml`) with rebuilt write-back; native `.mmap` JSON format; cross-format Save As (`.mmap` ↔ `.xmind`) without changing the current document.
- **Drag & drop**: drop `.xmind` / `.mmap` files anywhere on the window; a “Drop to open file” overlay appears while dragging. Browsers use HTML5 drop, desktop uses Tauri native drag-drop events.
- **Editing**: `Tab` adds a subtopic, `Enter` adds a sibling, `F2` edits, `Delete` removes, `Space` folds/unfolds, `Ctrl+Z / Ctrl+Y` provides 80 undo/redo steps; the selected topic also shows a round `+` button on its right to add a subtopic with one click.
- **Layouts & connectors**: 5 structures (logic chart right / left, org chart, fishbone, bracket); elbow (default), curved and straight connectors.
- **Style & themes**: Rainbow (default), Soft, Business and Mono color themes with branch inheritance; per-topic fill, text color and shape overrides; light / dark UI; white / dots / transparent canvas backgrounds.
- **Markers, labels & notes**: 54 built-in markers in 6 groups (priority / task / flag / star / people / symbol), free-form label chips, and notes per topic.
- **Export**: PNG (1x / 2x / 3x, offscreen Canvas redraw); Excel (one column per level, one row per leaf, merged tree cells, frozen header with filter).
- **AI (optional)**: OpenAI-compatible Chat Completions API; text → mind map and mind map → text (local outline / AI article); API keys stay in local `localStorage`.
- **Languages**: Simplified Chinese (default), Traditional Chinese, English, 日本語, Español, Português, Deutsch, Français; switch from the top-right selector, persisted in `localStorage` and never written into map files; Latin titles wrap at word boundaries.
- **Product tour**: “Help → Product tour” opens an embedded showcase mind map in a new window — Chinese UI (Simplified / Traditional) loads the Chinese sample, all other languages load the English sample; both samples are embedded in the executable.
- **Desktop build**: Tauri 2 + WebView2, a single exe of about 9.4 MB; Windows file associations (`.mmap` on by default, `.xmind` optional), recent files, unsaved-changes close prompt.

### Showcase mind maps & samples

| Language | App screenshot | Editable files |
| --- | --- | --- |
| English | [app-en.png](docs/screenshots/app-en.png) | [.mmap](docs/samples/mindmap-demo-en.mmap) · [.xmind](docs/samples/mindmap-demo-en.xmind) |
| Simplified Chinese | [app-zh.png](docs/screenshots/app-zh.png) | [.mmap](docs/samples/mindmap-demo.mmap) · [.xmind](docs/samples/mindmap-demo.xmind) |

Regenerate samples and embedded data (updates `docs/samples/*` and `src/js/demo-samples.js`):

```powershell
node scripts/build-demo.mjs
```

### Quick start

Requirements: Node.js 18+. The front-end has zero runtime dependencies; no `npm install` needed.

```powershell
# Local static server, default http://127.0.0.1:5173/
npm run dev
node scripts/serve.mjs --port=5188   # custom port

# Run all unit tests (currently 51)
npm test
```

The first launch shows a blank map with a single central topic. Drop files from `docs/samples/` onto the window, or click “Help → Product tour” to view the showcase mind map.

### Desktop build

- Run directly: `dist/MindMap.exe` (Windows x64; requires WebView2 Runtime).
- Build from source with Rust ≥ 1.94, Tauri CLI 2, MSVC and the Windows SDK:

```powershell
npm install --no-save @tauri-apps/cli@2
npx tauri build --no-bundle   # output: src-tauri/target/release/mindmap.exe
```

### UI languages

| Language | Language | Language | Language |
| --- | --- | --- | --- |
| 简体中文 (default) | 繁體中文 | English | 日本語 |
| Español | Português | Deutsch | Français |

- The default is always Simplified Chinese (no automatic OS-language detection); the selection is stored only in `localStorage['mindmap-ui-lang']` and never written into `.mmap` / `.xmind`.
- All static and dynamic text (menus, panels, dialogs, status bar, marker / layout names, default topic names, error messages, etc.) follows the selected language.

### Known limits

- `.xmind` write-back is rebuilt, **not lossless**: the ZIP is regenerated with common content and unknown fields preserved, but advanced XMind content (detached topics, summaries, relationships, stickers, attachments, etc.) is not fully kept — back up important files first. Detached / floating topics are not displayed on import.
- Not supported: drag-to-reparent, multi-select, search / replace, in-canvas images. Notes are not shown on canvas nodes and are not included in PNG / Excel export.
- New / Open replaces the current document in memory (files on disk are untouched, but unsaved edits are lost), so press `Ctrl+S` first. The unsaved-changes prompt only appears when closing a window / page.
- File association applies to the current Windows user only; single-instance forwarding is not implemented (association launches and the Product tour open new windows).
- AI requires your own compatible endpoint and key; browser requests are subject to the endpoint's CORS policy. Offline mode still supports all local editing and export features.
- Rebuilt `.xmind` files have not been round-trip verified in the real XMind client; NSIS/MSI installers and automated desktop GUI runtime checks have not been produced or run.

### Docs & layout

- Full guide (Chinese): [docs/使用说明.md](docs/使用说明.md)
- Original requirements (Chinese): [docs/需求记录.md](docs/需求记录.md) (moved from the root `readme.md`)
- Layout: `src/` (zero-dependency front-end; `src/js/i18n.js` for translations, `src/js/demo-samples.js` for embedded samples), `src-tauri/` (Tauri 2 shell), `tests/` (Node unit tests, 51 cases), `scripts/` (dev server and sample generator), `docs/` (docs, samples, screenshots).

### License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. See [LICENSE](LICENSE) for the full license text.

- You may use, modify and distribute the software under the terms of AGPL-3.0.
- If you modify the program and make it available to users over a network, you must offer those users the Corresponding Source of your modified version.
- The front-end has zero runtime dependencies; Tauri 2, `tauri-plugin-dialog` 2 and `base64` 0.22 are MIT / Apache-2.0 licensed, and their own licenses continue to apply to those components.

---

## 简体中文

轻量、本地优先的 XMind 风格脑图工具：零运行时依赖的纯前端应用，可选套 Tauri 2 桌面壳；支持打开 `.xmind` / `.mmap`、5 种骨架、3 种连线、4 套配色、标记/标签/备注、PNG 与分层 Excel 导出、可选 AI 增强与 8 种界面语言。

![MindMap 应用程序界面（中文）](docs/screenshots/app-zh.png)

> 应用程序截图：通过“帮助 → 软件介绍”在应用中打开的内置中文样例脑图。演示脑图源文件：[mindmap-demo.mmap](docs/samples/mindmap-demo.mmap) · [mindmap-demo.xmind](docs/samples/mindmap-demo.xmind)（英文版见上方）。

### 功能特性

- **打开与保存**：`.xmind` 双解析（`content.json`，失败回退 `content.xml`）、重建式回存；自有 `.mmap` JSON 格式；另存为支持 `.mmap` ↔ `.xmind` 跨格式转换且不改变当前文档。
- **文件拖拽打开**：把 `.xmind` / `.mmap` 拖到窗口任意位置即可打开，拖动时显示“松开鼠标打开文件”遮罩；浏览器走 HTML5 drop，桌面版走 Tauri 原生拖拽事件。
- **编辑**：`Tab` 新建子主题、`Enter` 新建同级、`F2` 编辑、`Delete` 删除、`Space` 折叠展开、`Ctrl+Z / Ctrl+Y` 80 步撤销重做；选中主题后节点右侧出现圆形 `+` 按钮，点击即可新建子主题（方便不熟悉快捷键的用户）。
- **骨架与连线**：5 种骨架（逻辑图·向右 / 向左、组织结构图、鱼骨图、括号图）；折线（默认）/ 曲线 / 直线三种连线。
- **样式与配色**：彩虹（默认）/ 柔和 / 商务 / 单色四套配色与分支色继承；节点填充色、文字色、形状覆写；亮色 / 暗色界面；纯白 / 点阵 / 透明画布背景。
- **标记、标签、备注**：6 类 54 个内置标记（优先级 / 任务 / 旗帜 / 星星 / 人像 / 符号）、自定义标签胶囊、每主题备注。
- **导出**：PNG（1x / 2x / 3x，离屏 Canvas 整图重绘）；Excel（每层一列、每叶子一行，树状纵向合并、表头冻结与筛选）。
- **AI（可选）**：兼容 OpenAI Chat Completions 接口；文本 → 脑图、脑图 → 文本（本地大纲 / AI 文章）；API Key 仅保存在本机 `localStorage`。
- **多语言**：简体中文（默认）、繁體中文、English、日本語、Español、Português、Deutsch、Français；右上角下拉框即时切换并持久化到 `localStorage`，不写入脑图文件；英文标题按完整单词换行。
- **软件介绍**：菜单“帮助 → 软件介绍”在新窗口打开内置样例脑图——界面为简体中文 / 繁体中文时显示中文样例，其余语言显示英文样例；样例已内置于可执行文件。
- **桌面版**：Tauri 2 + WebView2，单文件约 9.4 MB；Windows 文件关联（`.mmap` 默认开启，`.xmind` 可在设置中开启）、最近打开、未保存关闭提醒。

### 演示脑图与样例

| 语言 | 应用截图 | 可编辑文件 |
| --- | --- | --- |
| English | [app-en.png](docs/screenshots/app-en.png) | [.mmap](docs/samples/mindmap-demo-en.mmap) · [.xmind](docs/samples/mindmap-demo-en.xmind) |
| 简体中文 | [app-zh.png](docs/screenshots/app-zh.png) | [.mmap](docs/samples/mindmap-demo.mmap) · [.xmind](docs/samples/mindmap-demo.xmind) |

重新生成样例与内置数据（会同时更新 `docs/samples/*` 与 `src/js/demo-samples.js`）：

```powershell
node scripts/build-demo.mjs
```

### 快速开始

环境：Node.js 18+；前端零运行时依赖，无需 `npm install`。

```powershell
# 本地静态服务，默认 http://127.0.0.1:5173/
npm run dev
node scripts/serve.mjs --port=5188   # 指定端口

# 运行全部单元测试（当前 51 项）
npm test
```

首次打开为空白脑图（仅含“中心主题”）；可拖拽打开 `docs/samples/` 下的样例文件，或点击“帮助 → 软件介绍”直接查看演示脑图。

### 桌面版

- 直接运行：`dist/MindMap.exe`（Windows x64，需要系统 WebView2 Runtime）。
- 自行编译：需要 Rust ≥ 1.94、Tauri CLI 2、MSVC 与 Windows SDK：

```powershell
npm install --no-save @tauri-apps/cli@2
npx tauri build --no-bundle   # 产物在 src-tauri/target/release/mindmap.exe
```

### 界面语言

| 语言 | 语言 | 语言 | 语言 |
| --- | --- | --- | --- |
| 简体中文（默认） | 繁體中文 | English | 日本語 |
| Español | Português | Deutsch | Français |

- 默认固定为简体中文（不随系统语言自动切换）；语言选择仅保存在 `localStorage['mindmap-ui-lang']`，不写入 `.mmap` / `.xmind`。
- 所有静态与动态文案（菜单、面板、弹窗、状态栏、标记名、骨架名、默认主题名与错误提示等）随语言切换。

### 已知边界

- `.xmind` 采用重建式写回，**并非无损编辑**：可按原格式重建 ZIP 并保留常见内容与未知字段，但分离 / 浮动主题、概要、关系线、贴纸、附件等高级内容无法完整保留，重要文件请先备份；导入的分离 / 浮动主题不显示。
- 不支持拖拽节点改变父子关系、多选、搜索、查找替换、画布内图片；备注不显示在节点上，也不进入 PNG / Excel。
- 新建 / 打开另一个文件会直接替换当前文档（不改动磁盘文件，但未保存修改会丢失），请先 `Ctrl+S`；未保存确认仅在关闭窗口 / 页面时触发。
- 桌面端文件关联仅支持 Windows 当前用户；未实现单实例转发（关联打开或“软件介绍”会启动新窗口）。
- AI 需自备兼容接口与 Key，浏览器直连受目标服务 CORS 策略影响；离线仅可使用本地功能。
- 未在真实 XMind 客户端中回读验证重建的 `.xmind` 文件；未生成 NSIS/MSI 安装包，也未做桌面 GUI 运行时自动化走查。

### 文档与目录

- 详细使用与实现说明：[docs/使用说明.md](docs/使用说明.md)
- 原始需求记录：[docs/需求记录.md](docs/需求记录.md)（由原根目录 `readme.md` 移入）
- 代码结构：`src/`（零依赖前端，`src/js/i18n.js` 为多语言，`src/js/demo-samples.js` 为内置样例）、`src-tauri/`（Tauri 2 桌面壳）、`tests/`（Node 单元测试，51 项）、`scripts/`（静态服务与样例生成）、`docs/`（文档、样例与截图）。

### 许可证

本项目采用 **GNU Affero General Public License v3.0（AGPL-3.0）** 授权，完整条款见 [LICENSE](LICENSE)。

- 你可以在 AGPL-3.0 条款下使用、修改和分发本软件。
- 如果你修改了本程序并通过网络向用户提供服务，必须向这些用户提供你所修改版本的对应源代码（Corresponding Source）。
- 本项目前端零运行时依赖；Tauri 2、`tauri-plugin-dialog` 2、`base64` 0.22 均为 MIT / Apache-2.0 许可，其各自许可证继续适用于对应组件。
