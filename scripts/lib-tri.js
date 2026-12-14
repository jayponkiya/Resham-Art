/*
 * Markup for the "draft | print | finished" comparison used in the hero of the Home page and every inner page.
 * The behaviour is in assets/js/main.js (drag, keyboard) and assets/js/animations.js (intro and drift).
 *   triMarkup({ src, alt, pos, compact })  ->  HTML string (inline SVG ink-plate filters + the comparison)
 * src = the image path as it should appear in the page, alt = alt text of the finished image,
 * pos = CSS object-position for the crop (default "50% 42%"), compact = shorter frame, no description cards.
 */
const filters = [
  ["c", "0 0 0 0 0   0 0 0 0 0.68   0 0 0 0 0.94   -1 0 0 0 1"],
  ["m", "0 0 0 0 0.93   0 0 0 0 0   0 0 0 0 0.55   0 -1 0 0 1"],
  ["y", "0 0 0 0 1   0 0 0 0 0.9   0 0 0 0 0   0 0 -1 0 1"],
  ["k", "0 0 0 0 0.07   0 0 0 0 0.07   0 0 0 0 0.09   -0.3 -0.59 -0.11 0 0.78"]
].map(([id, m]) => `<filter id="plate-${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m}"/></filter>`).join("\n          ");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function triMarkup({ src, alt, pos = "50% 42%", compact = true, width = 800, height = 533, indent = "        " }) {
  const im = (a, hi) => `<img src="${src}" alt="${esc(a)}" width="${width}" height="${height}"${hi ? ' fetchpriority="high"' : ""}>`;
  const handle = (n, label, v) => `<button class="tri__handle tri__handle--${n}" type="button" role="slider" aria-label="${label}" aria-orientation="horizontal" aria-valuemin="4" aria-valuemax="96" aria-valuenow="${v}"><span class="tri__knob"></span></button>`;
  const col = (k, n, t, x) => `<li><button class="tri__col" type="button" data-focus="${k}"><span class="tri__num">${n}</span><strong>${t}</strong><span class="tri__txt">${x}</span></button></li>`;
  const cols = compact ? "" : `
          <ul class="tri__cols">
            ${col("design", "01", "Design", "We sketch your idea and shape the layout.")}
            ${col("print", "02", "Print", "Colours are separated and registered for true-to-brand print.")}
            ${col("brand", "03", "Brand", "The finished piece, ready to represent your business.")}
          </ul>`;
  return `<div class="hero__visual page-hero__visual">
          <svg class="visually-hidden" aria-hidden="true" width="0" height="0" focusable="false"><defs>
          ${filters}
          </defs></svg>
          <div class="tri${compact ? " tri--compact" : ""}" data-hero-tri style="--d1: 33%; --d2: 66%; --pos: ${pos}" role="group" aria-label="The same piece as a draft, in print and finished. Drag the two handles.">
            <div class="tri__frame">
              <div class="tri__layer tri__layer--draft" aria-hidden="true">${im("")}<i class="tri__dim tri__dim--w">300 mm</i><i class="tri__dim tri__dim--h">200 mm</i></div>
              <div class="tri__layer tri__layer--cmyk" aria-hidden="true"><span class="tri__plate tri__plate--c">${im("")}</span><span class="tri__plate tri__plate--m">${im("")}</span><span class="tri__plate tri__plate--y">${im("")}</span><span class="tri__plate tri__plate--k">${im("")}</span></div>
              <div class="tri__layer tri__layer--final">${im(alt, true)}</div>
              <span class="tri__label tri__label--1" aria-hidden="true">01 / DESIGN</span><span class="tri__label tri__label--2" aria-hidden="true">02 / PRINT</span><span class="tri__label tri__label--3" aria-hidden="true">03 / BRAND</span>
              ${handle(1, "Drag to compare the draft and the print", 33)}
              ${handle(2, "Drag to compare the print and the finished piece", 66)}
            </div>${cols}
          </div>
        </div>`;
}

module.exports = { triMarkup };
