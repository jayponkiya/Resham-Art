#!/usr/bin/env node
/*
 * Lock in the font set the client chose and remove the preview tooling.
 *   node scripts/finalize-font.js 2
 *
 * What it does (all pages incl. services/_template.html):
 *   - sets <html data-font="N"> permanently
 *   - keeps only the Google Fonts families option N needs (removes the other imports)
 *   - removes everything between FONT-PREVIEW-START / FONT-PREVIEW-END and deletes assets/js/font-preview.js
 *   - rewrites assets/css/fonts.css so it only contains option N plus the utility classes
 * After running it, rebuild service pages: node scripts/build-services.js && node scripts/sync-layout.js && node scripts/check-seo.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const opt = process.argv[2];
if (!["1", "2", "3"].includes(opt)) {
  console.error("Usage: node scripts/finalize-font.js <1|2|3>");
  process.exit(1);
}

const FAMILIES = {
  1: ["family=Inter:wght@400;500;600", "family=Syne:wght@600;700;800"],
  2: ["family=Bungee", "family=Bungee+Outline", "family=Poppins:wght@400;500;600"],
  3: ["family=Archivo+Black", "family=DM+Sans:wght@400;500;600", "family=Londrina+Outline"]
};
const FONT_URL = "https://fonts.googleapis.com/css2?" + FAMILIES[opt].join("&") + "&display=swap";

// ---- HTML pages ----
const htmlFiles = [];
for (const f of fs.readdirSync(ROOT)) if (f.endsWith(".html")) htmlFiles.push(path.join(ROOT, f));
const sdir = path.join(ROOT, "services");
if (fs.existsSync(sdir)) for (const f of fs.readdirSync(sdir)) if (f.endsWith(".html")) htmlFiles.push(path.join(sdir, f));

let changed = 0;
for (const file of htmlFiles) {
  const before = fs.readFileSync(file, "utf8");
  let s = before;
  s = s.replace(/[ \t]*<!-- FONT-PREVIEW-START -->[\s\S]*?<!-- FONT-PREVIEW-END -->[ \t]*\n?/g, "");
  s = s.replace(/[ \t]*<!-- FONTS-GOOGLE -->\n/g, "");
  s = s.replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"]*/g, FONT_URL);
  s = s.replace(/<html([^>]*?)>/, (m, attrs) => {
    attrs = attrs.replace(/\sdata-font="[^"]*"/, "");
    return `<html${attrs} data-font="${opt}">`;
  });
  if (s !== before) { fs.writeFileSync(file, s); changed++; }
}

// ---- preview widget ----
const pv = path.join(ROOT, "assets", "js", "font-preview.js");
if (fs.existsSync(pv)) fs.unlinkSync(pv);

// ---- fonts.css ----
const cssFile = path.join(ROOT, "assets", "css", "fonts.css");
const css = fs.readFileSync(cssFile, "utf8");

function splitTop(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) { let j = i; while (j < src.length && /\s/.test(src[j])) j++; out.push({ t: "ws", x: src.slice(i, j) }); i = j; continue; }
    if (src.startsWith("/*", i)) { const j = src.indexOf("*/", i) + 2; out.push({ t: "c", x: src.slice(i, j) }); i = j; continue; }
    let j = i; while (j < src.length && src[j] !== "{") j++;
    const head = src.slice(i, j); let d = 0, k = j;
    for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (d === 0) break; } }
    out.push({ t: "r", head, body: src.slice(j + 1, k) }); i = k + 1;
  }
  return out;
}
function splitSel(h) {
  const o = []; let d = 0, cur = "";
  for (const c of h) {
    if (c === "(" || c === "[") d++;
    if (c === ")" || c === "]") d--;
    if (c === "," && d === 0) { o.push(cur.trim()); cur = ""; } else cur += c;
  }
  o.push(cur.trim());
  return o;
}
const RE_ANY = /html\[data-font="(\d)"\]/;
let out = "";
for (const it of splitTop(css)) {
  if (it.t === "ws") { out += it.x; continue; }
  if (it.t === "c") {
    // drop option comments of other options, keep the rest
    const m = it.x.match(/OPTION (\d)/);
    if (m && m[1] !== opt) continue;
    if (/Typography options\. Switch with/.test(it.x)) { out += `/* Typography: option ${opt} (chosen by the client). Tokens: --font-heading, --font-body, --font-accent. */`; continue; }
    out += it.x; continue;
  }
  const sels = splitSel(it.head);
  const hasAttr = sels.some((s) => RE_ANY.test(s));
  if (!hasAttr) {
    // the default :root block (option 1 defaults) is replaced by the chosen option's block
    if (sels.length === 1 && sels[0] === ":root" && /--font-heading/.test(it.body)) continue;
    out += it.head + "{" + it.body + "}"; continue;
  }
  const keep = sels.filter((s) => { const m = s.match(RE_ANY); return !m || m[1] === opt; });
  if (!keep.length) continue;
  const rewritten = keep.map((s) => s.replace(/^html\[data-font="\d"\]\s*$/, ":root").replace(/html\[data-font="\d"\]\s*/, "html "));
  let body = it.body;
  if (rewritten.length === 1 && rewritten[0] === ":root") body = body.replace(/\n\s*font-synthesis: none;/, "\n  font-synthesis: none;") + (/--font-head:/.test(body) ? "" : "  --font-head: var(--font-heading);\n");
  out += rewritten.join(",\n") + " {" + body + "}";
}
fs.writeFileSync(cssFile, out.replace(/\n{3,}/g, "\n\n"));

console.log(`Option ${opt} locked in.`);
console.log(`- ${changed} HTML file(s) updated (preview removed, fonts trimmed, data-font="${opt}" set)`);
console.log("- assets/js/font-preview.js deleted");
console.log("- assets/css/fonts.css reduced to option " + opt);
console.log("Next: node scripts/build-services.js && node scripts/sync-layout.js && node scripts/check-seo.js");
