/*
 * Markup for the split inner-page hero: text on the left, three staggered arch frames on the right.
 * Styles: assets/css/pages.css (.page-hero--about, .about-hero3*, .arch*).
 *   archMarkup({ items: [{ src, srcset, alt, tag }], badge: { big, small } })  ->  HTML string
 *   splitHero({ nav, badgeHtml, h1Html, text, actionsHtml, arches, id })       ->  <section> HTML string
 * items run left to right and the middle one is the tallest. 1 to 3 items work.
 */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function archMarkup({ items, badge }) {
  const list = items.slice(0, 3);
  const n = list.length;
  const idx = n === 3 ? [1, 2, 3] : n === 2 ? [1, 2] : [2];
  const figs = list.map((it, k) => {
    const srcset = it.srcset ? ` srcset="${it.srcset}" sizes="(max-width: 767px) 30vw, 230px"` : "";
    return `          <figure class="arch arch--${idx[k]}" data-animate="fade-up" data-delay="${(0.1 + k * 0.15).toFixed(2)}"><img src="${it.src}"${srcset} alt="${esc(it.alt)}" width="800" height="600" loading="eager"><figcaption>${esc(it.tag)}</figcaption></figure>`;
  }).join("\n");
  const b = badge ? `\n          <div class="about-hero3__badge" aria-hidden="true"><b>${esc(badge.big)}</b><span>${esc(badge.small)}</span></div>` : "";
  return `        <div class="about-hero3__arches about-hero3__arches--n${n}">
          <span class="about-hero3__blob" aria-hidden="true"></span>
${figs}${b}
        </div>`;
}

function splitHero({ nav, badgeHtml = "", h1Html, text, actionsHtml = "", arches, id = "page-title" }) {
  return `    <section class="page-hero page-hero--about page-hero--md" aria-labelledby="${id}">
      <div class="container about-hero3">
        <div class="about-hero3__text">
          ${nav}
          ${badgeHtml}
          <h1 id="${id}" data-animate="fade-up">${h1Html}</h1>
          <p class="page-hero__text" data-animate="fade-up" data-delay="0.1">${text}</p>${actionsHtml}
        </div>
${arches}
      </div>
    </section>`;
}

module.exports = { archMarkup, splitHero };
