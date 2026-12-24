#!/usr/bin/env node
/*
 * Bundle + minify the site CSS into ONE file (fewer render-blocking requests):   node scripts/build-css.js
 *   assets/css/*.css (source, edit these)  ->  assets/css/site.min.css (what pages load)
 * It also rewrites the <link rel="stylesheet"> block of every page and services/_template.html to that single file.
 * Run it LAST (after build-services / sync-layout), every time CSS or the page templates change.
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const CSS = path.join(ROOT, "assets", "css");
const ORDER = ["variables", "fonts", "base", "layout", "components", "pages", "service-detail", "services-hero", "header-over", "journey", "infinity", "cursor", "protect", "slider", "showcase", "stats", "intro", "light", "orange", "buttons"];

function minify(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/\s*,\s*/g, ",")
    .replace(/:\s+/g, ":")
    .trim();
}
const twoColours = require("./two-colours");
// the preloader and the buttons keep their orange
const out = ORDER.map((n) => { const css = minify(fs.readFileSync(path.join(CSS, n + ".css"), "utf8")); return n === "intro" || n === "buttons" ? css : twoColours(css); }).join("\n");
fs.writeFileSync(path.join(CSS, "site.min.css"), out);
console.log(`site.min.css ${(out.length / 1024).toFixed(0)} KB from ${ORDER.length} files`);

const files = [];
for (const dir of ["", "services"]) for (const f of fs.readdirSync(path.join(ROOT, dir))) if (f.endsWith(".html")) files.push(path.join(ROOT, dir, f));
let n = 0;
for (const f of files) {
  const html = fs.readFileSync(f, "utf8");
  const one = /[ \t]*<link rel="stylesheet" href="((?:\.\.\/|\/)?)assets\/css\/(?!site\.min)[\w-]+\.css">\r?\n?/g;
  const prefix = path.basename(f) === "404.html" ? "/" : f.includes(path.sep + "services" + path.sep) ? "../" : "";
  const bundle = `  <link rel="stylesheet" href="${prefix}assets/css/site.min.css">\n`;
  let first = true, next = html.replace(one, () => { if (first && !html.includes("site.min.css")) { first = false; return bundle; } first = false; return ""; });
  if (next !== html) { fs.writeFileSync(f, next); n++; }
  else if (!html.includes("site.min.css")) console.warn("! no stylesheet link in", path.relative(ROOT, f));
}
console.log(`${n} page(s) rewritten to load the single bundle`);
