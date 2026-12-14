/* Faint repeating "Resham Art" watermark for large portfolio images (used by build-work-images.js for widths > 800 px). */
const sharp = require("sharp");
const WATERMARK_MIN_WIDTH = 801;
function svg(w, h) {
  const t = (dx, dy, fill, op) => `<text x="${12 + dx}" y="${96 + dy}" fill="${fill}" fill-opacity="${op}">Resham Art</text>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><pattern id="p" width="300" height="190" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
    <g font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" letter-spacing="2">${t(1, 1, "#000", 0.10)}${t(0, 0, "#fff", 0.20)}</g>
  </pattern></defs>
  <rect width="100%" height="100%" fill="url(#p)"/></svg>`);
}
/* img: a sharp pipeline already resized to its final size. Returns a WebP buffer + info. */
async function applyWatermark(img, quality) {
  const { data, info } = await img.toBuffer({ resolveWithObject: true });
  if (info.width < WATERMARK_MIN_WIDTH) return { data: await sharp(data).webp({ quality: quality || 80, effort: 5 }).toBuffer(), info };
  const out = await sharp(data).composite([{ input: svg(info.width, info.height), top: 0, left: 0 }]).webp({ quality: quality || 80, effort: 5 }).toBuffer({ resolveWithObject: true });
  return { data: out.data, info: out.info };
}
module.exports = { applyWatermark, WATERMARK_MIN_WIDTH };
