# Changelog

## [0.3.1] - 2026-12-28

### Added
- **2 New Official Mascot Skins (5 Skins Total)**:
  - **丞相哈基米（红袍乌纱版 / `minister`）**: `assets/gemini_pet_minister.png` (`787×768`, 0px bottom-flush, head-matched at `119% × 116%`) with exclusive Minister meme quotes.
  - **陛下哈基米（龙袍玉玺版 / `emperor`）**: `assets/gemini_pet_emperor.png` (`707×768`, 0px bottom-flush, head-matched at `126% × 137%` with full 12-tassel imperial crown & dragon seal `setShape` headroom) with exclusive Emperor edict meme quotes.
- **Refactored Per-Skin Layout & Win32 `setShape` Table (`SKIN_LAYOUT`)**: Unified bubble clearance, head-top panel offset, head-pat/dizzy effect placement, and bounce/resize `setShape` margins across all 5 skins with zero clipping.
- **Updated 5-Skin Hero Banner**: Regenerated `docs/images/skins_showcase.png` featuring all 5 skins side by side.

## [0.3.0] - 2026-12-28

### Added
- **Official `agy` CLI Zero-Drift Live Quota Sync**: Queries Google's official documented `agy -p "/usage" --output-format json` (`num_turns: 0`, `total_tokens: 0`, zero LLM quota consumed) to display 100% exact cloud 5h & Weekly remaining percentages and exact reset timestamps, eliminating calibration drift.
- **Automatic Sync Lifecycle & Auto System Proxy**: Syncs automatically on startup, 1.2s after every Antigravity Stop hook, every 90s in the background, and immediately on reset-window rollover; automatically detects Windows active system proxy (Clash/v2rayN/etc.) and retries once on transient network EOF.
- **Claude / GPT Pool Live Card**: Displays third-party model pool (`3p-5h` / `3p-weekly`) status cleanly inside Overview whenever returned by `agy`.
- **Upgraded Comic Thought Bubble Metrics**: Replaces daily raw token sub-line with **`本周 XX% · 上下文 XX%`** so one click shows official 5h %, official Weekly %, and live active-session Context Remaining % simultaneously, with automatic orange-red `⚠` & `/compact` alert at `≥ 80%` context usage.
- **One-Click Official Sync Controls**: Added green **`官方实时`** live badge, Settings **`⚡ 官方 CLI 直连刷新`** button + live status indicator, header `↻` full refresh, and Tray menu official sync item; keeps offline Windows OCR & manual calibration as seamless fallbacks.

## [0.2.0] - 2026-12-27

### Added
- **3 Switchable Mascot Skins**: Added `prism` (**炫彩哈基米 1:1 趴桌版**, `assets/gemini_pet_prism.png`, head-matched at `130% × 130%`) and `eunuch` (**公公哈基米**, `assets/gemini_pet_eunuch.png`, head-matched at `144% × 116%`) alongside `classic` (**原版星猫娘**), with instant switching in Settings and zero clipping across Win32 `setShape` regions.
- **Task-Done Eunuch Transformation & Floating 3D Comic Lettering**: Optional toggle (`eunuchOnDone`) that transforms the pet into Eunuch Hajimi upon Antigravity task completion and pops a standalone 3D arched comic headline (`assets/banner_yonghu_yingming.png`, 「用戶英明！」) paired with a matching arched 3D SVG subtitle (no speech bubble; never mirrors backwards on left-edge docking; auto-reverts after ~7.4s or on click).
- **Offline Windows OCR Usage Calibration (`scripts/ocr_usage.ps1`)**:
  - Supports **Global Hotkey `Ctrl+Shift+U`**, **3-second delayed screen sync (`⌖`)**, and **Clipboard screenshot paste (`Ctrl+V`)** via local `Windows.Media.Ocr` (zero cloud upload).
  - Compatible with both English and Chinese Antigravity Usage UIs (`剩余 XX%`), with multi-language fallback (`en-GB`) to avoid percentage misreads.
  - Gemini-pool weighted compute tracking after anchoring official quotas.
- **Active-Session Context Remaining Bar**: Real-time context usage & remaining capacity meter in the Overview tab with automatic per-model limit mapping, custom override (`K`), and `≥ 80%` `/compact` warning state.
- **README 3-Skin Visual Showcase**: Added `docs/images/skins_showcase.png` and updated bilingual docs (`README.md`, `README_EN.md`, `PROVENANCE.md`, `RELEASE_NOTES.md`).

### Changed & Fixed
- Expanded and refined the Gemini / Hajimi / Eunuch quote banks.
- Fixed trailing backslash quote escaping and unescaped ampersands in Windows `.cmd` launchers.
- Fixed `setShape` window clipping during 3D banner pop-in animations (`scale(0.45)`) and oversized skin transitions/resizing.

## [0.1.0] - 2026-12-13

### Added
- Initial public open-source release of **Antigravity Gemini Pet**.
- Full-workArea transparent Electron overlay with native Windows `window.setShape(rects)` click-through, `type: 'toolbar'` + `thickFrame: false` (eliminating ghost titlebars), and 4K 150% DPI clipping protection.
- Real-time local Antigravity transcript scanner (`usage-monitor.js`) with Today / 5h / Weekly aggregation, per-model breakdown, and One-Click Official Usage Calibration.
- Single-path comic thought bubble with 2-step click interaction (Quota → Random Gemini Meme → Hide), low-quota color alerts, late-night quotes, SSR rainbow shimmer quotes, and editable Custom Quotes box.
- 4-layer GPU-composited animations: 120fps `translate3d` dragging with `18px` magnetic edge snap, WAAPI 5-stage in-place jelly squish/rebound, Live2D-style idle/thinking breathing, and automatic left/right horizontal mirroring.
- Rapid-click combo easter eggs (3x head-patting hand, 6x dizzy combo + double duck squeak).
- Head-top dashboard panel toggled from the hover corner `≡` button, with instant zero-flicker size slider.
- Antigravity global `PreInvocation` + `Stop` hook integration with fallback task-done audio and silent `antigravity-watcher.vbs` follow-Antigravity auto-start & auto-exit.
- 100% original procedurally synthesized MIT rubber-ducky & star-chime `.wav` sound effects.
- Bilingual `README.md` (Chinese) and `README_EN.md` (English), plus one-click `安装挂件.cmd` and `卸载挂件.cmd`.
