#!/usr/bin/env node
/**
 * Pasteveil Local Self-Audit Script ("Catch Us Lying")
 *
 * Zero dependencies. Zero network calls. Strictly read-only.
 * Never reads or prints session keys or secrets.
 *
 * What it checks on your own macOS / Linux machine:
 *   1. File & directory permissions in ~/.config/pasteveil (expects 0700 / 0600)
 *   2. Outbound request summary from ~/.config/pasteveil/sent-log.jsonl
 *      (total requests, total bytes, unique field names, any UNDECLARED fields)
 *   3. Exact Pasteveil hook entries installed in Claude Code, Codex, and Antigravity
 *
 * Usage:
 *   node verify/audit-local.mjs
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const home = os.homedir();
const configDir = process.env.PASTEVEIL_CONFIG_DIR || path.join(home, ".config", "pasteveil");

const fmtMode = (mode) => "0" + (mode & 0o777).toString(8);

console.log("Pasteveil Local Self-Audit (read-only, 0 network calls)");
console.log("=".repeat(56));
console.log(`Config directory: ${configDir}\n`);

// 1. Check permissions in ~/.config/pasteveil
console.log("1. Local Storage & Permissions");
if (!fs.existsSync(configDir)) {
  console.log("   [INFO] ~/.config/pasteveil does not exist (Pasteveil VS Code/CLI not connected on this machine).\n");
} else {
  const dirStat = fs.statSync(configDir);
  const dirMode = fmtMode(dirStat.mode);
  const dirOk = (dirStat.mode & 0o077) === 0;
  console.log(`   ${dirOk ? "[OK]" : "[WARN]"} ${configDir} (${dirMode}${dirOk ? " — owner only" : " — group/world readable!"})`);

  const filesToCheck = ["session.json", "secrets-cache.json", "sent-log.jsonl"];
  for (const name of filesToCheck) {
    const full = path.join(configDir, name);
    if (!fs.existsSync(full)) {
      console.log(`   [INFO] ${name} not present`);
      continue;
    }
    const st = fs.statSync(full);
    const mode = fmtMode(st.mode);
    const ok = (st.mode & 0o077) === 0;
    console.log(`   ${ok ? "[OK]" : "[WARN]"} ${name} (${mode}, ${st.size} bytes)`);
  }
  console.log("");
}

// 2. Audit ~/.config/pasteveil/sent-log.jsonl (field names & byte counts only)
console.log("2. Outbound Request Audit (sent-log.jsonl)");
const sentLogPath = path.join(configDir, "sent-log.jsonl");
if (!fs.existsSync(sentLogPath)) {
  console.log("   [INFO] No sent-log.jsonl found yet.\n");
} else {
  const raw = fs.readFileSync(sentLogPath, "utf8");
  const lines = raw.split(/\r?\n/).filter(Boolean);
  let totalBytes = 0;
  let undeclaredCount = 0;
  const senders = new Set();
  const endpoints = new Set();
  const fieldNames = new Set();

  for (const line of lines) {
    try {
      const entry = JSON.parse(line);
      if (typeof entry.bytes === "number") totalBytes += entry.bytes;
      if (typeof entry.requestBytes === "number") totalBytes += entry.requestBytes;
      if (entry.sender) senders.add(String(entry.sender));
      if (entry.source) senders.add(String(entry.source));
      if (entry.path) endpoints.add(String(entry.path));
      if (entry.endpoint) endpoints.add(String(entry.endpoint));

      const fields = Array.isArray(entry.fields)
        ? entry.fields
        : Array.isArray(entry.fieldNames)
          ? entry.fieldNames
          : [];
      for (const f of fields) {
        const s = String(f);
        fieldNames.add(s);
        if (s.includes("NOT DECLARED")) undeclaredCount++;
      }
      if (Array.isArray(entry.undeclared) && entry.undeclared.length > 0) {
        undeclaredCount += entry.undeclared.length;
      }
    } catch {
      // Ignore malformed trailing line
    }
  }

  console.log(`   Requests logged : ${lines.length}`);
  console.log(`   Total bytes     : ${totalBytes}`);
  console.log(`   Senders         : ${senders.size ? [...senders].join(", ") : "(none)"}`);
  console.log(`   Endpoints       : ${endpoints.size ? [...endpoints].join(", ") : "(none)"}`);
  console.log(`   Field names     : ${fieldNames.size ? [...fieldNames].sort().join(", ") : "(none)"}`);
  console.log(`   Undeclared      : ${undeclaredCount === 0 ? "0 [OK]" : `${undeclaredCount} [CHECK THIS!]`}\n`);
}

// 3. Check installed hook entries in Claude Code, Codex, and Antigravity
console.log("3. Installed AI Agent Hook Entries");
const hookFiles = [
  { tool: "Claude Code", file: path.join(home, ".claude", "settings.json") },
  { tool: "Codex", file: path.join(process.env.CODEX_HOME || path.join(home, ".codex"), "hooks.json") },
  { tool: "Antigravity", file: path.join(home, ".gemini", "config", "hooks.json") },
];

for (const { tool, file } of hookFiles) {
  if (!fs.existsSync(file)) {
    console.log(`   [INFO] ${tool}: ${file} not found`);
    continue;
  }
  const content = fs.readFileSync(file, "utf8");
  const matches = content.split(/\r?\n/).filter((l) => /pasteveil/i.test(l));
  console.log(`   [OK]   ${tool}: ${matches.length} Pasteveil hook line(s) in ${file}`);
}

console.log("\nDone. To also verify installed extension hashes offline, run:");
console.log("   node verify/verify-pasteveil.mjs");
