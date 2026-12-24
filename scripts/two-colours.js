/* The site uses two theme colours only: grey C3 K20 (#D4D7D9) and peach M25 Y25 K5 (#F4C9B5).
   build-css.js runs every declaration through here: fills and borders become one of the two, coloured text
   becomes near-black (the two are too pale to read), white and black stay. Delete the call there to undo. */
const PEACH = "#F4C9B5", GREY = "#D4D7D9", INK = "#2B2D2E";
const RGB = { [PEACH]: "244 201 181", [GREY]: "212 215 217" };
const PEACH_VARS = /^--(primary|primary-hover|primary-text|on-dark-accent|star|cmyk-m|cmyk-y|primary-rgb|cmyk-m-rgb|live-rgb|whatsapp|whatsapp-hover)$/;
const GREY_VARS = /^--(plum|plum-deep|plum-light|cmyk-c|cmyk-k|plum-rgb|cmyk-c-rgb)$/;

function family(r, g, b) { // null = leave as it is (white, off-white, black, near-black)
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
  if (hi <= 55 || (lo >= 238 && hi - lo < 14)) return null;
  return hi - lo > 22 ? PEACH : GREY;
}
function swap(value, text) {
  const pick = (f) => (text ? INK : f);
  return value
    .replace(/var\(--grad\)/g, text ? INK : `linear-gradient(${PEACH},${PEACH})`)
    .replace(/rgba?\(\s*var\((--[\w-]+-rgb)\)/g, (m, v) => {
      const f = PEACH_VARS.test(v) ? PEACH : GREY_VARS.test(v) ? GREY : null;
      return f ? `rgb(${text ? "43 45 46" : RGB[f]}` : m;
    })
    .replace(/var\((--[\w-]+)\)/g, (m, v) => (PEACH_VARS.test(v) ? pick(PEACH) : GREY_VARS.test(v) ? pick(GREY) : m))
    .replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (m, h) => {
      if (h.length === 3) h = h.replace(/./g, "$&$&");
      const n = parseInt(h, 16), f = family(n >> 16, (n >> 8) & 255, n & 255);
      if (!f) return m;
      return text ? (f === PEACH ? INK : m) : f;
    })
    .replace(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/g, (m, r, g, b) => {
      const f = family(+r, +g, +b);
      if (!f || (text && f === GREY)) return m;
      return `rgb(${text ? "43 45 46" : RGB[f]}`;
    });
}
module.exports = (css) => css.replace(/\{([^{}]*)\}/g, (all, body) => {
  let filled = false;
  let decls = body.split(/;(?![^()]*\))/).map((d) => {
    const i = d.indexOf(":");
    if (i < 0) return d;
    const prop = d.slice(0, i).trim(), value = d.slice(i + 1);
    if ((/^--/.test(prop) && !/^\s*var\(--/.test(value)) || /mask/.test(prop) || /url\(/.test(value)) return d;
    const text = /^(color|fill|stroke|caret-color|-webkit-text-fill-color|-webkit-text-stroke(-color)?|text-decoration-color)$/.test(prop);
    const next = swap(value, text);
    if (/^background(-color|-image)?$/.test(prop) && /#F4C9B5|#D4D7D9|244 201 181|212 215 217/.test(next)) filled = true;
    return prop + ":" + next;
  });
  if (filled) decls = decls.map((d) => d.replace(/^color:\s*(#fff(fff)?|white|var\(--(on-primary|surface|on-dark)\))(\s*!important)?$/i, "color:" + INK + "$4"));
  return "{" + decls.join(";") + "}";
}).replace(/([{;]color:)var\(--on-primary\)/g, "$1" + INK);
