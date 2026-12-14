/* Resham Art: opening intro. Markup lives in index.html (#intro), visible only with html.intro-on (inline script in <head>).
   Sequence (~2.9s): logo card reveal + line draw + brand words + 0-100 rolling counter, content fades, then the overlay splits into a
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

  try { sessionStorage.setItem("resham-intro", "1"); } catch (e) {}

  var q = function (s) { return intro.querySelector(s); };
  var stage = q(".intro__stage"), panA = q(".intro__panel--a"), panB = q(".intro__panel--b");
  var logo = q(".intro__logo"), line = q(".intro__line"), words = intro.querySelectorAll(".intro__words i");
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

  gsap.set(words, { yPercent: 115, visibility: "visible" });
  var tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: end });
  tl.to(logo, { clipPath: "inset(0 0% 0 0 round 22px)", duration: 0.75 }, 0.1)
    .fromTo(logo, { scale: 0.92 }, { scale: 1, duration: 0.9 }, 0.1)
    .to(line, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 0.55)
    .to(words, { yPercent: 0, duration: 0.6, stagger: 0.16, ease: "power3.out" }, 0.8)
    .to(counter, { v: 100, duration: 1.65, ease: "power2.inOut", onUpdate: paint }, 0)
    .addLabel("out", 1.8)
    .to([center, pct, skip], { opacity: 0, y: -16, duration: 0.3, ease: "power2.in" }, "out")
    .to(stage, { opacity: 0, duration: 0.2, ease: "none" }, "out+=0.22")
    .call(fire, null, "out+=0.22")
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
