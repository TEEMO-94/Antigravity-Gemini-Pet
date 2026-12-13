# Security & Privacy Policy / 安全与隐私说明

## Local-Only Design / 纯本地设计
- **Transcript scanning**: Reads `~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl` strictly in read-only mode to aggregate token counts (`input_tokens`, `cache_read_tokens`, `output_tokens`, `model`, `created_at`). Prompt/response text is never uploaded or stored by this widget.
- **Local hook bridge**: Listens exclusively on `127.0.0.1:47821` (loopback only, never exposed to LAN/WAN).
- **Optional external API balance**: Disabled by default. Only sends an HTTP request to the URL you explicitly configure in Settings; your Bearer key is stored only locally in `user-settings.json` (which is gitignored).

## Reporting a Vulnerability / 漏洞反馈
If you discover a security or privacy issue, please avoid posting API keys, tokens, or full conversation transcripts in public issues. Open a minimal issue describing the reproduction path or contact the repository maintainer privately.
