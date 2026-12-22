#!/usr/bin/env node
/*
 * Draw the site's illustration images as SVG (no photos, no downloads): 29 service covers, 24 portfolio tiles and the
 * About studio image. Brand colours are written into the SVG because SVG files cannot read the CSS variables.
 *   node scripts/build-illustrations.js
 * Output: assets/images/services/<slug>-cover.svg, assets/images/hero/hero-illustration.svg,
 *         assets/images/placeholders/about-studio.svg
 * Replace any of them with a real photo or artwork later (same file name, or change the path in the HTML/data).
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const sv = require(path.join(ROOT, "assets", "js", "services-data.js"));

const PAPER = "#F2F3F3", LINE = "#CDCFD0", INK = "#373A3A", S1 = "#1C1E1E", S2 = "#242627", BD = "#2F3132", MUT = "#B2B5B6";
const RED = "#D95B43", PLUM = "#55595A", PL = "#767C7E";

// ---- primitives
const R = (x, y, w, h, r, fill, ex = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${ex}/>`;
const C = (x, y, r, fill, ex = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${ex}/>`;
const P = (d, fill, ex = "") => `<path d="${d}" fill="${fill}" ${ex}/>`;
const T = (x, y, s, fill, txt, ex = "") => `<text x="${x}" y="${y}" font-family="Syne,Inter,Arial,sans-serif" font-weight="800" font-size="${s}" fill="${fill}" ${ex}>${txt}</text>`;
const G = (tr, inner, shadow = true) => `<g transform="${tr}" ${shadow ? 'filter="url(#sh)"' : ""}>${inner}</g>`;
const L = (x, y, w, n, col = LINE, gap = 16, h = 7) => Array.from({ length: n }, (_, i) => R(x, y + i * gap, i === n - 1 ? w * 0.62 : w, h, h / 2, col)).join("");
const mark = (x, y, s, bg, fg) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${R(0, 0, 100, 100, 16, bg)}${P("M26 20h34v26H26zM50 46h26v14c0 12-8 18-20 20l18 12H46L32 78V46z", fg)}</g>`;
const star = (cx, cy, r, fill) => P(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; return (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1); }).join("") + "Z", fill);
const heart = (cx, cy, s, fill) => P(`M${cx} ${cy + s * 0.9}C${cx - s * 1.6} ${cy - s * 0.1} ${cx - s * 0.7} ${cy - s * 1.3} ${cx} ${cy - s * 0.4}C${cx + s * 0.7} ${cy - s * 1.3} ${cx + s * 1.6} ${cy - s * 0.1} ${cx} ${cy + s * 0.9}Z`, fill);
const cardFront = (x, y, w, h) => R(x, y, w, h, 14, "url(#ac)") + mark(x + w * 0.08, y + h * 0.16, h * 0.26, "rgba(255,255,255,.95)", "url(#ac)") + L(x + w * 0.08, y + h * 0.62, w * 0.5, 2, "rgba(255,255,255,.75)", 16, 7);
const rot = (a, x, y) => `rotate(${a} ${x} ${y})`;

// ---- scenes (800 x 600 coordinate system). a1/a2 = accent colours
const scenes = {
  "custom-logo": (a1, a2, o = {}) => {
    const k = o.kind || "mark", l = o.letter || "R";
    let main;
    if (k === "monogram") main = C(400, 270, 130, "url(#ac)") + C(400, 270, 150, "none", `stroke="${MUT}" stroke-opacity=".35" stroke-width="3"`) + T(400, 328, 170, "#fff", l, 'text-anchor="middle"');
    else if (k === "wordmark") main = R(210, 210, 380, 120, 18, S2) + T(400, 300, 92, PAPER, l, 'text-anchor="middle" letter-spacing="3"') + R(250, 330, 300, 10, 5, "url(#ac)");
    else if (k === "emblem") main = C(400, 270, 140, "url(#ac)") + C(400, 270, 112, "none", 'stroke="#fff" stroke-width="4" stroke-opacity=".9"') + star(400, 250, 56, "#fff") + R(300, 322, 200, 34, 17, "#fff") + T(400, 348, 22, INK, l, 'text-anchor="middle" letter-spacing="2"');
    else main = G("", mark(300, 150, 200, "url(#ac)", "#fff")) + C(400, 250, 190, "none", `stroke="${MUT}" stroke-opacity=".25" stroke-width="3"`) + `<path d="M400 40V470M170 250H630" stroke="${MUT}" stroke-opacity=".18" stroke-width="2" stroke-dasharray="8 8"/>`;
    return main + [a1, a2, PAPER, S2].map((c, i) => C(320 + i * 53, 500, 20, c, `stroke="${MUT}" stroke-opacity=".4" stroke-width="2"`)).join("");
  },
  "identity-card": (a1, a2) =>
    G(rot(-9, 330, 330), R(240, 150, 190, 300, 16, S2)) +
    R(375, 20, 44, 190, 6, a1) + R(360, 190, 74, 22, 8, MUT) +
    G(rot(5, 400, 330), R(305, 200, 190, 290, 16, PAPER) + R(305, 200, 190, 70, 16, "url(#ac)") + R(305, 240, 190, 30, 0, "url(#ac)") + C(400, 290, 42, "#D7D9D9") + C(400, 280, 16, "#B4B7B8") + P("M366 322q34-30 68 0v8h-68z", "#B4B7B8") + R(335, 350, 130, 10, 5, INK) + L(335, 372, 130, 2, LINE, 14, 7) + Array.from({ length: 18 }, (_, i) => R(335 + i * 7.4, 428, i % 3 ? 3 : 5, 36, 1, INK)).join("")),
  "pocket-badge": (a1, a2) =>
    G(rot(-6, 300, 300), C(300, 290, 120, "url(#ac)") + C(300, 290, 100, "none", 'stroke="#fff" stroke-opacity=".8" stroke-width="3"') + mark(255, 245, 90, "rgba(255,255,255,.95)", a1)) +
    G(rot(5, 540, 360), R(410, 300, 290, 110, 14, PAPER) + R(410, 300, 12, 110, 6, a1) + R(440, 326, 150, 13, 6, INK) + L(440, 354, 190, 2, LINE, 16, 8) + C(668, 355, 10, LINE)) +
    R(293, 150, 14, 50, 7, MUT),
  "business-card": (a1, a2) =>
    G(rot(-10, 340, 300), R(170, 190, 340, 210, 16, S2) + L(200, 330, 150, 2, "#686D6F", 16, 8) + C(470, 230, 14, a1)) +
    G(rot(7, 520, 340), cardFront(350, 240, 350, 215)),
  "letter-head": (a1, a2) =>
    G(rot(-4, 400, 300), R(245, 50, 310, 450, 10, PAPER) + mark(270, 75, 46, "url(#ac)", "#fff") + R(330, 88, 120, 10, 5, INK) + R(330, 108, 80, 7, 4, LINE) + L(272, 190, 256, 8, LINE, 22, 8) + R(245, 456, 310, 44, 10, "url(#ac)")) +
    G(rot(40, 640, 170), R(620, 90, 18, 150, 9, a2) + P("M620 240h18l-9 26z", PAPER)),
  "envelope": (a1, a2) =>
    G(rot(-3, 400, 240), R(240, 150, 320, 150, 8, "#fff") + L(270, 175, 200, 3, LINE, 18, 8), false) +
    G("", R(170, 220, 460, 270, 14, PAPER) + P("M170 234L400 390L630 234V224Q630 220 626 220H174Q170 220 170 224Z", "#E2E4E4") + P("M170 490L330 360M630 490L470 360", "none", `stroke="${LINE}" stroke-width="3"`) + R(540, 246, 58, 70, 6, "url(#ac)") + C(569, 281, 14, "rgba(255,255,255,.9)") + L(210, 410, 150, 3, "#B4B7B8", 16, 8)),
  "stationary-combo": (a1, a2) =>
    G(rot(-7, 330, 280), R(190, 70, 230, 320, 10, PAPER) + mark(210, 90, 36, "url(#ac)", "#fff") + L(212, 160, 186, 8, LINE, 20, 7)) +
    G(rot(4, 360, 440), R(190, 360, 290, 150, 12, "#E2E4E4") + P("M190 372L335 450L480 372", "none", `stroke="${LINE}" stroke-width="3"`) + R(420, 380, 44, 50, 5, "url(#ac)")) +
    G(rot(8, 560, 320), cardFront(420, 220, 260, 160)),
  "doctors-file": (a1, a2) =>
    R(250, 120, 300, 60, 8, PAPER, 'transform="rotate(-3 400 150)"') + R(260, 136, 290, 40, 8, "#E2E4E4") +
    G("", P("M220 190Q220 170 240 170H330L350 140H560Q580 140 580 160V460Q580 480 560 480H240Q220 480 220 460Z", S2) + R(220, 190, 360, 290, 18, "url(#ac)") + C(400, 330, 66, "rgba(255,255,255,.95)") + R(388, 296, 24, 68, 6, a1) + R(366, 318, 68, 24, 6, a1) + L(260, 430, 150, 2, "rgba(255,255,255,.7)", 14, 7)),
  "certificate": (a1, a2) =>
    G("", R(150, 110, 500, 360, 10, PAPER) + R(170, 130, 460, 320, 6, "none", `stroke="${a1}" stroke-width="3"`) + R(180, 140, 440, 300, 4, "none", `stroke="${a2}" stroke-width="1.5" stroke-opacity=".6"`) + T(400, 210, 42, INK, "CERTIFICATE", 'text-anchor="middle" letter-spacing="4"') + R(330, 226, 140, 6, 3, a1) + R(290, 262, 220, 12, 6, LINE) + R(260, 292, 280, 8, 4, LINE) + R(260, 312, 280, 8, 4, LINE) + R(220, 392, 150, 6, 3, INK) + R(430, 392, 150, 6, 3, INK)) +
    P("M375 410l-18 72 43-22 43 22-18-72z", a1) + C(400, 400, 44, "url(#ac)") + C(400, 400, 32, "none", 'stroke="#fff" stroke-width="3"') + star(400, 400, 20, "#fff"),
  "gift-voucher": (a1, a2) =>
    G(rot(-4, 400, 300), R(150, 180, 500, 240, 20, "url(#ac)") + C(150, 300, 22, "#171818") + C(650, 300, 22, "#171818") + `<path d="M520 190V410" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="10 10"/>` + R(205, 232, 90, 70, 8, "#fff") + R(205, 258, 90, 10, 0, a1) + R(244, 232, 12, 70, 0, a1) + P("M250 232q-26-28-6-34q16-2 6 34zM250 232q26-28 6-34q-16-2-6 34z", "#fff") + T(325, 280, 44, "#fff", "GIFT", 'letter-spacing="3"') + T(325, 328, 32, "rgba(255,255,255,.85)", "VOUCHER", 'letter-spacing="4"') + R(550, 230, 70, 14, 7, "rgba(255,255,255,.85)") + R(550, 262, 60, 8, 4, "rgba(255,255,255,.6)") + R(550, 282, 70, 8, 4, "rgba(255,255,255,.6)")),
  "flyer": (a1, a2) =>
    G(rot(11, 540, 300), R(430, 70, 250, 360, 10, "#E2E4E4")) +
    G(rot(-5, 340, 300), R(210, 60, 280, 400, 10, PAPER) + R(226, 76, 248, 160, 8, "url(#ac)") + C(400, 150, 44, "rgba(255,255,255,.2)") + mark(240, 90, 46, "rgba(255,255,255,.95)", a1) + R(226, 256, 190, 22, 6, INK) + R(226, 288, 140, 14, 6, a1) + L(226, 318, 240, 4, LINE, 18, 7) + R(226, 408, 120, 34, 17, "url(#ac)")),
  "brochure": (a1, a2) =>
    G("", R(130, 140, 180, 320, 8, "#E2E4E4") + L(150, 300, 140, 5, "#B4B7B8", 20, 7) + R(150, 170, 140, 90, 6, "#CACCCD")) +
    G("", R(310, 140, 180, 320, 0, "url(#ac)") + mark(350, 190, 100, "rgba(255,255,255,.95)", a1) + R(340, 340, 120, 12, 6, "rgba(255,255,255,.9)") + L(340, 370, 120, 3, "rgba(255,255,255,.55)", 18, 7)) +
    G("", R(490, 140, 180, 320, 8, PAPER) + R(510, 170, 140, 12, 6, INK) + L(510, 200, 140, 7, LINE, 20, 7) + R(510, 400, 90, 30, 15, a1)),
  "school-diary": (a1, a2) =>
    G(rot(-3, 400, 300), R(270, 70, 270, 430, 12, "url(#ac)") + R(270, 70, 26, 430, 12, "rgba(0,0,0,.25)") + R(492, 70, 14, 430, 0, "rgba(13,14,14,.55)") + mark(340, 120, 90, "rgba(255,255,255,.95)", a1) + R(320, 250, 180, 14, 7, "rgba(255,255,255,.9)") + R(320, 276, 120, 8, 4, "rgba(255,255,255,.6)") + R(320, 380, 170, 70, 8, PAPER) + L(336, 396, 130, 3, LINE, 16, 7) + P("M520 500v52l12-12 12 12v-52z", a2)),
  "corporate-annual-report-book": (a1, a2) =>
    R(540, 96, 24, 400, 4, PAPER) + Array.from({ length: 9 }, (_, i) => R(540, 108 + i * 42, 24, 2, 1, LINE)).join("") +
    G("", R(230, 80, 320, 430, 10, S2) + R(230, 80, 28, 430, 10, "url(#ac)") + R(290, 130, 200, 16, 8, PAPER) + R(290, 158, 140, 10, 5, MUT) + R(300, 330, 36, 110, 4, a2) + R(350, 290, 36, 150, 4, a1) + R(400, 240, 36, 200, 4, "url(#ac)") + R(450, 200, 36, 240, 4, PAPER) + R(290, 450, 200, 4, 2, MUT)),
  "magazine-adv-page": (a1, a2) =>
    G("", R(120, 110, 280, 380, 6, "#E2E4E4") + R(138, 130, 244, 120, 4, "url(#ac)") + L(138, 276, 100, 5, "#B4B7B8", 18, 6) + L(262, 276, 120, 5, "#B4B7B8", 18, 6) + R(138, 392, 244, 6, 3, "#B4B7B8") + R(138, 412, 200, 6, 3, "#B4B7B8")) +
    G("", R(400, 110, 280, 380, 6, PAPER) + C(540, 270, 84, "url(#ac)") + C(540, 270, 56, "rgba(255,255,255,.22)") + R(430, 150, 170, 18, 6, INK) + R(430, 178, 110, 10, 5, a1) + R(430, 410, 110, 34, 17, a1) + R(560, 424, 90, 8, 4, LINE)) +
    `<rect x="398" y="110" width="6" height="380" fill="#000" opacity=".25"/>`,
  "table-wall-calendar": (a1, a2) =>
    G("", R(220, 60, 360, 480, 14, PAPER) + P("M234 60H566Q580 60 580 74V200H220V74Q220 60 234 60Z", "url(#ac)") + T(400, 150, 54, "#fff", "2026", 'text-anchor="middle" letter-spacing="4"') + Array.from({ length: 35 }, (_, i) => { const cx = 262 + (i % 7) * 46, cy = 240 + Math.floor(i / 7) * 52; return i === 16 ? C(cx, cy, 20, a1) + C(cx, cy, 6, "#fff") : R(cx - 10, cy - 4, 20, 8, 4, LINE); }).join("")) +
    Array.from({ length: 8 }, (_, i) => R(246 + i * 44, 40, 10, 40, 5, "#0D0E0E", `stroke="${MUT}" stroke-width="2"`)).join(""),
  "marketing-stickers": (a1, a2) =>
    G("", R(150, 90, 500, 420, 18, PAPER)) +
    C(260, 210, 70, a1, 'stroke="#fff" stroke-width="8"') + star(260, 205, 36, "#fff") +
    R(360, 150, 130, 130, 28, a2, 'stroke="#fff" stroke-width="8"') + C(400, 205, 8, "#fff") + C(450, 205, 8, "#fff") + P("M395 240q30 24 60 0", "none", 'stroke="#fff" stroke-width="7" stroke-linecap="round"') +
    P("M590 170l-26 60h52z", "#666B6C", 'stroke="#fff" stroke-width="8" stroke-linejoin="round"') +
    heart(250, 390, 40, a1) + R(340, 340, 160, 70, 35, "#D75139", 'stroke="#fff" stroke-width="8"') + R(368, 368, 104, 12, 6, "#fff") +
    star(570, 380, 62, "#848A8B") + C(570, 382, 18, "#fff"),
  "invitation-card": (a1, a2) =>
    G("", R(190, 250, 420, 270, 14, S2) + P("M190 264L400 400L610 264", "none", `stroke="${PL}" stroke-width="3"`)) +
    G(rot(-3, 400, 250), R(260, 70, 280, 400, 12, PAPER) + R(276, 86, 248, 368, 6, "none", `stroke="${a1}" stroke-width="3"`) + R(284, 94, 232, 352, 3, "none", `stroke="${a2}" stroke-width="1.2" stroke-opacity=".5"`) + Array.from({ length: 6 }, (_, i) => C(400 + 30 * Math.cos((i * Math.PI) / 3), 200 + 30 * Math.sin((i * Math.PI) / 3), 20, a1, 'fill-opacity=".85"')).join("") + C(400, 200, 12, "#D75139") + T(400, 300, 34, INK, "Save the Date", 'text-anchor="middle" font-weight="700"') + R(330, 322, 140, 5, 2, a1) + R(320, 350, 160, 9, 4, LINE) + R(340, 372, 120, 9, 4, LINE) + R(350, 410, 100, 9, 4, LINE)),
  "target-and-wishes-card": (a1, a2) =>
    G(rot(-5, 300, 300), R(190, 120, 220, 340, 12, "url(#ac)") + heart(300, 290, 52, "#fff")) +
    G(rot(6, 500, 300), R(400, 100, 230, 360, 12, PAPER) + heart(515, 200, 22, a1) + R(430, 270, 170, 12, 6, INK) + L(430, 300, 170, 4, LINE, 18, 7) + R(480, 400, 70, 8, 4, a1)) +
    star(180, 120, 16, "#D75139") + star(640, 520, 14, a1) + C(700, 160, 8, PL) + C(120, 460, 9, "#666B6C"),
  "menu": (a1, a2) =>
    G(rot(-3, 400, 300), R(250, 40, 300, 520, 12, PAPER) + R(250, 40, 300, 90, 12, "url(#ac)") + R(250, 100, 300, 30, 0, "url(#ac)") + T(400, 98, 40, "#fff", "MENU", 'text-anchor="middle" letter-spacing="8"') +
      Array.from({ length: 8 }, (_, i) => { const y = 170 + i * 46 + (i > 3 ? 22 : 0); return (i === 4 ? R(280, y - 34, 90, 10, 5, a1) : "") + R(280, y, 110 + (i % 3) * 18, 10, 5, INK) + `<line x1="${400 + (i % 3) * 18}" y1="${y + 5}" x2="490" y2="${y + 5}" stroke="${LINE}" stroke-width="3" stroke-dasharray="3 7"/>` + R(500, y, 20, 10, 5, a1) + R(280, y + 18, 90, 6, 3, LINE); }).join("")),
  "product-labeling": (a1, a2) =>
    G("", R(150, 240, 130, 250, 22, "#313334") + R(190, 170, 50, 80, 10, "#313334") + R(184, 150, 62, 28, 8, a2) + R(150, 320, 130, 90, 4, PAPER) + L(166, 338, 98, 3, LINE, 16, 7)) +
    G("", R(320, 160, 330, 60, 14, a2) + R(335, 215, 300, 280, 40, "#292B2C") + R(335, 215, 300, 280, 40, "none", `stroke="${PL}" stroke-opacity=".5" stroke-width="3"`) + R(335, 285, 300, 150, 6, PAPER) + mark(360, 310, 54, "url(#ac)", "#fff") + R(430, 322, 150, 14, 7, INK) + R(430, 348, 110, 9, 4, a1) + L(360, 392, 240, 2, LINE, 14, 7)),
  "product-packaging": (a1, a2) =>
    G("", P("M400 110L620 215L400 320L180 215Z", PL) + P("M180 215L400 320V500L180 395Z", a2) + P("M620 215L400 320V500L620 395Z", "url(#ac)") + P("M180 215L400 320L620 215", "none", 'stroke="#fff" stroke-opacity=".35" stroke-width="2"') + C(510, 410, 34, "rgba(255,255,255,.92)") + star(510, 408, 18, a1) + L(230, 345, 100, 3, "rgba(255,255,255,.55)", 16, 7)) +
    G("", P("M120 420L200 456L120 492L40 456Z", "#DC6955") + P("M40 456L120 492V560L40 524Z", "#D95C46") + P("M200 456L120 492V560L200 524Z", "#D7533C")),
  "pouch-packaging": (a1, a2) =>
    G("", P("M270 100H530L548 150V440Q548 500 488 500H312Q252 500 252 440V150Z", "url(#ac)") + R(252, 100, 296, 36, 6, "rgba(0,0,0,.28)") + `<path d="M262 160H538" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-dasharray="3 6"/>` + R(318, 250, 164, 120, 18, "rgba(255,255,255,.22)", 'stroke="#fff" stroke-opacity=".5" stroke-width="2"') + mark(352, 190, 56, "rgba(255,255,255,.95)", a1) + R(318, 392, 164, 12, 6, "rgba(255,255,255,.9)") + R(340, 416, 120, 8, 4, "rgba(255,255,255,.6)") + P("M262 470Q400 520 538 470", "none", 'stroke="#000" stroke-opacity=".25" stroke-width="6"')),
  "craft-nonwoven-bag": (a1, a2) =>
    `<path d="M320 210Q320 90 400 90T480 210" fill="none" stroke="#D7543D" stroke-width="12" stroke-linecap="round"/>` +
    G("", P("M240 200H560L580 500H220Z", "#DC6955") + P("M240 200H560L566 262H234Z", "rgba(0,0,0,.12)") + C(400, 360, 74, "#F2F3F3") + mark(364, 324, 72, "url(#ac)", "#fff") + R(330, 440, 140, 12, 6, "rgba(55,58,58,.6)")),
  "social-media-post": (a1, a2) =>
    G("", R(280, 40, 240, 500, 36, "#0D0E0E", `stroke="${BD}" stroke-width="5"`) + R(294, 58, 212, 464, 24, S1) + C(322, 98, 14, "url(#ac)") + R(346, 90, 90, 9, 4, MUT) + R(346, 106, 60, 7, 3, "#686D6F") + R(294, 130, 212, 200, 0, "url(#ac)") + mark(364, 180, 72, "rgba(255,255,255,.95)", a1) + heart(318, 362, 11, a1) + C(354, 360, 11, "none", `stroke="${MUT}" stroke-width="3"`) + L(310, 396, 180, 4, "#686D6F", 17, 7) + R(294, 470, 212, 1, 0, BD)) +
    G(rot(9, 620, 300), R(530, 220, 150, 150, 16, PAPER) + mark(552, 242, 50, "url(#ac)", "#fff") + L(552, 312, 108, 3, LINE, 16, 7)) +
    G("", C(190, 200, 50, a1) + heart(190, 198, 22, "#fff")) + C(640, 140, 12, a2) + C(160, 420, 10, PL),
  "stall-design": (a1, a2) =>
    `<ellipse cx="400" cy="520" rx="320" ry="26" fill="#000" fill-opacity=".35"/>` +
    G("", R(140, 90, 520, 330, 6, S2) + R(140, 90, 520, 46, 4, a1) + R(160, 156, 310, 190, 6, "url(#ac)") + mark(180, 176, 62, "rgba(255,255,255,.95)", a1) + R(260, 190, 190, 16, 8, "rgba(255,255,255,.9)") + L(180, 270, 250, 3, "rgba(255,255,255,.55)", 18, 7) + R(500, 156, 140, 190, 6, "#313334") + L(516, 176, 108, 6, "#686D6F", 22, 7)) +
    G("", R(250, 350, 240, 130, 8, PAPER) + mark(270, 368, 44, "url(#ac)", "#fff") + L(330, 384, 120, 2, LINE, 16, 7) + R(250, 340, 240, 14, 7, "#E2E4E4")) +
    G("", R(580, 330, 80, 190, 8, "url(#ac)") + R(560, 512, 120, 12, 6, MUT)),
  "flex-design": (a1, a2) =>
    R(130, 350, 14, 170, 4, MUT) + R(500, 350, 14, 170, 4, MUT) + R(110, 515, 54, 10, 5, MUT) + R(480, 515, 54, 10, 5, MUT) +
    G("", R(90, 100, 480, 260, 8, "url(#ac)") + mark(130, 140, 70, "rgba(255,255,255,.95)", a1) + R(220, 150, 280, 26, 10, "#fff") + R(220, 192, 200, 14, 7, "rgba(255,255,255,.75)") + R(130, 260, 150, 44, 22, "#fff") + R(300, 270, 200, 24, 6, "rgba(255,255,255,.35)") + [[100, 110], [560, 110], [100, 350], [560, 350]].map(([x, y]) => C(x, y, 6, "#0D0E0E", `stroke="${MUT}" stroke-width="2"`)).join("")) +
    G("", R(620, 150, 130, 340, 10, PAPER) + R(620, 150, 130, 140, 10, "url(#ac)") + mark(650, 174, 70, "rgba(255,255,255,.95)", a1) + L(636, 320, 98, 5, LINE, 20, 7) + R(600, 492, 170, 16, 8, MUT)),
  "out-door-branding": (a1, a2) =>
    R(250, 300, 16, 220, 4, MUT) + R(390, 300, 16, 220, 4, MUT) +
    G("", R(100, 70, 420, 240, 6, PAPER) + R(116, 86, 388, 208, 4, "url(#ac)") + mark(146, 110, 74, "rgba(255,255,255,.95)", a1) + R(240, 120, 240, 26, 10, "#fff") + R(240, 160, 170, 14, 7, "rgba(255,255,255,.75)") + R(146, 230, 130, 40, 20, "#fff")) +
    G("", R(480, 360, 250, 100, 12, a1) + R(496, 376, 218, 68, 8, "none", 'stroke="#fff" stroke-opacity=".6" stroke-width="2"') + R(520, 392, 160, 14, 7, "#fff") + R(520, 416, 100, 9, 4, "rgba(255,255,255,.7)") + R(600, 340, 6, 24, 3, MUT) + R(610, 340, 6, 24, 3, MUT)),
  "dangler": (a1, a2) =>
    `<path d="M400 20V120" stroke="${MUT}" stroke-width="5"/><path d="M386 120Q400 98 414 120" fill="none" stroke="${MUT}" stroke-width="5"/>` +
    G(rot(13, 560, 300), R(470, 140, 190, 320, 20, S2)) +
    G(rot(-3, 400, 280), R(290, 120, 220, 370, 24, "url(#ac)") + C(400, 168, 16, "#0D0E0E") + T(400, 270, 56, "#fff", "SALE", 'text-anchor="middle" letter-spacing="4"') + R(330, 296, 140, 12, 6, "rgba(255,255,255,.85)") + C(400, 380, 52, "#fff") + T(400, 396, 40, a1, "50%", 'text-anchor="middle"') + R(340, 450, 120, 10, 5, "rgba(255,255,255,.6)"))
};

// ---- about page: studio desk
const studio = (a1, a2) =>
  R(80, 420, 640, 26, 8, S2) + R(130, 446, 16, 110, 4, "#313334") + R(654, 446, 16, 110, 4, "#313334") +
  G("", R(210, 110, 360, 230, 14, "#0D0E0E", `stroke="${BD}" stroke-width="5"`) + R(224, 124, 332, 202, 8, "url(#ac)") + mark(258, 156, 80, "rgba(255,255,255,.95)", a1) + R(360, 170, 160, 18, 8, "#fff") + L(360, 202, 150, 3, "rgba(255,255,255,.6)", 18, 7) + R(258, 270, 100, 34, 17, "#fff") + R(375, 340, 30, 60, 0, "#313334") + R(330, 396, 120, 24, 8, "#313334")) +
  G("", R(110, 360, 100, 60, 4, PAPER) + R(116, 346, 100, 14, 4, "#E2E4E4") + R(104, 332, 100, 14, 4, PAPER)) +
  G("", R(600, 340, 60, 80, 10, a1) + R(660, 360, 14, 40, 7, "none", `stroke="${a1}" stroke-width="8"`) + R(612, 324, 8, 22, 3, MUT)) +
  [a1, a2, "#D75139", "#666B6C", PAPER].map((c, i) => G(rot(-30 + i * 15, 480, 440), R(460, 380, 18, 60, 8, c), false)).join("") +
  G("", R(540, 250, 12, 170, 4, MUT) + P("M546 250L640 190L660 214L560 262Z", a2));

// ---- palettes for the portfolio (client colours vary)
const PAL = [[RED, PLUM], ["#D75139", "#99311F"], ["#666B6C", "#353839"], ["#848A8B", "#484C4D"], ["#969B9C", "#505354"], ["#DB634D", "#A53622"]];

const frame = (W, H, scene, a1, a2, label, scale) => {
  const s = scale || Math.min(W / 800, H / 600);
  const tx = (W - 800 * s) / 2, ty = (H - 600 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1C1E1E"/><stop offset="1" stop-color="#1C1E1E"/></linearGradient>
<linearGradient id="ac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a1}"/><stop offset="1" stop-color="${a1}"/></linearGradient>
<radialGradient id="g1" cx=".85" cy=".05" r=".85"><stop offset="0" stop-color="${a1}" stop-opacity=".38"/><stop offset="1" stop-color="${a1}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx=".05" cy=".98" r=".75"><stop offset="0" stop-color="${a2}" stop-opacity=".5"/><stop offset="1" stop-color="${a2}" stop-opacity="0"/></radialGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#000" flood-opacity=".55"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(3)})">${scene}</g>
</svg>
`;
};

const write = (rel, content) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };

// 29 service covers (brand colours)
let n = 0;
for (const s of sv.services) {
  const fn = scenes[s.slug];
  if (!fn) { console.warn("no scene for", s.slug); continue; }
  write(`assets/images/services/${s.slug}-cover.svg`, frame(800, 600, fn(RED, PLUM), RED, PLUM, `${s.title} illustration`));
  n++;
}

// ---- home hero: transparent illustration (the page glows show through)
const heroScene = (a1, a2) =>
  star(120, 90, 16, '#D75139') + star(700, 70, 12, a1) + C(740, 330, 9, PL) + C(60, 560, 11, '#666B6C') + C(420, 40, 7, PL) +
  G(rot(-4, 200, 520), R(40, 330, 150, 250, 8, '#E2E4E4') + R(190, 330, 150, 250, 0, 'url(#ac)') + mark(222, 372, 86, 'rgba(255,255,255,.95)', a1) + R(214, 490, 100, 12, 6, 'rgba(255,255,255,.9)') + R(340, 330, 150, 250, 8, PAPER) + L(360, 360, 110, 7, LINE, 22, 7) + R(360, 520, 80, 28, 14, a1) + L(58, 380, 112, 5, '#B4B7B8', 20, 7)) +
  G(rot(-10, 240, 190), R(70, 90, 300, 185, 16, S2) + L(98, 220, 130, 2, '#686D6F', 16, 8) + C(334, 128, 12, a1)) +
  G(rot(6, 300, 230), cardFront(150, 140, 310, 190)) +
  G('', P('M560 190L750 280L560 370L370 280Z', PL) + P('M370 280L560 370V570L370 480Z', a2) + P('M750 280L560 370V570L750 480Z', 'url(#ac)') + P('M370 280L560 370L750 280', 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="2"') + C(660, 480, 40, 'rgba(255,255,255,.92)') + star(660, 478, 22, a1) + L(405, 410, 110, 3, 'rgba(255,255,255,.55)', 16, 7)) +
  [a1, a2, '#D75139', '#666B6C'].map((c, i) => C(520 + i * 46, 640, 18, c, 'stroke="' + MUT + '" stroke-opacity=".4" stroke-width="2"')).join('');
const heroSvg = (a1, a2) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 700" width="800" height="700" role="img" aria-label="Business card, brochure and packaging box illustration"><defs><linearGradient id="ac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a1 + '"/><stop offset="1" stop-color="' + a2 + '"/></linearGradient><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#000" flood-opacity=".55"/></filter></defs>' + heroScene(a1, a2) + '</svg>\n';

write("assets/images/placeholders/about-studio.svg", frame(800, 600, studio(RED, PLUM), RED, PLUM, "Illustration of a design studio desk"));
console.log(`built ${n} service covers, the hero and 1 studio image`);
