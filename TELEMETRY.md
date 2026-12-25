# Telemetry & Outbound Data Inventory

**0 bytes of your raw secrets, source code, prompts, file names, file paths, or workspace names ever leave your machine.**

This document lists every narrow reason Pasteveil clients contact `pasteveil.com`, what fields are sent, what is **never** sent, and how to inspect or disable reporting yourself.

---

## What NEVER Leaves Your Device

- Raw secret values, passwords, API keys, or `.env` contents
- Source code, git diffs, stack traces, or clipboard text
- Prompts sent to Claude Code, Codex, Antigravity, ChatGPT, Claude.ai, or Gemini
- Local file paths, file names, repository names, or workspace folder names
- Command arguments or shell output

---

## Exact Outbound Operations (VS Code Extension & Hooks)

The VS Code extension and its AI coding agent hooks communicate with `pasteveil.com` for only **six narrow operations**:

| # | Operation | What is sent | Toggleable? |
|---|---|---|---|
| 1 | **Device enrollment** | Invite token, device public key / enrollment metadata (and seat release on disconnect) | Required to connect |
| 2 | **Fingerprint sync** | Authenticated fetch of your workspace's keyed HMAC fingerprints (cached locally for offline resilience) | Required to scan |
| 3 | **Policy fetch** | Authenticated fetch of workspace settings (redaction switch, optional warn-only suggestions, sandbox recommendation) | Required for policy |
| 4 | **Event Log reporting** | Matched secret ID & **label**, surface name (`claude-code`, `codex`, `vscode-terminal`, etc.), action/match method, and timestamp | Yes — `pasteveil.reportBlocks: false` |
| 5 | **Fleet presence ping** *(every 30 min)* | Extension version, VS Code version, OS, hook/sandbox status, SHA-256 digest of the local fingerprint list, and fingerprint count | Yes — `pasteveil.reportPresence: false` |
| 6 | **Optional candidate kind counts** *(only if admin enables suggestions)* | Unregistered secret category kind and count — never the value | Admin-controlled (off by default) |

*(For the Chrome extension, Team Event Log reports include the site/origin, surface, secret label, match method, and timestamp — never the pasted text or uploaded file contents. See [pasteveil.com/privacy](https://pasteveil.com/privacy) for the complete cross-surface table.)*

---

## Local Storage on Your Machine

All local VS Code/CLI state is stored in `~/.config/pasteveil` with owner-only permissions (`0700` directory / `0600` files):

| File / Folder | Contents |
|---|---|
| `session.json` | Workspace scanning key and device token (never your secrets) |
| `secrets-cache.json` | Keyed HMAC fingerprints synced from your workspace |
| `sent-log.jsonl` | Local audit log of outbound requests made by the editor & hooks (field names and byte counts, never values) |
| `hooks/` | Installed local hook script |
| `redacted/` | Temporary `0600` redacted copies (auto-pruned after 1 hour and wiped on disconnect) |

Running **`Pasteveil: Disconnect this device`** wipes the local session and temporary redacted copies and releases the seat.

---

## Inspect Outbound Requests Yourself

1. **In VS Code:** Open the Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`) and run **`Pasteveil: Show what was sent`**. Every request made by the editor and its Claude Code, Codex, and Antigravity hooks is listed with timestamp, sender, byte count, HTTP status, and **field names** (any undeclared field is flagged `NOT DECLARED`).
2. **In Chrome:** Open the Pasteveil extension popup to inspect its local request log, or test at **[pasteveil.com/proof](https://pasteveil.com/proof)** with Chrome DevTools open (`0` network requests).
3. **On the server:** Workspace owners can download every stored database table at **[pasteveil.com/your-data](https://pasteveil.com/your-data)** along with SHA-256 commitments and an offline `node verify.mjs` integrity script.

---

<sub>Full legal and data-handling details: [pasteveil.com/privacy](https://pasteveil.com/privacy). Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.</sub>
