#!/usr/bin/env node
/*
 * Build portfolio.html from assets/js/portfolio-data.js: head tags, JSON-LD, and the first 12 projects as static HTML
 * (portfolio.js re-renders all projects from the same data in the browser).
 *   node scripts/build-portfolio.js   then   node scripts/sync-layout.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const data = require(path.join(ROOT, "assets", "js", "portfolio-data.js"));
const file = path.join(ROOT, "portfolio.html");
let s = fs.readFileSync(file, "utf8");

const BASE = "https://reshamart.in/";
const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const labels = Object.fromEntries(data.categories.map((c) => [c.id, c.label]));
const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';

const title = "Portfolio | Our Design and Print Work | Resham Art";
const desc = "See Resham Art's portfolio: logo design, social media, printing, packaging and branding projects for businesses in Rajkot.";
if (title.length >= 60 || desc.length >= 155) throw new Error("title/description too long");

s = s.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
s = s.replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`);
for (const [k, v] of [["og:title", title], ["og:description", desc], ["twitter:title", title], ["twitter:description", desc]]) {
  s = s.replace(new RegExp(`(<meta (?:property|name)="${k}" content=")[^"]*(")`), `$1${esc(v)}$2`);
}

const ld = [
  {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE },
      { "@type": "ListItem", position: 2, name: "Portfolio", item: BASE + "portfolio.html" }
    ]
  },
  {
    "@context": "https://schema.org", "@type": "ImageGallery",
    name: "Resham Art portfolio", url: BASE + "portfolio.html",
    description: desc,
    publisher: { "@type": "LocalBusiness", "@id": BASE + "#business", name: "Resham Art" },
    image: data.projects.map((p) => ({
      "@type": "ImageObject", name: `${p.title} design sample by Resham Art`, description: p.description,
      contentUrl: BASE + p.image, caption: p.title, genre: labels[p.category]
    }))
  }
];
const ldBlock = `  <!-- Structured data -->\n  <script type="application/ld+json">\n${JSON.stringify(ld, null, 2).replace(/</g, "\\u003c")}\n  </script>\n`;
if (/<!-- Structured data -->[\s\S]*?<\/script>\n/.test(s)) s = s.replace(/  <!-- Structured data -->[\s\S]*?<\/script>\n/, () => ldBlock);
else s = s.replace("</head>", () => ldBlock + "</head>");
s = s.replace(/<body[^>]*>/, '<body class="portfolio-page">');

const item = (p) => {
  const mid = p.widths.includes(800) ? 800 : p.widths[p.widths.length - 1];
  const h = Math.round((mid * p.h) / p.w);
  const srcset = p.widths.map((w) => `${p.base}-${w}.webp ${w}w`).join(", ");
  return `            <li class="pf-item" data-id="${p.id}" data-category="${p.category}">
              <a class="pf-card" href="${p.image}" data-pf-id="${p.id}" style="aspect-ratio: ${p.w} / ${p.h}">
                <img src="${p.base}-${mid}.webp" srcset="${srcset}" sizes="(min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw" alt="${esc(p.title + " design sample by Resham Art")}" width="${mid}" height="${h}" loading="lazy">
                <span class="badge pf-card__badge">${esc(labels[p.category])}</span>
                <span class="pf-card__overlay"><span class="pf-card__view">${EYE}</span><span class="visually-hidden">View ${esc(p.title)}</span></span>
              </a>
              <div class="pf-item__info"><h3 class="pf-item__title">${esc(p.title)}</h3></div>
            </li>`;
};
const staticItems = data.projects.slice(0, 12).map(item).join("\n");

const main = `  <main id="main">

    <!-- Page hero -->
    <section class="page-hero" aria-labelledby="page-title">
      <div class="container">
        <nav aria-label="Breadcrumb">
          <ol class="breadcrumb">
            <li><a href="./">Home</a></li>
            <li aria-current="page">Portfolio</li>
          </ol>
        </nav>
        <h1 id="page-title" data-animate="fade-up">Our Work</h1>
        <p class="page-hero__text" data-animate="fade-up" data-delay="0.1">Logos, social media, print, packaging and full brand identities we have created for businesses across Gujarat. These are sample projects while we collect permissions for client work.</p>
      </div>
    </section>

    <!-- Sticky category filter -->
    <div class="filter-bar">
      <div class="container">
        <nav aria-label="Project categories">
          <ul class="filter__list" id="filter-list"></ul>
        </nav>
      </div>
    </div>

    <!-- Projects -->
    <section class="portfolio-section" aria-label="Projects">
      <div class="container">
        <p class="visually-hidden" id="filter-status" role="status" aria-live="polite"></p>
        <ul class="pf-grid" id="pf-grid">
${staticItems}
        </ul>
        <div class="pf-more"><button class="btn btn--outline btn--lg" type="button" id="pf-more">Load More Projects</button></div>
      </div>
    </section>

    <!-- CTA banner -->
    <section class="cta-banner" aria-labelledby="cta-title">
      <div class="container cta-banner__inner" data-animate="fade-up">
        <h2 id="cta-title">Want Work Like This for Your Brand?</h2>
        <p>Tell us about your project and get a free quote, usually within a few hours.</p>
        <div class="cta-banner__actions">
          <a class="btn btn--whatsapp btn--lg" href="https://wa.me/918238302010?text=Hi%20Resham%20Art%2C%20I%20saw%20your%20portfolio%20and%20need%20a%20quote" target="_blank" rel="noopener noreferrer">Get Free Quote on WhatsApp</a>
          <a class="btn btn--call btn--lg" href="tel:+918238302010">Call +91 82 38 30 20 10</a>
        </div>
      </div>
    </section>

  </main>`;
s = s.replace(/  <main id="main">[\s\S]*?<\/main>/, () => main);

if (!s.includes("portfolio-data.js")) {
  s = s.replace('  <script src="assets/js/main.js" defer></script>',
    '  <script src="assets/js/main.js" defer></script>\n  <script src="assets/js/lightbox.js" defer></script>\n  <script src="assets/js/portfolio-data.js" defer></script>\n  <script src="assets/js/portfolio.js" defer></script>');
}
fs.writeFileSync(file, s);
console.log(`portfolio.html built: ${data.projects.length} projects in data, 12 static`);
