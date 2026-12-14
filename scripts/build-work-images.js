#!/usr/bin/env node
/*
 * Turn the service sample images into the site's optimized images and data.
 *
 *   Put images in  assets/images/portfolio/<Service Folder>/  (or assets/images/_originals/portfolio/<Service Folder>/)
 *   e.g. "Business Card/BC1.png", "Table and Wall Calendar/tw2.png". Folder names are matched to the services below.
 *   node scripts/build-work-images.js
 *
 * Output:
 *   assets/images/work/<service-slug>/<service-slug>-<n>-<width>.webp   (480, 800, up to 1200 px wide)
 *   assets/images/work/manifest.json
 *   assets/js/portfolio-data.js     (portfolio page: every image is a project, round-robin across services)
 *   assets/js/service-photos.js     (cover photo per service for the services page cards)
 * The build scripts (build-services.js, build-portfolio.js) read these files. Transparent PNGs are flattened onto a
 * light or dark background depending on how light their content is.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
sharp.cache(false);

const ROOT = path.resolve(__dirname, "..");
const IMG = path.join(ROOT, "assets", "images");
const OUT = path.join(IMG, "work");
const SOURCES = [path.join(ROOT, "_private", "originals", "portfolio"), path.join(IMG, "portfolio"), path.join(IMG, "_originals", "portfolio")];
const { applyWatermark, WATERMARK_MIN_WIDTH } = require("./lib-watermark");
const svc = require(path.join(ROOT, "assets", "js", "services-data.js"));

// folder name -> service slug
const FOLDERS = {
  "Brochure": "brochure", "Business Card": "business-card", "Certificate": "certificate", "Corporate Annual": "corporate-annual-report-book",
  "Craft and Nonwoven Bag": "craft-nonwoven-bag", "Custom Logo": "custom-logo", "Dangler": "dangler", "Doctors File": "doctors-file",
  "Envelope": "envelope", "Flex Design": "flex-design", "Flyer": "flyer", "Gift Voucher": "gift-voucher", "Identity Card": "identity-card",
  "Invitation Card": "invitation-card", "Letter Head": "letter-head", "Magazine Adv": "magazine-adv-page", "Marketing Stickers": "marketing-stickers",
  "Menu": "menu", "Out Door Branding": "out-door-branding", "Pocket Badge": "pocket-badge", "Pouch Packaging": "pouch-packaging",
  "Product Labeling": "product-labeling", "Product Packaging": "product-packaging", "School Diary": "school-diary",
  "Social Media Post": "social-media-post", "Stall Design": "stall-design", "Stationary Combo": "stationary-combo",
  "Table and Wall Calendar": "table-wall-calendar", "Target and Wishes": "target-and-wishes-card"
};
// portfolio filter tabs and which services belong to each
const CATS = [
  { id: "logo", label: "Logo Design", services: ["custom-logo"] },
  { id: "social-media", label: "Social Media", services: ["social-media-post"] },
  { id: "print", label: "Printing", services: ["brochure", "flyer", "school-diary", "corporate-annual-report-book", "magazine-adv-page", "table-wall-calendar", "invitation-card", "target-and-wishes-card", "menu", "marketing-stickers"] },
  { id: "packaging", label: "Packaging", services: ["product-packaging", "pouch-packaging", "craft-nonwoven-bag", "product-labeling"] },
  { id: "branding", label: "Branding", services: ["business-card", "letter-head", "envelope", "stationary-combo", "doctors-file", "certificate", "gift-voucher", "identity-card", "pocket-badge"] },
  { id: "outdoor-events", label: "Outdoor and Events", services: ["flex-design", "stall-design", "out-door-branding", "dangler"] }
];
const WIDTHS = [480, 800];
const MAXW = 1200;
const LIGHT = { r: 244, g: 238, b: 247 }, DARK = { r: 29, g: 20, b: 38 };
const bySlug = Object.fromEntries(svc.services.map((s) => [s.slug, s]));

const srcDir = SOURCES.filter((d) => fs.existsSync(d));
const find = (folder) => { for (const d of srcDir) { const p = path.join(d, folder); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) return p; } return null; };

(async () => {
  const manifest = {};
  const report = [];
  let kb = 0, files = 0;

  for (const [folder, slug] of Object.entries(FOLDERS)) {
    const dir = find(folder);
    if (!dir) { console.warn(`! no folder "${folder}" for ${slug}`); continue; }
    const names = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), undefined, { numeric: true }));
    manifest[slug] = [];
    fs.mkdirSync(path.join(OUT, slug), { recursive: true });

    for (let i = 0; i < names.length; i++) {
      const n = i + 1;
      const buf = fs.readFileSync(path.join(dir, names[i]));
      const meta = await sharp(buf).metadata();

      // background for transparent images
      let bg = null, note = "";
      if (meta.hasAlpha) {
        const { data } = await sharp(buf).resize(96, 96, { fit: "inside" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        let sa = 0, sl = 0, transparent = 0, px = data.length / 4;
        for (let k = 0; k < data.length; k += 4) {
          const a = data[k + 3] / 255, l = (0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2]) / 255;
          sa += a; sl += l * a; if (a < 0.1) transparent++;
        }
        const frac = transparent / px, lum = sa ? sl / sa : 1;
        if (frac < 0.005) { bg = LIGHT; note = "opaque"; }
        else if (lum < 0.42) { bg = LIGHT; note = `dark content (lum ${lum.toFixed(2)}) on light`; }
        else { bg = DARK; note = `light content (lum ${lum.toFixed(2)}) on dark`; }
      }

      const full = Math.min(meta.width, MAXW);
      const widths = [...new Set([...WIDTHS.filter((w) => w < full), full])];
      let outW = full, outH = 0;
      for (const w of widths) {
        let img = sharp(buf).rotate();
        if (bg) img = img.flatten({ background: bg });
        // widths above 800 px get a faint repeating "Resham Art" watermark (scripts/lib-watermark.js)
        const resized = img.resize({ width: w, withoutEnlargement: true });
        const wm = await applyWatermark(resized, 80);
        const target = path.join(OUT, slug, `${slug}-${n}-${w}.webp`);
        fs.writeFileSync(target, wm.data);
        const info = { size: wm.data.length, width: wm.info.width, height: wm.info.height };
        kb += info.size / 1024; files++;
        if (w === full) { outW = info.width; outH = info.height; }
        if (info.size > 250 * 1024) report.push(`large: ${slug}-${n}-${w}.webp ${(info.size / 1024).toFixed(0)} KB`);
      }
      manifest[slug].push({ n, w: outW, h: outH, widths, src: names[i] });
      if (note) report.push(`${folder}/${names[i]}: ${note}`);
    }
  }
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));

  // ---- portfolio-data.js: one project per image, interleaved so the first page shows variety
  const rounded = Math.round;
  const order = [];
  const maxLen = Math.max(...CATS.map((c) => c.services.length));
  for (let i = 0; i < maxLen; i++) for (const c of CATS) if (c.services[i]) order.push([c.id, c.services[i]]);
  const projects = [];
  const maxImgs = Math.max(...Object.values(manifest).map((a) => a.length), 0);
  for (let r = 0; r < maxImgs; r++) {
    for (const [cat, slug] of order) {
      const m = (manifest[slug] || [])[r];
      if (!m) continue;
      const s = bySlug[slug];
      const base = `assets/images/work/${slug}/${slug}-${m.n}`;
      projects.push({
        id: projects.length + 1,
        title: `${s.title} ${String(m.n).padStart(2, "0")}`,
        service: slug,
        category: cat,
        base,
        widths: m.widths,
        w: m.w,
        h: m.h,
        image: `${base}-${m.widths[m.widths.length - 1]}.webp`,
        description: `${s.title} design sample created by Resham Art.`
      });
    }
  }
  const header = `/*
 * Resham Art: portfolio data. GENERATED by scripts/build-work-images.js from the images in assets/images/portfolio/<Service>/.
 * Do not edit by hand (it is overwritten); change the images, then run: node scripts/build-work-images.js
 * Each image is one project: base + "-" + width + ".webp" for each width in \`widths\` (largest = \`image\`), w/h = size of the largest.
 * The first 12 projects are also written as static HTML in portfolio.html (node scripts/build-portfolio.js).
 */
`;
  const dataJs = header + `(function (root) {
  "use strict";
  var data = ${JSON.stringify({ categories: CATS.map((c) => ({ id: c.id, label: c.label })), projects }, null, 2)};
  root.RESHAM_PORTFOLIO = data;
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
`;
  fs.writeFileSync(path.join(ROOT, "assets", "js", "portfolio-data.js"), dataJs);

  // ---- service-photos.js: cover per service (first landscape image, else the first image)
  const covers = {};
  for (const [slug, arr] of Object.entries(manifest)) {
    if (!arr.length) continue;
    const m = arr.find((x) => x.w / x.h >= 1.15) || arr[0];
    covers[slug] = { base: `assets/images/work/${slug}/${slug}-${m.n}`, widths: m.widths, w: m.w, h: m.h };
  }
  fs.writeFileSync(path.join(ROOT, "assets", "js", "service-photos.js"),
    `/* GENERATED by scripts/build-work-images.js: cover photo per service (services.html cards). Do not edit by hand. */\n(function (root) {\n  "use strict";\n  var d = ${JSON.stringify(covers, null, 2)};\n  root.RESHAM_SERVICE_PHOTOS = d;\n  if (typeof module !== "undefined" && module.exports) module.exports = d;\n})(typeof window !== "undefined" ? window : globalThis);\n`);

  console.log(`${Object.keys(manifest).length} services, ${projects.length} portfolio projects, ${files} WebP files, ${(kb / 1024).toFixed(1)} MB total`);
  report.forEach((l) => console.log("  " + l));
})();
