<p align="center">
  <img src="docs/images/skins_showcase.png" width="840" alt="Antigravity Gemini Pet — Classic, Prism 1:1, and Eunuch 3D Banner Skins" />
</p>

<h1 align="center">Antigravity Gemini Pet · Gemini 娘桌面挂件</h1>

<p align="center">
  <strong>简体中文</strong> · <a href="README_EN.md">English</a>
</p>

<p align="center">
  专为 <strong>Google Antigravity</strong> 打造的轻量级 Electron 桌面伴随挂件：内置<strong>三套高颜值桌宠皮肤</strong>、<strong>任务完成变身公公弹出 3D「用戶英明！」立体字</strong>、<strong>离线 Windows OCR 秒同步官方 Usage 额度</strong>、<strong>当前上下文剩余实时进度条</strong>、小黄鸭捏捏音效、漫画思考气泡与 Gemini / 哈基米随机梗互动，并支持跟随 Antigravity 同启同关。
</p>

---

| 标识 | 当前值 |
| --- | --- |
| 项目名称 | `Antigravity-Gemini-Pet` |
| 当前版本 | `v0.2.0` |
| 支持平台 | Windows 10 / 11（已实测 4K 150% 高分屏零穿模） |
| 运行时 | Electron 35（首次安装自动联网下载，不含离线 EXE） |
| 开源协议 | [MIT License](LICENSE) |
| 灵感致谢 | [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) · [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) |

> **边界与隐私先说清楚**：本挂件**不修改、不注入任何 Antigravity 安装文件**，也**不探测或劫持未公开的云端/本地私有接口**；仅以只读方式统计你本机 `~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl` 的真实 Token 记录，通过官方文档支持的 `~/.gemini/config/hooks.json` 接收任务开始与完成事件，并使用 Windows 系统自带的**纯离线 OCR**（`Windows.Media.Ocr`）按你主动触发来读取屏幕上的 Usage 数值（截图不落盘、不上传云端）。所有配置与外部 API 密钥仅保存在本机 `user-settings.json` 中。

---

## 1. 核心特性

- **三套桌宠皮肤随时切换 + 任务完成 3D「用戶英明！」变身彩蛋**：
  - 内置 **原版星猫娘（`classic`）**、**炫彩哈基米趴桌 1:1 版（`prism`）** 与 **公公哈基米（`eunuch`）** 三套零白边透明立绘，按头部比例 1:1 对齐（切换皮肤不忽大忽小，高分屏零裁边）。
  - 开启 **「任务完成变身公公弹『用户英明！』立体字」** 后，每当 Antigravity 完成一轮回复，桌宠自动变身公公哈基米，头顶弹出**原图同款 3D 弧形立体字「用戶英明！」+ 浮空立体副标**（随机轮换「活干完啦，请主子验收！」「奴才已经办妥啦！」「任务跑完啦，快来看喵！」，无气泡遮挡，拖到屏幕左侧时文字自动保持正向不镜像），约 7.4 秒后自动变回原皮肤，也可点击提前收起。
- **离线 OCR 识屏一键同步官方 Usage + Gemini 算力加权追踪**：
  - 因为 Antigravity 暂无公开给外部软件直读 Google 云端订阅剩余百分比的接口，挂件内置 **3 种官方刻度对齐方式**：
    1. **全局快捷键 `Ctrl+Shift+U`（最爽）**：鼠标悬停打开 Antigravity 左下角 `Usage` 弹窗时直接按 `Ctrl+Shift+U`，不关闭弹窗即刻完成离线识别并锚定刻度；
    2. **3 秒延迟识屏同步 / 剪贴板粘贴同步**：点击面板顶部 `⌖` 按钮或设置页按钮，或在设置页直接 `Ctrl+V` 粘贴 Usage 截图即可同步；
    3. **手动输入校准**：也可手动填入 `5h / 本周` 剩余百分比与重置倒计时。
  - 兼容 Antigravity 最新 **中文界面（`剩余 XX%`）与英文界面**，内置多语言回退避免数字误识别；锚定官方刻度后结合本地日志按 **Gemini 池算力加权**持续推算剩余额度，并在重置时间点自动归零。
- **实时本机 Token、模型明细与「当前上下文剩余」监控**：
  - 低开销增量扫描 Antigravity 本地对话日志，实时展示今日总消耗、输入/缓存/输出拆分、最近一轮消耗，以及今日 / 近 7 天按模型分类明细。
  - 概览面板新增 **「当前上下文剩余」实时进度条**（按活跃模型自动映射上下文窗口上限，也支持在设置页自定义上限），当会话占用 `≥ 80%` 时自动橙红预警并提示 `/compact`。
  - 预留可选的 **外部 API 钱包余额查询**（兼容 DeepSeek / NewAPI / 自定义 JSON 路径）。
- **4K 高分屏零穿模 + 0px 贴边**：
  - 全工作区透明画布 + Electron 原生 `window.setShape(rects)` 精确裁剪，彻底规避 Windows 150% DPI 缩放下的窗口膨胀切边与幽灵白条；桌面其余区域 100% 穿透，支持左/右/任务栏底部 `0px` 贴边与 `18px` 轻磁吸；拖至屏幕左半边时，人物与漫画气泡自动同步镜像朝右。
- **丝滑手感与 Gemini / 哈基米互动彩蛋**：
  - **待机呼吸 + 思考加速呼吸**（4 层独立 GPU 合成层，低 CPU 占用）；
  - **按压压扁 → 松手 5 段原地果冻回弹** + 原创 MIT 合成小黄鸭捏捏声（支持自行替换 `assets/` 音频）；
  - **单击人物**：弹出/收起漫画思考气泡（显示实时 5h 额度与重置倒计时，剩余 `≤ 20%` 自动橙红预警）；
  - **气泡展开时单击气泡**：抽一句随机 Gemini / 哈基米 / 公公梗台词（含普通、预警红、深夜限定、SSR 彩虹流光彩蛋，支持设置页自定义语录箱），**再点一次气泡收起**；
  - **连点彩蛋**：连点 3 下触发摸头小手动画 + 撒娇台词；1.4 秒内狂捏 6 下触发晕头转向 `💢💫` + 双连鸭叫暴击吐槽；
  - **悬停点击角落 `≡` 按钮**：在人物头顶正上方展开「概览 / 模型明细 / 设置」面板（拖动人物大小滑条实时零闪烁预览）。
- **任务完成自动提醒 & 跟随 Antigravity 同启同关**：
  - 接入 Antigravity 全局 `PreInvocation` + `Stop` Hook：思考中亮紫灯加速呼吸（不弹气泡打扰），任务完成/报错自动响小黄鸭并触发变身/提醒；即使挂件已关闭，Hook 脚本也会自动兜底响提示音。
  - 开启 **「跟随 Antigravity 同启同关」** 后，通过极轻量静默守护脚本 [antigravity-watcher.vbs](antigravity-watcher.vbs) 实现打开 Antigravity 自动拉起、关闭 Antigravity 自动退出（且尊重手动退出，不会在本轮会话期间反复弹回）。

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

1. 从 [Releases](../../releases) 下载最新压缩包 `Antigravity-Gemini-Pet-v0.2.0.zip`（或 `git clone` 本仓库）并**完整解压到固定目录**（不要在压缩包内直接双击运行）。
2. 双击目录里的 **`安装挂件.cmd`**。
3. 脚本会自动完成 3 件事：
   - 下载 Electron 桌面运行时到本目录 `node_modules/`；
   - 以安全合并方式（先自动备份 `hooks.json.bak`）向 `%USERPROFILE%\.gemini\config\hooks.json` 注册 `gemini-pet-notify` Hook；
   - 立即启动 Gemini 娘桌面挂件与 Antigravity 跟随守护脚本。
4. 安装完成后，**新开一个 Antigravity 对话或重启一次 Antigravity**，即可让任务完成提示音与公公变身彩蛋自动生效。

### 日常管理脚本

| 脚本 | 作用 |
| --- | --- |
| `安装挂件.cmd` | 首次一键安装 Electron 运行时、注册全局 Hook 并启动挂件 |
| `启动Gemini挂件.cmd` | 手动启动挂件（若尚未安装 Electron 会自动引导安装） |
| `停止Gemini挂件.cmd` | 仅停止当前运行的 Gemini 娘挂件进程 |
| `卸载挂件.cmd` | 停止挂件与守护进程，干净移除 `hooks.json` 中的条目及 Windows 启动项（不影响其他 Hook） |

---

## 4. 界面与交互速查

| 操作 | 效果 |
| --- | --- |
| **单击人物** | 原地 Q 弹回弹 + 小黄鸭音效；展开/收起实时额度气泡（若正显示 3D「用戶英明！」立体字则一键收起并变回原皮肤） |
| **气泡显示额度时，单击气泡** | 切换为随机 Gemini / 哈基米 / 公公梗台词（支持自定义语录） |
| **气泡显示台词时，再点气泡** | 收起隐藏气泡 |
| **点击浮空 3D「用戶英明！」立体字** | 提前收起立体字并变回基础皮肤 |
| **连续快点 3 下人物** | 触发摸头小手动画 + 专属互动台词 |
| **1.4 秒内狂点 6 下人物** | 触发晕头转向 `💢💫` 动画 + 小黄鸭双连叫暴击台词 |
| **拖拽人物** | 全屏 120fps 丝滑拖动；靠近左/右/任务栏边缘 `18px` 自动磁吸 `0px` 贴边，跨中线自动左右镜像 |
| **悬停点击角落 `≡` 按钮** | 在人物头顶展开/收起「概览 / 模型明细 / 设置」面板 |
| **全局快捷键 `Ctrl+Shift+U`** | 悬停打开 Antigravity 左下角官方 `Usage` 弹窗时，一键离线 OCR 秒同步官方剩余额度 |
| **设置页按 `Ctrl+V`** | 直接读取剪贴板中的 Usage 截图并完成离线 OCR 校准 |
| **右下角系统托盘图标** | 置顶显示、开关面板、试听音效、重置右下角、退出挂件 |

---

## 5. 如何校准官方 Usage 额度

- **方式 A（推荐，最省事）**：把鼠标移到 Antigravity 左下角打开官方 `Usage` 弹窗，不要点别处，直接按 **`Ctrl+Shift+U`**，听到小黄鸭叫一声就同步完成了。
- **方式 B（点按钮 / 粘截图）**：悬停人物点击 `≡` 打开面板，点右上角 `⌖`（3 秒内点开 Usage 弹窗），或在「设置」页直接按 **`Ctrl+V`** 粘贴刚截的 Usage 图。
- **方式 C（手动输入）**：在「设置」页的「对照官方 Usage 一键校准」里填入 `5h 剩余% / 重置(小时)` 和 `本周剩余% / 重置(天)`，点击 **一键同步校准官方刻度 ✦** 即可。

---

## 6. 自定义皮肤、音效与语录

- **切换 / 替换皮肤**：设置页可随时切换 3 套内置皮肤；也可以直接替换 `assets/` 下的同名透明 PNG（`gemini_pet.png` / `gemini_pet_prism.png` / `gemini_pet_eunuch.png` / `banner_yonghu_yingming.png`），重启挂件生效。
- **自定义音效**：本公开仓库附带 4 个 100% 原创 MIT 合成的 `.wav` 音效（`duck_press.wav` / `duck_release.wav` / `chime_press.wav` / `chime_release.wav`），你可以用任意喜欢的 `.wav` 同名替换它们。
- **自定义语录**：在设置页的 **自定义语录箱** 里输入任意台词（一行一句），点击保存即可混入气泡抽梗池。

---

## 7. 隐私、安全与许可边界

- **本地优先、零遥测**：除用户主动开启的「外部 API 余额查询」与首次安装下载 Electron 外，挂件不发起任何外部网络请求；OCR 识屏完全调用 Windows 本机 `Windows.Media.Ocr` 离线完成。
- **配置文件隔离**：个人配置 `user-settings.json` 与 `node_modules/` 均已加入 `.gitignore`，不会随源码打包或泄露。
- 详见 [PROVENANCE.md](PROVENANCE.md)、[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [SECURITY.md](SECURITY.md)。

---

## 8. 致谢

- 整体桌面伴随挂件灵感、交互体验与 Windows `setShape` 透明工具窗口防遮挡思路深受 [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) 与 [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) 启发，特此致谢！
- 欢迎通过 [Issues](../../issues) 反馈 Bug 或提交更多有趣的 Gemini 梗与皮肤创意。
