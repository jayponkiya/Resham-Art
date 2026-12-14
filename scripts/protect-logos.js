#!/usr/bin/env node
/*
 * Protect client logos and portfolio originals.   node scripts/protect-logos.js
 *
 *  1. Client logos (assets/images/clients/*): every logo is re-saved as a WebP at max 360 px wide (same file name, .webp).
 *     The original (SVG / PNG / big WebP) is moved to _private/originals/clients/.
 *  2. Portfolio originals (assets/images/_originals/portfolio and assets/images/portfolio) are moved to
 *     _private/originals/portfolio/, which build-work-images.js reads first.
 *  3. build-work-images.js is run again: the public portfolio images are rebuilt from the originals, and every size above
 *     800 px gets a faint repeating "Resham Art" watermark (scripts/lib-watermark.js).
 *  4. _private/ gets an .htaccess that denies all access, and is listed in .gitignore.
 * Safe to run again: originals that are already in _private are never overwritten, and nothing is watermarked twice
 * (public images are always rebuilt from the originals).
 * Keep _private/ out of your upload (FTP) or rely on its .htaccess; it holds the full-quality files.
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const sharp = require("sharp");
sharp.cache(false);

const ROOT = path.resolve(__dirname, "..");
const CLIENTS = path.join(ROOT, "assets", "images", "clients");
const PRIVATE = path.join(ROOT, "_private");
const ORIG = path.join(PRIVATE, "originals");
const MAX_LOGO_W = 360;

function ensure(d) { fs.mkdirSync(d, { recursive: true }); }
function moveInto(src, destDir) { // move a file, never overwrite an existing original
  ensure(destDir);
  const dest = path.join(destDir, path.basename(src));
  if (fs.existsSync(dest)) { fs.unlinkSync(src); return false; }
  try { fs.renameSync(src, dest); } catch (e) { fs.copyFileSync(src, dest); fs.unlinkSync(src); }
  return true;
}
function moveTree(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return 0;
  let n = 0;
  for (const e of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const s = path.join(srcDir, e.name);
    if (e.isDirectory()) n += moveTree(s, path.join(destDir, e.name));
    else if (moveInto(s, destDir)) n++;
  }
  try { fs.rmdirSync(srcDir); } catch (e) { /* not empty (a duplicate remained) */ }
  return n;
}

(async () => {
  ensure(ORIG);
  fs.writeFileSync(path.join(PRIVATE, ".htaccess"), "# Full-quality originals: never served.\n<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
  fs.writeFileSync(path.join(PRIVATE, "README.txt"), "Originals of client logos and portfolio images (full quality, no watermark).\nDo not upload this folder to the web server. It is ignored by git and blocked by .htaccess as a second line of defence.\n");

  // 1. client logos
  let logos = 0;
  const outDir = path.join(ORIG, "clients");
  for (const f of fs.readdirSync(CLIENTS)) {
    const ext = path.extname(f).toLowerCase();
    if (![".svg", ".png", ".jpg", ".jpeg", ".webp"].includes(ext)) continue;
    const src = path.join(CLIENTS, f), stem = path.basename(f, ext), target = path.join(CLIENTS, stem + ".webp");
    const isSvg = ext === ".svg";
    let width = 0;
    if (!isSvg) width = (await sharp(src).metadata()).width || 0;
    if (ext === ".webp" && width <= MAX_LOGO_W) continue; // already a small derivative
    const buf = fs.readFileSync(src);
    ensure(outDir);
    if (!fs.existsSync(path.join(outDir, f))) fs.writeFileSync(path.join(outDir, f), buf);
    const out = await sharp(buf, isSvg ? { density: 288 } : {}).resize({ width: MAX_LOGO_W, withoutEnlargement: !isSvg }).webp({ quality: 82, effort: 5 }).toBuffer();
    if (ext !== ".webp") fs.unlinkSync(src);
    fs.writeFileSync(target, out);
    logos++;
  }
  console.log(`client logos: ${logos} converted to WebP (max ${MAX_LOGO_W}px), originals in _private/originals/clients/`);

  // 2. portfolio originals out of the web folder
  let moved = 0;
  for (const dir of [path.join(ROOT, "assets", "images", "_originals", "portfolio"), path.join(ROOT, "assets", "images", "portfolio")]) moved += moveTree(dir, path.join(ORIG, "portfolio"));
  const readme = path.join(ROOT, "assets", "images", "_originals", "README.md");
  if (fs.existsSync(readme)) moveInto(readme, ORIG);
  try { fs.rmdirSync(path.join(ROOT, "assets", "images", "_originals")); } catch (e) {}
  console.log(`portfolio originals: ${moved} file(s) moved to _private/originals/portfolio/`);

  // 4. .gitignore
  const gi = path.join(ROOT, ".gitignore");
  const cur = fs.existsSync(gi) ? fs.readFileSync(gi, "utf8") : "";
  if (!/^_private\/?$/m.test(cur)) fs.writeFileSync(gi, cur.replace(/\s*$/, "\n") + "_private/\n");

  // 3. rebuild public portfolio images from the originals (watermark above 800 px)
  const r = spawnSync(process.execPath, [path.join(__dirname, "build-work-images.js")], { stdio: "inherit", cwd: ROOT });
  if (r.status !== 0) { console.error("build-work-images.js failed"); process.exit(1); }
  console.log("Done. Next: node scripts/build-sliders.js && node scripts/sync-layout.js && node scripts/check-seo.js");
})();
