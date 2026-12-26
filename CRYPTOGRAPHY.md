# Cryptography & Key Architecture

Pasteveil is designed so that **plaintext secrets never need to leave the developer's device** — not during registration, not during team sync, and not during detection.

This document summarizes the exact cryptographic primitives and key hierarchy used across Pasteveil. For full interactive verification, see **[pasteveil.com/security](https://pasteveil.com/security)**, **[pasteveil.com/trust](https://pasteveil.com/trust)**, and **[pasteveil.com/proof](https://pasteveil.com/proof)**.

---

## Primitives at a Glance

| Purpose | Primitive / Construction | Where It Runs |
|---|---|---|
| **Workspace Scanning Key (`orgKey`)** | 32 random bytes (256-bit CSPRNG) | Generated client-side on the owner's device |
| **Passphrase Hardening** | **Ristretto255 blind OPRF** with **DLEQ** zero-knowledge proof + **PBKDF2-SHA256** (600,000 iterations) | Client blinds input; server evaluates blindly |
| **Key Encryption at Rest** | **AES-256-GCM** (authenticated encryption) | Client-side before upload |
| **Per-Project Key Isolation** | **HKDF-SHA256** (`HKDF(orgKey, projectId)`) | Client-side per named project |
| **Secret Fingerprinting** | Keyed **HMAC-SHA256** digests | On-device only (`0 B` raw secret sent) |
| **Fast Local Prefiltering** | Keyed **16-bit Rabin–Karp rolling hash** + 4-pass normalization | On-device (~8 ms typical check) |
| **Browser Key Protection** | Non-extractable Web Crypto **`CryptoKey`** in memory + split XOR (`deviceHalf` / `serverHalf`) seal | Chrome extension + server seal |
| **Device Auth & Clone Detection** | **ECDSA P-256** keypair + rotating `ticketHash` | Per-device enrollment |
| **Team Invite Key Delivery** | URL `#w2=` fragment (never sent to server) + out-of-band Security Code + one-time `keyBlob` | Peer-to-peer via admin invite link |

---

## Key Hierarchy

```mermaid
flowchart TD
    P["Workspace Passphrase + Recovery Share"] --> OPRF["Ristretto255 Blind OPRF (DLEQ verified)<br/>+ PBKDF2-SHA256 (600,000 iterations)"]
    OPRF --> KEK["Key-Encrypting Key (KEK)<br/>Derived on client only"]
    KEK -->|AES-256-GCM unwrap| ORG["Workspace Scanning Key (orgKey · 256-bit)<br/>Never stored in plaintext on server"]
    ORG -->|"General workspace"| F1["Keyed HMAC-SHA256 Fingerprints<br/>+ 16-bit Keyed Rolling Prefilter"]
    ORG -->|"HKDF(orgKey, projectId)"| PROJ["Named Project Key<br/>Cryptographically isolated per project"]
    PROJ --> F2["Project-Scoped Keyed HMAC Fingerprints"]
    F1 --> SCAN["On-Device Scanner<br/>Chrome · VS Code · Claude Code · Codex · Antigravity · Git CLI"]
    F2 --> SCAN
```

---

## How Each Flow Protects Plaintext

### 1. Secret Registration (`0 B` Plaintext Upload)
1. You enter a secret into the browser extension or CLI (`pasteveil-import` / `pasteveil-fingerprint`).
2. The client normalizes the value and computes its **keyed HMAC-SHA256 fingerprint** (and rolling-hash prefilter entry) using the local workspace/project scanning key.
3. Only the **fingerprint** and your chosen **label** (e.g. `STRIPE_LIVE_KEY`) are uploaded to `pasteveil.com`. The raw secret never leaves the device.

### 2. Blind OPRF Key Lock (Database Breach Resistance)
- Even if an attacker obtains a full copy of the Pasteveil database, they **cannot** run an offline brute-force attack against workspace passphrases without the server's OPRF secret, and they **cannot** recover `orgKey` without the workspace passphrase or recovery kit.
- Clients verify the server's **DLEQ (Discrete Log Equality) proof** on every OPRF response so a misbehaving server cannot silently substitute a weak or mismatched evaluation.

### 3. Team Invites Without Server Visibility
- When an admin invites a teammate, the wrapping secret is placed in the **URL `#w2=` fragment** (which browsers never send in HTTP requests) paired with an out-of-band **Security Code** and a one-time encrypted `keyBlob`.
- The invited device unwraps `orgKey` (or the project key) locally and never sends it back in plaintext.

### 4. Browser Storage & Device Clone Detection
- Inside Chrome, the active scanning key is held as a **non-extractable Web Crypto `CryptoKey`** in memory.
- At rest, the seal is split across a local `deviceHalf` and a server-held `serverHalf` (XOR-combined only after authenticated device check-in).
- Each device authenticates with an **ECDSA P-256** keypair and a rotating `ticketHash` — if a cloned browser profile replays an old ticket, the clone is detected and revoked.

### 5. Local Verification & Offline Integrity
- **Offline bundle hashes:** Verify installed Chrome and VS Code packages against published SHA-256 manifests using [`verify/verify-pasteveil.mjs`](verify/verify-pasteveil.mjs).
- **Zero-network proof lab:** Open [pasteveil.com/proof](https://pasteveil.com/proof) with DevTools Network tab open (`0` requests).
- **Full database export:** Workspace owners can download every stored row and verify SHA-256 commitments offline at [pasteveil.com/your-data](https://pasteveil.com/your-data).

---

<sub>Found a cryptographic weakness or implementation bug? Report it privately to [security@pasteveil.com](mailto:security@pasteveil.com) — see [SECURITY.md](SECURITY.md). Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.</sub>
