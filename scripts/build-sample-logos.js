#!/usr/bin/env node
/*
 * Draw 20 SAMPLE client logos (fictional brands, transparent background, 400x200) as SVG into assets/images/clients/
 * client-logo-01.svg ... client-logo-20.svg. They are placeholders: replace them with real client logos
 * (see assets/images/clients/README.md and scripts/build-client-logos.js).
 *   node scripts/build-sample-logos.js
 */
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "..", "assets", "images", "clients");

const TX = "#1B1220", MU = "#6B6275";
// icon drawn in an 80x80 box; c = accent colour
const I = {
  heart: (c) => `<path d="M40 70C8 46 8 14 28 12c8 0 12 5 12 9 0-4 4-9 12-9 20 2 20 34-12 58z" fill="${c}"/>`,
  building: (c) => `<rect x="14" y="14" width="30" height="58" rx="3" fill="${c}"/><rect x="48" y="32" width="20" height="40" rx="3" fill="${c}" fill-opacity=".6"/><g fill="#0E0912"><rect x="21" y="24" width="6" height="6"/><rect x="31" y="24" width="6" height="6"/><rect x="21" y="38" width="6" height="6"/><rect x="31" y="38" width="6" height="6"/><rect x="21" y="52" width="6" height="6"/><rect x="31" y="52" width="6" height="6"/></g>`,
  cross: (c) => `<rect x="8" y="8" width="64" height="64" rx="16" fill="${c}"/><rect x="34" y="18" width="12" height="44" rx="3" fill="#0E0912"/><rect x="18" y="34" width="44" height="12" rx="3" fill="#0E0912"/>`,
  book: (c) => `<path d="M8 16h26c4 0 6 2 6 6v46c0-3-3-5-6-5H8z" fill="${c}"/><path d="M72 16H46c-4 0-6 2-6 6v46c0-3 3-5 6-5h26z" fill="${c}" fill-opacity=".6"/>`,
  gear: (c) => `<circle cx="40" cy="40" r="24" fill="${c}"/><circle cx="40" cy="40" r="10" fill="#0E0912"/>` + [0, 45, 90, 135].map((a) => `<rect x="34" y="4" width="12" height="72" rx="3" fill="${c}" transform="rotate(${a} 40 40)"/>`).join(""),
  pot: (c) => `<path d="M10 30h60c0 22-8 38-30 38S10 52 10 30z" fill="${c}"/><path d="M26 22c-6-6 6-8 0-16M40 22c-6-6 6-8 0-16M54 22c-6-6 6-8 0-16" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  leaf: (c) => `<path d="M12 68C12 30 34 10 70 10c0 36-20 58-52 58" fill="${c}"/><path d="M14 66L46 34" stroke="#0E0912" stroke-width="4" stroke-linecap="round"/>`,
  drop: (c) => `<path d="M40 6C58 30 66 42 66 52a26 26 0 0 1-52 0c0-10 8-22 26-46z" fill="${c}"/><path d="M28 54a12 12 0 0 0 12 12" stroke="#0E0912" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  bag: (c) => `<path d="M16 24h48l6 48H10z" fill="${c}"/><path d="M28 30c0-14 24-14 24 0" fill="none" stroke="#0E0912" stroke-width="5" stroke-linecap="round"/>`,
  gem: (c) => `<path d="M22 12h36l16 20-34 40L6 32z" fill="${c}"/><path d="M6 32h68M30 12l10 20 10-20M40 32L26 32M40 72L28 32M40 72l12-40" stroke="#0E0912" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
  candle: (c) => `<rect x="24" y="30" width="32" height="42" rx="6" fill="${c}"/><path d="M40 8c10 10 8 18 0 18s-10-8 0-18z" fill="${c}" fill-opacity=".7"/><rect x="38" y="24" width="4" height="8" fill="${c}"/>`,
  thread: (c) => `<circle cx="40" cy="40" r="30" fill="none" stroke="${c}" stroke-width="8"/><path d="M16 56C30 20 50 60 64 24" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  scales: (c) => `<rect x="36" y="10" width="8" height="58" rx="2" fill="${c}"/><rect x="18" y="66" width="44" height="8" rx="3" fill="${c}"/><path d="M10 30h60" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M10 30l-8 20h16zM70 30l-8 20h16z" fill="${c}" fill-opacity=".7"/>`,
  tooth: (c) => `<path d="M18 14c8-6 16 0 22 0s14-6 22 0c8 6 4 22 0 34-3 10-4 22-10 22-8 0-4-18-12-18s-4 18-12 18c-6 0-7-12-10-22-4-12-8-28 0-34z" fill="${c}"/>`,
  wheat: (c) => `<circle cx="40" cy="40" r="32" fill="${c}"/><circle cx="40" cy="40" r="22" fill="none" stroke="#0E0912" stroke-width="3"/><path d="M40 62V22M40 30l-10-8M40 30l10-8M40 42l-10-8M40 42l10-8M40 54l-10-8M40 54l10-8" stroke="#0E0912" stroke-width="3.5" stroke-linecap="round"/>`,
  bolt: (c) => `<path d="M46 4L14 46h22l-6 30 36-46H44z" fill="${c}"/>`,
  mountain: (c) => `<path d="M2 70L28 24l14 22 12-16 24 40z" fill="${c}"/><circle cx="60" cy="18" r="7" fill="${c}" fill-opacity=".7"/>`,
  sun: (c) => `<circle cx="40" cy="40" r="16" fill="${c}"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="37" y="4" width="6" height="14" rx="3" fill="${c}" transform="rotate(${i * 45} 40 40)"/>`).join(""),
  cup: (c) => `<path d="M10 24h46v22c0 14-10 24-23 24S10 60 10 46z" fill="${c}"/><path d="M56 30h6c8 0 8 20 0 20h-6" fill="none" stroke="${c}" stroke-width="6"/><path d="M22 14c-4-4 4-6 0-10M34 14c-4-4 4-6 0-10M46 14c-4-4 4-6 0-10" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  bars: (c) => `<rect x="8" y="44" width="16" height="28" rx="3" fill="${c}" fill-opacity=".6"/><rect x="32" y="28" width="16" height="44" rx="3" fill="${c}" fill-opacity=".8"/><rect x="56" y="8" width="16" height="64" rx="3" fill="${c}"/>`,
  pill: (c) => `<rect x="6" y="26" width="68" height="28" rx="14" fill="${c}" transform="rotate(-35 40 40)"/><path d="M40 26v28" stroke="#0E0912" stroke-width="3" transform="rotate(-35 40 40)"/>`
};

// [file number, name, descriptor, icon, accent]
const LOGOS = [
  ["Shah Sweets", "MITHAI", "heart", "#F26B87"], ["Skyline Realty", "REAL ESTATE", "building", "#5B9BF0"], ["Sanjivani Clinic", "HEALTHCARE", "cross", "#3FC2A5"],
  ["Bright Minds Academy", "EDUCATION", "book", "#F0A93B"], ["Patel Machinery", "ENGINEERING", "gear", "#A57BF0"], ["Spice Route Kitchen", "RESTAURANT", "pot", "#F27C5B"],
  ["Patel Organics", "NATURAL FOODS", "leaf", "#7BD36B"], ["Glow Naturals", "SKINCARE", "drop", "#F26BB5"], ["Crunchy Bites", "SNACKS", "bag", "#F0A93B"],
  ["Rajvi Jewellers", "JEWELLERY", "gem", "#C9A6F2"], ["Wick and Wax", "CANDLES", "candle", "#F2C14B"], ["Mehta Textiles", "FABRICS", "thread", "#5BC0F0"],
  ["Desai and Associates", "LEGAL", "scales", "#6B6275"], ["Smile Care Dental", "DENTAL CLINIC", "tooth", "#4FD0E0"], ["Golden Crust Bakery", "BAKERY", "wheat", "#F0B04B"],
  ["Shree Infra", "CONSTRUCTION", "mountain", "#E0735B"], ["Pulse Fitness", "STUDIO", "bolt", "#F2E14B"], ["Anaya Boutique", "FASHION", "sun", "#F28BB0"],
  ["Chai Corner", "CAFE", "cup", "#E0956B"], ["Kiran Pharma", "PHARMACEUTICALS", "pill", "#6BD3A5"]
];

LOGOS.forEach(([name, tag, icon, c], i) => {
  const size = Math.min(30, Math.round(228 / (name.length * 0.62)));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="400" height="200" role="img" aria-label="${name} sample logo">
<g transform="translate(46 60)">${I[icon](c)}</g>
<text x="146" y="96" font-family="Syne,Inter,Arial,sans-serif" font-weight="800" font-size="${size}" fill="${TX}" textLength="${Math.min(232, Math.round(name.length * size * 0.62))}" lengthAdjust="spacingAndGlyphs">${name.replace(/&/g, "&amp;")}</text>
<text x="147" y="122" font-family="Inter,Arial,sans-serif" font-weight="600" font-size="13" letter-spacing="3" fill="${c}">${tag}</text>
</svg>
`;
  fs.writeFileSync(path.join(OUT, `client-logo-${String(i + 1).padStart(2, "0")}.svg`), svg);
});
fs.writeFileSync(path.join(__dirname, "sample-logo-names.json"), JSON.stringify(LOGOS.map((l) => l[0]), null, 2));
console.log(`Wrote ${LOGOS.length} sample logos`);
