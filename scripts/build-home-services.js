/* Rewrites the services preview on index.html (between HOME-SERVICES-START/END): six clean white category cards: icon,
   number, name, short line, the services inside it as chips, and an Explore link. Text is copied from the category tiles in services.html
   (CATEGORIES:START/END), so run build-categories.js first. Not part of `npm run build`; run it when categories change. */
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const data = require(path.join(root, "assets/js/services-data.js"));
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const svc = fs.readFileSync(path.join(root, "services.html"), "utf8");
const descOf = {};
svc.replace(/<a class="tile" href="([^"]+)\.html">[\s\S]*?<p class="tile__desc">([\s\S]*?)<\/p>/g, (m, id, d) => { descOf[id] = d.replace(/\s*\d+ services?\.$/, "").trim(); return m; });

const cards = data.categories.map((c, i) => {
  const list = data.services.filter((s) => s.category === c.id);
  const label = c.id === "outdoor-events" ? "Outdoor and Events" : c.label;
  const shown = list.slice(0, 4).map((s) => `<li>${esc(s.title)}</li>`).join("");
  const more = list.length > 4 ? `<li class="cat__more">+${list.length - 4} more</li>` : "";
  return `          <a class="cat" href="${c.id}.html">
            <span class="cat__top">
              <span class="cat__ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${list[0].icon}</svg></span>
              <span class="cat__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
            </span>
            <h3 class="cat__title">${esc(label)}</h3>
            <p class="cat__desc">${descOf[c.id] || ""}</p>
            <ul class="cat__chips" aria-label="Services in ${esc(label)}">${shown}${more}</ul>
            <span class="cat__go">Explore ${list.length} ${list.length === 1 ? "service" : "services"} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
          </a>`;
}).join("\n");

const file = path.join(root, "index.html");
let s = fs.readFileSync(file, "utf8");
if (!s.includes("HOME-SERVICES-START")) throw new Error("HOME-SERVICES markers missing in index.html");
const block = `<!-- HOME-SERVICES-START -->\n        <div class="cats" data-animate="stagger-children" data-stagger="0.1">\n${cards}\n        </div>\n        <!-- HOME-SERVICES-END -->`;
s = s.replace(/<!-- HOME-SERVICES-START -->[\s\S]*?<!-- HOME-SERVICES-END -->/, () => block);
fs.writeFileSync(file, s);
console.log("home services updated: 6 category cards");
