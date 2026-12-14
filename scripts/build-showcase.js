/* Writes the immersive project showcases (between SHOWCASE:<name>:START/END markers) of index.html and portfolio.html.
   Source: assets/js/portfolio-data.js + services-data.js.   node scripts/build-showcase.js */
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const pf = require(path.join(root, "assets/js/portfolio-data.js"));
const sv = require(path.join(root, "assets/js/services-data.js"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cat = {}; pf.categories.forEach((c) => (cat[c.id] = c.label));
const svc = {}; sv.services.forEach((s) => (svc[s.slug] = s.title));
const proj = (service, n) => { const l = pf.projects.filter((p) => p.service === service); return l[Math.min(n, l.length) - 1] || l[0]; };

const FEATURED = {
  home: [["custom-logo", 3], ["social-media-post", 1], ["brochure", 1], ["product-packaging", 1], ["business-card", 2], ["stall-design", 1], ["flex-design", 1], ["invitation-card", 1]],
  portfolio: [["custom-logo", 2], ["identity-card", 1], ["menu", 1], ["pouch-packaging", 1], ["certificate", 1], ["craft-nonwoven-bag", 1], ["magazine-adv-page", 1], ["target-and-wishes-card", 1]]
};
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';

function showcase(list, label) {
  const n = list.length, pad = (i) => String(i).padStart(2, "0");
  const slides = list.map(([s, k], i) => {
    const p = proj(s, k), last = p.widths[p.widths.length - 1];
    const h = Math.round((last * p.h) / p.w), eager = i < 2;
    const alt = `${p.title} design sample by Resham Art`;
    const srcset = p.widths.map((w) => `${p.base}-${w}.webp ${w}w`).join(", ");
    return `            <li class="show${i === 0 ? " is-active" : ""}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">
              <article class="show__card">
                <div class="show__media"><img src="${p.base}-${last}.webp" srcset="${srcset}" sizes="(min-width: 992px) 70vw, 85vw" alt="${esc(alt)}" width="${last}" height="${h}"${eager ? ' loading="eager"' : ' loading="lazy"'} decoding="async"></div>
                <span class="show__no text-outline" aria-hidden="true">${pad(i + 1)}</span>
                <div class="show__info">
                  <span class="slide__badge show__badge">${esc(cat[p.category] || p.category)}</span>
                  <h3 class="show__title"><span class="show__line"><span>${esc(p.title)}</span></span></h3>
                  <p class="show__meta">${esc(svc[s] || "")} &middot; Sample project</p>
                  <a class="show__pill" href="${p.base}-${last}.webp" data-lightbox-item data-caption="${esc(alt)}">View project <span aria-hidden="true">${ARROW}<path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
                </div>
              </article>
            </li>`;
  }).join("\n");
  return `<div class="showcase" data-showcase data-lightbox role="region" aria-roledescription="carousel" aria-label="${esc(label)}">
          <div class="showcase__viewport" tabindex="0" aria-label="${esc(label)}, use arrow keys to move">
            <ul class="showcase__track" data-cursor="drag">
${slides}
            </ul>
          </div>
          <div class="showcase__ctrl">
            <span class="showcase__count" aria-hidden="true"><b>01</b> / ${pad(n)}</span>
            <div class="showcase__bar" aria-hidden="true"><span class="showcase__progress"></span></div>
            <div class="showcase__btns">
              <button class="slider__btn showcase__prev" type="button" aria-label="Previous project">${ARROW}<polyline points="15 18 9 12 15 6"/></svg></button>
              <button class="slider__btn showcase__next" type="button" aria-label="Next project">${ARROW}<polyline points="9 18 15 12 9 6"/></svg></button>
            </div>
          </div>
          <span class="visually-hidden" aria-live="polite" data-showcase-live></span>
        </div>`;
}
const FILES = { "index.html": ["home", "Featured projects"], "portfolio.html": ["portfolio", "Featured portfolio projects"] };
for (const [file, [name, label]] of Object.entries(FILES)) {
  const fp = path.join(root, file); let s = fs.readFileSync(fp, "utf8");
  const re = new RegExp(`<!-- SHOWCASE:${name}:START -->[\\s\\S]*?<!-- SHOWCASE:${name}:END -->`);
  if (!re.test(s)) throw new Error(file + ": marker missing");
  s = s.replace(re, `<!-- SHOWCASE:${name}:START -->\n        ${showcase(FEATURED[name], label)}\n        <!-- SHOWCASE:${name}:END -->`);
  fs.writeFileSync(fp, s); console.log(file, FEATURED[name].length, "slides");
}
