#!/usr/bin/env node
/*
 * Generate service detail pages from services/_template.html + scripts/services-content.js.
 *   node scripts/build-services.js            (all slugs that have content)
 *   node scripts/build-services.js custom-logo business-card
 * Then run: node scripts/sync-layout.js   (fills header/footer, sets aria-current)
 * services/_template.html is a build source, do not deploy it.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const data = require(path.join(ROOT, "assets", "js", "services-data.js"));
const content = require("./services-content.js");
const { archMarkup } = require("./lib-arches.js");
const work = require(path.join(ROOT, "assets", "images", "work", "manifest.json"));
const template = fs.readFileSync(path.join(ROOT, "services", "_template.html"), "utf8");

const BASE = "https://reshamart.in/";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const catLabel = Object.fromEntries(data.categories.map((c) => [c.id, c.label]));
const bySlug = Object.fromEntries(data.services.map((s) => [s.slug, s]));
const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

const only = process.argv.slice(2);
const slugs = (only.length ? only : Object.keys(content));
const problems = [];

slugs.forEach((slug, n) => {
  const s = bySlug[slug];
  const c = content[slug];
  if (!s || !c) { problems.push(`${slug}: missing in services-data.js or services-content.js`); return; }
  if (c.metaTitle.length >= 60) problems.push(`${slug}: metaTitle ${c.metaTitle.length} chars`);
  if (c.metaDesc.length >= 155) problems.push(`${slug}: metaDesc ${c.metaDesc.length} chars`);
  if (c.included.length !== 6 || c.steps.length !== 4 || c.related.length !== 3) problems.push(`${slug}: wrong item counts`);
  c.related.forEach((r) => { if (!bySlug[r]) problems.push(`${slug}: unknown related ${r}`); });

  const name = s.title;
  const h1 = `${name} Design and Printing in Rajkot`;
  const url = `${BASE}services/${slug}.html`;
  const wa = `https://wa.me/918238302010?text=${encodeURIComponent(`Hi Resham Art, I need a quote for ${name}`)}`;

  const included = c.included.map((t, i) => `            <li class="inc__item" data-animate="fade-up" data-delay="${(i * 0.06).toFixed(2)}"><span class="inc__no">0${i + 1}</span><span class="inc__text">${esc(t)}</span><span class="inc__tick">${check}</span></li>`).join("\n");
  // Split a choices string into chips on ";" or "," but never inside brackets
  const splitChoices = (str) => {
    const out = []; let cur = "", depth = 0;
    for (const ch of str) {
      if (ch === "(") depth++; if (ch === ")") depth = Math.max(0, depth - 1);
      if (depth === 0 && (ch === "," || ch === ";")) { if (cur.trim()) out.push(cur.trim()); cur = ""; } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  };
  const specs = c.specs.map(([a, bb], i) => `            <div class="spec__row"><dt><span class="spec__no">0${i + 1}</span>${esc(a)}</dt><dd>${splitChoices(bb).map((x) => `<span class="spec__chip">${esc(x)}</span>`).join("")}</dd></div>`).join("\n");
  // Gallery and hero image: this service's own images (assets/images/work, see scripts/build-work-images.js)
  const imgs = work[slug] || [];
  const picture = (m, sizes, extra) => {
    const base = `../assets/images/work/${slug}/${slug}-${m.n}`;
    const mid = m.widths.includes(800) ? 800 : m.widths[m.widths.length - 1];
    const srcset = m.widths.map((w) => `${base}-${w}.webp ${w}w`).join(", ");
    return { full: `${base}-${m.widths[m.widths.length - 1]}.webp`, tag: (alt) => `<img src="${base}-${mid}.webp" srcset="${srcset}" sizes="${sizes}" alt="${esc(alt)}" width="${mid}" height="${Math.round((mid * m.h) / m.w)}"${extra}>` };
  };
  const { slider: sliderHtml } = require("./slider-html");
  const gallery = sliderHtml(imgs.map((m, i) => {
    const base = `../assets/images/work/${slug}/${slug}-${m.n}`;
    const mid = m.widths.includes(800) ? 800 : m.widths[m.widths.length - 1];
    return {
      href: `${base}-${m.widths[m.widths.length - 1]}.webp`, src: `${base}-${mid}.webp`,
      srcset: m.widths.map((w) => `${base}-${w}.webp ${w}w`).join(", "),
      sizes: "(min-width: 992px) 30vw, (min-width: 768px) 45vw, 80vw",
      w: mid, h: Math.round((mid * m.h) / m.w),
      alt: `${name} design sample ${i + 1} by Resham Art`, badge: `Sample ${String(i + 1).padStart(2, "0")}`
    };
  }), { label: `${name} samples`, cls: "slider--square", loop: true });
  if (!imgs.length) problems.push(`${slug}: no images in assets/images/work (run node scripts/build-work-images.js)`);
  const coverM = imgs.find((m) => m.w / m.h >= 1.15) || imgs[0];
  const cover = coverM ? picture(coverM, "(min-width: 992px) 45vw, 100vw", ' fetchpriority="high"') : null;
  // Hero fan: this service's own images, the cover in the middle
  const fanImgs = (() => {
    const list = imgs.slice(0, 3);
    if (!list.length) return [];
    const rest = list.filter((m) => m !== coverM);
    const mid = Math.floor(list.length / 2);
    const arranged = rest.slice(0, mid).concat([coverM], rest.slice(mid));
    return arranged.map((m) => {
      const base = `../assets/images/work/${slug}/${slug}-${m.n}`;
      return { src: `${base}-480.webp`, srcset: `${base}-480.webp 480w, ${base}-800.webp 800w`, alt: `${name} design by Resham Art`, tag: name };
    });
  })();
  const fanHtml = fanImgs.length ? archMarkup({ items: fanImgs.slice(0, 3), badge: { big: "150+", small: "Brands served" } }) : "";
  // Overview media: a second image (not the cover) overlaps the main one when the service has more than one
  const ovMain = coverM ? picture(coverM, "(min-width: 992px) 45vw, 100vw", ' loading="lazy"') : null;
  const ovAlt = imgs.find((m) => m !== coverM);
  const ovSecond = ovAlt ? picture(ovAlt, "(min-width: 992px) 20vw, 40vw", ' loading="lazy"') : null;
  const ovTall = coverM && coverM.h > coverM.w * 1.05 ? " ov__main--tall" : "";
  const ovMedia = ovMain
    ? `<figure class="ov__main${ovTall}">${ovMain.tag(name + " design by Resham Art")}</figure>${ovSecond ? `<figure class="ov__second">${ovSecond.tag(name + " sample by Resham Art")}</figure>` : ""}`
    : `<figure class="ov__main"><img src="../assets/images/services/${slug}-cover.svg" alt="${esc(name)} illustration" width="800" height="600" loading="lazy"></figure>`;
  const coverImg = cover ? cover.tag(`${name} design by Resham Art`) : `<img src="../assets/images/services/${slug}-cover.svg" alt="${esc(name)} illustration" width="800" height="600" fetchpriority="high">`;
  const steps = c.steps.map(([t, d], i) => `          <li class="pst__item${i === c.steps.length - 1 ? " pst__item--last" : ""}" style="--p: ${Math.round(((i + 1) / c.steps.length) * 100)}%" data-animate="fade-up" data-delay="${(i * 0.1).toFixed(1)}"><span class="pst__bar" aria-hidden="true"></span><span class="pst__step">Step ${i + 1} of ${c.steps.length}</span><span class="pst__no" aria-hidden="true">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("\n");
  const { tile } = require("./tile-html");
  const related = c.related.map((r, i) => "          " + tile(bySlug[r], i + 1, `${r}.html`)).join("\n");

  const ld = [
    {
      "@context": "https://schema.org", "@type": "Service", name: h1, serviceType: name,
      description: c.metaDesc, url,
      provider: { "@type": "LocalBusiness", "@id": BASE + "#business", name: "Resham Art", url: BASE, telephone: "+918238302010" },
      areaServed: { "@type": "City", name: "Rajkot" },
      category: catLabel[s.category],
      ...(cover ? { image: BASE + cover.full.replace("../", "") } : {})
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE },
        { "@type": "ListItem", position: 2, name: "Services", item: BASE + "services.html" },
        { "@type": "ListItem", position: 3, name: name, item: url }
      ]
    }
  ];

  // Full-screen slideshow, justified gallery and next-service block
  // Banner: one composed image per service (scripts/build-banners.js)
  const bannerFile = path.join(ROOT, "assets", "images", "banners", slug + ".webp");
  const sdSlides = fs.existsSync(bannerFile)
    ? `        <img class="sd-hero__img" src="../assets/images/banners/${slug}.webp" alt="${esc(name)} design samples by Resham Art" width="1920" height="1080" fetchpriority="high" decoding="async">`
    : `        <img class="sd-hero__img" src="../assets/images/services/${slug}-cover.svg" alt="" width="800" height="600">`;
  const sdFan = [0, 1, 2].map((k) => {
    const m = imgs.length ? imgs[k % imgs.length] : null;
    if (!m) return "";
    const base = `../assets/images/work/${slug}/${slug}-${m.n}`;
    const mid = m.widths.includes(800) ? 800 : m.widths[m.widths.length - 1];
    return `        <figure class="sd-fan__card sd-fan__card--${["l", "c", "r"][k]}"><img src="${base}-${mid}.webp" srcset="${m.widths.map((w) => `${base}-${w}.webp ${w}w`).join(", ")}" sizes="30vw" alt="" width="${mid}" height="${Math.round((mid * m.h) / m.w)}" loading="lazy" decoding="async"></figure>`;
  }).join("\n");
  const sdGallery = imgs.map((m, i) => {
    const base = `../assets/images/work/${slug}/${slug}-${m.n}`;
    const mid = m.widths.includes(800) ? 800 : m.widths[m.widths.length - 1];
    const srcset = m.widths.map((w) => `${base}-${w}.webp ${w}w`).join(", ");
    const r = (m.w / m.h).toFixed(3);
    return `      <a class="sd-g__item" style="--r: ${r}" href="${base}-${m.widths[m.widths.length - 1]}.webp" data-lightbox-item><img src="${base}-${mid}.webp" srcset="${srcset}" sizes="(min-width: 992px) ${Math.round(100 / Math.max(2, Math.min(4, Math.round(r * 2))))}vw, 100vw" alt="${esc(name)} design sample ${i + 1} by Resham Art" width="${mid}" height="${Math.round((mid * m.h) / m.w)}" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></a>`;
  }).join("\n");
  const nextS = data.services[(data.services.findIndex((x) => x.slug === slug) + 1) % data.services.length];
  const nextM = (work[nextS.slug] || [])[0];
  const nextImg = nextM ? `../assets/images/work/${nextS.slug}/${nextS.slug}-${nextM.n}-${nextM.widths.includes(800) ? 800 : nextM.widths[nextM.widths.length - 1]}.webp` : `../assets/images/services/${nextS.slug}-cover.svg`;

  const map = {
    CATEGORY_SLUG: s.category, SD_FAN: sdFan, SD_SLIDES: sdSlides, SD_GALLERY: sdGallery, NEXT_URL: `${nextS.slug}.html`, NEXT_NAME: esc(nextS.title), NEXT_IMG: nextImg,
    QUOTE_URL: `../contact.html?service=${slug}`,
    META_TITLE: esc(c.metaTitle), META_DESC: esc(c.metaDesc), SLUG: slug, NAME: esc(name), NAME_LOWER: esc(name.toLowerCase()),
    CATEGORY: esc(catLabel[s.category]), H1: esc(h1), INTRO: esc(c.intro), WA_URL: wa,
    OVERVIEW_P1: esc(c.p1), OVERVIEW_P2: esc(c.p2), INCLUDED: included, SPECS_CAPTION: esc(c.specsCaption), SPECS: specs,
    GALLERY: gallery, GALLERY_N: String(Math.min(imgs.length, 9)), COVER_IMG: coverImg, OV_MEDIA: ovMedia, ARCHES: fanHtml, H1_HTML: `${esc(name)} Design and Printing in <span class="hl text-outline-primary">Rajkot</span>`, STEPS: steps, RELATED: related,
    JSONLD: JSON.stringify(ld, null, 2).replace(/</g, "\\u003c")
  };
  let html = template;
  for (const [k, v] of Object.entries(map)) html = html.split(`{{${k}}}`).join(v);
  const left = html.match(/\{\{[A-Z_]+\}\}/g);
  if (left) problems.push(`${slug}: unreplaced ${left.join(", ")}`);
  fs.writeFileSync(path.join(ROOT, "services", `${slug}.html`), html);
  console.log(`  built services/${slug}.html  (title ${c.metaTitle.length}, desc ${c.metaDesc.length})`);
});

if (problems.length) { console.error("\nProblems:\n  " + problems.join("\n  ")); process.exit(1); }
console.log(`\nDone. ${slugs.length} page(s). Now run: node scripts/sync-layout.js`);
