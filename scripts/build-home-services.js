/* Rewrites the services preview on index.html (between HOME-SERVICES-START/END): six clean white category cards: icon,
   number, name, short line, the services inside it as chips, and an Explore link. Markup comes from scripts/cat-cards.js (same cards as services.html). Not part of `npm run build`; run it when categories change. */
const fs = require("fs"), path = require("path");
const { catCards } = require("./cat-cards");
const root = path.resolve(__dirname, "..");
const data = require(path.join(root, "assets/js/services-data.js"));
const cards = catCards(data, "          ");

const file = path.join(root, "index.html");
let s = fs.readFileSync(file, "utf8");
if (!s.includes("HOME-SERVICES-START")) throw new Error("HOME-SERVICES markers missing in index.html");
const block = `<!-- HOME-SERVICES-START -->\n        <div class="cats" data-animate="stagger-children" data-stagger="0.1">\n${cards}\n        </div>\n        <!-- HOME-SERVICES-END -->`;
s = s.replace(/<!-- HOME-SERVICES-START -->[\s\S]*?<!-- HOME-SERVICES-END -->/, () => block);
fs.writeFileSync(file, s);
console.log("home services updated: 6 category cards");
