<div align="center">

<br />

<a href="https://pasteveil.com">
  <img src="https://pasteveil.com/pasteveil-icon-180.png" alt="Pasteveil" width="64" height="64" />
</a>

<h1>Pasteveil</h1>

<p><strong>Pasted by people. Read by agents. Stopped on the device.</strong></p>

<p>
  Client-side AI Data Loss Prevention &amp; secret firewall for browser AI tools, autonomous coding agents (Claude Code, Codex, Antigravity), and Git — with <strong>0 bytes</strong> of plaintext secrets, source code, or file paths ever leaving your machine.
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/pasteveil/ppjmfepikimghngabnnlhckcifjgbkpo"><img src="https://img.shields.io/badge/Chrome_Web_Store-Install-18181b?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=09090b&color=c96442" alt="Install Pasteveil for Chrome" /></a>
  &nbsp;
  <a href="https://marketplace.visualstudio.com/items?itemName=pasteveil.pasteveil-vscode"><img src="https://img.shields.io/badge/VS_Code-Marketplace-18181b?style=for-the-badge&logo=visualstudiocode&logoColor=white&labelColor=09090b&color=27272a" alt="Install Pasteveil for VS Code" /></a>
  &nbsp;
  <a href="https://www.npmjs.com/package/@pasteveil/cli"><img src="https://img.shields.io/badge/CLI-@pasteveil%2Fcli-18181b?style=for-the-badge&logo=npm&logoColor=white&labelColor=09090b&color=27272a" alt="Install Pasteveil CLI from npm" /></a>
</p>

<p>
  <a href="https://github.com/pasteveil/pasteveil/actions/workflows/verify-integrity.yml"><img src="https://github.com/pasteveil/pasteveil/actions/workflows/verify-integrity.yml/badge.svg" alt="Verify Live Integrity" /></a>
  <a href="https://pasteveil.com/proof"><img src="https://img.shields.io/badge/Plaintext_Egress-0_Bytes-18181b?style=flat-square&labelColor=09090b&color=c96442" alt="0 Bytes Plaintext Egress" /></a>
  <a href="https://pasteveil.com/verify"><img src="https://img.shields.io/badge/Verification-Offline_SHA--256-18181b?style=flat-square&labelColor=09090b&color=3f3f46" alt="Offline SHA-256 Verification" /></a>
  <a href="https://pasteveil.com/security"><img src="https://img.shields.io/badge/Platforms-macOS_%C2%B7_Linux_%C2%B7_Chrome-18181b?style=flat-square&labelColor=09090b&color=3f3f46" alt="Platforms" /></a>
</p>

<p>
  <a href="https://pasteveil.com">Website</a> &nbsp;&middot;&nbsp;
  <a href="https://pasteveil.com/docs">Docs</a> &nbsp;&middot;&nbsp;
  <a href="https://pasteveil.com/proof">Live Proof Lab</a> &nbsp;&middot;&nbsp;
  <a href="https://pasteveil.com/verify">Verify Offline</a> &nbsp;&middot;&nbsp;
  <a href="https://pasteveil.com/trust">Trust Center</a> &nbsp;&middot;&nbsp;
  <a href="https://pasteveil.com/security">Security</a> &nbsp;&middot;&nbsp;
  <a href="https://pasteveil.com/changelog">Changelog</a>
</p>

<br />

<img src="https://pasteveil.com/marketplace/01-transparent-redaction.png" alt="Pasteveil transparent redaction for coding agents" width="100%" />

</div>

<br />

> **About this repository:** This is the public issue tracker, security disclosure hub, and verification home for [Pasteveil](https://pasteveil.com). The core server and client source code are private. Every client package can be inspected and hash-verified offline using [`verify-pasteveil.mjs`](https://pasteveil.com/verify).

---

<!-- claude-code-plugin -->
## Claude Code plugin

The check of the editor extension without an editor: in a terminal, over SSH and in any IDE that runs Claude Code. For macOS and Linux, not Alpine.

```
/plugin marketplace add pasteveil/pasteveil
/plugin install pasteveil@pasteveil
```

Then connect the computer in a terminal of its own: `npx -p @pasteveil/cli pasteveil-connect`. What it does, what leaves your computer and what it does not do: [plugins/pasteveil](plugins/pasteveil/README.md).
<!-- /claude-code-plugin -->

## Why Pasteveil

| Layer | What it protects | Where the gap is |
|---|---|---|
| **1Password / HashiCorp Vault** | Secrets **at rest** | Stops protecting the moment a key lands in `.env` or a developer's clipboard |
| **GitHub Secret Scanning** | Secrets **after commit** | Alerts *after* the credential has already been pushed and exposed |
| **Pasteveil** | Secrets **in motion** | Intercepts pastes, file uploads, and AI agent reads/commands **on the device** before a single byte leaves |

---

## Architecture — Zero Plaintext Egress

Every scan runs locally on the developer's machine against keyed HMAC fingerprints derived via blind OPRF — never raw secrets, never regex guesswork.

```mermaid
flowchart LR
    A["Developer / AI Agent<br/>(Chrome · Claude Code · Codex · Antigravity · Git)"] --> B["On-Device Scanner<br/>16-bit Rolling Prefilter + Keyed HMAC"]
    B -->|Match found| C["Stopped or Redacted Locally<br/>[REDACTED: LABEL] · 0 B Plaintext Sent"]
    B -->|No match| D["Proceeds Normally<br/>Workflow Uninterrupted"]
    C -.->|"Label + Surface + Timestamp only<br/>(Optional, toggleable)"| E["Pasteveil Event Log<br/>pasteveil.com"]
```

---

## Verify It Yourself (Don't Trust — Check)

Pasteveil is designed so any security engineer can verify every claim directly in under 60 seconds:

### 1. Verify installed packages offline
Check your installed Chrome extension or VS Code extension against published SHA-256 release hashes:

```bash
curl -fsSLO https://pasteveil.com/verify-pasteveil.mjs
node verify-pasteveil.mjs
```

### 2. Inspect every outbound request from VS Code
Run **`Pasteveil: Show what was sent`** from the VS Code Command Palette — it lists every request made by the editor and its Claude Code, Codex, and Antigravity hooks, showing byte counts and field names (never values).

### 3. Live browser proof (`0` network requests)
Open **[pasteveil.com/proof](https://pasteveil.com/proof)** with Chrome DevTools open on the **Network** tab and test secret detection locally — **0 requests** leave the browser.

### 4. Full workspace data export & offline integrity check
Workspace owners can download every stored database table at **[pasteveil.com/your-data](https://pasteveil.com/your-data)** along with SHA-256 commitments and an offline `node verify.mjs` integrity script.

---

## Surfaces Protected

| Surface | Coverage | Install |
|---|---|---|
| **Chrome Extension** | Blocks or redacts registered secrets in pastes and multi-file uploads across browser AI tools (ChatGPT, Claude, Gemini, etc.). | [Chrome Web Store](https://chromewebstore.google.com/detail/pasteveil/ppjmfepikimghngabnnlhckcifjgbkpo) |
| **VS Code Extension** | Protects **Claude Code**, **Codex**, **Antigravity**, integrated terminal pastes, VS Code AI chat inputs, and editor files on **macOS & Linux**. | [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=pasteveil.pasteveil-vscode) |
| **CLI (`@pasteveil/cli`)** | Local Git pre-commit & pre-push hooks (`pasteveil-scan`), CI scanning, and vault imports from **1Password, HashiCorp Vault, Doppler, AWS Secrets Manager, and Infisical**. | [`npm install -g @pasteveil/cli`](https://www.npmjs.com/package/@pasteveil/cli) |
| **Admin Dashboard** | Workspace policies, redaction controls, zero-knowledge Event Log, fleet coverage, compliance reports, and `/your-data` export. | [pasteveil.com](https://pasteveil.com) |

<br />

### Deep Shell & Agent Defense
Catches indirect reads, loops, redirects, and encoded exfiltration across Claude Code, Codex, and Antigravity.

<img src="https://pasteveil.com/marketplace/03-beyond-regex-defense.png" alt="Beyond regex defense for AI coding agents" width="100%" />

### Exact Match Beyond Regex
Protects API keys, custom passwords, internal tokens, and multi-line proprietary snippets — without regex guesswork.

<img src="https://pasteveil.com/marketplace/02-proprietary-code-protection.png" alt="Proprietary code and custom secret protection" width="100%" />

### Zero-Knowledge Event Log
Records only the secret's label, surface, and decision — never the secret text, file content, or prompt.

<img src="https://pasteveil.com/marketplace/04-event-log-zero-knowledge.png" alt="Zero-knowledge Event Log" width="100%" />

---

<details>
<summary><strong>Honest Threat Boundaries</strong> (what Pasteveil does and does not claim)</summary>

<br />

- **A floor, not a wall:** Client-side hooks stop accidental leaks and common agent/shell exfiltration paths, but cannot prevent a malicious user with full OS access from intentionally bypassing local tooling.
- **Platforms:** The VS Code extension and hooks are tested live on **macOS** and **Linux** (`zsh` and `bash`). Native Windows VS Code support is in progress separately.
- **Third-party webviews without hooks:** VS Code extensions cannot read closed webview inputs from other extensions unless that tool exposes hooks (Claude Code, Codex, and Antigravity do).
- **Exact details:** Full threat model and exact outbound field inventory are published at [pasteveil.com/security](https://pasteveil.com/security) and [pasteveil.com/privacy](https://pasteveil.com/privacy).

</details>

---

## What's in This Repository

| File / Folder | Purpose |
|---|---|
| [`CRYPTOGRAPHY.md`](CRYPTOGRAPHY.md) | Key hierarchy & primitives whitepaper (Ristretto255 blind OPRF, AES-256-GCM, HKDF, split seal) |
| [`THREAT_MODEL.md`](THREAT_MODEL.md) | Attacker vs. defender threat matrix and honest boundaries |
| [`TELEMETRY.md`](TELEMETRY.md) | Exact outbound request inventory, local storage layout, and opt-out controls |
| [`demo/try-to-bypass.md`](demo/try-to-bypass.md) | 60-second dummy-secret evasion test suite (10 real prompt-injection & shell attacks to run yourself) |
| [`verify/verify-pasteveil.mjs`](verify/verify-pasteveil.mjs) | Zero-dependency offline SHA-256 verifier for installed Chrome & VS Code packages |
| [`verify/audit-local.mjs`](verify/audit-local.mjs) | Read-only local self-auditor (`0` network calls) for permissions, `sent-log.jsonl`, and hook entries |
| [`verify/release-hashes.json`](verify/release-hashes.json) | Published SHA-256 release hashes (checked daily against `pasteveil.com` via GitHub Actions) |
| [`SECURITY.md`](SECURITY.md) | Private vulnerability disclosure policy, scope, and safe harbor |
| [`SUPPORT.md`](SUPPORT.md) | Support channels and 60-second self-diagnostics |

---

## Issues, Feature Requests & Security

- **Report a bug:** [Open a bug report](https://github.com/pasteveil/pasteveil/issues/new?template=bug_report.yml) *(use dummy secrets only — never paste real credentials)*
- **Request a feature:** [Open a feature request](https://github.com/pasteveil/pasteveil/issues/new?template=feature_request.yml)
- **Security vulnerability:** **Do not open a public issue.** Read [SECURITY.md](SECURITY.md) or email **[security@pasteveil.com](mailto:security@pasteveil.com)**

---

<div align="center">
  <p>
    Built by <a href="https://www.linkedin.com/in/amit-kumar-838958226">Amit Kumar</a> &nbsp;&middot;&nbsp;
    <a href="mailto:amit@pasteveil.com">amit@pasteveil.com</a> &nbsp;&middot;&nbsp;
    <a href="https://pasteveil.com/pricing">Start a 30-day free trial (no card required)</a>
  </p>
  <p><sub>Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.</sub></p>
</div>
