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
const { catCards, svcCards, INTRO } = require("./cat-cards");
const BASE = "https://reshamart.in/";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");



// ---- page hero shared by services.html and every category page -------------------------------------------
const WA = "https://wa.me/918238302010?text=Hi%20Resham%20Art%2C%20I%20need%20a%20quote";
function heroHtml({ crumbs, titleHtml, text, word }) {
  return `<section class="sh" aria-labelledby="page-title">
      <div class="sh__bg" aria-hidden="true">
        <i class="sh__blob sh__blob--a"></i><i class="sh__blob sh__blob--b"></i><i class="sh__blob sh__blob--c"></i>
        <span class="sh__word"><span>${esc(word)}</span><span>${esc(word)}</span></span>
      </div>
      <div class="container sh__wrap">
        <div class="sh__text">
          <nav aria-label="Breadcrumb">
            <ol class="breadcrumb">
              ${crumbs}
            </ol>
          </nav>
          <h1 id="page-title" data-animate="fade-up">${titleHtml}</h1>
          <p class="sh__lead" data-animate="fade-up" data-delay="0.1">${text}</p>
          <div class="sh__cta" data-animate="fade-up" data-delay="0.2">
            <a class="btn btn--primary btn--lg" href="${WA}" target="_blank" rel="noopener noreferrer">Get a Free Quote</a>
            <a class="sh__down" href="#sh-list"><span>See the list</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a>
          </div>
        </div>
      </div>
    </section>`;
}
const heroRe = /<section class="(?:sh|page-hero)[^"]*" aria-labelledby="page-title">[\s\S]*?<\/section>/;

const main = fs.readFileSync(path.join(ROOT, "services.html"), "utf8");
const marker = /<!-- CATEGORIES:START -->[\s\S]*?<!-- CATEGORIES:END -->/;
const section = (label, id, inner) => `<!-- CATEGORIES:START -->
    <section class="services-section" id="sh-list" aria-labelledby="${id}">
      <div class="container">
        <h2 class="visually-hidden" id="${id}">${esc(label)}</h2>
        ${inner}
      </div>
    </section>
<!-- CATEGORIES:END -->`;

// 1) services.html: the six main categories as cards
const catTiles = `<div class="cats" data-animate="stagger-children" data-stagger="0.1">
${catCards(data, "          ")}
        </div>`;
const servicesHero = heroHtml({
  crumbs: '<li><a href="./index.html">Home</a></li>\n              <li aria-current="page">Services</li>',
  titleHtml: 'Our <span class="hl text-outline-primary">Services</span>',
  text: "From a first logo to finished packaging, we design and print everything your brand needs. Pick a category below to see every service in it. Visit our studio on Rashtriya Shala Main Road, Rajkot, or message us for a free quote.",
  word: "SERVICES"
});
const mainOut = main.replace(heroRe, () => servicesHero).replace(marker, () => section("Service categories", "cats-title", catTiles));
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
  // hero
  const hero = heroHtml({
    crumbs: `<li><a href="./index.html">Home</a></li>\n              <li><a href="./services.html">Services</a></li>\n              <li aria-current="page">${esc(c.label)}</li>`,
    titleHtml: `${esc(c.label)} <span class="hl text-outline-primary">Services</span>`,
    text: `${esc(INTRO[c.id])} Visit our studio on Rashtriya Shala Main Road, Rajkot, or message us for a free quote.`,
    word: (c.id === "outdoor-events" ? "Outdoor and Events" : c.label).toUpperCase(),
  });
  h = h.replace(heroRe, () => hero);
  // no featured slider here; list this category's services
  h = h.replace(/\s*<!-- Featured work by service -->[\s\S]*?(?=\s*<!-- CATEGORIES:START -->)/, "\n");
  const tiles = svcCards(list, "          ");
  h = h.replace(marker, () => section(`${c.label} services`, "cat-services-title", tiles));
  fs.writeFileSync(path.join(ROOT, `${c.id}.html`), h);
  console.log(`${c.id}.html: ${n} services`);
}
