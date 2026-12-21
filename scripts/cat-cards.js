/* Shared markup for the six category cards (home "What we do" and services.html). */
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const INTRO = {
  branding: "Logos, identity cards and badges that give your business a face people remember.",
  stationery: "Business cards, letterheads, envelopes and files that make every document look official.",
  "print-marketing": "Flyers, brochures, calendars, menus and stickers that bring customers to your door.",
  packaging: "Boxes, pouches, labels and bags designed to stand out on the shelf and print crisp.",
  digital: "Social media designs that keep your brand fresh and consistent online.",
  "outdoor-events": "Flex boards, stalls, signage and danglers that get your brand noticed outdoors and at events."
};
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function catCards(data, indent) {
  const pad = indent || "          ";
  return data.categories.map((c, i) => {
    const list = data.services.filter((s) => s.category === c.id);
    const label = c.id === "outdoor-events" ? "Outdoor and Events" : c.label;
    const shown = list.slice(0, 4).map((s) => `<li>${esc(s.title)}</li>`).join("");
    const more = list.length > 4 ? `<li class="cat__more">+${list.length - 4} more</li>` : "";
    return `${pad}<a class="cat" href="${c.id}.html">
${pad}  <span class="cat__top">
${pad}    <span class="cat__ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${list[0].icon}</svg></span>
${pad}    <span class="cat__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
${pad}  </span>
${pad}  <h3 class="cat__title">${esc(label)}</h3>
${pad}  <p class="cat__desc">${INTRO[c.id] || ""}</p>
${pad}  <ul class="cat__chips" aria-label="Services in ${esc(label)}">${shown}${more}</ul>
${pad}  <span class="cat__go">Explore ${list.length} ${list.length === 1 ? "service" : "services"} ${ARROW}</span>
${pad}</a>`;
  }).join("\n");
}
// one card per service (category pages): icon, number, name, description, link
function svcCards(list, indent) {
  const pad = indent || "          ";
  const inner = list.map((s, i) => `${pad}  <a class="cat cat--svc" href="services/${s.slug}.html">
${pad}    <span class="cat__top">
${pad}      <span class="cat__ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.icon}</svg></span>
${pad}      <span class="cat__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
${pad}    </span>
${pad}    <h3 class="cat__title">${esc(s.title)}</h3>
${pad}    <p class="cat__desc">${esc(s.desc)}</p>
${pad}    <span class="cat__go">View service ${ARROW}</span>
${pad}  </a>`).join("\n");
  return `<div class="cats" data-animate="stagger-children" data-stagger="0.08">\n${inner}\n${pad}</div>`;
}
module.exports = { catCards, svcCards, INTRO };
