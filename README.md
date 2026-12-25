# Pasteveil

**Client-side secret protection for browser AI tools, coding agents, and Git.**

Pasteveil stops registered credentials, tokens, and proprietary snippets from leaving your device when people paste into browser AI chatbots or when autonomous coding agents (Claude Code, Codex, Antigravity) read files and run shell commands — without sending plaintext secrets, source code, or file paths to Pasteveil servers.

> This is the **public community, issue tracker, and verification repository** for [Pasteveil](https://pasteveil.com). The core server and client source code are private.

---

## Don't trust — verify yourself

Pasteveil is built so security-conscious engineers can verify every claim directly:

- **[Live Proof Lab](https://pasteveil.com/proof)** — Test in your own browser with DevTools open (`0` network calls for secret checks).
- **[Offline Bundle Verification](https://pasteveil.com/verify)** — Verify the installed Chrome extension and VS Code extension packages offline.
- **[Trust Center](https://pasteveil.com/trust)** — Exact architecture, cryptographic guarantees, and verification commands.
- **[Security](https://pasteveil.com/security)** & **[Privacy](https://pasteveil.com/privacy)** — Exact data-flow inventory, honest threat boundaries, and what leaves your device.
- **[Changelog](https://pasteveil.com/changelog)** — Full public history of shipped changes.
- **In VS Code:** Run `Pasteveil: Show what was sent` to inspect every outbound request (field names and byte counts, never values).

---

## Surfaces

| Surface | What it covers |
|---|---|
| **Chrome Extension** | Blocks or redacts registered secrets in pastes and file uploads to AI tools in the browser. |
| **VS Code Extension** | Protects Claude Code, Codex, Antigravity, integrated terminals, VS Code AI chat inputs, and editor files on macOS and Linux. |
| **CLI (`pasteveil`)** | Local Git pre-commit/pre-push scanning (`pasteveil-scan`), CI checks, vault imports (1Password, Doppler, HashiCorp Vault, AWS, Infisical), and offline verification. |
| **Dashboard** | Workspace policy, team invites, zero-knowledge Event Log, coverage, and full data export (`/your-data`) with offline `verify.mjs`. |

---

## Reporting Bugs & Requesting Features

- **Bug report:** [Open a bug report](https://github.com/pasteveil/pasteveil/issues/new?template=bug_report.yml)
- **Feature request:** [Request a feature](https://github.com/pasteveil/pasteveil/issues/new?template=feature_request.yml)
- **Security vulnerability:** **Do not open a public issue.** See [SECURITY.md](SECURITY.md) or email [security@pasteveil.com](mailto:security@pasteveil.com).

> **Reminder:** Never paste real API keys, passwords, or private `.env` values into GitHub issues. Use dummy values like `sk_test_example_12345`.

---

## Contact

- **Website & Docs:** [pasteveil.com](https://pasteveil.com)
- **Founder:** Amit Kumar — [amit@pasteveil.com](mailto:amit@pasteveil.com) · [LinkedIn](https://www.linkedin.com/in/amit-kumar-838958226)
- **Security:** [security@pasteveil.com](mailto:security@pasteveil.com)

---

*Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.*
