<p align="center">
  <img src="docs/images/mascot_preview.png" width="180" alt="Antigravity Gemini Pet Mascot" />
</p>

<h1 align="center">Antigravity Gemini Pet</h1>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p align="center">
  A lightweight Electron floating desktop companion pet built for <strong>Google Antigravity</strong> — featuring real-time local token &amp; calibrated quota tracking, rubber-ducky task-completion chimes, comic thought bubbles with Gemini memes, gentle idle breathing, squishy spring physics, and automatic start/exit alongside Antigravity.
</p>

---

| Field | Value |
| --- | --- |
| Project Name | `Antigravity-Gemini-Pet` |
| Version | `v0.1.0` |
| Platform | Windows 10 / 11 (verified on 4K 150% DPI scaling with zero clipping) |
| Runtime | Electron 35 (downloaded on first install; no bundled offline EXE) |
| License | [MIT License](LICENSE) |
| Inspiration | [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) · [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) |

> **Scope & Privacy Notice**: This widget **never modifies or injects into Antigravity binaries**, and **never probes undocumented private/cloud RPC endpoints**. It reads only your local transcript logs (`~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl`) and integrates via Antigravity's documented `~/.gemini/config/hooks.json` lifecycle hooks. All settings and optional external API keys remain strictly local in `user-settings.json`.

---

## 1. Key Features

- **Real-Time Local Token & Model Breakdown**: Lightweight mtime/size-cached scanning of local Antigravity transcripts showing today's total tokens, input / cache-read / output breakdown, latest turn delta, and per-model usage for Today and the last 7 days.
- **5h & Weekly Quota Calibration**:
  - Because Antigravity does not expose a public API for Google cloud subscription percentages, the widget provides **One-Click Official Usage Calibration** — enter the `5h left % / reset timer` and `Weekly left % / reset timer` shown in Antigravity's Usage popup to align cycle windows and automatic resets.
  - Also includes an optional **External API Balance** card for compatible JSON endpoints (e.g., DeepSeek / NewAPI).
- **4K High-DPI Safe & 0px True Edge Docking**: Built on a full-workArea transparent overlay using Electron's native `window.setShape(rects)` so the rest of your desktop stays 100% click-through with zero Windows 150% DPI window ballooning. Supports `0px` flush docking with gentle `18px` magnetic snap on left, right, and taskbar edges, plus automatic horizontal mirroring when placed on the left half of the screen.
- **Tactile Physics & Interactive Easter Eggs**:
  - **Gentle Idle Breathing & Livelier Thinking Breathing** across 4 decoupled GPU-composited transform layers;
  - **Squish-on-Press & 5-Stage In-Place Jelly Rebound** powered by Web Animations API + original MIT-licensed synthesized rubber-ducky squeaks (`assets/*.wav`);
  - **Click Pet**: Opens/closes the comic thought bubble showing live 5h remaining quota & reset countdown (switches to orange-red alert at `≤ 20%`);
  - **Click Bubble**: Cycles from live quota into a weighted random Gemini meme quote (including late-night lines, low-quota alerts, SSR rainbow shimmer quotes, and your own custom quotes), then **click again to hide**;
  - **Rapid-Click Combos**: 3 rapid clicks trigger a head-patting animation + reaction line; 6 rapid clicks within 1.4s trigger a dizzy combo (`💢💫`) + double duck squeak;
  - **Hover Corner `≡` Button**: Opens the Overview / Models / Settings panel neatly right above the mascot's head.
- **Task-Completion Audio Alerts & Follow-Antigravity Lifecycle**:
  - Hooks into Antigravity `PreInvocation` (quiet breathing + purple status dot, no intrusive popup) and `Stop` (rubber-ducky chime + completion bubble; plays a fallback sound even if the desktop pet is closed).
  - With **Follow Antigravity** enabled, a tiny silent background watcher ([antigravity-watcher.vbs](antigravity-watcher.vbs)) automatically launches Gemini-chan when `Antigravity.exe` starts and exits cleanly ~8s after Antigravity closes (while respecting manual quit during the same session).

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

1. Download and extract the latest release archive from [Releases](../../releases) (or `git clone` this repo) into a permanent folder.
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

## 4. Controls & Interactions

| Action | Result |
| --- | --- |
| **Click Mascot** | Squish & jelly rebound + rubber-ducky squeak; toggles the live quota thought bubble |
| **Click Bubble (Quota view)** | Switches in-place to a random Gemini meme or custom quote |
| **Click Bubble (Quote view)** | Hides the bubble |
| **3 Rapid Clicks on Mascot** | Triggers head-patting hand animation + cute reaction line |
| **6 Rapid Clicks (< 1.4s)** | Triggers dizzy `💢💫` combo + double rubber-ducky squeak |
| **Drag Mascot** | Smooth 120fps drag across the screen; `18px` magnetic flush snap to edges; auto-mirrors across screen center |
| **Hover Corner `≡` Button** | Opens/closes the head-top Overview / Models / Settings panel |
| **System Tray Icon** | Show/topmost, toggle panel, test sound, reset to bottom-right, quit |

---

## 5. Calibrating Official Antigravity Usage

1. Hover over the mascot, click the corner `≡` button, and switch to the **Settings** tab.
2. Check your current `5h limit` and `Weekly limit` percentages and reset timers in Antigravity's built-in `Usage` popup.
3. Enter those values into **One-Click Calibration** and click **Sync Calibration ✦** — the widget recalculates cycle budgets and countdowns immediately.

---

## 6. Customizing Mascot, Sounds & Quotes

- **Mascot**: Replace `assets/gemini_pet.png` with any centered transparent PNG (`512×512`, `0px` bottom padding recommended).
- **Sounds**: All 4 bundled `.wav` files (`duck_press.wav`, `duck_release.wav`, `chime_press.wav`, `chime_release.wav`) are 100% original procedurally synthesized MIT audio. You may replace them with your own `.wav` files.
- **Quotes**: Add your own lines (one per line) in the **Custom Quotes** box under Settings.

---

## 7. Privacy, Security & Licensing

- **Local-First & Zero Telemetry**: Aside from Electron installation and any optional external API URL you explicitly configure, no outbound network requests are made.
- **Clean Packaging**: Personal settings (`user-settings.json`) and `node_modules/` are excluded via `.gitignore`.
- See [PROVENANCE.md](PROVENANCE.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md).

---

## 8. Credits

- Inspired by the delightful desktop-pet UX, comic thought-bubble aesthetic, and Windows `setShape` overlay engineering of [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) and [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public).
- Bug reports, translations, and new Gemini meme PRs are warmly welcome via [Issues](../../issues)!
