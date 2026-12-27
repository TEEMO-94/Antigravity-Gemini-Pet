# Antigravity Gemini Pet v0.3.0

## 中文说明
**Antigravity Gemini Pet v0.3.0** 正式上线！**彻底解决挂件额度估算飘移痛点**——接入 Google 官方 `agy` CLI 零误差实时直连（0 Token 消耗、免手动校准），并升级气泡同屏展示三大真实指标。

### 本版亮点
- **官方 `agy` CLI 零误差实时直连（核心升级）**：
  - 只要在终端运行一次 `agy` 完成官方授权登录，挂件即自动通过 `agy -p "/usage" --output-format json`（`num_turns: 0 / total_tokens: 0`，**完全不烧模型额度**）直读官方真实 5h / 本周剩余百分比与精确重置倒计时，概览页亮起绿色 **`官方实时`** 标签。
  - **全自动同步**：开机自动拉取、**每轮任务完成（Stop Hook）后 1.2 秒**自动拉取、每 **90 秒**定时刷新、**倒计时归零瞬间**自动拉取重置后的 `100%`；内置 Windows 系统代理自动探测与代理瞬断静默重试。
  - 概览页自动附带显示 **Claude / GPT 池**实时状态；未登 `agy` 的电脑仍无缝兼容离线 OCR (`Ctrl+Shift+U`) 与手动校准。
- **漫画气泡同屏看全 3 个 100% 精准真数字**：
  - 气泡小字升级为 **`本周 XX% · 上下文 XX%`**，单击桌宠一眼看全 **官方 5h + 官方本周 + 本机当前上下文剩余**；上下文占用 `≥ 80%` 自动橙红 `⚠` 提醒 `/compact`。
- **完整保留 v0.2.0 全部特性**：三套头部 1:1 齐平透明皮肤（原版星猫娘 / 炫彩哈基米 1:1 / 公公哈基米）、任务完成变身公公弹 3D 弧形「用戶英明！」+ 浮空立体副标、小黄鸭回弹互动与跟随 Antigravity 同启同关。

### 安装 / 升级方式（Windows）
1. 下载并完整解压 `Antigravity-Gemini-Pet-v0.3.0.zip`；
2. 确认已安装 Node.js 18+，双击 **`安装挂件.cmd`** 安装/启动；
3. （推荐，20 秒开启零误差同步）在 PowerShell 运行一次 `agy` 完成 Google 授权登录后 `/exit`，再点挂件面板右上角 `↻` 即可看到绿色 **`官方实时`** 标签！

---

## English Release Notes
**Antigravity Gemini Pet v0.3.0** is live — solving quota estimation drift for good with **zero-drift official `agy` CLI live sync (0 tokens consumed)** and an upgraded 3-metric comic thought bubble!

### Highlights
- **Official `agy` CLI Zero-Drift Live Quota Sync**:
  - Sign in to the official Antigravity CLI (`agy`) once and the widget automatically queries `agy -p "/usage" --output-format json` (`num_turns: 0`, `total_tokens: 0`) for 100% exact cloud 5h & Weekly remaining percentages and exact reset timestamps, highlighted with a green **`官方实时`** live badge.
  - Auto-syncs on startup, **1.2s after every Stop hook**, every **90s**, and immediately upon reset rollover; auto-detects Windows system proxy with automatic single retry on transient network EOF, and displays the **Claude / GPT pool** card in Overview.
  - Seamlessly falls back to offline Windows OCR (`Ctrl+Shift+U`) and manual calibration when `agy` is not signed in.
- **Upgraded 3-Metric Comic Thought Bubble**:
  - Displays **Official 5h %** + **`Weekly XX% · Context XX%`** + exact reset countdown in one glance, turning orange-red with a `/compact` hint at `≥ 80%` context usage.
- Includes all v0.2.0 features: 3 head-matched skins (Classic / Prism 1:1 / Eunuch), floating 3D `用戶英明！` task-done celebration banner, rubber-ducky physics, and follow-Antigravity lifecycle.

### Quick Install / Upgrade (Windows)
1. Download and extract `Antigravity-Gemini-Pet-v0.3.0.zip`.
2. Ensure Node.js 18+ is installed and double-click **`安装挂件.cmd`**.
3. *(Recommended)* Run `agy` once in PowerShell to sign in via Google OAuth, type `/exit`, and click `↻` in the pet header to activate zero-drift official live sync.
