/* Resham Art: opening intro. Markup lives in index.html (#intro), visible only with html.intro-on (inline script in <head>).
   Sequence (~7s): the logo arrives as 10 loose pieces (icon + each letter) that fly in from all sides and snap together, then the line draws,
   the "RESHAM ART" banner shows with a deck of work cards that leave one by one,
   0-100 rolling counter run, content fades, then the overlay splits into a
   red and a plum panel that slide up and down. "intro:done" fires the moment the panels start moving (the hero reveal starts then);
   the overlay is removed from the DOM at the end. Skip: button, Esc, or click after 1s. */
(function () {
  "use strict";
  var root = document.documentElement;
  var intro = document.getElementById("intro");
  if (!intro) return;

  var done = false;
  function release() {
    root.classList.remove("intro-on");
    if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    intro = null;
  }
  function fire() {
    if (done) return; done = true;
    window.dispatchEvent(new CustomEvent("intro:done"));
  }
  if (!root.classList.contains("intro-on") || !window.gsap) { fire(); if (intro) release(); return; }


  var q = function (s) { return intro.querySelector(s); };
  var stage = q(".intro__stage"), panA = q(".intro__panel--a"), panB = q(".intro__panel--b");
  var pieces = intro.querySelectorAll(".intro__pc"), line = q(".intro__line");
  var word = intro.querySelectorAll(".intro__word span"), cards = intro.querySelectorAll(".intro__card");
  var letters = [];
  Array.prototype.forEach.call(word, function (w) {
    var t = w.textContent; w.textContent = "";
    t.split("").forEach(function (c) { var l = document.createElement("i"); l.textContent = c; w.appendChild(l); letters.push(l); });
  });
  var center = q(".intro__center"), pct = q(".intro__pct"), skip = q(".intro__skip");

  // rolling digits: hundreds / tens / ones, each a column 0-9 (+ a repeated 0 so the ones column wraps seamlessly)
  var cols = Array.prototype.slice.call(intro.querySelectorAll(".intro__d b"));
  cols.forEach(function (c) { var h = ""; for (var i = 0; i < 11; i++) h += "<i>" + (i % 10) + "</i>"; c.innerHTML = h; });
  var counter = { v: 0 };
  function paint() {
    var v = counter.v;
    var ones = v % 10, tens = Math.floor(v / 10) % 10 + Math.max(0, ones - 9), hundreds = Math.floor(v / 100) + Math.max(0, (v % 100) - 99);
    gsap.set(cols[2], { yPercent: -(ones / 11) * 100 });
    gsap.set(cols[1], { yPercent: -(tens / 11) * 100 });
    gsap.set(cols[0], { yPercent: -(hundreds / 11) * 100 });
  }
  paint();

  var logoBox = q(".intro__logo");
  var vw = window.innerWidth, vh = window.innerHeight, rnd = function (n) { return (Math.random() * 2 - 1) * n; };

  // extras built here so the markup stays small: a shine that only lights the letters, an expanding ring and a burst of confetti dots
  var shine = document.createElement("span"); shine.className = "intro__shine"; logoBox.appendChild(shine);
  var ring = document.createElement("span"); ring.className = "intro__ring"; logoBox.appendChild(ring);
  var colors = ["#D95A43", "#55595A", "#E38777", "#AEB2B3", "#F5D2CC", "#2F3132"];
  var dots = [];
  for (var d = 0; d < 34; d++) {
    var dot = document.createElement("span"); dot.className = "intro__dot";
    var sz = 5 + Math.random() * 10; dot.style.width = dot.style.height = sz + "px";
    dot.style.background = colors[d % colors.length];
    if (d % 5 === 0) dot.style.borderRadius = "2px";
    logoBox.appendChild(dot); dots.push(dot);
  }
  gsap.set([ring, shine], { opacity: 0 }); gsap.set(dots, { opacity: 0 });

  // the logo (icon first, then letters) arrives as loose pieces that fly in from all sides, spinning, and land one by one with a squash
  var order = []; for (var k = 1; k < pieces.length; k++) order.push(k);
  order.sort(function () { return Math.random() - 0.5; });
  var delayOf = {}; order.forEach(function (idx, n) { delayOf[idx] = 0.28 + n * 0.085; }); delayOf[0] = 0;
  var tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: end });
  pieces.forEach(function (p, i) {
    var ang = Math.random() * Math.PI * 2, dist = Math.max(vw, vh) * (0.5 + Math.random() * 0.4), icon = i === 0;
    gsap.set(p, icon
      ? { x: 0, y: -vh * 0.7, rotation: -540, scale: 3.2, opacity: 0, transformOrigin: "50% 50%" }
      : { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, rotation: rnd(260), scale: 0.2 + Math.random() * 1.8, opacity: 0, transformOrigin: "50% 80%" });
    var t0 = 0.1 + delayOf[i];
    tl.to(p, { opacity: 1, duration: 0.2, ease: "none" }, t0)
      .to(p, { x: 0, y: 0, rotation: 0, scale: 1, duration: icon ? 1.2 : 0.95, ease: icon ? "back.out(1.4)" : "back.out(1.25)" }, t0);
    if (!icon) tl.fromTo(p, { scaleX: 1.22, scaleY: 0.74 }, { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.35)", immediateRender: false }, t0 + 0.9);
  });
  var landed = 0.1 + 0.28 + 8 * 0.085 + 0.95;      // last letter is in place
  tl.addLabel("land", landed)
    // burst from the icon: confetti, a ring pulse, and a shine that sweeps over the whole logo
    .fromTo(ring, { scale: 0, opacity: 0.85 }, { scale: 9, opacity: 0, duration: 1.0, ease: "power2.out" }, "land-=0.25")
    .to(dots, { opacity: 1, duration: 0.05 }, "land-=0.25");
  dots.forEach(function (dot, i) {
    var a2 = (i / dots.length) * Math.PI * 2 + rnd(0.2), r = 90 + Math.random() * 190;
    tl.fromTo(dot, { x: 0, y: 0, scale: 0.2, rotation: 0 }, { x: Math.cos(a2) * r * 1.5, y: Math.sin(a2) * r, scale: 1, rotation: rnd(360), duration: 0.9 + Math.random() * 0.4, ease: "power3.out" }, "land-=0.25")
      .to(dot, { opacity: 0, scale: 0.2, duration: 0.45, ease: "power1.in" }, "land+=0.35");
  });
  tl.fromTo(shine, { backgroundPosition: "130% 0", opacity: 1 }, { backgroundPosition: "-30% 0", duration: 0.95, ease: "power2.inOut" }, "land+=0.05")
    .to(pieces, { y: -9, duration: 0.18, stagger: 0.045, ease: "power2.out" }, "land+=0.15")
    .to(pieces, { y: 0, duration: 0.5, stagger: 0.045, ease: "elastic.out(1, 0.4)" }, "land+=0.33")
    .to(line, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, "land+=0.1")
    .addLabel("show", landed + 1.15)
    .to(center, { opacity: 0, y: -40, duration: 0.4, ease: "power2.in" }, "show")
    // the banner: letters rise, the deck pops in, then every card flies to its own spot around the word
    .fromTo(letters, { yPercent: 110, rotation: 12, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 0.7, stagger: 0.045, ease: "back.out(1.6)" }, "show+=0.3")
    .fromTo(cards, { y: 120, scale: 0.4, opacity: 0, rotation: -30 }, { y: 0, scale: 1, opacity: 1, rotation: function (i) { return (i % 2 ? 1 : -1) * Math.min(i, 4) * 4; }, duration: 0.6, stagger: { each: 0.04, from: "end" }, ease: "back.out(1.5)" }, "show+=0.45");
  // spots as fractions of the screen, kept clear of the word in the middle
  var small = vw < 576;
  var spots = small
    ? [[-0.3, -0.3], [0.3, -0.27], [-0.3, 0.27], [0.3, 0.3], [-0.04, -0.2], [0.04, 0.19], [-0.27, -0.15], [0.28, 0.15]]
    : [[-0.36, -0.29], [0.33, -0.31], [-0.4, 0.28], [0.36, 0.23], [-0.12, -0.33], [0.11, 0.32], [-0.17, 0.33], [0.13, -0.34]];
  if (!small) spots[6] = [-0.19, 0.3];
  // phones: a straight grid as wide as the title, two rows above it and two below, the same gap everywhere
  var phoneScale = 1;
  if (small) {
    var title = q(".intro__word"), GAP = 14, APART = 26, half = title.offsetHeight / 2;
    var side = Math.min((title.offsetWidth - GAP) / 2, (vh / 2 - 60 - half - APART - GAP) / 2);
    var dx = (side + GAP) / 2 / vw, near = (half + APART + side / 2) / vh, far = near + (side + GAP) / vh;
    phoneScale = side / 112;
    spots = [[-dx, -far], [dx, -far], [-dx, far], [dx, far], [-dx, -near], [dx, -near], [-dx, near], [dx, near]];
  }
  Array.prototype.forEach.call(cards, function (card, i) {
    var s = spots[i], at = "show+=" + (1.3 + i * 0.13), turn = small ? 0 : (i % 2 ? 1 : -1) * (6 + (i % 3) * 4);
    card.style.zIndex = cards.length - i;
    tl.to(card, { x: s[0] * vw, y: s[1] * vh, scale: small ? phoneScale : 0.56, rotation: turn, duration: 0.85, ease: "back.out(1.3)" }, at)
      .fromTo(card, { rotationY: 180 }, { rotationY: 0, duration: 0.85, ease: "power2.out", immediateRender: false }, at);
  });
  // the small labels and the counter step aside so the collage stays clean
  tl.to([intro.querySelectorAll(".intro__card span"), pct], { opacity: 0, duration: 0.3 }, "show+=1.2");
  var spread = 1.3 + (cards.length - 1) * 0.13 + 0.85;
  if (!small) tl.to(cards, { y: "-=14", duration: 0.45, stagger: 0.05, yoyo: true, repeat: 1, ease: "sine.inOut" }, "show+=" + spread);
  // ...and everything rushes past the viewer as the screen opens
  var out = landed + 1.15 + spread + 1.0;
  tl.to(cards, { x: function (i) { return spots[i][0] * vw * 2.4; }, y: function (i) { return spots[i][1] * vh * 2.4; }, scale: 1.3, opacity: 0, duration: 0.45, ease: "power2.in" }, out - 0.15)
    .to(letters, { opacity: 0, scale: 1.15, duration: 0.35, ease: "power2.in" }, out - 0.1);
  tl.to(counter, { v: 100, duration: out, ease: "power1.inOut", onUpdate: paint }, 0)
    .addLabel("out", out)
    .to([pct, skip], { opacity: 0, y: -16, duration: 0.3, ease: "power2.in" }, "out")
    .to(stage, { opacity: 0, duration: 0.25, ease: "none" }, "out+=0.2")
    .call(fire, null, "out+=0.2")
    .to(panA, { yPercent: -102, duration: 0.85, ease: "power4.inOut" }, "out+=0.28")
    .to(panB, { yPercent: 102, duration: 0.85, ease: "power4.inOut" }, "out+=0.28");

  function end() { release(); }
  var started = performance.now();
  var finishing = false;
  function skipNow() {
    if (finishing || done) return; finishing = true;
    tl.kill();
    gsap.set([center, pct, skip], { opacity: 0 });
    gsap.to(stage, { opacity: 0, duration: 0.2 });
    fire();
    gsap.to(panA, { yPercent: -102, duration: 0.5, ease: "power3.inOut", delay: 0.1 });
    gsap.to(panB, { yPercent: 102, duration: 0.5, ease: "power3.inOut", delay: 0.1, onComplete: end });
  }
  skip.addEventListener("click", function (e) { e.stopPropagation(); skipNow(); });
  document.addEventListener("keydown", function (e) { if (intro && e.key === "Escape") skipNow(); });
  intro.addEventListener("click", function () { if (performance.now() - started > 1000) skipNow(); });
  try { skip.focus({ preventScroll: true }); } catch (e) {}
})();
