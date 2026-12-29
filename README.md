<p align="center">
  <img src="docs/images/skins_showcase.png" width="900" alt="Antigravity Gemini Pet — Classic, Prism 1:1, Eunuch 3D Banner, Minister, and Emperor Skins" />
</p>

<h1 align="center">Antigravity Gemini Pet · Gemini 娘桌面挂件</h1>

<p align="center">
  <strong>简体中文</strong> · <a href="README_EN.md">English</a>
</p>

<p align="center">
  专为 <strong>Google Antigravity</strong> 打造的轻量级 Electron 桌面伴随挂件：支持<strong>官方 <code>agy</code> CLI 零误差实时直连云端额度（0 Token 消耗、免手动校准）</strong>、<strong>气泡同屏展示官方 5h / 本周剩余与当前上下文剩余</strong>、<strong>五套高颜值桌宠皮肤（星猫娘 / 炫彩 / 公公 / 丞相 / 陛下）</strong>、<strong>任务完成变身公公弹出 3D「用戶英明！」立体字</strong>、离线 Windows OCR 兜底识屏、小黄鸭捏捏音效与随机梗互动，并支持跟随 Antigravity 同启同关。
</p>

---

| 标识 | 当前值 |
| --- | --- |
| 项目名称 | `Antigravity-Gemini-Pet` |
| 当前版本 | `v0.3.2` |
| 支持平台 | Windows 10 / 11（已实测 4K 150% 高分屏零穿模） |
| 运行时 | Electron 35（首次安装自动联网下载，不含离线 EXE） |
| 开源协议 | [MIT License](LICENSE) |
| 灵感致谢 | [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) · [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) |

> **边界与隐私先说清楚**：本挂件**不修改、不注入任何 Antigravity 安装文件**，也**不探测或劫持未公开的云端/本地私有接口**；官方实时额度直接调用 Google 官方公开命令 `agy -p "/usage" --output-format json`（实测 `num_turns: 0 / total_tokens: 0`，不消耗模型对话额度），本地 Token 与上下文明细仅以只读方式统计 `~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl`，任务事件通过官方 `~/.gemini/config/hooks.json` 接收，兜底 OCR 使用 Windows 自带纯离线 `Windows.Media.Ocr`（不落盘、不上传云端）。所有配置与外部 API 密钥仅保存在本机 `user-settings.json` 中。

---

## 1. 核心特性

- **官方 `agy` CLI 零误差实时直连（告别估算飘移与反复校准）**：
  - 本机只要登录过一次官方 Antigravity CLI（`agy`），挂件即可通过 `agy -p "/usage" --output-format json` **直读 Google 官方云端真实 5h / 本周剩余百分比与精确到秒的重置时间**（**0 Token 消耗、不产生多余会话**），概览条显示绿色 **`官方实时`** 标签。
  - **全自动同步时机**：开机自动拉取、**每轮 Antigravity 任务完成（Stop Hook）后 1.2 秒**自动拉取最新扣减值、每 **90 秒**静默刷新、**倒计时归零瞬间**自动拉取重置后的 `100%`。
  - **自动适配系统代理 & 优雅降级**：自动读取 Windows 系统代理（Clash / v2rayN 等均开箱即用），遇瞬时代理波动自动静默重试；同时在概览面板附带展示 **Claude / GPT 池**实时剩余状态。未登录 `agy` 的电脑会自动平滑回退到 **离线 Windows OCR（`Ctrl+Shift+U` / 剪贴板 `Ctrl+V`）** 与 **手动校准** 模式。
- **漫画气泡一眼看全 3 个 100% 真实指标**：
  - 单击桌宠弹出的漫画思考气泡同屏展示：**官方实时 5h 剩余 %（大字）** + **`本周 XX% · 上下文 XX%`（小字）** + **官方精确重置倒计时**。
  - 5h 剩余 `≤ 20%` 自动橙红预警；当前会话上下文占用 `≥ 80%` 时，小字自动变橙红加 `⚠` 并在气泡标题提醒 `/compact`。
- **五套桌宠皮肤 + 9 套零位移面部表情差分 + 「哈基米升官模式」**：
  - 内置 **原版星猫娘（`classic`）**、**炫彩哈基米趴桌 1:1 版（`prism`）**、**公公哈基米（`eunuch`）**、**丞相哈基米·红袍乌纱版（`minister`）** 与 **陛下哈基米·龙袍玉玺版（`emperor`）** 五套零白边透明立绘，按头部比例 1:1 齐平，并为公公 / 丞相 / 陛下配齐 **9 套 0 像素位移面部表情差分**（`眯眼害羞笑 ⌒ω⌒` / `炸毛鼓脸 へ` / `闭眼打瞌睡 ◡o◡`，GPU 预解码 0ms 无痕切换，帽子/冕冠/衣袍纹丝不动）。
  - 开启 **「哈基米升官模式」** 后：思考干重活自动切 **丞相哈基米** 并在乌纱帽上方浮现朱砂鎏金 3D 弧形立体字（随机轮换 `容臣细思…` / `正在拟旨…` / `微臣参详中…`）；5h 额度 `≥ 85%` 自动登基 **陛下哈基米**；任务完成瞬间切 **公公哈基米 + 3D「用戶英明！」+ 浮空立体副标**（不镜像反转，约 7.4 秒自动变回，点击可提前收起）；点停止/取消任务也会 0 秒干净切回待机。
  - 新增 **「完成提醒阈值」**（`0秒 / 10秒 / 20秒 / 30秒`），选长任务模式后短问答安静不打扰，大活跑完才响鸭叫与变身。
- **实时本机 Token、模型明细与外部 API 钱包余额**：
  - 低开销增量扫描 Antigravity 本地对话日志，实时展示今日总消耗、输入/缓存/输出拆分、最近一轮消耗、当前上下文进度条，以及今日 / 近 7 天按模型分类明细。
  - 预留可选的 **外部 API 钱包余额查询**（如 DeepSeek 官方余额接口 `https://api.deepseek.com/user/balance` / NewAPI / 自定义 JSON 字段路径）。
- **4K 高分屏零穿模 + 活人感物理互动与情境微演出**：
  - 全工作区透明画布 + Electron 原生 `window.setShape(rects)` 精确裁剪，彻底规避 Windows 150% DPI 缩放膨胀切边与幽灵白条；支持左/右/任务栏 `0px` 贴边与 `18px` 轻磁吸，跨屏幕中线自动镜像。
  - **拎后颈惯性甩动 + 落地「啪叽」回弹**：拖拽时按速度产生自然摆动与空中钟摆回正阻尼（并露出鼓脸表情），松手瞬间回正大回弹；小黄鸭音效带随机微变调且连续狂捏逐步拔高。
  - **真·摸头撸猫 + 像素级分区触摸**：鼠标在头顶猫耳处左右轻轻蹭动即可持续触发实时跟随的撸猫小手 + 眯眼害羞笑；戳中 **传国玉玺 / 圣旨 / 拂尘 / 象牙朝笏 / 尾巴 / 小猫爪** 各自触发对应护宝台词与炸毛小跳。
  - **右键迷你菜单 & 情境生命感**：右键桌宠可随时 **🐟 投喂星辰小鱼干**（掉落嚼嚼动画 + 撒花）、**🎭 切换表情看看**、抽随机梗或秒刷官方额度；挂机 15 分钟自动闭眼打瞌睡冒 `Zzz`（鼠标一碰惊醒），思考超 30 秒冒过热蒸汽 `💨⚡`，报错发抖冒冷汗 `💦`，官方额度满血重置 `100%` 自动撒花庆祝。
- **任务完成自动提醒 & 跟随 Antigravity 同启同关**：
  - 接入 Antigravity 全局 `PreInvocation` + `Stop` Hook：思考中亮紫灯加速呼吸（不弹气泡打扰），任务完成/报错自动响小黄鸭并触发变身与最新额度同步；即使挂件已关闭，Hook 脚本也会自动兜底响提示音。
  - 开启 **「跟随 Antigravity 同启同关」** 后，通过极轻量静默守护脚本 [antigravity-watcher.vbs](antigravity-watcher.vbs) 实现打开 Antigravity 自动拉起、关闭自动退出（且尊重手动退出）。

---

## 2. 安装前准备

- 已安装 **Windows 10 / 11** 与 **Google Antigravity** 桌面端。
- 已安装 **Node.js 18 或更新版本**（自带 `npm`）。打开 PowerShell 检查：

```powershell
node --version
npm --version
```

- 首次安装需联网下载 Electron 运行时（安装脚本默认配置了国内友好的 `npmmirror` 镜像加速，无需手动配置代理）。

---

## 3. Windows 一键安装与使用

1. 从 [Releases](../../releases) 下载最新压缩包 `Antigravity-Gemini-Pet-v0.3.2.zip`（或 `git clone` 本仓库）并**完整解压到固定目录**（不要在压缩包内直接双击运行）。
2. 双击目录里的 **`安装挂件.cmd`**。
3. 脚本会自动完成 3 件事：
   - 下载 Electron 桌面运行时到本目录 `node_modules/`；
   - 以安全合并方式（先自动备份 `hooks.json.bak`）向 `%USERPROFILE%\.gemini\config\hooks.json` 注册 `gemini-pet-notify` Hook；
   - 立即启动 Gemini 娘桌面挂件与 Antigravity 跟随守护脚本。
4. 安装完成后，**新开一个 Antigravity 对话或重启一次 Antigravity**，即可让任务完成提示音、公公变身与自动同步生效。

### 日常管理脚本

| 脚本 | 作用 |
| --- | --- |
| `安装挂件.cmd` | 首次一键安装 Electron 运行时、注册全局 Hook 并启动挂件 |
| `启动Gemini挂件.cmd` | 手动启动挂件（若尚未安装 Electron 会自动引导安装） |
| `停止Gemini挂件.cmd` | 仅停止当前运行的 Gemini 娘挂件进程 |
| `卸载挂件.cmd` | 停止挂件与守护进程，干净移除 `hooks.json` 中的条目及 Windows 启动项（不影响其他 Hook） |

---

## 4. 开启「官方实时零误差同步」（推荐，仅需 20 秒）

如果你电脑已安装 Antigravity CLI（`agy`，通常随 Antigravity 自带在 `%LOCALAPPDATA%\agy\bin\agy.exe`），只需授权登录一次即可**永久免校准、100% 与官方同步**：

1. 打开 PowerShell，运行：
   ```powershell
   agy
   ```
2. 按回车选 `1. Google OAuth`，用你 Antigravity 用的同一个 Google 账号完成网页授权（如果网页给出授权码，复制粘贴回 PowerShell 回车即可）。
3. 登进去后输入 `/exit` 退出，然后在挂件头顶面板点右上角 **`↻`**（或设置页 **`⚡ 官方 CLI 直连刷新`**），概览条出现绿色 **`官方实时`** 标签即代表接通！

### 兜底校准方式（未安装/未登录 `agy` 时也照样能用）
- **全局快捷键离线 OCR**：鼠标悬停打开 Antigravity 左下角 `Usage` 弹窗，直接按 **`Ctrl+Shift+U`** 秒同步（不关弹窗、纯离线识别，兼容中英文界面）。
- **剪贴板贴图 / 3 秒识屏**：点面板右上角 `⌖` 或在「设置」页直接按 **`Ctrl+V`** 粘贴 Usage 截图。
- **手动输入校准**：在「设置」页手动填入 `5h / 本周` 剩余百分比与重置时间并点击 **一键同步校准官方刻度 ✦**。

---

## 5. 界面与交互速查

| 操作 | 效果 |
| --- | --- |
| **单击人物脸部** | 原地 Q 弹回弹 + 随机变调小黄鸭音效；展开/收起漫画气泡（显示官方 5h % + `本周 XX% · 上下文 XX%` + 重置倒计时；若正显示 3D「用戶英明！」立体字则一键收起并变回原皮肤） |
| **单击道具 / 尾巴区** | 按每套皮肤精准坐标命中 **玉玺 / 圣旨 / 拂尘 / 朝笏 / 尾巴 / 小猫爪**，触发炸毛小跳、鼓脸表情与专属护宝台词 |
| **鼠标在头顶左右蹭动** | **真·持续撸猫**：小手实时跟随鼠标搓猫耳 + 切眯眼害羞笑 + 冒爱心与撒娇台词 |
| **鼠标右键点击人物** | 打开迷你快捷菜单：**🐟 投喂星辰小鱼干**、**🎭 切换表情看看**、抽随机梗、刷新官方额度、展开面板 |
| **气泡显示额度时，单击气泡** | 切换为随机 Gemini / 哈基米 / 升官梗台词（支持自定义语录） |
| **气泡显示台词时，再点气泡** | 收起隐藏气泡 |
| **点击浮空 3D 立体字** | 收起「用戶英明！」或临时收起丞相思考立体字 |
| **连续快点 3 下 / 6 下人物** | 3 连摸头眯眼笑；1.4 秒内 6 连捏触发拔高音调双连鸭叫 + 晕头转向 `💢💫` 鼓脸暴击 |
| **拖拽人物** | 拎后颈惯性甩动 + 空中阻尼回正 + 落地「啪叽」回弹；`18px` 自动磁吸 `0px` 贴边，跨中线自动镜像 |
| **悬停点击角落 `≡` 按钮** | 在人物头顶展开/收起「概览 / 模型明细 / 设置」面板 |
| **面板右上角 `↻` 按钮** | 立即触发官方 `agy` CLI 实时同步 + 刷新本机 Token 与外部余额 |
| **全局快捷键 `Ctrl+Shift+U`** | 离线 Windows OCR 识屏同步官方 Usage（兜底方式） |
| **右下角系统托盘图标** | 置顶显示、开关面板、官方 CLI 同步、识屏同步、试听音效、重置右下角、退出挂件 |

---

## 6. 自定义皮肤、音效与语录

- **切换 / 替换皮肤**：设置页可随时切换 5 套内置皮肤；也可以直接替换 `assets/` 下的同名透明 PNG（`gemini_pet.png` / `gemini_pet_prism.png` / `gemini_pet_eunuch.png` / `gemini_pet_minister.png` / `gemini_pet_emperor.png` / `banner_yonghu_yingming.png`），重启挂件生效。
- **自定义音效**：本公开仓库附带 4 个 100% 原创 MIT 合成的 `.wav` 音效（`duck_press.wav` / `duck_release.wav` / `chime_press.wav` / `chime_release.wav`），你可以用任意喜欢的 `.wav` 同名替换它们。
- **自定义语录**：在设置页的 **自定义语录箱** 里输入任意台词（一行一句），点击保存即可混入气泡抽梗池。

---

## 7. 隐私、安全与许可边界

- **本地优先、零遥测**：除官方 `agy` CLI 向 Google 查询你本人的账号额度、用户主动开启的「外部 API 余额查询」与首次安装下载 Electron 外，挂件不发起任何外部网络请求；OCR 识屏完全调用 Windows 本机 `Windows.Media.Ocr` 离线完成。
- **配置文件隔离**：个人配置 `user-settings.json` 与 `node_modules/` 均已加入 `.gitignore`，不会随源码打包或泄露。
- 详见 [PROVENANCE.md](PROVENANCE.md)、[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [SECURITY.md](SECURITY.md)。

---

## 8. 致谢

- 整体桌面伴随挂件灵感、交互体验与 Windows `setShape` 透明工具窗口防遮挡思路深受 [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) 与 [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) 启发，特此致谢！
- 欢迎通过 [Issues](../../issues) 反馈 Bug 或提交更多有趣的 Gemini 梗与皮肤创意。
