#!/usr/bin/env node
/*
 * Service categories as their own pages.
 *   - services.html shows only the main categories (tiles between CATEGORIES:START/END markers)
 *   - <category-id>.html (branding.html, stationery.html, ...) lists that category's services
 * Run after build-services.js and before sync-layout.js:  node scripts/build-categories.js
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const data = require(path.join(ROOT, "assets", "js", "services-data.js"));
const work = require(path.join(ROOT, "assets", "images", "work", "manifest.json"));
const { tile } = require("./tile-html");
const BASE = "https://reshamart.in/";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const INTRO = {
  branding: "Logos, identity cards and badges that give your business a face people remember.",
  stationery: "Business cards, letterheads, envelopes and files that make every document look official.",
  "print-marketing": "Flyers, brochures, calendars, menus and stickers that bring customers to your door.",
  packaging: "Boxes, pouches, labels and bags designed to stand out on the shelf and print crisp.",
  digital: "Social media designs that keep your brand fresh and consistent online.",
  "outdoor-events": "Flex boards, stalls, signage and danglers that get your brand noticed outdoors and at events."
};

const main = fs.readFileSync(path.join(ROOT, "services.html"), "utf8");
const marker = /<!-- CATEGORIES:START -->[\s\S]*?<!-- CATEGORIES:END -->/;
const section = (label, id, inner) => `<!-- CATEGORIES:START -->
    <section class="services-section" aria-labelledby="${id}">
      <div class="container">
        <h2 class="visually-hidden" id="${id}">${esc(label)}</h2>
        <div class="tile-grid" data-tiles>
          ${inner}
        </div>
      </div>
    </section>
<!-- CATEGORIES:END -->`;

// 1) services.html: the six main categories
const catTiles = data.categories.map((c, i) => {
  const list = data.services.filter((s) => s.category === c.id);
  const desc = `${INTRO[c.id]} ${list.length} ${list.length === 1 ? "service" : "services"}.`;
  return tile({ icon: list[0].icon, title: c.label, desc }, i + 1, `${c.id}.html`);
}).join("\n          ");
const mainOut = main.replace(marker, () => section("Service categories", "cats-title", catTiles));
if (mainOut !== main) fs.writeFileSync(path.join(ROOT, "services.html"), mainOut);
const base = mainOut;

// 2) one page per category
for (const c of data.categories) {
  const list = data.services.filter((s) => s.category === c.id);
  const n = list.length;
  const title = `${c.label} Services in Rajkot | Resham Art`;
  const names = list.map((s) => s.title);
  let desc = `${c.label} services in Rajkot by Resham Art: ${names.join(", ")}. Design and print under one roof.`;
  if (desc.length >= 155) desc = `${c.label} design and printing in Rajkot: ${names.slice(0, 4).join(", ")} and more. Get a free quote from Resham Art.`;
  const url = `${BASE}${c.id}.html`;
  let h = base;
  h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, (m, p) => `${p}${esc(desc)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, (m, p) => `${p}${esc(desc)}"`)
    .replace(/(<meta name="twitter:description" content=")[^"]*"/, (m, p) => `${p}${esc(desc)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, (m, p) => `${p}${esc(title)}"`)
    .replace(/(<meta name="twitter:title" content=")[^"]*"/, (m, p) => `${p}${esc(title)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, (m, p) => `${p}${url}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, (m, p) => `${p}${url}"`);
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE },
      { "@type": "ListItem", position: 2, name: "Services", item: BASE + "services.html" },
      { "@type": "ListItem", position: 3, name: c.label, item: url } ] },
    { "@context": "https://schema.org", "@type": "ItemList", name: `${c.label} services`, numberOfItems: n,
      itemListElement: list.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.title, url: `${BASE}services/${s.slug}.html` })) }
  ];
  h = h.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (m, a, z) => `${a}\n${JSON.stringify(ld, null, 2)}\n  ${z}`);
  // hero text
  h = h.replace(/<li aria-current="page">Services<\/li>/, () => `<li><a href="./services.html">Services</a></li>\n          <li aria-current="page">${esc(c.label)}</li>`)
    .replace(/<h1 id="page-title"([^>]*)>[\s\S]*?<\/h1>/, (m, a) => `<h1 id="page-title"${a}>${esc(c.label)} <span class="hl text-outline-primary">Services</span></h1>`)
    .replace(/(<p class="page-hero__text"[^>]*>)[\s\S]*?(<\/p>)/, (m, a, z) => `${a}${esc(INTRO[c.id])} Visit our studio on Rashtriya Shala Main Road, Rajkot, or message us for a free quote.${z}`)
    .replace(/<b>29<\/b><span>Services<\/span>/, () => `<b>${n}</b><span>${n === 1 ? "Service" : "Services"}</span>`);
  // hero pictures: this category's own work
  const pics = [];
  for (let round = 1; pics.length < 3 && round <= 3; round++) for (const s of list) { const m = (work[s.slug] || [])[round - 1]; if (m && pics.length < 3) pics.push({ s, m }); }
  let k = 0;
  h = h.replace(/<figure class="arch arch--(\d)"([^>]*)>[\s\S]*?<\/figure>/g, (all, num, attrs) => {
    const p = pics[k++]; if (!p) return all;
    const b = `assets/images/work/${p.s.slug}/${p.s.slug}-${p.m.n}`;
    return `<figure class="arch arch--${num}"${attrs}><img src="${b}-800.webp" srcset="${b}-480.webp 480w, ${b}-800.webp 800w" sizes="(max-width: 767px) 30vw, 230px" alt="${esc(p.s.title)} design by Resham Art" width="${p.m.w > 800 ? 800 : p.m.w}" height="${Math.round((p.m.h / p.m.w) * (p.m.w > 800 ? 800 : p.m.w))}" loading="eager"><figcaption>${esc(p.s.title)}</figcaption></figure>`;
  });
  // no featured slider here; list this category's services
  h = h.replace(/\s*<!-- Featured work by service -->[\s\S]*?(?=\s*<!-- CATEGORIES:START -->)/, "\n");
  const tiles = list.map((s, i) => tile(s, i + 1, `services/${s.slug}.html`)).join("\n          ");
  h = h.replace(marker, () => section(`${c.label} services`, "cat-services-title", tiles));
  fs.writeFileSync(path.join(ROOT, `${c.id}.html`), h);
  console.log(`${c.id}.html: ${n} services`);
}
