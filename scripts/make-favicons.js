#!/usr/bin/env node
/*
 * Generate the favicon set from the "R" mark in assets/logo/Resham_Art_Logo_2.png (needs `sharp`).
 *   node scripts/make-favicons.js
 * Output in assets/favicons/: favicon.ico (16/32/48), favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png (180),
 * android-chrome-192x192.png, android-chrome-512x512.png.
 * The crop box below matches the current logo file (red square with the R). If the logo changes, adjust CROP, or
 * replace these files with an export from your designer.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "assets", "logo", "Resham_Art_Logo_2.png");
const OUT = path.join(ROOT, "assets", "favicons");
const CROP = { left: 133, top: 60, width: 254, height: 254 };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const mark = await sharp(SRC).extract(CROP).toBuffer();
  const png = (size) => sharp(mark).resize(size, size, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();

  const files = { "favicon-16x16.png": 16, "favicon-32x32.png": 32, "apple-touch-icon.png": 180, "android-chrome-192x192.png": 192, "android-chrome-512x512.png": 512 };
  for (const [name, size] of Object.entries(files)) {
    fs.writeFileSync(path.join(OUT, name), await png(size));
    console.log("  " + name);
  }

  // favicon.ico with embedded PNGs (16, 32, 48)
  const sizes = [16, 32, 48];
  const bufs = await Promise.all(sizes.map(png));
  const head = Buffer.alloc(6 + sizes.length * 16);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((sz, i) => {
    const o = 6 + i * 16;
    head.writeUInt8(sz, o); head.writeUInt8(sz, o + 1); head.writeUInt8(0, o + 2); head.writeUInt8(0, o + 3);
    head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(bufs[i].length, o + 8); head.writeUInt32LE(offset, o + 12);
    offset += bufs[i].length;
  });
  fs.writeFileSync(path.join(OUT, "favicon.ico"), Buffer.concat([head, ...bufs]));
  console.log("  favicon.ico");
})();
