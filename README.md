<p align="center">
  <img src="docs/images/mascot_preview.png" width="180" alt="Antigravity Gemini Pet Mascot" />
</p>

<h1 align="center">Antigravity Gemini Pet · Gemini 娘桌面挂件</h1>

<p align="center">
  <strong>简体中文</strong> · <a href="README_EN.md">English</a>
</p>

<p align="center">
  专为 <strong>Google Antigravity</strong> 打造的轻量级 Electron 桌面伴随挂件：实时观测本机 Token 消耗与校准周期额度、任务完成小黄鸭语音提醒、饱满漫画思考气泡、Gemini / 哈基米随机梗互动、待机呼吸与果冻回弹手感，以及跟随 Antigravity 同启同关。
</p>

---

| 标识 | 当前值 |
| --- | --- |
| 项目名称 | `Antigravity-Gemini-Pet` |
| 当前版本 | `v0.1.0` |
| 支持平台 | Windows 10 / 11（已实测 4K 150% 高分屏无穿模） |
| 运行时 | Electron 35（首次安装自动联网下载，不含离线 EXE） |
| 开源协议 | [MIT License](LICENSE) |
| 灵感致谢 | [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) · [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) |

> **边界与隐私先说清楚**：本挂件**不修改、不注入任何 Antigravity 安装文件**，也**不探测或劫持未公开的云端/本地私有接口**；仅以只读方式统计你本机 `~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl` 的真实 Token 记录，并通过官方文档支持的 `~/.gemini/config/hooks.json` 接收任务开始与完成事件。所有配置与外部 API 密钥仅保存在本机 `user-settings.json` 中。

---

## 1. 核心特性

- **实时本机 Token 与模型明细**：低开销增量扫描 Antigravity 本地对话日志，实时展示今日总消耗、输入/缓存/输出拆分、最新一轮消耗，以及今日 / 近 7 天按模型分类明细。
- **5h & 本周额度校准估算**：
  - 因为 Antigravity 暂无公开给外部软件直读 Google 云端订阅剩余百分比的官方接口，挂件提供 **「对照官方 Usage 一键校准」**——填入你在 Antigravity 面板里看到的 `5h 剩余% / 重置倒计时` 与 `本周剩余% / 重置倒计时`，即可自动推算周期窗口并在重置时刻自动归零。
  - 同时预留可选的 **外部 API 钱包余额查询**（兼容 DeepSeek / NewAPI / 自定义 JSON 路径）。
- **4K 高分屏零穿模 + 0px 贴边**：采用全工作区透明画布 + Electron 原生 `window.setShape(rects)` 精确裁剪，彻底规避 Windows 150% DPI 缩放下的窗口膨胀切边；桌面其余区域 100% 穿透，支持左/右/任务栏底部 `0px` 贴边与 `18px` 轻磁吸；拖至屏幕左半边时，人物与漫画气泡自动同步镜像朝右。
- **丝滑手感与互动彩蛋**：
  - **待机呼吸 + 思考加速呼吸**（4 层独立 GPU 合成层，低 CPU 占用）；
  - **按压压扁 → 松手 5 段原地果冻回弹** + 原创 MIT 合成小黄鸭捏捏声（也可自行替换 `assets/` 音频）；
  - **单击人物**：弹出/收起漫画思考气泡（显示实时 5h 额度与重置倒计时，剩余 ≤ 20% 自动橙红预警）；
  - **气泡展开时单击气泡**：抽一句随机 Gemini / 哈基米梗台词（含普通、预警红、深夜限定、SSR 彩虹流光彩蛋，支持设置页自定义语录箱），**再点一次气泡收起**；
  - **连点彩蛋**：连点 3 下触发摸头小手动画 + 撒娇台词；1.4 秒内狂捏 6 下触发晕头转向 `💢💫` + 双连鸭叫暴击吐槽；
  - **悬停点击角落 `≡` 按钮**：在人物头顶正上方展开详情与设置面板。
- **任务完成自动提醒 & 跟随反重力同启同关**：
  - 接入 Antigravity 全局 `PreInvocation` + `Stop` Hook：思考中亮紫灯呼吸（不弹气泡打扰），任务完成/报错自动弹气泡 + 响小黄鸭；即使挂件已关闭，Hook 脚本也会自动兜底响提示音。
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

1. 从 [Releases](../../releases) 下载最新压缩包（或 `git clone` 本仓库）并**完整解压到固定目录**（不要在压缩包内直接双击运行）。
2. 双击目录里的 **`安装挂件.cmd`**。
3. 脚本会自动完成 3 件事：
   - 下载 Electron 桌面运行时到本目录 `node_modules/`；
   - 以安全合并方式（先自动备份 `hooks.json.bak`）向 `%USERPROFILE%\.gemini\config\hooks.json` 注册 `gemini-pet-notify` Hook；
   - 立即启动 Gemini 娘桌面挂件与 Antigravity 跟随守护脚本。
4. 安装完成后，**新开一个 Antigravity 对话或重启一次 Antigravity**，即可让任务完成提示音自动生效。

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
| **单击人物** | 原地 Q 弹回弹 + 小黄鸭音效；展开或收起实时额度气泡 |
| **气泡显示额度时，单击气泡** | 切换为随机 Gemini / 哈基米梗台词（支持自定义语录） |
| **气泡显示台词时，再点气泡** | 收起隐藏气泡 |
| **连续快点 3 下人物** | 触发摸头小手动画 + 专属互动台词 |
| **1.4 秒内狂点 6 下人物** | 触发晕头转向 `💢💫` 动画 + 小黄鸭双连叫暴击台词 |
| **拖拽人物** | 全屏丝滑拖动；靠近左/右/任务栏边缘 `18px` 自动磁吸 `0px` 贴边，跨中线自动左右镜像 |
| **悬停点击角落 `≡` 按钮** | 在人物头顶展开/收起「概览 / 模型明细 / 设置」面板 |
| **右下角系统托盘图标** | 置顶显示、开关面板、试听音效、重置右下角、退出挂件 |

---

## 5. 如何校准官方 Usage 额度

1. 悬停人物点击角落 `≡` 打开头顶面板，切到 **设置** 标签。
2. 查看 Antigravity 左下角官方 `Usage` 弹窗中当前的 `5h limit` 与 `Weekly limit` 剩余百分比和重置时间。
3. 填入面板中的 **「对照官方 Usage 一键校准」**（例如 5h 剩 `58`、重置 `2.4` 小时；本周剩 `90`、重置 `6.5` 天），点击 **一键同步校准官方刻度 ✦** 即可立即对齐并自动倒计时重置。

---

## 6. 自定义音效与头像

- **自定义头像**：直接替换 `assets/gemini_pet.png`（建议 `512×512` 透明底 PNG，左右居中、底部 0 留白），重启挂件生效。
- **自定义音效**：本公开仓库附带 4 个 100% 原创 MIT 合成的 `.wav` 音效（`duck_press.wav` / `duck_release.wav` / `chime_press.wav` / `chime_release.wav`）。你可以用任意喜欢的 `.wav` 同名替换它们。
- **自定义语录**：在设置页的 **自定义语录箱** 里输入任意台词（一行一句），点击保存即可混入抽梗池。

---

## 7. 隐私、安全与许可边界

- **本地优先、零遥测**：除用户主动开启的「外部 API 余额查询」与首次安装下载 Electron 外，挂件不发起任何外部网络请求。
- **配置文件隔离**：个人配置 `user-settings.json` 已加入 `.gitignore`，不会随源码打包或泄露。
- 详见 [PROVENANCE.md](PROVENANCE.md)、[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [SECURITY.md](SECURITY.md)。

---

## 8. 致谢

- 整体桌面伴随挂件灵感、交互体验与 Windows `setShape` 透明工具窗口防遮挡思路深受 [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) 与 [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) 启发，特此致谢！
- 欢迎通过 [Issues](../../issues) 反馈 Bug 或提交更多有趣的 Gemini 梗与交互建议。
