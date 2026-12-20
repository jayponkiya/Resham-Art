#!/usr/bin/env node
/*
 * One composed banner image per service (six diagonal panels of that service's own work on a dark ground),
 * written to assets/images/banners/<slug>.webp.   node scripts/build-banners.js [slug ...]
 * Run before build-services.js.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const ROOT = path.resolve(__dirname, "..");
const data = require(path.join(ROOT, "assets", "js", "services-data.js"));
const work = require(path.join(ROOT, "assets", "images", "work", "manifest.json"));
const OUT = path.join(ROOT, "assets", "images", "banners");
fs.mkdirSync(OUT, { recursive: true });

const W = 1920, H = 1080;
// Layout modelled on the reference banner: dark frame, a big diagonal band in the middle, thin dark gaps between panels
const PANELS = [
  [[1.5, 4.7], [1.5, 47.8], [23.4, 47.8]],
  [[3.75, 2.6], [43.1, 2.6], [65.1, 49.2], [37.8, 73.5]],
  [[44.4, 2.6], [98.4, 2.6], [98.4, 21.1], [66.9, 47.9]],
  [[98.4, 23.6], [98.4, 97.4], [67.5, 97.4], [67.5, 48.7]],
  [[1.5, 50.4], [25, 50.4], [36.9, 74.4], [13.4, 97.4], [1.5, 97.4]],
  [[65.6, 52.6], [65.6, 97.4], [15.3, 97.4], [38.1, 74.9]]
];
// Services whose own images are light get a darker banner (brightness multiplier on each panel)
const DARKEN = { "custom-logo": 0.42 };
const POS = ["left", "centre", "centre", "right", "left", "centre"];

(async () => {
  const only = process.argv.slice(2);
  for (const s of data.services) {
    if (only.length && !only.includes(s.slug)) continue;
    const imgs = work[s.slug] || [];
    if (!imgs.length) { console.log(`  skip ${s.slug} (no images)`); continue; }
    const layers = [];
    for (let i = 0; i < PANELS.length; i++) {
      const pts = PANELS[i].map(([x, y]) => [Math.round((x / 100) * W), Math.round((y / 100) * H)]);
      const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0]));
      const y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
      const w = x1 - x0, h = y1 - y0;
      const m = imgs[i % imgs.length];
      const file = path.join(ROOT, "assets", "images", "work", s.slug, `${s.slug}-${m.n}-${m.widths[m.widths.length - 1]}.webp`);
      const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><polygon fill="#fff" points="${pts.map(([x, y]) => `${x - x0},${y - y0}`).join(" ")}"/></svg>`);
      const tile = await sharp(file).resize(w, h, { fit: "cover", position: POS[i] }).modulate({ brightness: DARKEN[s.slug] || 1 }).ensureAlpha()
        .composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
      layers.push({ input: tile, left: x0, top: y0 });
    }
    await sharp({ create: { width: W, height: H, channels: 3, background: "#1e1e1e" } })
      .composite(layers).webp({ quality: 78 }).toFile(path.join(OUT, `${s.slug}.webp`));
    console.log(`  banner ${s.slug}`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
