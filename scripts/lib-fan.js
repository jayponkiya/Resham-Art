/*
 * Markup for the "press fan" (a hand of printed pieces) used in the hero of every inner page.
 * Behaviour: assets/js/animations.js (initFan). Styles: assets/css/pages.css (.fan).
 *   fanMarkup({ items: [{ src, srcset, alt, tag }], indent })  ->  HTML string
 * items are listed left to right; the middle one is the biggest. 1 to 5 items work best.
 */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function fanMarkup({ items, indent = "        " }) {
  const n = items.length;
  const mid = (n - 1) / 2;
  const cards = items.map((it, k) => {
    const i = k - mid;
    const r = (i * 7).toFixed(1) + "deg";
    const y = Math.round(i * i * 10) + "px";
    const z = 10 - Math.round(Math.abs(i) * 2);
    const center = Math.abs(i) < 0.01 ? " fan__card--c" : "";
    const srcset = it.srcset ? ` srcset="${it.srcset}" sizes="(max-width: 575px) 30vw, 240px"` : "";
    return `<li class="fan__card${center}" style="--i: ${i}; --y: ${y}; --r: ${r}; --z: ${z}"><img src="${it.src}"${srcset} alt="${esc(it.alt)}" width="480" height="360" loading="lazy"><span class="fan__tag">${esc(it.tag)}</span></li>`;
  }).join("\n            ");
  return `<div class="hero__visual page-hero__visual">
          <div class="fan" data-fan>
            <ul class="fan__stack">
            ${cards}
            </ul>
            <div class="fan__bar" aria-hidden="true">
              <span class="fan__reg"></span>
              <span class="fan__sw fan__sw--c">C</span><span class="fan__sw fan__sw--m">M</span><span class="fan__sw fan__sw--y">Y</span><span class="fan__sw fan__sw--k">K</span>
              <span class="fan__note">Fresh off the press</span>
            </div>
          </div>
        </div>`;
}

module.exports = { fanMarkup };
