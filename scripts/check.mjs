// Quick checks run locally (`npm run check`) and in CI.
// 1. Every JS file parses.  2. Every local file the page references exists.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

let failed = false;
const fail = msg => { console.error("✗ " + msg); failed = true; };

const jsFiles = ["config.js", ...readdirSync("js").filter(f => f.endsWith(".js")).map(f => join("js", f))];
for (const f of jsFiles) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); console.log("✓ " + f + " parses"); }
  catch (e) { fail(f + " has a syntax error:\n" + e.stderr); }
}

const html = readFileSync("index.html", "utf8");
const css = readFileSync("css/style.css", "utf8");
const refs = new Set();
for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) refs.add(m[1]);
for (const m of css.matchAll(/url\(([^)'"]+)\)/g)) if (!m[1].startsWith("data:")) refs.add(join("css", m[1]));
for (const m of readFileSync("js/main.js", "utf8").matchAll(/"(img\/[^"]+)"/g)) refs.add(m[1]);
for (const r of refs) {
  if (r.startsWith("//") || r.startsWith("mailto") || r.startsWith("tel")) continue;
  existsSync(r) ? console.log("✓ " + r + " exists") : fail("missing file: " + r);
}

if (failed) process.exit(1);
console.log("\nAll checks passed.");
