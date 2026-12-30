<div align="center">

**简体中文** | [English](README.en.md)

<br />
<img src="logo.svg" width="96" alt="agy-subagent-capsule Logo" />

# agy-subagent-capsule

为 Antigravity 子代理对话行添加分类图标、发光徽章与简洁消息着色

*使用Gemini Neon进行制作，有概率出现问题请提交到 Issues*

[![Node](https://badgen.net/badge/Node/22+/blue)](#本地验证)
[![Platform](https://badgen.net/badge/Platform/Windows/yellow)](#快速开始)
[![License](https://badgen.net/badge/License/MITNC-1.0/red)](./LICENSE)
[![Version](https://badgen.net/badge/Version/v1.0.0/purple)](#核心特性)

[效果对比](#效果对比) · [核心特性](#核心特性) · [快速开始](#快速开始) · [Windows 安装指南](docs/windows-install.md#中文) · [许可协议](./LICENSE)

</div>

---

## 目录

- [效果对比](#效果对比)
- [项目简介](#项目简介)
- [核心特性](#核心特性)
- [快速开始](#快速开始)
- [常见问题](#常见问题)
- [自定义配色与分类](#自定义配色与分类)
- [本地验证](#本地验证)
- [许可协议](#许可协议)

---

## 效果对比

| 启用前（原生） | 启用后（agy-subagent-capsule） |
| :---: | :---: |
| <img src="docs/assets/compare-before.jpg" alt="启用前原生样式" width="420" /> | <img src="docs/assets/compare-after.jpg" alt="启用后增强样式" width="420" /> |

*左侧为 Antigravity 原生界面，右侧为启用 `agy-subagent-capsule` 后的界面对比。*

---

## 项目简介

在 Google Antigravity 桌面版中，不同职责的子代理在对话里看起来几乎一模一样，同时启动多个时不容易一眼区分。`agy-subagent-capsule` 会在不改动客户端文件的前提下，为子代理行自动补上清晰的分类视觉区分。

**作者Tips**：其实就是看只有NB3有特效，别的都没有所以强迫症想统一一下，这样看着也好看

---

## 核心特性

### 视觉与体验

- **与原生 `Nano Banana` 风格统一**：为子代理加上彩色分类图标、柔和易读的名称着色和发光胶囊徽章，同时适配暗色与亮色主题。
- **覆盖单行、运行态与批量分组**：支持单独启动的子代理行、正在运行的状态提示（加载动画同步变色，完成后切换为静态图标）以及展开后的 `Started N subagents` / `已启动 N 个子智能体` 多子代理分组；官方 `Nano Banana` / `Neon Banana` 行保持原样，不会受影响。
- **克制的回复消息着色**：在 `Message from ...` 子代理回复行上，仅轻轻着色括号里的类型词（如 `image-generator`、`browser`、`research`），不额外添加图标或徽章，保持对话清爽。
- **零客户端改动，更新无忧**：不修改 `app.asar` 或安装包，Antigravity 自动更新不会覆盖插件；无需额外依赖，也没有多余侧栏面板。在 **Plugins** 中禁用或运行卸载即可随时恢复原生界面。

#### 分类徽章一览

| 徽章 | 图标 | 暗色（徽章 / 标题） | 亮色（徽章 / 标题） | 常见角色示例 |
|---|---|---|---|---|
| `Browser` | 地球 | `#ffd27a` / `#f8ecd4` | `#b45309` / `#5c3415` | `Browser / Playwright / Chrome / 浏览器` |
| `Research` | 放大镜 | `#6ee7f7` / `#d2f1f8` | `#0369a1` / `#18445c` | `Research / Search / Analysis / 调研` |
| `Verify` | 盾牌对勾 | `#7be0b8` / `#d4f0e4` | `#047857` / `#164b3a` | `Test / Verify / Debug / Review / QA / 测试` |
| `Planner` | 四角星 | `#ff9ec2` / `#f8dfea` | `#be185d` / `#5d1f3a` | `Plan / Architect / Design / Coordinator / 规划` |
| `Editor` | 画笔 | `#a78bfa` / `#e3dcfa` | `#6d28d9` / `#3a2266` | `Edit / Code / Fix / Docs / Engineer / 开发` |
| `Subagent` | 节点连线 | `#93c5fd` / `#dae8fc` | `#1d4ed8` / `#1e356b` | 默认回退分类 |

匹配优先级：`Browser → Research → Verify → Planner → Editor → Subagent`（未命中上述分类时默认归入 `Subagent`）。

回复消息中的图像生成类型（`image-generator` / `Nano Banana` / `Neon Banana`）会单独使用香蕉黄（暗色 `#facc15`，亮色 `#b45309`）。

### 实现亮点

- **Sidecar + Loopback CDP 运行时热挂载**：通过 `DevToolsActivePort` 发现调试端口，严格校验回环页面来源与 `ws://127.0.0.1:<port>/devtools/page/...` 目标地址（拒绝凭据、查询参数与片段）；零修改 `app.asar`、零 npm 第三方依赖（仅使用 Node.js 22+ 内置模块及原生 `fetch` / `WebSocket`）。内置版本探针（`__AGY_SUBAGENT_CAPSULE__`）与 `cleanup()` 钩子，升级时自动清理旧实例并热替换。
- **React 零破坏无损 DOM 增强**：绝不移除或拆改 React 托管节点与 `#text`；静态状态图标与合并启动文本（如 `已启动 Browser ...`）仅通过 CSS（`.agy-sc-hidden-icon` / `.agy-sc-hidden-text`）隐藏原节点，并在同级插入带 `data-agy-subagent-capsule` 隔离标记的装饰层，避免 React reconciliation 冲突。无持久客户端改动，执行 `cleanup()` 或卸载重启即可无痕复原。
- **CSS Custom Highlight API 零侵入词级着色**：针对单文本节点渲染的 `Message from <Role> (<type>)` 回信行（及单文本节点 `(<type>)` 片段），通过 `Range` + `CSS.highlights` + `::highlight(agy-sc-msg-type-*)` 仅对括号内类型词精准上色，不拆分文本节点；仅管理独立 `agy-sc-msg-type-*` 高亮名（从不调用 `CSS.highlights.clear()`），不干扰 Antigravity 原生 `find-match-*` 等搜索高亮。
- **原生规格对齐与精准防误伤**：胶囊徽章的圆角、发光阴影、字号字重及角色标题继承字重（`font-weight: inherit`）对齐 Antigravity 原生 `.image-gen-pair-pill` 视觉风格；结合语义 `aria-label` 锚点（自动剥离全角/半角括号后缀并保留非通用类型提示）、`[data-testid="status-loading-spinner"]` 运行态无损染色、折叠态（`aria-expanded="false"` / 未展开 `<details>`）与时间线边界守卫，以及对 `.image-gen-*`、`Nano Banana` / `Neon Banana` 和正文 `.prose` 等区域的严格隔离。

---

## 快速开始

> 完整的下载、快捷方式设置、更新、卸载与排查步骤请参阅 [Windows 安装指南](docs/windows-install.md#中文)。

### 环境要求
- Windows 10 / 11
- Google Antigravity 桌面版（无需额外安装 npm 依赖）

### 让 AI 代装
在 Antigravity 中新开一个对话，直接发送：

```text
请按 https://github.com/ZRedTea/agy-subagent-capsule/blob/main/docs/windows-install.md 帮我安装 agy-subagent-capsule。
```

AI 会完成下载、安装与快捷方式参数检查。完成后**完全退出** Antigravity，从带调试参数的快捷方式重新打开，并在 **Plugins** 面板启用 **agy-subagent-capsule**。

### 手动安装（Windows）
1. 克隆仓库或下载 ZIP 并解压：
   ```powershell
   git clone https://github.com/ZRedTea/agy-subagent-capsule.git $env:USERPROFILE\agy-subagent-capsule
   ```
2. 双击仓库根目录的 `install.bat` 完成安装。
3. 确保 Antigravity 快捷方式带有 `--remote-debugging-port=0`（若已为 `agy-meme` / `agy-capsule` 配过 `--remote-debugging-port=9222`，直接兼容，无需修改）：
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\enable-cdp.ps1
   ```
4. **完全退出** Antigravity，从带调试参数的快捷方式重新打开，在 **Plugins** 面板启用 **agy-subagent-capsule**。

启用后没有侧栏面板，直接回到对话中查看子代理行即可。

---

## 常见问题

- **为什么启用后没有侧栏入口？**
  正常现象。本插件没有独立侧栏面板，启用后直接在对话中的子代理行上生效。
- **已经为 `agy-meme` 或 `agy-capsule` 加过 `--remote-debugging-port=9222`，需要改吗？**
  不需要，可以直接共用。
- **为什么图标和徽章没有出现？**
  通常是本次启动 Antigravity 时没有带上 `--remote-debugging-port` 参数（例如冷启动点击了 `antigravity://` 链接，或更新后快捷方式被重建）。请运行 `scripts\enable-cdp.ps1`，再**完全退出** Antigravity 并从该快捷方式重新打开。详见 [图标和徽章没有出现](docs/windows-install.md#图标和徽章没有出现)。
- **Antigravity 自动更新后会失效吗？**
  不会。插件不改动客户端安装文件，更新后仍会保留；如果快捷方式参数被重置，重新运行一次 `scripts\enable-cdp.ps1` 并重启即可。

---

## 自定义配色与分类

所有分类关键词、图标与暗/亮色配色均集中在 [`sidecars/agy_subagent_capsule/rules.mjs`](sidecars/agy_subagent_capsule/rules.mjs) 中。修改完成后双击运行 `install.bat` 即可重新安装生效。

---

## 本地验证

需要 Node.js 22+（无需安装额外依赖）：

```powershell
node --test "test\*.test.mjs"
```

---

## 许可协议

本项目采用 **MIT + NO CLAUDE License (MITNC-1.0)**，版权归 **红茶ZRedTea** 所有，详情请参阅 [LICENSE](./LICENSE)。

---

<div align="center">

如果这个项目帮到了你，欢迎点一下 Star！

</div>
