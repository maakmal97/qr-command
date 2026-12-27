/* cloudpack.mjs: what a deploy from a cloud session hands to the Cloudflare connector, since wrangler's own upload is refused there
 * (docs/DETAIL.md). One JSON: every file of public/ under wrangler's own hash (the first 32 hex digits of BLAKE3 over the file's base64
 * and its extension), and the base64 of each file that differs from the live commit.
 *   npm i --no-save @noble/hashes && node tools/cloudpack.mjs <the live commit> <out.json> */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { blake3 } from "@noble/hashes/blake3.js";
const REPO = path.resolve(import.meta.dirname, ".."), PUB = path.join(REPO, "public"), [live, out] = process.argv.slice(2);
const TYPE = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", png: "image/png", webmanifest: "application/manifest+json" };
const git = (...a) => execFileSync("git", ["-C", REPO, ...a], { encoding: "utf8" }).trim();
if (!live || !out) throw new Error("usage: node tools/cloudpack.mjs <the live commit> <out.json>");
if (git("status", "--porcelain", "--", "public")) throw new Error("public/ is not what is committed");
const changed = new Set(git("diff", "--name-only", live, "HEAD", "--", "public").split("\n")), manifest = {}, files = {};
for (const f of fs.readdirSync(PUB, { recursive: true })) {
  const p = path.join(PUB, f), ext = path.extname(f).slice(1);
  if (!fs.statSync(p).isFile()) continue;
  if (!TYPE[ext]) throw new Error("no type is known for public/" + f);
  const raw = fs.readFileSync(p), b = raw.toString("base64"), hash = Buffer.from(blake3(new TextEncoder().encode(b + ext))).toString("hex").slice(0, 32);
  manifest["/" + f] = { hash, size: raw.length };
  if (changed.has("public/" + f)) files[hash] = { b, t: TYPE[ext] };
}
fs.writeFileSync(out, JSON.stringify({ manifest, files }));
console.log(Object.keys(manifest).length + " files, " + Object.keys(files).length + " changed since " + live);
