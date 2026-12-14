/* Rewrites the services preview on index.html (between HOME-SERVICES-START/END) from services-data.js. */
const fs = require("fs"), path = require("path");
const { tile } = require("./tile-html");
const root = path.resolve(__dirname, "..");
const data = require(path.join(root, "assets/js/services-data.js"));
const pick = ["custom-logo", "business-card", "brochure", "product-packaging", "social-media-post", "flex-design", "invitation-card", "product-labeling", "flyer", "identity-card"];
const by = {}; data.services.forEach((s) => (by[s.slug] = s));
const html = pick.map((slug, i) => "          " + tile(by[slug], i + 1, "services/" + slug + ".html")).join("\n");
const file = path.join(root, "index.html");
let s = fs.readFileSync(file, "utf8");
const block = `<!-- HOME-SERVICES-START -->\n        <div class="tile-grid" data-tiles>\n${html}\n        </div>\n        <!-- HOME-SERVICES-END -->`;
if (s.includes("HOME-SERVICES-START")) s = s.replace(/<!-- HOME-SERVICES-START -->[\s\S]*?<!-- HOME-SERVICES-END -->/, block);
else s = s.replace(/<div class="bento" data-animate="stagger-children">[\s\S]*?\n        <\/div>\n(?=        <div class="text-center section__action")/, block + "\n");
s = s.replace("Eight of our most requested services.", "Ten of our most requested services.");
fs.writeFileSync(file, s);
console.log("home services updated:", pick.length, "tiles");
