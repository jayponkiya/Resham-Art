#!/usr/bin/env node
/*
 * Static SEO, markup and link audit for every page (project root and /services).
 *   node scripts/check-seo.js
 * Problems (exit code 1): missing/duplicate/overlong title or description, missing or multiple h1, missing or wrong
 * canonical, incomplete OG/Twitter tags, missing alt, invalid JSON-LD, missing breadcrumb, broken local links/assets,
 * broken #anchors, missing service pages, sitemap/robots/manifest/favicon problems.
 * Warnings: images without width/height.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BASE = "https://reshamart.in/";
const data = require(path.join(ROOT, "assets", "js", "services-data.js"));
const site = require(path.join(ROOT, "assets", "js", "site-config.js"));

const SKIP = new Set(["services/_template.html", "style-guide.html"]); // build source / dev page
const NOT_IN_SITEMAP = new Set(["404.html"]);
const pages = [];
for (const dir of ["", "services"]) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs)) {
    const rel = dir ? `${dir}/${f}` : f;
    if (f.endsWith(".html") && !SKIP.has(rel)) pages.push(rel);
  }
}

const issues = [];
const warn = [];
const titles = new Map(), descs = new Map();
const add = (map, key, page) => { if (!map.has(key)) map.set(key, []); map.get(key).push(page); };
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const meta = (html, attr, name) => (html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`)) || [])[1];

const REQUIRED_OG = ["og:type", "og:site_name", "og:title", "og:description", "og:url", "og:image"];
const REQUIRED_TW = ["twitter:card", "twitter:title", "twitter:description", "twitter:image"];
let schemaBlocks = 0;

for (const rel of pages) {
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const expectedUrl = BASE + (rel === "index.html" ? "" : rel);
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const desc = meta(html, "name", "description");
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const h1s = (html.match(/<h1[\s>]/g) || []).length;

  if (!/<html lang="[a-z-]+"/.test(html)) issues.push(`${rel}: missing lang on <html>`);
  if (!/<meta name="viewport"/.test(html)) issues.push(`${rel}: missing viewport meta`);
  if (!title) issues.push(`${rel}: missing <title>`);
  else { add(titles, decode(title), rel); if (decode(title).length > 60) issues.push(`${rel}: title is ${decode(title).length} chars (max 60)`); }
  if (!desc) issues.push(`${rel}: missing meta description`);
  else { add(descs, decode(desc), rel); if (decode(desc).length > 155) issues.push(`${rel}: description is ${decode(desc).length} chars (max 155)`); }

  if (!canon) issues.push(`${rel}: missing canonical`);
  else if (canon !== expectedUrl) issues.push(`${rel}: canonical is ${canon}, expected ${expectedUrl}`);

  for (const p of REQUIRED_OG) if (!meta(html, "property", p)) issues.push(`${rel}: missing ${p}`);
  for (const p of REQUIRED_TW) if (!meta(html, "name", p)) issues.push(`${rel}: missing ${p}`);
  if (meta(html, "property", "og:url") && meta(html, "property", "og:url") !== expectedUrl) issues.push(`${rel}: og:url does not match canonical`);
  if (meta(html, "property", "og:title") !== meta(html, "name", "twitter:title") && title) warn.push(`${rel}: og:title and twitter:title differ`);
  if (!/<meta name="theme-color" content="#F7F6F9"/.test(html)) issues.push(`${rel}: missing theme-color #F7F6F9`);
  if (!/<meta name="color-scheme" content="light"/.test(html)) issues.push(`${rel}: missing color-scheme light`);
  if (!/rel="manifest"/.test(html)) issues.push(`${rel}: missing manifest link`);
  if (!/rel="icon"/.test(html) || !/rel="apple-touch-icon"/.test(html)) issues.push(`${rel}: missing favicon links`);

  if (h1s === 0) issues.push(`${rel}: missing h1`);
  if (h1s > 1) issues.push(`${rel}: ${h1s} h1 elements`);

  if (rel !== "index.html" && rel !== "404.html" && !/aria-label="Breadcrumb"/.test(html)) issues.push(`${rel}: missing breadcrumb navigation`);
  if (!/<main id="main"/.test(html)) issues.push(`${rel}: missing <main id="main"> (skip link target)`);

  // images
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt=/.test(m[0])) issues.push(`${rel}: <img> without alt: ${m[0].slice(0, 80)}`);
    if (!/\swidth=/.test(m[0]) || !/\sheight=/.test(m[0])) warn.push(`${rel}: <img> without width/height: ${m[0].slice(0, 70)}`);
  }

  // JSON-LD
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      (Array.isArray(j) ? j : [j]).forEach((o) => { schemaBlocks++; if (!o["@context"] || !o["@type"]) issues.push(`${rel}: JSON-LD block without @context/@type`); });
    } catch (e) { issues.push(`${rel}: invalid JSON-LD (${e.message})`); }
  }

  // scripts: GSAP once, everything deferred, dynamic year
  const gsapN = (html.match(/gsap\.min\.js/g) || []).length, stN = (html.match(/ScrollTrigger\.min\.js/g) || []).length;
  if (gsapN !== 1 || stN !== 1) issues.push(`${rel}: GSAP loaded ${gsapN}x and ScrollTrigger ${stN}x (expected once each)`);
  for (const m of html.matchAll(/<script\b[^>]*\ssrc="[^"]+"[^>]*>/g)) if (!/\sdefer\b/.test(m[0])) issues.push(`${rel}: script without defer: ${m[0].slice(0, 80)}`);
  if (!/data-year/.test(html)) issues.push(`${rel}: footer year is not dynamic (data-year missing)`);
  if (!/classList\.add\("js"\)/.test(html)) issues.push(`${rel}: missing the html.js/anim inline script`);

  // contact data consistency
  for (const m of html.matchAll(/href="https:\/\/wa\.me\/(\d+)/g)) if (m[1] !== site.whatsapp.number) issues.push(`${rel}: WhatsApp link uses ${m[1]}`);
  for (const m of html.matchAll(/href="tel:([^"]+)"/g)) if (m[1] !== site.phone.tel) issues.push(`${rel}: tel link ${m[1]}`);
  for (const m of html.matchAll(/href="mailto:([^"?]+)/g)) if (m[1] !== site.email) issues.push(`${rel}: mailto ${m[1]}`);
  for (const m of html.matchAll(/\+91 \d{5} \d{5}/g)) if (m[0] !== site.phone.display) issues.push(`${rel}: displayed phone ${m[0]}`);

  // icon-only buttons and links need an accessible name
  for (const m of html.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    // an <img> with alt text, or visually-hidden text, gives the link its accessible name
    const visible = m[3].replace(/<img[^>]*\salt="([^"]+)"[^>]*>/g, "$1").replace(/<[^>]*>/g, "").trim();
    if (!visible && !/aria-label=/.test(m[2]) && !/aria-hidden="true"/.test(m[2])) issues.push(`${rel}: <${m[1]}> without text or aria-label: ${m[0].slice(0, 70)}`);
  }

  // ids, anchors, local links and assets
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const dir = path.posix.dirname(rel);
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let ref = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(ref)) continue;
    if (ref === "#") continue; // placeholder link (Privacy / Terms)
    if (ref.startsWith("#")) { if (!ids.has(ref.slice(1))) issues.push(`${rel}: broken in-page anchor ${ref}`); continue; }
    ref = ref.split("#")[0].split("?")[0];
    if (!ref) continue;
    let target = ref.startsWith("/") ? ref.replace(/^\/+/, "") : path.posix.normalize(path.posix.join(dir, ref));
    if (target === "" || target.endsWith("/") || target === ".") target = path.posix.join(target, "index.html");
    if (!fs.existsSync(path.join(ROOT, target))) issues.push(`${rel}: broken link/asset -> ${m[1]} (resolved ${target})`);
  }
}

for (const [t, list] of titles) if (list.length > 1) issues.push(`Duplicate title "${t}": ${list.join(", ")}`);
for (const [d, list] of descs) if (list.length > 1) issues.push(`Duplicate description "${d.slice(0, 60)}...": ${list.join(", ")}`);

// services in data file all have pages
const missingPages = data.services.filter((s) => !fs.existsSync(path.join(ROOT, "services", `${s.slug}.html`)));
missingPages.forEach((s) => issues.push(`services-data.js lists ${s.slug} but services/${s.slug}.html does not exist`));

// sitemap
const smPath = path.join(ROOT, "sitemap.xml");
if (!fs.existsSync(smPath)) issues.push("sitemap.xml is missing (run node scripts/build-sitemap.js)");
else {
  const sm = fs.readFileSync(smPath, "utf8");
  const locs = new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  for (const rel of pages) {
    if (NOT_IN_SITEMAP.has(rel)) continue;
    const u = BASE + (rel === "index.html" ? "" : rel);
    if (!locs.has(u)) issues.push(`sitemap.xml is missing ${u}`);
  }
  for (const l of locs) {
    const rel = l === BASE ? "index.html" : l.replace(BASE, "");
    if (!fs.existsSync(path.join(ROOT, rel))) issues.push(`sitemap.xml lists ${l} but the file does not exist`);
    if (SKIP.has(rel) || NOT_IN_SITEMAP.has(rel)) issues.push(`sitemap.xml lists excluded page ${l}`);
  }
}

// robots
const rbPath = path.join(ROOT, "robots.txt");
if (!fs.existsSync(rbPath)) issues.push("robots.txt is missing");
else {
  const rb = fs.readFileSync(rbPath, "utf8");
  if (!rb.includes("Sitemap: " + BASE + "sitemap.xml")) issues.push("robots.txt does not link the sitemap");
  if (!rb.includes("Disallow: /style-guide.html")) issues.push("robots.txt does not disallow /style-guide.html");
  if (!rb.includes("Disallow: /services/_template.html")) issues.push("robots.txt does not disallow /services/_template.html");
}

// manifest, favicons, og image, htaccess
const mf = path.join(ROOT, "site.webmanifest");
if (!fs.existsSync(mf)) issues.push("site.webmanifest is missing");
else {
  try {
    const j = JSON.parse(fs.readFileSync(mf, "utf8"));
    if (j.theme_color !== "#F7F6F9") issues.push("site.webmanifest theme_color is not #F7F6F9");
    (j.icons || []).forEach((i) => { if (!fs.existsSync(path.join(ROOT, i.src.replace(/^\//, "")))) issues.push(`site.webmanifest icon missing: ${i.src}`); });
  } catch (e) { issues.push("site.webmanifest is not valid JSON"); }
}
["favicon.ico", "favicon-16x16.png", "favicon-32x32.png", "apple-touch-icon.png", "android-chrome-192x192.png", "android-chrome-512x512.png"].forEach((f) => {
  if (!fs.existsSync(path.join(ROOT, "assets", "favicons", f))) issues.push(`assets/favicons/${f} is missing (run node scripts/make-favicons.js)`);
});
if (!fs.existsSync(path.join(ROOT, "assets", "images", "placeholders", "og-image.jpg"))) issues.push("og-image.jpg is missing");
if (!fs.existsSync(path.join(ROOT, ".htaccess"))) issues.push(".htaccess is missing");
if (fs.existsSync(path.join(ROOT, "style-guide.html"))) warn.push("style-guide.html still exists (delete before launch)");

console.log(`Pages checked: ${pages.length} (excluding build template)`);
console.log(`Service pages: ${data.services.length - missingPages.length} of ${data.services.length} exist`);
console.log(`Unique titles: ${titles.size}, unique descriptions: ${descs.size}, JSON-LD blocks parsed: ${schemaBlocks}`);
if (warn.length) { console.log(`\nWarnings (${warn.length}):`); warn.forEach((w) => console.log("  " + w)); }
if (issues.length) { console.log(`\nProblems (${issues.length}):`); issues.forEach((i) => console.log("  " + i)); process.exit(1); }
console.log("\nNo problems found.");
