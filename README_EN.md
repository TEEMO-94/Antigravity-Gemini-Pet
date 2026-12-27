<p align="center">
  <img src="docs/images/skins_showcase.png" width="840" alt="Antigravity Gemini Pet — Classic, Prism 1:1, and Eunuch 3D Banner Skins" />
</p>

<h1 align="center">Antigravity Gemini Pet</h1>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p align="center">
  A lightweight Electron floating desktop companion pet built for <strong>Google Antigravity</strong> — featuring <strong>3 switchable chibi skins</strong>, a <strong>task-done Eunuch transformation with floating 3D arched comic lettering</strong>, <strong>offline Windows OCR sync for official Usage quotas</strong>, a <strong>live active-session Context Remaining meter</strong>, rubber-ducky audio, comic thought bubbles with Gemini memes, and automatic start/exit alongside Antigravity.
</p>

---

| Field | Value |
| --- | --- |
| Project Name | `Antigravity-Gemini-Pet` |
| Version | `v0.2.0` |
| Platform | Windows 10 / 11 (verified on 4K 150% DPI scaling with zero clipping) |
| Runtime | Electron 35 (downloaded on first install; no bundled offline EXE) |
| License | [MIT License](LICENSE) |
| Inspiration | [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) · [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) |

> **Scope & Privacy Notice**: This widget **never modifies or injects into Antigravity binaries**, and **never probes undocumented private/cloud RPC endpoints**. It reads only your local transcript logs (`~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl`), integrates via Antigravity's documented `~/.gemini/config/hooks.json` lifecycle hooks, and uses Windows' built-in **100% offline OCR** (`Windows.Media.Ocr`) strictly on-demand when you trigger sync (no screenshots saved or uploaded). All settings and optional external API keys stay local in `user-settings.json`.

---

## 1. Key Features

- **3 Switchable Mascot Skins + Task-Done 3D Comic Lettering Transformation**:
  - Includes **Classic Starry Catgirl (`classic`)**, **Prismatic Hajimi 1:1 Desk-Rest (`prism`)**, and **Qing-Attendant Eunuch Hajimi (`eunuch`)** — all clean halo-free transparent cutouts head-matched 1:1 in visual scale so switching skins feels seamless with zero clipping on 4K DPI screens.
  - With **Task-Done Eunuch Transformation** enabled, completing an Antigravity turn transforms the pet into Eunuch Hajimi and pops a **floating 3D arched comic sticker headline (`用戶英明！`) + matching arched 3D subtitle** right above her Qing cap (no speech-bubble clutter; stays forward left-to-right even when docked on the left screen edge), then smoothly reverts back after ~7.4s (or on click).
- **Offline Windows OCR Sync for Official Usage + Gemini-Weighted Tracking**:
  - Because Antigravity does not expose a public API for cloud subscription percentages, the widget supports **3 official calibration flows**:
    1. **Global Hotkey `Ctrl+Shift+U` (fastest)**: Hover open Antigravity's bottom-left `Usage` popup and press `Ctrl+Shift+U` to anchor official percentages instantly without dismissing the popup;
    2. **3-Second Delayed Capture / Clipboard Paste (`Ctrl+V`)**: Click the `⌖` header button, Settings OCR button, or press `Ctrl+V` inside Settings with a Usage screenshot on your clipboard;
    3. **Manual Input Calibration**: Manually enter `5h` and `Weekly` remaining percentages and reset timers.
  - Supports both **English and Chinese Antigravity Usage UIs** (`剩余 XX%` with multi-language fallback), then tracks ongoing consumption using Gemini-pool weighted token deltas until automatic cycle reset.
- **Real-Time Local Token Breakdown & Active-Session Context Meter**:
  - Lightweight incremental scanning of local Antigravity transcripts showing today's total tokens, input / cache-read / output breakdown, latest turn delta, and per-model usage for Today and the last 7 days.
  - **Live Context Remaining Bar** in Overview tracks the current conversation's context usage and remaining capacity (auto-mapped per model or customizable in Settings), turning orange-red at `≥ 80%` to remind you to run `/compact`.
  - Optional **External API Balance** card for compatible JSON endpoints (e.g., DeepSeek / NewAPI).
- **4K High-DPI Safe & 0px True Edge Docking**:
  - Full-workArea transparent overlay using Electron's native `window.setShape(rects)` so the rest of your desktop stays 100% click-through with zero Windows 150% DPI window ballooning or ghost titlebars. Supports `0px` flush docking with gentle `18px` magnetic snap on screen edges, plus automatic horizontal mirroring when placed on the left half of the screen.
- **Tactile Physics & Interactive Easter Eggs**:
  - **Gentle Idle Breathing & Livelier Thinking Breathing** across 4 decoupled GPU-composited transform layers;
  - **Squish-on-Press & 5-Stage In-Place Jelly Rebound** powered by Web Animations API + original MIT-licensed synthesized rubber-ducky squeaks (`assets/*.wav`);
  - **Click Pet**: Opens/closes the comic thought bubble showing live 5h remaining quota & reset countdown (orange-red warning at `≤ 20%`);
  - **Click Bubble**: Cycles from live quota into a weighted random Gemini / Hajimi / Eunuch meme quote (including late-night lines, low-quota alerts, SSR rainbow shimmer quotes, and custom quotes), then **click again to hide**;
  - **Rapid-Click Combos**: 3 rapid clicks trigger a head-patting animation + reaction line; 6 rapid clicks within 1.4s trigger a dizzy combo (`💢💫`) + double duck squeak;
  - **Hover Corner `≡` Button**: Opens the head-top Overview / Models / Settings panel with a zero-flicker live size slider.
- **Task-Completion Audio Alerts & Follow-Antigravity Lifecycle**:
  - Hooks into Antigravity `PreInvocation` (quiet breathing + purple status dot, no intrusive popup) and `Stop` (rubber-ducky chime + celebration; plays fallback sound even when the pet is closed).
  - With **Follow Antigravity** enabled, a tiny silent background watcher ([antigravity-watcher.vbs](antigravity-watcher.vbs)) automatically starts Gemini-chan when `Antigravity.exe` opens and exits cleanly ~8s after Antigravity closes (while respecting manual quit during the same session).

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

1. Download and extract `Antigravity-Gemini-Pet-v0.2.0.zip` from [Releases](../../releases) (or `git clone` this repo) into a permanent folder.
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
| **Click Mascot** | Squish & jelly rebound + rubber-ducky squeak; toggles the live quota thought bubble (or dismisses the 3D task-done banner if visible) |
| **Click Bubble (Quota view)** | Switches in-place to a random Gemini meme or custom quote |
| **Click Bubble (Quote view)** | Hides the bubble |
| **Click 3D `用戶英明！` Banner** | Dismisses the celebration banner early and reverts to your base skin |
| **3 Rapid Clicks on Mascot** | Triggers head-patting hand animation + cute reaction line |
| **6 Rapid Clicks (< 1.4s)** | Triggers dizzy `💢💫` combo + double rubber-ducky squeak |
| **Drag Mascot** | Smooth 120fps drag across the screen; `18px` magnetic flush snap to edges; auto-mirrors across screen center |
| **Hover Corner `≡` Button** | Opens/closes the head-top Overview / Models / Settings panel |
| **Global Hotkey `Ctrl+Shift+U`** | Instantly syncs official Usage percentages via offline Windows OCR while Antigravity's Usage popup is open |
| **Paste (`Ctrl+V`) in Settings** | Syncs official Usage percentages from a clipboard screenshot via offline OCR |
| **System Tray Icon** | Show/topmost, toggle panel, test sound, reset to bottom-right, quit |

---

## 5. Calibrating Official Antigravity Usage

- **Option A (Fastest)**: Hover open Antigravity's bottom-left `Usage` popup and press **`Ctrl+Shift+U`** — you'll hear a duck squeak once synced.
- **Option B (Button / Clipboard)**: Open the head-top panel via `≡`, click `⌖` (then open Usage within 3s), or paste a Usage screenshot directly in **Settings** via **`Ctrl+V`**.
- **Option C (Manual)**: Enter `5h` and `Weekly` remaining percentages and reset timers in **Settings → One-Click Calibration** and click **Sync Calibration ✦**.

---

## 6. Customizing Skins, Sounds & Quotes

- **Skins**: Switch between the 3 built-in skins in Settings, or replace the transparent PNGs in `assets/` (`gemini_pet.png`, `gemini_pet_prism.png`, `gemini_pet_eunuch.png`, `banner_yonghu_yingming.png`).
- **Sounds**: All 4 bundled `.wav` files (`duck_press.wav`, `duck_release.wav`, `chime_press.wav`, `chime_release.wav`) are 100% original procedurally synthesized MIT audio. Replace them with your own `.wav` files anytime.
- **Quotes**: Add your own lines (one per line) in the **Custom Quotes** box under Settings.

---

## 7. Privacy, Security & Licensing

- **Local-First & Zero Telemetry**: Aside from Electron installation and any optional external API URL you explicitly configure, no outbound network requests are made. Offline OCR runs exclusively via local `Windows.Media.Ocr`.
- **Clean Packaging**: Personal settings (`user-settings.json`) and `node_modules/` are excluded via `.gitignore`.
- See [PROVENANCE.md](PROVENANCE.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md).

---

## 8. Credits

- Inspired by the delightful desktop-pet UX, comic thought-bubble aesthetic, and Windows `setShape` overlay engineering of [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) and [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public).
- Bug reports, translations, and new Gemini meme PRs are warmly welcome via [Issues](../../issues)!
