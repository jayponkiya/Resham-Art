#!/usr/bin/env node
/*
 * Sync header/footer partials into every page.
 * Usage: node scripts/sync-layout.js
 *
 * - Reads partials/header.html, partials/footer.html and partials/cta.html (CTA START/END markers, optional)
 * - Replaces content between <!-- HEADER START --> / <!-- HEADER END --> (and FOOTER) in
 *   every .html file in the project root and in /services
 * - Replaces {{root}} with "./" (root pages) or "../" (pages in /services)
 * - Adds aria-current="page" to the link that points at the current page
 *   (aria-current="true" on the Services link when inside /services/)
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
// Services mega menu (desktop) and grouped list (mobile) are generated from assets/js/services-data.js
const svc = require(path.join(ROOT, "assets", "js", "services-data.js"));
const arrow = '<svg class="mega__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
const megaCats = svc.categories.map((c, i) => {
  const list = svc.services.filter((s) => s.category === c.id);
  const cards = list.map((s) => `<li><a class="mega__svc" href="{{root}}services/${s.slug}.html"><span class="mega__ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.icon}</svg></span><span class="mega__svctext"><strong>${s.title}</strong><small>${s.desc}</small></span></a></li>`).join("");
  return `<div class="mega__cat"><a class="mega__tab" href="{{root}}services.html#${c.id}"><span class="mega__tabnum">0${i + 1}</span><span class="mega__tabtxt"><strong>${c.label}</strong><small>${list.length} service${list.length === 1 ? "" : "s"}</small></span>${arrow}</a><div class="mega__panel"><p class="mega__panelhead">${c.label}</p><ul class="mega__svcs">${cards}</ul></div></div>`;
}).join("\n                ");
const MEGA = `<div class="mega" id="mega-services">
            <div class="mega__inner">
              <div class="mega__cats">
                ${megaCats}
              </div>
              <div class="mega__foot">
                <p><strong>${svc.services.length} design and print services</strong> under one roof. Not sure what you need? Just ask.</p>
                <a class="btn btn--primary btn--sm" href="{{root}}services.html">View All ${svc.services.length} Services</a>
              </div>
            </div>
          </div>`;
const MOBILE = `<ul class="mobile-nav__sub-list">
              <li><a class="mobile-nav__sub-link" href="{{root}}services.html">All ${svc.services.length} services</a></li>
              ${svc.categories.map((c) => `<li><a class="mobile-nav__cat" href="{{root}}services.html#${c.id}">${c.label}</a></li>\n              ` +
    svc.services.filter((s) => s.category === c.id).map((s) => `<li><a class="mobile-nav__sub-link" href="{{root}}services/${s.slug}.html">${s.title}</a></li>`).join("\n              ")).join("\n              ")}
            </ul>`;
const header = fs.readFileSync(path.join(ROOT, "partials", "header.html"), "utf8").trim()
  .replace("{{MEGA_MENU}}", () => MEGA).replace("{{MOBILE_SERVICES}}", () => MOBILE);
const footer = fs.readFileSync(path.join(ROOT, "partials", "footer.html"), "utf8").trim();
// Optional per-page line shown above the footer's bottom bar ({{PAGE_NOTE}} in partials/footer.html)
const PAGE_NOTES = { "clients.html": '<p class="site-footer__note">Logos shown on this page are the property of their respective owners.</p>' };

const cta = fs.readFileSync(path.join(ROOT, "partials", "cta.html"), "utf8").trim().split("\n").map((l) => "    " + l).join("\n");

function listPages() {
  const pages = [];
  for (const dir of ["", "services"]) {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs)) {
      if (f.endsWith(".html")) pages.push(dir ? `${dir}/${f}` : f);
    }
  }
  return pages;
}

function markCurrent(html, pageRel) {
  const pageDir = path.posix.dirname(pageRel);
  const inServices = pageRel.startsWith("services/");
  return html.replace(/<a\b([^>]*?)\shref="([^"]*)"([^>]*)>/g, (m, before, href, after) => {
    if (/^(https?:|mailto:|tel:|#)/.test(href)) return m;
    let target = path.posix.normalize(path.posix.join(pageDir, href));
    if (target.endsWith("/") || target === ".") target = path.posix.join(target, "index.html");
    if (target === "index.html" || target === "./index.html") target = "index.html";
    if (target === pageRel) return `<a${before} href="${href}"${after} aria-current="page">`;
    if (inServices && target === "services.html") return `<a${before} href="${href}"${after} aria-current="true">`;
    return m;
  });
}

function inject(html, name, block) {
  const re = new RegExp(`<!-- ${name} START -->[\\s\\S]*?<!-- ${name} END -->`);
  if (!re.test(html)) return null;
  const replacement = `<!-- ${name} START -->\n${block}\n<!-- ${name} END -->`;
  return html.replace(re, () => replacement);
}

let updated = 0;
for (const rel of listPages()) {
  const file = path.join(ROOT, rel);
  let html = fs.readFileSync(file, "utf8");
  // 404.html is served for any missing URL (even nested ones), so it needs root-absolute links
  const root = rel === "404.html" ? "/" : rel.includes("/") ? "../" : "./";
  const prep = (block) => markCurrent(block.split("{{root}}").join(root), rel);

  const withHeader = inject(html, "HEADER", prep(header));
  if (withHeader === null) { console.warn(`! ${rel}: HEADER markers missing, skipped`); continue; }
  const withFooter = inject(withHeader, "FOOTER", prep(PAGE_NOTES[rel] ? footer.replace("{{PAGE_NOTE}}", () => PAGE_NOTES[rel]) : footer.replace(/^[ \t]*\{\{PAGE_NOTE\}\}\n/m, "")));
  if (withFooter === null) { console.warn(`! ${rel}: FOOTER markers missing, skipped`); continue; }

  // Shared CTA banner (optional: only pages carrying the CTA markers)
  const withCta = inject(withFooter, "CTA", prep(cta)) || withFooter;

  if (withCta !== html) {
    fs.writeFileSync(file, withCta);
    updated++;
    console.log(`  updated ${rel}`);
  } else {
    console.log(`  unchanged ${rel}`);
  }
}
console.log(`Done. ${updated} file(s) updated.`);
