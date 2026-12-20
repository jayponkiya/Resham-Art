#!/usr/bin/env node
/*
 * Generate sitemap.xml for https://reshamart.in from the HTML files in the project root and /services.
 *   node scripts/build-sitemap.js
 * Excludes 404.html, services/_template.html and style-guide.html. lastmod = file modified date.
 * Priority: home 1.0, services.html 0.9, service detail pages 0.8, other pages 0.7.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BASE = "https://reshamart.in/";
const EXCLUDE = new Set(["404.html", "style-guide.html", "services/_template.html"]);

const pages = [];
for (const dir of ["", "services"]) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs)) {
    const rel = dir ? `${dir}/${f}` : f;
    if (f.endsWith(".html") && !EXCLUDE.has(rel)) pages.push(rel);
  }
}

const cats = require(path.join(ROOT, "assets", "js", "services-data.js")).categories.map((c) => `${c.id}.html`);
const meta = (rel) => {
  if (rel === "index.html") return { loc: BASE, priority: "1.0", changefreq: "weekly" };
  if (cats.includes(rel)) return { loc: BASE + rel, priority: "0.8", changefreq: "monthly" };
  if (rel === "services.html") return { loc: BASE + rel, priority: "0.9", changefreq: "monthly" };
  if (rel.startsWith("services/")) return { loc: BASE + rel, priority: "0.8", changefreq: "monthly" };
  if (rel === "portfolio.html") return { loc: BASE + rel, priority: "0.7", changefreq: "weekly" };
  return { loc: BASE + rel, priority: "0.7", changefreq: "monthly" };
};
const order = (rel) => (rel === "index.html" ? 0 : rel === "services.html" ? 1 : rel.startsWith("services/") ? 3 : 2);
pages.sort((a, b) => order(a) - order(b) || a.localeCompare(b));

const urls = pages.map((rel) => {
  const m = meta(rel);
  const lastmod = fs.statSync(path.join(ROOT, rel)).mtime.toISOString().slice(0, 10);
  return `  <url>\n    <loc>${m.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${m.changefreq}</changefreq>\n    <priority>${m.priority}</priority>\n  </url>`;
});
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml);
console.log(`sitemap.xml written with ${pages.length} URLs`);
