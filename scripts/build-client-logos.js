#!/usr/bin/env node
/*
 * Put real client logos on the Home marquee (and optionally the Clients page grid).
 *   1. Save logos in assets/images/clients/ as clientname.webp (or .svg, .png), transparent background.
 *      Example: shah-sweets.svg, nice-art.webp   (client-logo-NN.svg files are the sample logos and are ignored)
 *   2. node scripts/build-client-logos.js                  marquee on the Home page only
 *      node scripts/build-client-logos.js --with-grid      also replace the Clients page grid with the real logos
 *   3. node scripts/check-seo.js
 * With no real logos in the folder nothing changes. Only add logos the clients have agreed to show.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "assets", "images", "clients");
const files = fs.readdirSync(DIR).filter((f) => /\.(svg|png|webp|jpe?g)$/i.test(f) && !/^client-logo-\d+\./i.test(f)).sort();
const withGrid = process.argv.includes("--with-grid");
const H = 56; // display height of a logo in the marquee (px); width follows the logo's own proportions

if (!files.length) {
  console.log("No real logos found in assets/images/clients/ (only client-logo-NN sample logos). Nothing changed.");
  process.exit(0);
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const name = (f) => f.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

(async () => {
  const dims = {};
  for (const f of files) {
    const m = await sharp(path.join(DIR, f)).metadata();
    dims[f] = [Math.round((H * m.width) / m.height), H];
  }
  const img = (f, hidden, w, h) => `<img src="assets/images/clients/${f}" alt="${hidden ? "" : esc(name(f)) + " logo"}" width="${w || dims[f][0]}" height="${h || dims[f][1]}" loading="lazy">`;

  // Marquee: repeat the list until there are at least 8 logos per half, then duplicate the half (hidden from screen readers)
  let half = [...files];
  while (half.length < 8) half = half.concat(files);
  const marquee = [
    ...half.map((f) => `          <li>${img(f, false)}</li>`),
    ...half.map((f) => `          <li aria-hidden="true">${img(f, true)}</li>`)
  ].join("\n");

  const idx = path.join(ROOT, "index.html");
  let s = fs.readFileSync(idx, "utf8");
  const re = /(<ul class="marquee__track">\n)[\s\S]*?(\n        <\/ul>)/;
  if (!re.test(s)) { console.error("! index.html: marquee list not found"); process.exit(1); }
  fs.writeFileSync(idx, s.replace(re, (m, open, close) => `${open}${marquee}${close}`));

  if (withGrid) {
    const grid = files.map((f) => `          <li class="logo-card">${img(f, false, 200, 100)}</li>`).join("\n");
    const cp = path.join(ROOT, "clients.html");
    let c = fs.readFileSync(cp, "utf8");
    c = c.replace(/(<ul class="logo-grid"[^>]*>\n)[\s\S]*?(\n        <\/ul>)/, (m, open, close) => `${open}${grid}${close}`);
    fs.writeFileSync(cp, c);
  }
  console.log(`Marquee updated with ${files.length} logo(s): ${files.join(", ")}${withGrid ? " (Clients grid too)" : ""}`);
})();
