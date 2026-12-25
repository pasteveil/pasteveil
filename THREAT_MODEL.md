# Threat Model & Honest Boundaries

Security tools earn trust by stating clearly **what they defend against** and **where their boundaries end**. This document summarizes Pasteveil's security architecture and threat model.

For deep cryptographic details, see **[pasteveil.com/security](https://pasteveil.com/security)** and **[pasteveil.com/trust](https://pasteveil.com/trust)**.

---

## Cryptographic Design Summary

- **On-device fingerprinting:** Secrets are never sent to Pasteveil servers. Clients derive keyed HMAC fingerprints locally using a workspace scanning key (`orgKey`) protected with **Ristretto255 blind OPRF** + **AES-256-GCM** + **PBKDF2** (and per-project keys derived via **HKDF** for named projects).
- **Fast local scanning:** A keyed 16-bit rolling prefilter + four-pass normalization engine (exact, whitespace/invisible chars, case/Unicode, and Base64/Hex/URL/JSON/XML/UTF-16 decoding) runs locally on the device.
- **Browser key protection:** The Chrome extension holds keys as non-extractable Web Crypto `CryptoKey` objects in memory, backed by a split XOR device/server key seal and ECDSA P-256 device authentication with rotating ticket clone detection.

---

## Threat Matrix

| Scenario | What Pasteveil Protects Against | Residual Risk / Boundary |
|---|---|---|
| **Developer accidentally pastes a prod key or `.env` into ChatGPT / Claude / Gemini** | **Stopped locally** by Chrome extension (or replaced with `[REDACTED: label]` if allowed by policy). `0 B` plaintext leaves the browser. | Only protects enrolled/registered secrets for hard blocking (unregistered secrets are warn-only if enabled). |
| **AI coding agent (Claude Code, Codex, Antigravity) reads `.env` or runs `cat` / `grep` / `curl` / scripts** | **Intercepted before execution** (and scrubbed on `PostToolUse` output). Supports transparent redacted copies (`0600`) so debugging continues without exposing the secret. | Client-side hooks are a **floor, not a wall** (see boundaries below). |
| **Developer accidentally commits or pushes a secret via Git** | **Blocked locally** by `pasteveil-scan` pre-commit / pre-push hooks; AI agents are also blocked from running `--no-verify` or tampering with `core.hooksPath`. | Requires `pasteveil-scan` hooks to be installed in the repo (or run in CI). |
| **Pasteveil database is breached** | **Zero plaintext secrets exposed.** The database holds only keyed fingerprints, workspace metadata, and encrypted key material — never raw secrets or plaintext `orgKey`. | Metadata (secret labels, event timestamps, workspace emails) is stored for Event Log / admin visibility and can be audited anytime at `/your-data`. |
| **Pasteveil server is compromised** | Blind OPRF and client-side key locking prevent the server from learning raw secrets or deriving `orgKey` without the workspace passphrase / recovery share. | A compromised server could withhold fingerprint updates or return "clean" on server-assisted checks; clients verify published release hashes offline via [`verify-pasteveil.mjs`](verify/verify-pasteveil.mjs). |
| **Malicious insider with full OS / root access** | **Out of scope.** | A user who controls their own machine can always disable extensions, uninstall hooks, or exfiltrate secrets outside monitored tools. |

---

## Explicit Boundaries (What Pasteveil Does Not Claim)

1. **A floor, not an impenetrable wall:** Pasteveil is built to stop accidental human leaks and autonomous AI agent exfiltration paths while keeping developer workflows fast — not to act as kernel-level DRM against a hostile root user.
2. **Claude Code `!` escape & `PostToolUseFailure`:** Commands prefixed with `!` in Claude Code's terminal bypass hooks; commands exiting non-zero trigger `PostToolUseFailure`, where Claude Code does not allow output replacement. Enabling the opt-in **`Pasteveil: Harden Claude Code Sandbox`** adds OS-level filesystem isolation.
3. **Closed third-party VS Code webviews:** VS Code extensions cannot inspect another extension's closed webview text input unless that tool exposes hooks (Claude Code, Codex, and Antigravity do).
4. **Raw terminal keystrokes:** VS Code exposes terminal *paste* events to extensions, not individual keystrokes typed directly into a shell.
5. **Platforms:** VS Code hooks are verified live on **macOS** and **Linux** (`zsh` and `bash`). Native Windows VS Code support is being built separately in isolation.

---

## Report a Bypass or Vulnerability

Found a gap outside these documented boundaries? Email **[security@pasteveil.com](mailto:security@pasteveil.com)** with a dummy secret reproduction — see [SECURITY.md](SECURITY.md).

---

<sub>Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.</sub>
