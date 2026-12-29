# Provenance, Inspiration & Licensing Boundaries / 来源、致谢与许可边界

## 1. Independent Implementation & Inspiration / 独立实现与灵感致谢

**Antigravity-Gemini-Pet** is an independent desktop companion widget built specifically for **Google Antigravity**.

Its desktop-pet UX concept, comic thought-bubble silhouette, and Windows transparent `setShape` overlay engineering were strongly inspired by:
- [MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) (MIT code license)
- [Yang-huai406/Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public) (MIT code license)

No proprietary code, credentials, images, GIFs, or upstream audio files from those repositories are bundled in this public release.

---

## 2. Asset & Code Licensing Table / 代码与素材许可范围

| Scope / 范围 | License & Distribution / 许可与分发说明 |
| --- | --- |
| Source code, scripts & docs (`main.js`, `preload.js`, `usage-monitor.js`, `renderer.*`, `scripts/*`, `*.vbs`, `*.cmd`, `*.md`) | MIT License — see [LICENSE](LICENSE). `scripts/ocr_usage.ps1` uses only built-in offline Windows `Windows.Media.Ocr` APIs. |
| Bundled audio (`assets/duck_press.wav`, `assets/duck_release.wav`, `assets/chime_press.wav`, `assets/chime_release.wav`) | 100% original procedurally synthesized PCM WAV audio created for this project; released under [MIT License](LICENSE) |
| Mascot & banner artwork (`assets/gemini_pet.png`, `assets/gemini_pet_prism.png`, `assets/gemini_pet_eunuch.png`, `assets/gemini_pet_minister.png`, `assets/gemini_pet_emperor.png`, `assets/expressions/*.png`, `assets/banner_yonghu_yingming.png`, `docs/images/*.png`) | Custom chibi mascot, expression & comic lettering artwork contributed by the repository owner for use with this widget; users may freely replace any PNG in `assets/` locally |
| Electron & Chromium runtime | Downloaded separately at install time under Electron / Chromium's own licenses — see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |

---

## 3. Privacy & Non-Invasive Boundaries / 隐私与不侵入边界

- Does **not** modify Antigravity application binaries or inject code into Antigravity.
- Does **not** probe or scrape undocumented private local/cloud Antigravity RPC endpoints. Official live quota sync exclusively invokes Google's documented `agy -p "/usage" --output-format json` CLI (`num_turns: 0`, `total_tokens: 0`).
- Excludes personal settings (`user-settings.json`), API keys, local transcripts, and `node_modules/` from Git and public release archives.
