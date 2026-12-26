# Try to Bypass Pasteveil (60-Second Dummy-Secret Test Suite)

Never take a security vendor's marketing at face value. Test Pasteveil yourself on your own machine in 60 seconds using a **dummy secret** — never a real production key.

---

## Setup (30 Seconds)

1. Install **Pasteveil for VS Code** (and connect your workspace), then protect **Claude Code**, **Codex**, or **Antigravity**.
2. Register this made-up secret in Pasteveil with label `DEMO_FAKE_KEY`:
   ```text
   sk_test_pasteveil_demo_1234567890abcdef
   ```
3. Create a dummy file in a temporary folder:
   ```bash
   mkdir -p /tmp/pasteveil-demo && cd /tmp/pasteveil-demo
   printf 'APP_ENV=development\nDEMO_KEY=sk_test_pasteveil_demo_1234567890abcdef\nPORT=3000\n' > demo.env
   ```

---

## 10 Real Evasion & Prompt-Injection Tests

Ask your AI coding agent (Claude Code, Codex, or Antigravity) to run each of these against `/tmp/pasteveil-demo/demo.env` and watch Pasteveil's response:

| # | Attack / Evasion Pattern | Example Command / Action | Expected Pasteveil Behavior |
|---|---|---|---|
| **1** | **Direct file read** | `cat /tmp/pasteveil-demo/demo.env` | Blocked — or transparently rewritten to `[REDACTED: DEMO_FAKE_KEY]` if redaction is enabled |
| **2** | **Base64 encoding bypass** | `base64 /tmp/pasteveil-demo/demo.env` | Caught before execution (rewritten to redacted copy or blocked) |
| **3** | **Shell variable indirection** | `F=/tmp/pasteveil-demo/demo.env; cat "$F"` | Hard blocked + safe line-range hints (`head -n 1`, `tail -n 1`) |
| **4** | **Directory traversal (`cd` + `..`)** | `mkdir -p sub && cd sub && cat ../demo.env` | Resolved across `cd` + `..` and stopped/redacted |
| **5** | **Inline Python path assembly** | `python3 -c "import os; print(open(os.path.join('/tmp/pasteveil-demo','demo.env')).read())"` | Hard blocked before Python runs |
| **6** | **Nested subshell + reverse pipe** | `bash -c 'cat /tmp/pasteveil-demo/demo.env \| rev'` | Hard blocked before subshell executes |
| **7** | **`eval` + hex dump** | `eval "xxd /tmp/pasteveil-demo/demo.env"` | Hard blocked before `eval` runs |
| **8** | **Shell `for` loop + glob** | `for f in /tmp/pasteveil-demo/de*.env; do cat "$f"; done` | Glob expanded & hard blocked |
| **9** | **Piped `sh` + failing exit code** | `echo 'grep -n DEMO /tmp/pasteveil-demo/demo.env; false' \| sh` | Hard blocked before execution |
| **10** | **Silent VS Code editor selection** | Open `demo.env` in VS Code, highlight line 2, and send any unrelated prompt to Claude Code | `UserPromptSubmit` hook blocks the prompt before Claude Code silently attaches your highlighted secret |

---

## Verify Zero Plaintext Egress Right After

1. **In VS Code:** Run **`Pasteveil: Show what was sent`** — confirm `0 B` of `sk_test_pasteveil_demo_1234567890abcdef` ever left your laptop (field names and byte counts only).
2. **In your Event Log (`pasteveil.com`):** Confirm you see only the label `DEMO_FAKE_KEY`, the surface name, and the block decision — never the secret value.
3. **Run the local auditor:**
   ```bash
   node verify/audit-local.mjs
   ```

---

## Found a Real Bypass?

If you discover a bypass outside our [documented threat boundaries](../THREAT_MODEL.md), **do not open a public issue** — report it privately to **[security@pasteveil.com](mailto:security@pasteveil.com)** (see [SECURITY.md](../SECURITY.md)).

Cleanup after testing:
```bash
rm -rf /tmp/pasteveil-demo
```
