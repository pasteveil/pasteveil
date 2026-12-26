# Offline Package Verification

This folder mirrors the public offline verification script and SHA-256 release manifests published on [pasteveil.com/verify](https://pasteveil.com/verify):

- [`verify-pasteveil.mjs`](verify-pasteveil.mjs) — Zero-dependency Node.js script that hashes your locally installed Pasteveil Chrome extension or VS Code extension and compares it against published release hashes.
- [`release-hashes.json`](release-hashes.json) — Published SHA-256 hashes for shipped Pasteveil client releases.
- [`audit-local.mjs`](audit-local.mjs) — Zero-dependency, read-only local self-auditor ("catch us lying") that checks `~/.config/pasteveil` permissions, summarizes every outbound request in `sent-log.jsonl` (flagging any undeclared fields), and lists installed AI agent hook entries.

## Run Locally

```bash
# 1. Verify installed Chrome / VS Code package SHA-256 hashes offline
node verify/verify-pasteveil.mjs

# 2. Audit local permissions, outbound request log, and installed hooks (0 network calls)
node verify/audit-local.mjs
```

Or fetch directly from `pasteveil.com`:

```bash
curl -fsSLO https://pasteveil.com/verify-pasteveil.mjs
node verify-pasteveil.mjs
```

## Automated Live Parity Check

Our GitHub Actions workflow ([`verify-integrity.yml`](../.github/workflows/verify-integrity.yml)) automatically compares `verify/verify-pasteveil.mjs` and `verify/release-hashes.json` in this repository against the live files served at `https://pasteveil.com/` byte-for-byte.
