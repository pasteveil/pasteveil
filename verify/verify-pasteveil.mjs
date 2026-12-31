#!/usr/bin/env node
// verify-pasteveil.mjs
//
// Hashes a Pasteveil extension folder that is installed on this machine and compares it with the hashes published
// at https://pasteveil.com/verify. It reads files and prints. It makes no network request, writes nothing and
// runs nothing from the folder.
//
//   node verify-pasteveil.mjs <installed-folder>
//   node verify-pasteveil.mjs <installed-folder> --expect <manifest-hash>
//   node verify-pasteveil.mjs <installed-folder> --against release-hashes.json
//   node verify-pasteveil.mjs <installed-folder> --files
//
// How a folder becomes one number: every file is hashed with SHA-256, the lines "<hash>  <path>" are sorted
// by path, and the manifest hash is the SHA-256 of those lines. Two things an install adds are left out, because
// they are not part of what we publish: the editor's ".vsixmanifest" file and Chrome's "_metadata" folder. The
// editor also adds a "__metadata" key to package.json, so that one file is hashed without that key.
//
// Exit code: 0 it matches, 1 it does not, 2 the folder could not be read.

import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

const LEFT_OUT_FILES = new Set([".vsixmanifest"]);
const LEFT_OUT_FOLDERS = new Set(["_metadata"]);

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/** The hash of one file. package.json is read as data, because an install rewrites its layout and adds "__metadata". */
export function hashOfFile(path, bytes) {
  if (path === "package.json") {
    try {
      const data = JSON.parse(Buffer.from(bytes).toString("utf8"));
      delete data.__metadata;
      return sha256(Buffer.from(canonical(data), "utf8"));
    } catch {
      // Not JSON: hashed as bytes, which will not match, and that is the right answer.
    }
  }
  return sha256(bytes);
}

/** The manifest hash of a list of [path, hash] pairs. */
export function manifestOf(files) {
  const lines = [...files].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([p, h]) => `${h}  ${p}\n`);
  return sha256(Buffer.from(lines.join(""), "utf8"));
}

/** Every file under a folder as [relative path with "/", hash]. A link or a special file is reported and stops the check. */
export function fingerprintFolder(folder) {
  const root = resolve(folder);
  const files = [];
  const odd = [];
  const walk = (dir, rel) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const path = rel ? `${rel}/${name}` : name;
      const info = lstatSync(full);
      if (info.isSymbolicLink() || (!info.isDirectory() && !info.isFile())) {
        odd.push(path);
      } else if (info.isDirectory()) {
        if (!(rel === "" && LEFT_OUT_FOLDERS.has(name))) walk(full, path);
      } else if (!(rel === "" && LEFT_OUT_FILES.has(name))) {
        files.push([path, hashOfFile(path, readFileSync(full))]);
      }
    }
  };
  walk(root, "");
  return { files, odd, manifest: manifestOf(files) };
}

/** Which published release this folder claims to be, from its own package.json or manifest.json. */
export function claimedSurface(files, readText) {
  const names = new Set(files.map(([p]) => p));
  try {
    if (names.has("package.json")) {
      const pkg = JSON.parse(readText("package.json"));
      if (pkg && pkg.publisher === "pasteveil") return { surface: pkg.name === "pasteveil-vscode-windows" ? "vscode-windows" : "vscode", version: String(pkg.version) };
    }
    if (names.has("manifest.json")) {
      const manifest = JSON.parse(readText("manifest.json"));
      if (manifest && manifest.manifest_version) return { surface: "chrome", version: String(manifest.version) };
    }
  } catch {
    // Unreadable: no claim.
  }
  return null;
}

/** What differs between the folder and a published release. */
export function differences(files, release) {
  const have = new Map(files);
  const want = new Map(release.files);
  return {
    changed: [...want.keys()].filter((p) => have.has(p) && have.get(p) !== want.get(p)).sort(),
    missing: [...want.keys()].filter((p) => !have.has(p)).sort(),
    extra: [...have.keys()].filter((p) => !want.has(p)).sort(),
  };
}

function main(argv) {
  const args = argv.slice(2);
  const positional = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--expect" || args[i] === "--against") i += 1;
    else if (!args[i].startsWith("--")) positional.push(args[i]);
  }
  const folder = positional[0];
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  if (!folder) {
    console.error("usage: node verify-pasteveil.mjs <installed-folder> [--expect <manifest-hash>] [--against release-hashes.json] [--files]");
    return 2;
  }
  let result;
  try {
    result = fingerprintFolder(folder);
  } catch (err) {
    console.error(`could not read ${folder}: ${err.message}`);
    return 2;
  }
  console.log("Pasteveil install check");
  console.log(`folder    ${resolve(folder)}`);
  console.log(`files     ${result.files.length}`);
  console.log(`manifest  ${result.manifest}`);
  if (args.includes("--files")) for (const [p, h] of result.files.sort((a, b) => (a[0] < b[0] ? -1 : 1))) console.log(`${h}  ${p}`);
  if (result.odd.length > 0) {
    console.log(`✗ ${result.odd.length} link or special file(s) in the folder, which a published package does not contain:`);
    for (const p of result.odd) console.log(`    ${p}`);
    return 1;
  }

  const expected = option("--expect");
  if (expected) {
    const same = expected.trim().toLowerCase() === result.manifest;
    console.log(same ? "✓ matches the manifest hash you gave" : "✗ does not match the manifest hash you gave");
    return same ? 0 : 1;
  }

  const against = option("--against");
  if (against) {
    let published;
    try {
      published = JSON.parse(readFileSync(against, "utf8"));
    } catch (err) {
      console.error(`could not read ${against}: ${err.message}`);
      return 2;
    }
    const exact = published.releases.find((r) => r.manifest === result.manifest);
    if (exact) {
      console.log(`✓ matches ${exact.name} ${exact.version} (${exact.files.length} files)`);
      return 0;
    }
    const claim = claimedSurface(result.files, (p) => readFileSync(join(resolve(folder), p), "utf8"));
    const near = claim && published.releases.find((r) => r.surface === claim.surface && r.version === claim.version);
    if (!near) {
      console.log("✗ does not match any release listed" + (claim ? `, and ${claim.surface} ${claim.version} is not one of them` : ""));
      return 1;
    }
    const d = differences(result.files, near);
    console.log(`✗ says it is ${near.name} ${near.version}, and differs from it:`);
    for (const [label, list] of [["changed", d.changed], ["missing", d.missing], ["extra", d.extra]]) {
      for (const p of list) console.log(`    ${label}  ${p}`);
    }
    return 1;
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv);
}
