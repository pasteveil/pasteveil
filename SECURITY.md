# Security Policy

Pasteveil is built for security-conscious engineering teams. We treat every credible vulnerability and leak-bypass report as top priority and welcome responsible, good-faith security research.

> [!CAUTION]
> **Do not open a public GitHub issue for security vulnerabilities or secret-leak bypasses.**
> Report privately to **[security@pasteveil.com](mailto:security@pasteveil.com)** and never include real production credentials — always use dummy values (e.g. `sk_test_dummy_12345`).

---

## Supported Surfaces

Security fixes are shipped to the latest release of each active surface:

| Surface | Channel | Status |
|---|---|---|
| **Chrome Extension** | Chrome Web Store (`1.0.x`) | Supported |
| **VS Code Extension** | VS Code Marketplace (`0.1.x`, macOS & Linux) | Supported |
| **CLI (`@pasteveil/cli`)** | npm (`1.6.x`) | Supported |
| **Web Platform & API** | `pasteveil.com` | Supported |

---

## Reporting a Vulnerability

Send an email to **[security@pasteveil.com](mailto:security@pasteveil.com)** with:

1. **Affected surface & version** (e.g. VS Code extension `0.1.124` on macOS, Chrome `1.0.48`, CLI `1.6.33`, or API endpoint).
2. **AI tool or browser context** (e.g. Claude Code, Codex, Antigravity, ChatGPT, Git hook).
3. **Minimal reproduction steps** using a **dummy secret** (`sk_test_dummy_12345`).
4. **Expected vs. actual behavior** (including any sanitized output from `Pasteveil: Show what was sent` if relevant).

Full disclosure policy: **[pasteveil.com/security#disclosure](https://pasteveil.com/security#disclosure)**

---

## Scope

### In Scope
- **Secret-leak bypasses** where a registered secret leaves the device through a supported surface (Chrome paste/file upload, Claude Code / Codex / Antigravity hooks, Git hooks) outside documented boundaries.
- **Zero-plaintext violations** where raw secret text, source code, file paths, or prompts are transmitted to Pasteveil servers.
- **Cryptography & key handling** issues (blind OPRF, workspace key lock, device key seal, invite links, recovery kit).
- **Authentication, authorization & tenant isolation** bugs (session/device revocation, RBAC, cross-workspace access, billing integrity).

### Out of Scope
- Documented client-side threat boundaries (listed explicitly on [pasteveil.com/security](https://pasteveil.com/security)).
- Denial-of-service (DoS), volumetric traffic floods, or automated scanner noise without a demonstrable security impact.
- Social engineering, phishing, or attacks requiring physical access to an already-unlocked developer machine.

---

## Coordinated Disclosure & Safe Harbor

- **Good-faith research:** We will not pursue legal action against researchers who test in good faith against their own workspaces, avoid accessing other customers' data, and report findings privately.
- **Coordinated timeline:** Please give us reasonable time to validate, ship a fix, and protect users before public disclosure.
- **Credit:** With your permission, we are happy to credit confirmed security findings in our public changelog.

---

## Verify Pasteveil Independently

| Check | How to verify |
|---|---|
| **Zero-network browser scan** | Open [pasteveil.com/proof](https://pasteveil.com/proof) with DevTools Network tab open (`0` requests) |
| **Offline package integrity** | Run `curl -fsSLO https://pasteveil.com/verify-pasteveil.mjs && node verify-pasteveil.mjs` ([details](https://pasteveil.com/verify)) |
| **Outbound telemetry audit** | Run `Pasteveil: Show what was sent` in VS Code (field names & bytes, never values) |
| **Full database export** | Download every stored row + `node verify.mjs` at [pasteveil.com/your-data](https://pasteveil.com/your-data) |
| **Architecture & privacy** | [Trust Center](https://pasteveil.com/trust) · [Security](https://pasteveil.com/security) · [Privacy](https://pasteveil.com/privacy) |

---

<sub>Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.</sub>
