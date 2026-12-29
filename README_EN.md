<p align="center">
  <img src="docs/images/skins_showcase.png" width="900" alt="Antigravity Gemini Pet — Classic, Prism 1:1, Eunuch 3D Banner, Minister, and Emperor Skins" />
</p>

<h1 align="center">Antigravity Gemini Pet</h1>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p align="center">
  A lightweight Electron floating desktop companion pet built for <strong>Google Antigravity</strong> — featuring <strong>zero-drift live cloud quota sync via the official <code>agy</code> CLI (0 tokens consumed)</strong>, a <strong>comic thought bubble combining official 5h / Weekly limits + live active-session Context Remaining</strong>, <strong>5 switchable chibi skins (Classic, Prism, Eunuch, Minister, Emperor)</strong>, a <strong>task-done Eunuch transformation with floating 3D arched comic lettering</strong>, offline Windows OCR fallback, rubber-ducky audio, and automatic start/exit alongside Antigravity.
</p>

---

| Field | Value |
| --- | --- |
| Project Name | `Antigravity-Gemini-Pet` |
| Version | `v0.3.2` |
| Platform | Windows 10 / 11 (verified on 4K 150% DPI scaling with zero clipping) |
| Runtime | Electron 35 (downloaded on first install; no bundled offline EXE) |
| License | [MIT License](LICENSE) |
| Inspiration | [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) · [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) |

> **Scope & Privacy Notice**: This widget **never modifies or injects into Antigravity binaries**, and **never probes undocumented private RPC endpoints**. Official live quota sync runs Google's documented `agy -p "/usage" --output-format json` command (`num_turns: 0`, `total_tokens: 0`, no LLM quota spent). Local token & context metrics are read-only from `~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl`, task events arrive via `~/.gemini/config/hooks.json`, and fallback OCR uses Windows' built-in 100% offline `Windows.Media.Ocr` (never uploaded). All settings and optional external API keys stay local in `user-settings.json`.

---

## 1. Key Features

- **Official `agy` CLI Zero-Drift Live Quota Sync (No More Manual Calibration)**:
  - Once you sign in to the official Antigravity CLI (`agy`) one time, the widget queries `agy -p "/usage" --output-format json` to display **100% exact official Google cloud 5h & Weekly remaining percentages and exact reset timestamps** with **zero LLM token consumption** and a green **`Official Live`** (`官方实时`) badge.
  - **Automatic Sync Triggers**: Runs on startup, **1.2s after every Antigravity Stop hook** (capturing exact post-turn deductions automatically), every **90s** in the background, and **immediately when a reset timer crosses zero**.
  - **Auto System Proxy + Graceful Fallback**: Automatically detects Windows active system proxy (Clash, v2rayN, etc.), auto-retries once on transient network EOF, and displays your **Claude / GPT pool** status in Overview. Machines without `agy` signed in smoothly fall back to **offline Windows OCR (`Ctrl+Shift+U` / clipboard `Ctrl+V`)** and manual calibration.
- **3 Exact Live Metrics at One Glance Inside the Comic Bubble**:
  - Clicking the mascot opens a crisp thought bubble showing **Official 5h Remaining % (hero number)** + **`Weekly XX% · Context XX%`** + **exact 5h reset countdown**.
  - Automatically alerts in orange-red when 5h quota drops `≤ 20%` or active-session context usage hits `≥ 80%` (suggesting `/compact`).
- **5 Switchable Skins + 9 Zero-Shift Facial Expressions + Auto-Promotion Mode**:
  - Includes **Classic (`classic`)**, **Prismatic 1:1 (`prism`)**, **Eunuch (`eunuch`)**, **Minister (`minister`)**, and **Emperor (`emperor`)** — plus **9 GPU-predecoded zero-shift facial expression sprites** (`happy` smiling blush `⌒ω⌒`, `angry` tsundere pout `へ`, and `sleepy` closed eyes `◡o◡`) for Eunuch, Minister, and Emperor with 0px shift on crowns, hats, props, or robes.
  - Enable **Auto-Promotion Mode** (`哈基米升官模式`) to link all skins to live Antigravity activity: switches to **Minister** with rotating cinnabar-gold 3D arched thinking banners (`容臣细思…` / `正在拟旨…` / `微臣参详中…`) while thinking, **Emperor** when 5h quota `≥ 85%`, and **Eunuch + floating 3D `用戶英明！`** on completion (instant clean cancel recovery if you click Stop mid-turn!).
  - Added **Long-Task Alert Threshold (`0s / 10s / 20s / 30s`)** so quick turns stay quiet while long runs chime and celebrate.
- **Real-Time Local Token Breakdown & Optional External API Balance**:
  - Lightweight incremental scanning of local Antigravity transcripts showing today's total tokens, input / cache-read / output breakdown, latest turn delta, live Context Remaining bar, and per-model usage for Today and the last 7 days.
  - Optional **External API Balance** card (works out of the box with DeepSeek `https://api.deepseek.com/user/balance`, NewAPI, or any custom JSON path).
- **4K High-DPI Safe, Tactile Physics & Living Ambient Micro-FX**:
  - Full-workArea transparent overlay using Electron's native `window.setShape(rects)` with zero Windows 150% DPI clipping, `0px` flush docking (`18px` magnetic snap), and auto horizontal mirroring.
  - **Velocity Inertia Drag Swing & Landing Bounce**: Swings smoothly with horizontal drag velocity (with mid-air pendulum damping and angry pout), recovers instantly on landing with a juicy squash-and-bounce; rubber-ducky squeaks feature pitch jitter and rising pitch on rapid clicks.
  - **Hover Head-Rub & Pixel-Exact Prop Hitboxes**: Rub back-and-forth over her ears without clicking to trigger live cursor-tracking head pats + happy blush; poke exact per-skin hitboxes (**Imperial Seal / Scroll / Whisk / Ivory Tablet / Tail / Paws**) for unique reactions and hop animations.
  - **Right-Click Mini Menu & Ambient Life**: Right-click the pet to **🐟 Feed Star-Fish Treat**, **🎭 Cycle Expressions**, draw a random meme, or force-sync official quotas; automatically dozes off with `Zzz` + sleepy eyes after 15m idle, steams `💨⚡` during ≥30s thinking turns, shivers with cold sweat `💦` on errors, and bursts celebratory confetti on 100% quota resets.
- **Task-Completion Alerts & Follow-Antigravity Lifecycle**:
  - Hooks into Antigravity `PreInvocation` (quiet breathing + purple dot) and `Stop` (rubber-ducky chime + transformation + post-turn `agy` quota sync; plays fallback audio even when the pet is closed).
  - With **Follow Antigravity** enabled, a tiny silent background watcher ([antigravity-watcher.vbs](antigravity-watcher.vbs)) auto-launches with `Antigravity.exe` and exits cleanly when Antigravity closes.

---

## 2. Prerequisites

- **Windows 10 / 11** with **Google Antigravity** desktop installed.
- **Node.js 18+** (including `npm`). Verify in PowerShell:

```powershell
node --version
npm --version
```

- Internet access on first setup to download the Electron desktop runtime.

---

## 3. Quick Start (Windows)

1. Download and extract `Antigravity-Gemini-Pet-v0.3.2.zip` from [Releases](../../releases) (or `git clone` this repo) into a permanent folder.
2. Double-click **`安装挂件.cmd`** (or run `npm install && npm run install-hook && npm start` from a terminal).
3. The installer will:
   - Install the Electron runtime locally into `node_modules/`;
   - Safely back up (`hooks.json.bak`) and merge the `gemini-pet-notify` entry into `%USERPROFILE%\.gemini\config\hooks.json`;
   - Launch Gemini-chan and the silent Antigravity follow watcher.
4. Open a **new Antigravity conversation** (or restart Antigravity once) so the newly registered global hook activates automatically.

### Utility Scripts

| Script | Description |
| --- | --- |
| `安装挂件.cmd` | One-click install: downloads Electron, registers Antigravity hooks, and launches the pet |
| `启动Gemini挂件.cmd` | Launches the desktop pet standalone |
| `停止Gemini挂件.cmd` | Stops the running Gemini Pet process |
| `卸载挂件.cmd` | Stops pet & watcher, cleanly removes `gemini-pet-notify` from `hooks.json` and removes the Windows startup registry entry |

---

## 4. Enable Zero-Drift Official Live Sync (Recommended, 20s One-Time Setup)

If the official Antigravity CLI (`agy`, typically located at `%LOCALAPPDATA%\agy\bin\agy.exe`) is installed on your machine, sign in once to unlock automatic 100% accurate quota sync:

1. Open PowerShell and run:
   ```powershell
   agy
   ```
2. Press Enter on `1. Google OAuth` and sign in with the same Google account you use in Antigravity (paste the returned authorization code back into PowerShell if prompted).
3. Type `/exit` to quit the CLI, then click **`↻`** on the pet's panel header (or **Official CLI Sync** in Settings). Once the green **`官方实时`** badge appears, you never need manual calibration again!

### Fallback Calibration (Works Without `agy` CLI)
- **Global Hotkey Offline OCR**: Hover open Antigravity's bottom-left `Usage` popup and press **`Ctrl+Shift+U`** (offline `Windows.Media.Ocr`, supports both English and Chinese UIs).
- **Clipboard / Delayed Capture**: Click `⌖` in the header or press **`Ctrl+V`** inside Settings with a Usage screenshot on your clipboard.
- **Manual Calibration**: Enter `5h` and `Weekly` remaining percentages and reset timers in Settings.

---

## 5. Controls & Interactions

| Action | Result |
| --- | --- |
| **Click Mascot Face** | Squish & jelly rebound + pitch-jittered duck squeak; toggles the live bubble (`Official 5h %` + `Weekly % · Context %` + reset countdown), or dismisses the 3D task-done banner |
| **Click Props / Tail** | Pixel-exact per-skin hitboxes (**Seal / Scroll / Whisk / Tablet / Tail / Paws**) trigger startled hop, angry pout, and prop-specific lines |
| **Hover-Rub Head / Ears** | Move back-and-forth over ears to trigger live cursor-tracking head pats + blushing smile |
| **Right-Click Mascot** | Opens mini quick menu: **🐟 Feed Star-Fish Treat**, **🎭 Preview Expressions**, Random Meme, Sync Official Quota, Open Panel |
| **Click Bubble (Quota view)** | Switches in-place to a random Gemini meme or custom quote |
| **Click Bubble (Quote view)** | Hides the bubble |
| **Click Floating 3D Banner** | Dismisses `用戶英明！` early or hides the Minister thinking banner for the current turn |
| **3x / 6x Rapid Clicks** | 3x triggers head-pat + happy blush; 6x (< 1.4s) triggers rising-pitch double squeak + dizzy `💢💫` pout combo |
| **Drag Mascot** | Velocity-driven inertia swing + mid-air pendulum damping + landing bounce; `18px` flush edge snap; auto-mirrors across screen center |
| **Hover Corner `≡` Button** | Opens/closes the head-top Overview / Models / Settings panel |
| **Header `↻` Button** | Immediately triggers official `agy` CLI sync + refreshes local tokens & external balance |
| **Global Hotkey `Ctrl+Shift+U`** | Offline Windows OCR sync fallback |
| **System Tray Icon** | Show/topmost, toggle panel, official `agy` sync, OCR sync, test sound, reset to bottom-right, quit |

---

## 6. Customizing Skins, Sounds & Quotes

- **Skins**: Switch between the 5 built-in skins in Settings, or replace the transparent PNGs in `assets/` (`gemini_pet.png`, `gemini_pet_prism.png`, `gemini_pet_eunuch.png`, `gemini_pet_minister.png`, `gemini_pet_emperor.png`, `banner_yonghu_yingming.png`).
- **Sounds**: All 4 bundled `.wav` files (`duck_press.wav`, `duck_release.wav`, `chime_press.wav`, `chime_release.wav`) are 100% original procedurally synthesized MIT audio. Replace them with your own `.wav` files anytime.
- **Quotes**: Add your own lines (one per line) in the **Custom Quotes** box under Settings.

---

## 7. Privacy, Security & Licensing

- **Local-First & Zero Telemetry**: Aside from invoking official `agy` CLI for your own account's quota, Electron installation, and any optional external API URL you explicitly configure, no outbound network requests are made. Offline OCR runs exclusively via local `Windows.Media.Ocr`.
- **Clean Packaging**: Personal settings (`user-settings.json`) and `node_modules/` are excluded via `.gitignore`.
- See [PROVENANCE.md](PROVENANCE.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md).

---

## 8. Credits

- Inspired by the delightful desktop-pet UX, comic thought-bubble aesthetic, and Windows `setShape` overlay engineering of [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) and [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public).
- Bug reports, translations, and new Gemini meme PRs are warmly welcome via [Issues](../../issues)!
