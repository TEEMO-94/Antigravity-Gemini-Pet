# Antigravity Gemini Pet v0.2.0

## 中文说明
**Antigravity Gemini Pet v0.2.0** 重磅更新发布！新增三套桌宠皮肤、任务完成变身公公弹 3D「用戶英明！」立体字、离线 Windows OCR 识屏秒同步官方 Usage 额度，以及当前会话上下文剩余进度条。

### 本版亮点
- **三套皮肤随时切换 + 任务完成 3D「用戶英明！」变身彩蛋**：
  - 内置 **原版星猫娘**、**炫彩哈基米（趴桌 1:1 版）**、**公公哈基米** 三套零白边透明立绘，头部比例 1:1 齐平，切换丝滑不裁边。
  - 开启变身开关后，每当 Antigravity 跑完任务，自动变身公公哈基米并在官帽上方弹出 **3D 弧形立体字「用戶英明！」+ 同款浮空立体副标**（不弹气泡挡画面，靠左屏幕边缘也保持正向显示，7.4 秒自动变回，点击可提前收起）。
- **离线 Windows OCR 秒同步官方 Usage（支持中/英文最新 Antigravity）**：
  - 悬停打开 Antigravity 左下角 `Usage` 弹窗，直接按 **`Ctrl+Shift+U`** 即可离线识屏对齐官方 5h / 本周剩余额度（不关弹窗、不上传云端）；同时支持 3 秒延迟识屏、设置页 `Ctrl+V` 粘贴截图同步及 Gemini 算力加权追踪。
- **新增「当前上下文剩余」实时进度条**：
  - 概览页实时显示当前会话上下文已用量与剩余百分比（支持按模型自动映射或手动设置上限），占用 `≥ 80%` 自动橙红预警提醒 `/compact`。
- **细节与稳定性优化**：
  - 扩充精调 Gemini / 哈基米 / 公公专属梗池；修复批处理启动脚本路径转义问题与 3D 立体字出场缩放时的 `setShape` 裁切边界。

### 安装 / 升级方式（Windows）
1. 下载并完整解压 `Antigravity-Gemini-Pet-v0.2.0.zip`；
2. 确认已安装 Node.js 18+；
3. 双击 **`安装挂件.cmd`** 自动安装/更新运行环境、注册 Hook 并启动（老用户若已装过，直接覆盖解压目录或新目录运行即可，个人设置保留在 `user-settings.json`）；
4. 新开一个 Antigravity 对话或重启一次 Antigravity 生效。

---

## English Release Notes
**Antigravity Gemini Pet v0.2.0** is here — bringing 3 switchable mascot skins, a task-done Eunuch transformation with floating 3D arched comic lettering, offline Windows OCR sync for official Usage quotas, and a live active-session Context Remaining meter!

### Highlights
- **3 Switchable Skins + Floating 3D `用戶英明！` Task-Done Celebration**:
  - Switch anytime between **Classic Starry Catgirl**, **Prismatic Hajimi (1:1 Desk-Rest)**, and **Qing-Attendant Eunuch Hajimi** — all halo-free transparent cutouts head-matched 1:1 with zero DPI clipping.
  - When enabled, Antigravity task completion transforms the pet into Eunuch Hajimi and pops the floating 3D arched headline (`用戶英明！`) + matching arched 3D subtitle right above her cap (zero speech-bubble clutter; never mirrors backwards on left-edge docking).
- **Offline Windows OCR Official Usage Sync (English & Chinese UIs)**:
  - Hover open Antigravity's bottom-left `Usage` popup and press **`Ctrl+Shift+U`** for instant offline `Windows.Media.Ocr` sync without closing the popup (also supports 3s delayed capture and `Ctrl+V` clipboard screenshot paste in Settings), paired with Gemini-pool weighted tracking.
- **Live Active-Session Context Remaining Bar**:
  - Tracks current conversation context usage & remaining capacity right inside the Overview panel (auto-mapped per model or customizable), with an orange-red `/compact` alert at `≥ 80%`.
- **Polish & Fixes**:
  - Expanded Gemini / Hajimi / Eunuch meme quote bank, fixed Windows `.cmd` path escaping edge cases, and hardened Win32 `setShape` bounds for 3D pop animations.

### Quick Install / Upgrade (Windows)
1. Download and extract `Antigravity-Gemini-Pet-v0.2.0.zip`.
2. Ensure Node.js 18+ is installed.
3. Double-click **`安装挂件.cmd`** to install Electron, register global hooks, and launch.
4. Open a new Antigravity chat or restart Antigravity once to activate hooks.
