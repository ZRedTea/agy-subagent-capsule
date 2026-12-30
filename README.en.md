<div align="center">

[简体中文](README.md) | **English**

<br />
<img src="logo.svg" width="96" alt="agy-subagent-capsule Logo" />

# agy-subagent-capsule

Category icons, glowing pill badges, and subtle reply accents for Antigravity subagent rows

*Built with Gemini Neon — issues may occasionally occur; please report them in Issues.*

[![Node](https://badgen.net/badge/Node/22+/blue)](#local-verification)
[![Platform](https://badgen.net/badge/Platform/Windows/yellow)](#quick-start)
[![License](https://badgen.net/badge/License/MITNC-1.0/red)](./LICENSE)
[![Version](https://badgen.net/badge/Version/v1.0.0/purple)](#core-features)

[Before & After](#before--after) · [Core Features](#core-features) · [Quick Start](#quick-start) · [Windows Install Guide](docs/windows-install.md#english) · [License](./LICENSE)

</div>

---

## Table of Contents

- [Before & After](#before--after)
- [Overview](#overview)
- [Core Features](#core-features)
- [Quick Start](#quick-start)
- [FAQ](#faq)
- [Customization](#customization)
- [Local Verification](#local-verification)
- [License](#license)

---

## Before & After

| Before (Native) | After (agy-subagent-capsule) |
| :---: | :---: |
| <img src="docs/assets/compare-before.jpg" alt="Before native style" width="420" /> | <img src="docs/assets/compare-after.jpg" alt="After enhanced style" width="420" /> |

*Left: native Antigravity UI. Right: the same conversation with `agy-subagent-capsule` enabled.*

---

## Overview

In the Google Antigravity desktop app, subagents with different roles look nearly identical in chat, making it harder to tell them apart at a glance when several run together. `agy-subagent-capsule` adds clear visual distinction to subagent rows automatically without modifying any app files.

**Author Tips**: Honestly, I just noticed only NB3 had visual effects while none of the others did, so my perfectionism kicked in to unify them — it looks nicer this way too.

---

## Core Features

### Visual Experience

- **Uniform visual polish matching native `Nano Banana`**: Adds colored category icons, soft-tinted readable names, and glowing pill badges across both dark and light modes.
- **Covers single rows, running states, and batch groups**: Supports single launch rows, running status indicators (the spinner tints to match and swaps to a static icon when done), and expanded multi-subagent groups (`Started N subagents` / `已启动 N 个子智能体`), while leaving native `Nano Banana` / `Neon Banana` rows untouched.
- **Subtle reply-row accents**: On `Message from ...` subagent replies, only the type word inside parentheses (such as `image-generator`, `browser`, or `research`) is softly tinted — no extra icons or badges to clutter the chat.
- **Zero app-file modification**: Never patches `app.asar` or installer files, survives Antigravity updates, needs no extra dependencies or sidebar panels, and disables or uninstalls cleanly anytime from **Plugins**.

#### Category Badges

| Badge | Icon | Dark (Badge / Title) | Light (Badge / Title) | Typical Roles |
|---|---|---|---|---|
| `Browser` | Globe | `#ffd27a` / `#f8ecd4` | `#b45309` / `#5c3415` | `Browser / Playwright / Chrome / 浏览器` |
| `Research` | Magnifying glass | `#6ee7f7` / `#d2f1f8` | `#0369a1` / `#18445c` | `Research / Search / Analysis / 调研` |
| `Verify` | Shield check | `#7be0b8` / `#d4f0e4` | `#047857` / `#164b3a` | `Test / Verify / Debug / Review / QA / 测试` |
| `Planner` | Four-point star | `#ff9ec2` / `#f8dfea` | `#be185d` / `#5d1f3a` | `Plan / Architect / Design / Coordinator / 规划` |
| `Editor` | Pen | `#a78bfa` / `#e3dcfa` | `#6d28d9` / `#3a2266` | `Edit / Code / Fix / Docs / Engineer / 开发` |
| `Subagent` | Connected nodes | `#93c5fd` / `#dae8fc` | `#1d4ed8` / `#1e356b` | Default fallback |

Fallback order: `Browser → Research → Verify → Planner → Editor → Subagent` (unmatched roles fall back to `Subagent`).

Image-generation reply types (`image-generator` / `Nano Banana` / `Neon Banana`) use a dedicated banana yellow accent (dark `#facc15`, light `#b45309`).

### Technical Highlights

- **Sidecar + loopback CDP hot-mounting**: Discovers the debugging port from `DevToolsActivePort` and strictly validates loopback page origins alongside `ws://127.0.0.1:<port>/devtools/page/...` targets (rejecting credentials, query strings, and hashes). Zero `app.asar` patches and zero third-party npm dependencies (Node.js 22+ built-ins plus native `fetch` and `WebSocket` only). A versioned probe (`__AGY_SUBAGENT_CAPSULE__`) and `cleanup()` hook automatically tear down older instances and hot-swap on upgrade.
- **Non-destructive DOM enhancement for React**: Never removes or splits React-managed nodes or `#text` nodes. Static status icons and combined launch labels (such as `已启动 Browser ...` / `Started Browser ...`) are hidden solely via CSS (`.agy-sc-hidden-icon` / `.agy-sc-hidden-text`), while decorative siblings marked with `data-agy-subagent-capsule` are inserted alongside them to avoid React reconciliation conflicts. With no persistent client edits, `cleanup()` or uninstalling/restarting restores the native UI cleanly.
- **Zero-intrusion word-level tinting via CSS Custom Highlight API**: For single-text-node `Message from <Role> (<type>)` reply lines (and single-text-node `(<type>)` spans), `Range` + `CSS.highlights` + `::highlight(agy-sc-msg-type-*)` tints only the type token inside parentheses without splitting text nodes. It manages only `agy-sc-msg-type-*` keys (never calling `CSS.highlights.clear()`), leaving native Antigravity highlights such as `find-match-*` untouched.
- **Native spec alignment and isolation guards**: Pill radius, glow shadows, font sizing/weight, and inherited role title weight (`font-weight: inherit`) align with Antigravity's native `.image-gen-pair-pill` styling. Combines semantic `aria-label` anchors (stripping trailing halfwidth/fullwidth parenthesized suffixes while preserving non-generic type hints), non-destructive `[data-testid="status-loading-spinner"]` tinting, collapsed-group (`aria-expanded="false"` / closed `<details>`) and timeline boundary guards, and strict exclusion of `.image-gen-*`, `Nano Banana` / `Neon Banana`, and `.prose` content regions.

---

## Quick Start

> For full download, shortcut setup, update, uninstall, and troubleshooting steps, see the [Windows Installation Guide](docs/windows-install.md#english).

### Requirements
- Windows 10 / 11
- Google Antigravity desktop app (no extra npm packages required)

### AI-Assisted Install
Open a new conversation in Antigravity and send:

```text
Please install agy-subagent-capsule for me following https://github.com/ZRedTea/agy-subagent-capsule/blob/main/docs/windows-install.md.
```

The AI will handle downloading, installing, and checking shortcut flags. Afterwards, **quit Antigravity completely**, reopen it from a shortcut with the debugging flag, and enable **agy-subagent-capsule** in **Plugins**.

### Manual Install (Windows)
1. Clone the repository or extract the ZIP archive:
   ```powershell
   git clone https://github.com/ZRedTea/agy-subagent-capsule.git $env:USERPROFILE\agy-subagent-capsule
   ```
2. Double-click `install.bat` in the repository root.
3. Ensure your Antigravity shortcut passes `--remote-debugging-port=0` (an existing `--remote-debugging-port=9222` from `agy-meme` / `agy-capsule` works out of the box with no changes needed):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\enable-cdp.ps1
   ```
4. **Quit Antigravity completely**, reopen it from the updated shortcut, and enable **agy-subagent-capsule** in **Plugins**.

There is no sidebar panel — return to any conversation to see the badges on subagent rows.

---

## FAQ

- **Why is there no sidebar entry after enabling?**
  That is expected. The plugin has no sidebar panel and applies directly to subagent rows in chat.
- **I already added `--remote-debugging-port=9222` for `agy-meme` or `agy-capsule`. Do I need to change it?**
  No. Existing debugging ports work as-is.
- **Why do icons and badges not appear?**
  Antigravity was likely started without `--remote-debugging-port` (for example, cold-launching from an `antigravity://` link or after an update recreated a shortcut). Run `scripts\enable-cdp.ps1`, then **quit Antigravity completely** and reopen from the shortcut. See [Icons and badges do not appear](docs/windows-install.md#icons-and-badges-do-not-appear).
- **Will Antigravity auto-updates break the plugin?**
  No app files are modified, so the plugin stays intact. If an update resets your shortcut flag, just rerun `scripts\enable-cdp.ps1` and restart.

---

## Customization

All category keywords, icons, and dark/light colors live in [`sidecars/agy_subagent_capsule/rules.mjs`](sidecars/agy_subagent_capsule/rules.mjs). After editing, double-click `install.bat` to reinstall and apply your changes.

---

## Local Verification

Requires Node.js 22+ (no extra packages needed):

```powershell
node --test "test\*.test.mjs"
```

---

## License

This project is licensed under **MIT + NO CLAUDE License (MITNC-1.0)**, copyright **红茶ZRedTea**. See [LICENSE](./LICENSE) for details.

---

<div align="center">

If this project helped you, please give it a Star!

</div>
