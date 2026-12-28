# Antigravity Gemini Pet v0.3.1

## 中文说明
**Antigravity Gemini Pet v0.3.1** 皮肤扩充版发布！哈基米从公公一路升官发财直接登基——全新加入 **丞相哈基米（红袍乌纱版）** 与 **陛下哈基米（龙袍玉玺版）**，现在共支持 **5 套零白边高颜值透明皮肤** 随时切换！

### 本版新增
- **新增 2 套古风升官皮肤（共 5 套内置皮肤）**：
  - **丞相哈基米（红袍乌纱版 / `minister`）**：一品仙鹤红袍 + 乌纱帽 + 象牙朝笏，按 `119% × 116%` 与原版/公公头部 1:1 齐平，附带专属「丞相启奏」梗台词。
  - **陛下哈基米（龙袍玉玺版 / `emperor`）**：十二旒冕冠 + 明黄龙袍 + 传国玉玺 + 圣旨，按 `126% × 137%` 让猫耳与其它皮肤齐平、冕冠自然高出且零裁边，附带专属「圣旨到 / 龙颜大悦」梗台词。
- **统一 5 皮肤防裁边排版引擎**：按每套皮肤的帽翅、玉玺、冕冠与呆毛尺寸独立计算 Win32 `setShape`、气泡避让、头顶面板高度和摸头手/眩晕星星位置，回弹、拖动、缩放滑条全零裁切。
- **包含 v0.3.0 全部核心能力**：官方 `agy` CLI 零误差实时直连（0 Token 消耗、自动抓重置与代理）、气泡同屏展示 `官方 5h % + 本周 % · 上下文 %`、任务完成变身公公弹 3D「用戶英明！」立体字与离线 OCR 兜底。

### 安装 / 升级方式（Windows）
1. 下载并完整解压 `Antigravity-Gemini-Pet-v0.3.1.zip`；
2. 确认已安装 Node.js 18+，双击 **`安装挂件.cmd`** 安装/启动；
3. （推荐）在 PowerShell 运行一次 `agy` 完成 Google 授权登录后 `/exit`，点面板右上角 `↻` 即可开启绿色 **`官方实时`** 零误差同步！

---

## English Release Notes
**Antigravity Gemini Pet v0.3.1** expands the wardrobe to **5 switchable chibi skins** — welcoming **Red-Robe Minister Hajimi** and **Imperial Dragon-Robe Emperor Hajimi**!

### What's New
- **2 New Switchable Skins (5 Total)**:
  - **Minister Hajimi (`minister`)**: Crimson court robe, winged official cap, and ivory tablet (`119% × 116%` head-matched) with exclusive Minister meme quotes.
  - **Emperor Hajimi (`emperor`)**: Golden 12-tassel imperial crown, dragon robe, imperial seal, and scroll (`126% × 137%` head-matched with full crown headroom) with exclusive Emperor edict meme quotes.
- **Unified Per-Skin Layout & Win32 `setShape` Engine (`SKIN_LAYOUT`)**: Clean bubble clearance, head-top panel offset, head-pat/dizzy height, and zero-clipping bounce/resize regions across all 5 skins.
- Includes everything from v0.3.0: zero-drift official `agy` CLI live quota sync (`0` tokens consumed, auto system proxy, auto reset rollover), 3-metric comic bubble (`Official 5h % + Weekly % · Context %`), floating 3D `用戶英明！` task-done banner, and offline Windows OCR fallback.

### Quick Install / Upgrade (Windows)
1. Download and extract `Antigravity-Gemini-Pet-v0.3.1.zip`.
2. Ensure Node.js 18+ is installed and double-click **`安装挂件.cmd`**.
3. *(Recommended)* Run `agy` once in PowerShell to sign in via Google OAuth, type `/exit`, and click `↻` in the pet header for zero-drift official live sync.
