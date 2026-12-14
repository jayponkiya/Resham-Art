/* Shared markup for the reusable slider (assets/js/slider.js, assets/css/slider.css). */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* item: { href (full image for lightbox), src, srcset, sizes, w, h, alt, badge, caption } */
function slide(it, i, n) {
  if (it.logo) { // client logo: a CSS background (no <img>, nothing to drag or "save as"), named for assistive tech and SEO
    return `            <li class="slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">
              <div class="slide__box logo-box" role="img" aria-label="${esc(it.alt)}"><span class="logo-img" style="background-image: url('${it.src}')"></span></div>
            </li>`;
  }
  const img = `<img src="${it.src}"${it.srcset ? ` srcset="${it.srcset}" sizes="${it.sizes}"` : ""} alt="${esc(it.alt)}" width="${it.w}" height="${it.h}" loading="lazy" decoding="async">`;
  const badge = it.badge ? `<span class="slide__badge">${esc(it.badge)}</span>` : "";
  return `            <li class="slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">
              <a class="slide__box" href="${it.href}" data-lightbox-item data-caption="${esc(it.alt)}">${img}${badge}</a>${it.caption ? `\n              <p class="slide__cap">${esc(it.caption)}</p>` : ""}
            </li>`;
}

function slider(items, o) {
  const attrs = [
    `class="slider${o.cls ? " " + o.cls : ""}"`, "data-slider", o.noLightbox ? "" : "data-lightbox",
    `aria-label="${esc(o.label)}"`,
    o.autoplay ? `data-autoplay="${o.autoplay}"` : "", o.loop ? "data-loop" : "",
    o.spv ? `style="--spv-m: ${o.spv[0]}; --spv-t: ${o.spv[1]}; --spv-d: ${o.spv[2]}"` : ""
  ].filter(Boolean).join(" ");
  return `<div ${attrs}>
          <div class="slider__viewport">
            <ul class="slider__track">
${items.map((it, i) => slide(it, i, items.length)).join("\n")}
            </ul>
          </div>
        </div>`;
}

/* A portfolio-data project -> slide item (prefix = "" for root pages, "../" for services/) */
function fromProject(p, badge, prefix) {
  const mid = p.widths.includes(800) ? 800 : p.widths[p.widths.length - 1];
  const last = p.widths[p.widths.length - 1];
  return {
    href: prefix + p.base + "-" + last + ".webp",
    src: prefix + p.base + "-" + mid + ".webp",
    srcset: p.widths.map((w) => `${prefix}${p.base}-${w}.webp ${w}w`).join(", "),
    sizes: "(min-width: 992px) 30vw, (min-width: 768px) 45vw, 80vw",
    w: mid, h: Math.round((mid * p.h) / p.w),
    alt: `${p.title} design sample by Resham Art`,
    badge
  };
}
module.exports = { slider, slide, fromProject, esc };
