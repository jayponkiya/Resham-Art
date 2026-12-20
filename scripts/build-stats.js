/* Writes the single stats block (between STATS:START/END) on index.html, about.html and clients.html.
   The value for "Years of Experience" is current year minus 1991 (assets/js/stats.js recomputes it in the browser).   node scripts/build-stats.js */
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const SINCE = 1991;
const years = new Date().getFullYear() - SINCE;
const ITEMS = [
  { n: 2000, label: "Projects Completed" },
  { n: 150, label: "Happy Clients" },
  { n: years, label: "Years of Experience", since: SINCE, note: "Since " + SINCE },
  { n: 5000, label: "Designs Delivered" }
];
const fmt = (n) => n.toLocaleString("en-IN");
const li = (it) => `<li class="stats2__item">
            <strong class="odo text-gradient" data-odo="${it.n}" data-suffix="+"${it.since ? ` data-since="${it.since}"` : ""} role="img" aria-label="${fmt(it.n)}+ ${it.label.toLowerCase()}">${fmt(it.n)}+</strong>
            <span class="stats2__label">${it.label}</span>${it.note ? `\n            <span class="stats2__note">${it.note}</span>` : ""}
          </li>`;
const block = `<ul class="stats2" data-stats>
          ${ITEMS.map(li).join("\n          ")}
        </ul>`;
for (const f of ["index.html", "about.html", "clients.html"]) {
  const fp = path.join(root, f); let s = fs.readFileSync(fp, "utf8");
  const re = /<!-- STATS:START -->[\s\S]*?<!-- STATS:END -->/;
  if (!re.test(s)) throw new Error(f + ": STATS marker missing");
  s = s.replace(re, `<!-- STATS:START -->\n        ${block}\n        <!-- STATS:END -->`);
  fs.writeFileSync(fp, s);
}
console.log("stats written, years =", years);
