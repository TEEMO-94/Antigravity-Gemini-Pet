# Antigravity Gemini Pet v0.3.2

## 中文说明
**Antigravity Gemini Pet v0.3.2** 互动与演出大升级发布！全面接入 **9 套零位移面部表情差分**、**哈基米升官自动换装 + 丞相 3D 思考立体字**、**物理甩动 + 真·摸头撸猫 + 精准分区触摸 + 投喂小鱼干**，并彻底修复手动点停止任务时形象卡在思考中的问题。

### 本版亮点
- **公公 / 丞相 / 陛下 9 套零位移面部表情差分**：
  - 每套古风皮肤均新增 **眯眼害羞笑 (`⌒ω⌒`)**、**炸毛鼓脸生气 (`へ`)**、**闭眼打瞌睡 (`◡o◡`)** 三种差分，面部五官精准无痕融合，**帽子、十二旒冕冠、玉玺、衣袍 0 像素位移**，GPU 预解码 0ms 瞬切。
  - 右键桌宠点击 **「🎭 切换表情看看」** 即可随时轮流预览，各类互动也会自动切换对应表情。
- **哈基米升官模式 + 丞相 3D 思考立体字**：
  - 设置页开启 **「哈基米升官模式」** 后：思考中自动换 **丞相哈基米**，乌纱帽上方浮现朱砂鎏金 3D 弧形立体字（每轮随机轮换 **`容臣细思…` / `正在拟旨…` / `微臣参详中…`**）；5h 额度 `≥ 85%` 自动登基 **陛下哈基米**；任务完成无缝切换 **公公哈基米 + 3D「用戶英明！」**。
  - 新增 **完成提醒阈值（`0秒 / 10秒 / 20秒 / 30秒`）**，短对话安静不打扰，长任务跑完再提醒。
- **活人感物理互动全家桶**：
  - **拎后颈惯性甩动 + 空中阻尼回正 + 落地「啪叽」回弹**；小黄鸭支持随机变调与连捏越捏越急；
  - **真·悬停摸头撸猫**（鼠标在猫耳处左右轻蹭即持续撸猫 + 眯眼笑）+ **像素级精准分区触摸**（戳中玉玺 / 圣旨 / 拂尘 / 朝笏 / 尾巴 / 小猫爪各自触发专属护宝反应）；
  - **右键迷你菜单**：支持 **🐟 投喂星辰小鱼干**（掉落嚼嚼动画 + 撒花）、切换表情、抽梗、秒刷官方额度；
  - **挂机微演出**：15 分钟闲置自动闭眼打瞌睡冒 `Zzz`（鼠标一碰惊醒），思考超 30 秒冒蒸汽 `💨⚡`，报错发抖冒冷汗 `💦`，官方额度满血重置 `100%` 撒花庆祝。
- **稳定性与状态机修复**：
  - 修复点击 Antigravity 停止/取消（`USER_CANCELED`）后形象卡在「思考中 / 丞相」的问题，现在 0 秒收起立体字并恢复待机状态；同步修补短间隔防抖漏事件、报错红灯不消与手动切换皮肤被覆盖等问题。

### 安装 / 升级方式（Windows）
1. 下载并完整解压 `Antigravity-Gemini-Pet-v0.3.2.zip`；
2. 确认已安装 Node.js 18+，双击 **`安装挂件.cmd`** 安装/更新并启动；
3. （推荐）在 PowerShell 运行一次 `agy` 完成 Google 授权登录后 `/exit`，点面板右上角 `↻` 即可开启绿色 **`官方实时`** 零误差同步！

---

## English Release Notes
**Antigravity Gemini Pet v0.3.2** brings the mascot to life with **9 zero-shift facial expression sprites**, **Auto-Promotion Mode with rotating 3D Minister thinking banners**, **tactile drag physics, hover head-rubbing, pixel-exact prop hitboxes, and star-fish treat feeding**, plus a complete lifecycle fix for user-canceled turns!

### Highlights
- **9 Zero-Shift Facial Expression Sprites**: Adds `happy` (`⌒ω⌒` blush smile), `angry` (`へ` tsundere pout), and `sleepy` (`◡o◡` dozing face) for **Eunuch**, **Minister**, and **Emperor** skins — 0px shift on crowns/hats/robes and GPU-predecoded for instant 0ms swaps.
- **Auto-Promotion Mode & Rotating 3D Minister Thinking Banner**: Automatically switches to **Minister** (floating cinnabar-gold 3D arched `容臣细思…` / `正在拟旨…` / `微臣参详中…`) while thinking, **Emperor** when 5h quota `≥ 85%`, and **Eunuch + 3D `用戶英明！`** when done. Also adds a configurable **Long-Task Alert Threshold (`0s / 10s / 20s / 30s`)**.
- **Living Interactive Physics & Ambient Micro-FX**:
  - Velocity-driven drag inertia swing + mid-air pendulum damping + landing bounce; pitch-jittered & rapid-escalating rubber-ducky squeaks;
  - Hover head-rub with live cursor-tracking patting hand + pixel-exact per-skin prop hitboxes (Seal / Scroll / Whisk / Tablet / Tail / Paws);
  - Right-click mini menu with **🐟 Star-Fish Treat Feeding** & **🎭 Expression Preview**;
  - 15m idle sleep (`Zzz` + sleepy face), ≥30s thinking overheat steam (`💨⚡`), error cold-sweat shiver (`💦`), and 100% quota reset confetti (`🎉`).
- **Cancel & State Recovery Fixes**: Clicking Stop/Cancel (`USER_CANCELED`) in Antigravity now immediately dismisses the thinking banner and restores idle skin/state cleanly, alongside duplicate-hook dedupe and stale-state auto-recovery.

### Quick Install / Upgrade (Windows)
1. Download and extract `Antigravity-Gemini-Pet-v0.3.2.zip`.
2. Ensure Node.js 18+ is installed and double-click **`安装挂件.cmd`**.
3. *(Recommended)* Run `agy` once in PowerShell to sign in via Google OAuth, type `/exit`, and click `↻` in the pet header for zero-drift official live sync.
