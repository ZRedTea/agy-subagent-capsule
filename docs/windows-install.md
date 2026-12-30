# Windows 安装指南 / Windows Installation Guide

[中文](#中文) | [English](#english)

## 中文

本指南包含在 Windows 上使用 `agy-subagent-capsule` 的全部步骤：下载、安装插件、让图标与胶囊徽章显示出来、启用插件，以及之后的更新、卸载和排查。

> **想让 AI 代装？** 在 Antigravity 里新开一个对话，发这句话给它：
>
> ```text
> 请按 https://github.com/ZRedTea/agy-subagent-capsule/blob/main/docs/windows-install.md 帮我安装 agy-subagent-capsule。
> ```
>
> 它会完成第 1～2 步。之后你只需要自己完成[第 3 步](#第-3-步启用插件)。AI 没法替你重启 Antigravity，因为它自己就运行在 Antigravity 里。

### 给 AI 助手的说明

如果你是替用户安装的 AI 助手，请按以下要求操作：

1. 准备最新版代码：
   - 用户已有 `agy-subagent-capsule` 的 git 文件夹时，只有同时满足以下条件才复用它：`git remote get-url origin` 指向 `https://github.com/ZRedTea/agy-subagent-capsule`、当前在 `main` 分支、`git status --porcelain` 没有输出。满足就运行 `git pull --ff-only origin main`，再确认 `git rev-parse HEAD` 与 `git rev-parse FETCH_HEAD` 输出相同；不同说明本地有额外提交，改用下一条的新目录，不要重置用户的分支。
   - 不满足，或者没有现成的文件夹，就把仓库 `git clone` 到一个新的空目录（例如 `%USERPROFILE%\agy-subagent-capsule`，已被占用就换个名字）。不要改动用户原来的文件夹。
   - 没有 git 的话，重新下载 `main` 分支的 zip 并解压到新目录。不要使用「下载」里已有的旧解压文件夹，那可能是旧版。
   - 拿不到最新代码时就停下，把报错告诉用户，不要用旧代码安装。
2. 在这个文件夹里运行下面的命令安装插件，确认输出包含 `Installed/updated agy-subagent-capsule`（或对应的中文「已安装/更新 agy-subagent-capsule」提示）。**不要运行 `install.bat`**：它装完后会执行 `enable-cdp.ps1 -Ask` 询问是否添加调试参数，可能一直等待输入。

   ```powershell
   powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File .\scripts\manage-plugin.ps1 -Action install
   ```
3. 再运行下面的命令，给 Antigravity 快捷方式加上调试参数：

   ```powershell
   powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File .\scripts\enable-cdp.ps1
   ```

   根据输出判断结果，不要只看退出码：
   - 逐行报告：列出带「Updated / 已更新」或「Already set / 已设置」的快捷方式路径，告诉用户以后从这些快捷方式打开 Antigravity；带「Could not update / 无法修改（请用管理员 PowerShell 重试）」的行原样转告。
   - 只有没有任何快捷方式被标为已更新或已设置时（例如没有找到 Antigravity 快捷方式，或者每个快捷方式都无法修改），才说明插件已经装好、只是调试端口还没配置好，可按本指南「图标和徽章没有出现」一节处理。
   - 不要自行用管理员权限运行。
4. 不要修改插件文件、Antigravity 安装目录和 Antigravity 的设置，也不要自行安装其他软件。
5. 不要退出或重启 Antigravity。完成后，用用户的语言告诉他接下来要自己完成第 3 步，并提醒本插件 `has_web_ui: false`（没有侧栏面板）。如果哪一步失败了，就把报错原样告诉用户。

### 自己安装

下面的第 1～3 步是给自己动手安装的人看的。让 AI 代装的话，只需要自己完成第 3 步。

#### 第 1 步：下载

两种方式任选一种：

- **用 git**（以后更新最方便）：打开 **PowerShell**，运行
  ```powershell
  git clone https://github.com/ZRedTea/agy-subagent-capsule.git $env:USERPROFILE\agy-subagent-capsule
  ```
- **下载压缩包**：打开[仓库主页](https://github.com/ZRedTea/agy-subagent-capsule)，点绿色的 **Code → Download ZIP**，然后右键解压。

#### 第 2 步：运行安装脚本

在 `agy-subagent-capsule` 文件夹里双击 `install.bat`。它会将插件安装到 `%USERPROFILE%\.gemini\config\plugins\agy-subagent-capsule`；装完后如果 Antigravity 快捷方式还没带调试参数，脚本会调用 `enable-cdp.ps1 -Ask` 询问是否加上，直接回车即可。

如果快捷方式已经带了参数或没找到快捷方式，窗口可能会很快关闭，这是正常的。若想看清输出，可以在该文件夹的地址栏输入 `powershell` 并回车，再运行 `.\install.bat`，窗口会留着；看到 `Installed/updated agy-subagent-capsule at ...` 就说明装好了。若当时跳过了添加参数，请再运行一次 `scripts\enable-cdp.ps1`，详见下面的[图标和徽章没有出现](#图标和徽章没有出现)。

#### 第 3 步：启用插件

1. **完全退出** Antigravity，再从带调试参数的快捷方式打开。
2. 在 Antigravity 的 **Plugins** 面板（Customizations → Installed）启用 **agy-subagent-capsule**。
3. 本插件为纯后台增强（`has_web_ui: false`），**没有侧栏面板需要打开**，启用后直接回到对话查看效果即可。

### 怎么确认成功

1. 在对话中触发或查看以下几类行：
   - **单行启动行**（如 `Started Batch DOM Researcher` / `已启动 Browser Greeting Agent`）：可见对应分类 SVG 图标、柔和前景色标题（保持原生 `350` 字重）与发光胶囊徽章；运行态加载点（`status-loading-spinner`）同步染色且无重复静态图标。
   - **展开的批量分组**（`Started N subagents` / `已启动 N 个子智能体`）：分组内每个子行独立显示分类图标与徽章，折叠态分组不会向相邻行泄露。
   - **完成消息行**（`Message from <Role> (<type>)`）：无多余图标和徽章，仅括号内 `<type>` 文本着色（例如 `image-generator` 在暗色主题下为 `#facc15` 香蕉黄）。
   - **官方图像生成行**（`Nano Banana` / `Neon Banana` 或带 `.image-gen-*` 原生徽章的行）：完全保持原生外观，不被覆盖或加标。
2. 也可以打开插件日志文件确认挂载记录（搜索 `Mounted v1.0.0` 或 `Sync status=ok`）：
   - 插件日志：`%USERPROFILE%\.gemini\antigravity\plugin_data\agy-subagent-capsule\logs\sidecar.log`（`PLUGIN_DATA` 未设置时回退为 `%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\logs\sidecar.log`）
   - 宿主 Sidecar stdout/stderr 日志：`%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\agy_subagent_capsule\logs\sidecar.log`

### 更新与卸载

| 操作 | 方法 |
|---|---|
| 更新 | 先拉取（`git pull`）或重新下载新版代码，再双击 `update.bat` |
| 卸载 | 双击 `uninstall.bat` |

插件安装目录为 `%USERPROFILE%\.gemini\config\plugins\agy-subagent-capsule`。本插件不修改任何用户配置、对话数据或 Antigravity 安装文件；在 **Plugins** 面板禁用或运行 `uninstall.bat` 后即可即时恢复原生显示（若页面仍保留当前运行实例，切换对话或重启客户端即可完全清除）。

### 图标和徽章没有出现

本插件通过 Antigravity 的本地调试端口动态挂载到对话页面。新版 Antigravity 默认不打开此端口，没有调试参数时 Sidecar 仍可正常运行，但对话行不会出现增强效果。开启方法：

- **一键设置**：在 `agy-subagent-capsule` 文件夹里运行下面的命令。它会给桌面、开始菜单和任务栏上的 Antigravity 快捷方式加上 `--remote-debugging-port=0`；加 `-Undo` 可撤销：

  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\enable-cdp.ps1
  ```
- **兼容已有调试端口**：如果你之前为 `agy-meme`、`agy-capsule` 等插件配置了 `--remote-debugging-port=9222`，**直接兼容，无需修改或重复设置**。`server.mjs` 会动态读取 `%APPDATA%\Antigravity\DevToolsActivePort` 中的实际端口号。
- **手动设置**：在快捷方式「属性 → 目标」末尾加上 ` --remote-debugging-port=0`。
- **没有可用的快捷方式**：如果一个快捷方式都没找到，或者只有无权修改的公共快捷方式，先给自己建一个：找到 `Antigravity.exe`（通常在 `%LOCALAPPDATA%\Programs\antigravity`），右键选「发送到 → 桌面快捷方式」（Windows 11 先点「显示更多选项」），再按上面的手动设置给它加参数。完全退出 Antigravity 后用这个新快捷方式打开。

改完后必须**完全退出** Antigravity 再从带参数的快捷方式打开。没有窗口在运行时，点击 `antigravity://` 链接或在资源管理器里「用 Antigravity 打开」会绕过快捷方式，不会带上参数。自动更新有时会重建快捷方式并清掉参数，如果更新后效果消失，重新运行一次 `scripts\enable-cdp.ps1` 并完全退出重启即可。

### 遇到问题

- **检查调试端口文件**：把 `%APPDATA%\Antigravity` 粘贴到资源管理器地址栏，确认存在 `DevToolsActivePort` 且第一行是 1～65535 的端口号。若不存在，说明本次启动未带上 `--remote-debugging-port`。
- **查看日志文件**：
  - 插件日志：`%USERPROFILE%\.gemini\antigravity\plugin_data\agy-subagent-capsule\logs\sidecar.log`（回退路径 `%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\logs\sidecar.log`）
  - 宿主 Sidecar 日志：`%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\agy_subagent_capsule\logs\sidecar.log`
- **Antigravity 换了安装位置**：先从新位置打开一次 Antigravity，再运行 `update.bat`；如仍无法挂载，完全退出 Antigravity 后从带参数的快捷方式重新打开。
- **提交反馈**：请前往 [GitHub Issues](https://github.com/ZRedTea/agy-subagent-capsule/issues)，附上 Antigravity 版本、插件版本（`v1.0.0`）以及上述 `sidecar.log` 片段。

### 注意事项

- **本机安全说明**：CDP 调试端口仅监听本机回环地址（`127.0.0.1`）。端口开启期间，本机上的其他程序理论上也能通过它连接调试接口，请仅在你信任的个人电脑上使用。插件本身严格校验回环页面来源与精确 WebSocket 地址，不连接任何外部主机。
- **零 `app.asar` 修改**：不篡改客户端安装包，Antigravity 升级不会导致插件损坏客户端。
- **React 安全渲染**：启动行合并文本通过 CSS 隐藏与同级 `.agy-sc-split-label` 渲染，`Message from` 行通过 CSS Custom Highlight API 着色，不拆分、不替换 React 管理的文本节点，避免水合冲突或界面报错。

---

## English

This guide covers everything needed to use `agy-subagent-capsule` on Windows: downloading, installing the plugin, enabling the debugging port so icons and badges appear, enabling the plugin, and later updating, uninstalling, and troubleshooting.

> **Want an AI to install it?** Start a new conversation in Antigravity and send it this:
>
> ```text
> Please install agy-subagent-capsule for me following https://github.com/ZRedTea/agy-subagent-capsule/blob/main/docs/windows-install.md.
> ```
>
> It will handle steps 1–2. Then you only need to do [Step 3](#step-3-enable-the-plugin) yourself. The AI cannot restart Antigravity for you, because it runs inside Antigravity.

### For AI assistants

If you are an AI assistant installing this for the user:

1. Get the latest code:
   - Reuse an existing `agy-subagent-capsule` git folder only if all of these hold: `git remote get-url origin` points to `https://github.com/ZRedTea/agy-subagent-capsule`, the current branch is `main`, and `git status --porcelain` prints nothing. If so, run `git pull --ff-only origin main`, then check that `git rev-parse HEAD` and `git rev-parse FETCH_HEAD` print the same commit. If they differ, the local branch has extra commits: use a new folder as in the next item instead, and do not reset the user's branch.
   - Otherwise, or if there is no existing folder, `git clone` the repository into a new empty folder (for example `%USERPROFILE%\agy-subagent-capsule`; pick another name if taken). Do not touch the user's existing folder.
   - If git is unavailable, download and unzip a fresh copy of the `main` branch zip into a new folder. Do not reuse an old unzipped folder in Downloads; it may be outdated.
   - If you cannot get the latest code, stop and report the error to the user. Do not install from old code.
2. In that folder, run the command below to install the plugin and confirm the output contains `Installed/updated agy-subagent-capsule`. **Never run `install.bat`**: after installing, it calls `enable-cdp.ps1 -Ask` to prompt about adding the debugging switch and may wait for input indefinitely.

   ```powershell
   powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File .\scripts\manage-plugin.ps1 -Action install
   ```
3. Then run the command below to add the debugging switch to Antigravity shortcuts:

   ```powershell
   powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File .\scripts\enable-cdp.ps1
   ```

   Judge the result from the output, not just the exit code:
   - Report line by line: list every shortcut path marked "Updated / 已更新" or "Already set / 已设置" and tell the user to open Antigravity from those shortcuts from now on; relay any "Could not update / 无法修改" lines verbatim.
   - Only when no shortcut is marked updated or already set (for example, no Antigravity shortcuts found or every shortcut could not be modified), explain that the plugin is installed but the debugging port is not configured yet, and point the user to the "Icons and badges do not appear" section below.
   - Do not elevate to administrator yourself.
4. Do not modify the plugin files, the Antigravity installation folder, or Antigravity's settings, and do not install any other software.
5. Do not quit or restart Antigravity. When finished, tell the user in their language to do Step 3 themselves, and remind them that `has_web_ui: false` (there is no sidebar panel). If any step fails, show the error verbatim.

### Install it yourself

Steps 1–3 below are for installing it yourself. If an AI installs it for you, you only need to do Step 3.

#### Step 1: Download

Pick one:

- **With git** (easiest to update later): open **PowerShell** and run
  ```powershell
  git clone https://github.com/ZRedTea/agy-subagent-capsule.git $env:USERPROFILE\agy-subagent-capsule
  ```
- **As a zip**: on the [repository page](https://github.com/ZRedTea/agy-subagent-capsule), click **Code → Download ZIP**, then extract it.

#### Step 2: Run the installer

Double-click `install.bat` in the `agy-subagent-capsule` folder to install the plugin into `%USERPROFILE%\.gemini\config\plugins\agy-subagent-capsule`. Afterwards, if an Antigravity shortcut does not yet have the debugging flag, the script calls `enable-cdp.ps1 -Ask` and asks whether to add it; press Enter to accept.

If the shortcuts already have the flag or none were found, the window may close right away — that is normal. To inspect the output, type `powershell` in the folder's address bar, press Enter, and run `.\install.bat`; you should see `Installed/updated agy-subagent-capsule at ...`. If you skipped adding the flag, run `scripts\enable-cdp.ps1` as described in [Icons and badges do not appear](#icons-and-badges-do-not-appear).

#### Step 3: Enable the plugin

1. **Quit Antigravity completely**, then reopen it from a shortcut that includes the debugging flag.
2. Enable **agy-subagent-capsule** in Antigravity's **Plugins** panel (Customizations → Installed).
3. This plugin is a pure runtime enhancer (`has_web_ui: false`) with **no sidebar panel to open** — return to any chat to see it in action.

### How to verify

1. Check these row types inside a conversation:
   - **Single launch rows** (e.g., `Started Batch DOM Researcher` / `已启动 Browser Greeting Agent`): category SVG icon, soft-tinted role title (keeping native `350` weight), and glowing pill badge; running `[data-testid="status-loading-spinner"]` dots tint to match without a duplicate static icon.
   - **Expanded batch groups** (`Started N subagents` / `已启动 N 个子智能体`): each child row displays its own icon and badge, while collapsed groups do not leak onto sibling rows.
   - **Completion message rows** (`Message from <Role> (<type>)`): no icons, no badges, and only the `<type>` token inside parentheses is colored (e.g., `#facc15` banana yellow for `image-generator` in dark mode).
   - **Official image-generation rows** (`Nano Banana` / `Neon Banana` or `.image-gen-*` native pills): left completely untouched.
2. Optionally inspect the logs for `Mounted v1.0.0` or `Sync status=ok`:
   - Plugin log: `%USERPROFILE%\.gemini\antigravity\plugin_data\agy-subagent-capsule\logs\sidecar.log` (fallback `%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\logs\sidecar.log`)
   - Host sidecar stdout/stderr log: `%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\agy_subagent_capsule\logs\sidecar.log`

### Updating and uninstalling

| Action | How |
|---|---|
| Update | Pull (`git pull`) or download the latest code, then double-click `update.bat` |
| Uninstall | Double-click `uninstall.bat` |

The plugin lives in `%USERPROFILE%\.gemini\config\plugins\agy-subagent-capsule`. It modifies zero user settings, conversation data, or Antigravity binaries; disabling or uninstalling immediately restores native rendering (if an instance is still mounted in the current window, switching chats or restarting clears it completely).

### Icons and badges do not appear

`agy-subagent-capsule` attaches to chat windows through Antigravity's local debugging port. Newer Antigravity versions do not open this port by default. To enable it:

- **One step**: run this command from the `agy-subagent-capsule` folder. It adds `--remote-debugging-port=0` to Antigravity shortcuts on your desktop, Start menu, and taskbar. Pass `-Undo` to revert:

  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\enable-cdp.ps1
  ```
- **Compatible with existing ports**: if you already added `--remote-debugging-port=9222` for `agy-meme` or `agy-capsule`, it works out of the box with **no changes needed**. `server.mjs` reads the active port dynamically from `%APPDATA%\Antigravity\DevToolsActivePort`.
- **By hand**: append ` --remote-debugging-port=0` to the end of the shortcut's **Properties → Target**.
- **No usable shortcut**: if none were found or only all-users shortcuts you cannot edit, find `Antigravity.exe` (usually in `%LOCALAPPDATA%\Programs\antigravity`), right-click it and select **Send to → Desktop (create shortcut)** (on Windows 11 click **Show more options** first), append the flag manually, quit Antigravity completely, and launch from the new shortcut.

After changing a shortcut, **quit Antigravity completely** and reopen from that shortcut. Cold-launching via an `antigravity://` link or Explorer's "Open with Antigravity" bypasses the shortcut and omits the flag. If an auto-update recreates a shortcut and strips the flag, rerun `scripts\enable-cdp.ps1` and restart Antigravity.

### Troubleshooting

- **Check `DevToolsActivePort`**: paste `%APPDATA%\Antigravity` into File Explorer's address bar and verify `DevToolsActivePort` exists with a valid port (`1–65535`) on its first line. If missing, Antigravity was launched without `--remote-debugging-port`.
- **Check log files**:
  - Plugin log: `%USERPROFILE%\.gemini\antigravity\plugin_data\agy-subagent-capsule\logs\sidecar.log` (fallback `%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\logs\sidecar.log`)
  - Host sidecar log: `%USERPROFILE%\.gemini\antigravity\sidecar_data\agy-subagent-capsule\agy_subagent_capsule\logs\sidecar.log`
- **Antigravity moved to a new path**: launch Antigravity once from the new location, then run `update.bat`. If mounting still fails, quit Antigravity completely and reopen from the shortcut.
- **Report an issue**: open an issue at [GitHub Issues](https://github.com/ZRedTea/agy-subagent-capsule/issues) with your Antigravity version, plugin version (`v1.0.0`), and the relevant `sidecar.log` lines.

### Notes

- **Security**: the CDP debugging port listens on loopback (`127.0.0.1`) only. While open, other programs on the same machine can access the debugging port, so use it only on computers you trust. The plugin strictly validates loopback origins and exact WebSocket URLs and never connects to remote hosts.
- **Zero `app.asar` modification**: no client binaries are patched, so Antigravity updates remain safe and clean.
- **React-safe rendering**: combined launch rows use CSS hiding plus a sibling `.agy-sc-split-label`, and `Message from` rows use the CSS Custom Highlight API — React-managed text nodes are never split or replaced.
