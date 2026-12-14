/* Writes the slider sections of index.html, services.html, clients.html and portfolio.html (between SLIDER:<name>:START/END markers).
   Source: assets/js/portfolio-data.js, assets/js/services-data.js, scripts/client-logos.json.   node scripts/build-sliders.js */
const fs = require("fs"), path = require("path");
const { slider, fromProject, esc } = require("./slider-html");
const root = path.resolve(__dirname, "..");
const pf = require(path.join(root, "assets/js/portfolio-data.js"));
const sv = require(path.join(root, "assets/js/services-data.js"));
const catLabel = {}; pf.categories.forEach((c) => (catLabel[c.id] = c.label));
const svTitle = {}; sv.services.forEach((s) => (svTitle[s.slug] = s.title));
const logos = require("./client-logos.json");

const proj = (service, n) => {
  const list = pf.projects.filter((p) => p.service === service);
  const p = list[Math.min(n, list.length) - 1] || list[0];
  if (!p) throw new Error("no project for " + service);
  return p;
};
const byCat = (p) => catLabel[p.category] || p.category;

const SETS = {
  "services-featured": () => slider(
    ["custom-logo", "business-card", "brochure", "product-packaging", "social-media-post", "flex-design", "invitation-card", "stall-design"]
      .map((s) => fromProject(proj(s, 1), svTitle[s], "")),
    { label: "Featured work by service", cls: "slider--square", loop: true, autoplay: 5000 }),
  "clients-logos": () => slider(
    logos.map((l) => ({ logo: true, src: l.src.replace(/\.svg$/, ".webp"), alt: l.alt })),
    { label: "Brands we work with", cls: "slider--logos", loop: true, autoplay: 2600, noLightbox: true }),
  "clients-work": () => slider(
    ["menu", "certificate", "pouch-packaging", "craft-nonwoven-bag", "school-diary", "letter-head", "dangler", "magazine-adv-page"]
      .map((s) => fromProject(proj(s, 1), svTitle[s], "")),
    { label: "Products designed for our clients" })
};
// logos slider logos are svg (no srcset): fine

const FILES = { "services.html": ["services-featured"], "clients.html": ["clients-logos", "clients-work"] };
for (const [file, names] of Object.entries(FILES)) {
  const fp = path.join(root, file);
  let s = fs.readFileSync(fp, "utf8");
  for (const name of names) {
    const re = new RegExp(`<!-- SLIDER:${name}:START -->[\\s\\S]*?<!-- SLIDER:${name}:END -->`);
    if (!re.test(s)) throw new Error(`${file}: marker ${name} missing`);
    s = s.replace(re, `<!-- SLIDER:${name}:START -->\n        ${SETS[name]()}\n        <!-- SLIDER:${name}:END -->`);
  }
  fs.writeFileSync(fp, s);
  console.log(file, names.join(", "));
}
