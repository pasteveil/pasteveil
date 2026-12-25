# Support

Everything you need to get unstuck quickly, diagnose a setup issue, or reach the founder directly.

---

## Choose the Right Channel

| What you need | Where to go |
|---|---|
| **Setup guides, architecture & API reference** | [pasteveil.com/docs](https://pasteveil.com/docs) |
| **Report a bug or crash** | [Open a Bug Report](https://github.com/pasteveil/pasteveil/issues/new?template=bug_report.yml) |
| **A safe command or paste was blocked** | [Report a False Block / Friction](https://github.com/pasteveil/pasteveil/issues/new?template=false_block.yml) |
| **Request a new agent, vault, or feature** | [Open a Feature Request](https://github.com/pasteveil/pasteveil/issues/new?template=feature_request.yml) |
| **Report a security vulnerability or bypass** | Email **[security@pasteveil.com](mailto:security@pasteveil.com)** *(private — never open a public issue)* |
| **Team plans, billing, or security reviews** | Email **[amit@pasteveil.com](mailto:amit@pasteveil.com)** |

---

## Quick Self-Diagnostics

Before opening a bug report, these commands usually surface the exact cause in under a minute:

### VS Code Extension
- **Check overall health:** Open Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`) → **`Pasteveil: Show status`** (shows connection, secret count, hook status for Claude Code / Codex / Antigravity, and Node availability).
- **Inspect outbound requests:** Run **`Pasteveil: Show what was sent`** (lists every request by field names and byte count, never values).
- **Verify installed hook entries:**
  ```bash
  grep -n pasteveil ~/.claude/settings.json ~/.codex/hooks.json ~/.gemini/config/hooks.json 2>/dev/null
  ```

### CLI & Package Integrity
- **Check CLI connection status:**
  ```bash
  pasteveil-connect --status
  ```
- **Verify installed Chrome / VS Code bundles offline:**
  ```bash
  curl -fsSLO https://pasteveil.com/verify-pasteveil.mjs
  node verify-pasteveil.mjs
  ```

---

> [!CAUTION]
> **Never share real secrets, API keys, or private `.env` files** in GitHub issues or support emails. Always reproduce with a dummy secret like `sk_test_dummy_12345`.

---

<sub>Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.</sub>
