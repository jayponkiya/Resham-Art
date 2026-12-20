/* Resham Art: service detail pages (slideshow hero, reveal animations, gallery lightbox). Uses GSAP when available. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Title: split into letters
  var title = document.querySelector(".sd-hero__title [data-sd-split]");
  var chars = [];
  if (title) {
    var txt = title.textContent;
    title.setAttribute("aria-hidden", "true");
    title.textContent = "";
    txt.split(" ").forEach(function (w, wi, arr) {
      var word = document.createElement("span");
      word.style.display = "inline-block";
      w.split("").forEach(function (c) {
        var o = document.createElement("span"); o.className = "ch";
        var n = document.createElement("i"); n.textContent = c; o.appendChild(n); word.appendChild(o); chars.push(n);
      });
      title.appendChild(word);
      if (wi < arr.length - 1) title.appendChild(document.createTextNode(" "));
    });
  }

  // Intro text: wrap words so they can light up one by one while scrolling
  var fill = document.querySelector(".sd-fill");
  var words = [];
  if (fill) {
    var ftxt = fill.textContent.trim();
    fill.setAttribute("aria-label", ftxt);
    fill.textContent = "";
    ftxt.split(/\s+/).forEach(function (w, n, arr) {
      var s = document.createElement("span"); s.className = "w"; s.setAttribute("aria-hidden", "true");
      s.textContent = w + (n < arr.length - 1 ? " " : ""); fill.appendChild(s); words.push(s);
    });
  }

  // Scroll arrow: smooth scroll to the next section without putting #sd-intro in the address bar
  var down = document.querySelector(".sd-hero__down");
  if (down) down.addEventListener("click", function (e) {
    var target = document.getElementById("sd-intro");
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    down.blur();
  });

  // Gallery lightbox
  var items = Array.prototype.slice.call(document.querySelectorAll(".sd-g__item"));
  var lb = null;
  function openAt(n) {
    if (!window.Resham || !window.Resham.createLightbox) return;
    lb = lb || window.Resham.createLightbox("Project viewer");
    lb.open(items.map(function (a) { var im = a.querySelector("img"); return { src: a.getAttribute("href"), alt: im ? im.alt : "", title: im ? im.alt : "" }; }), n);
  }
  items.forEach(function (a, n) { a.addEventListener("click", function (e) { e.preventDefault(); openAt(n); }); });

  function start() {
    var g = window.gsap;
    var st = window.ScrollTrigger;
    if (!g || reduce) { document.documentElement.classList.remove("anim"); return; }
    if (st) g.registerPlugin(st);
    if (chars.length) g.fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.04, delay: 0.15 });
    g.from(".sd-hero__sub", { opacity: 0, y: 20, duration: 1, delay: 0.7 });
    g.from(".sd-hero__img", { scale: 1.12, duration: 2.2, ease: "power3.out" });
    if (!st) { g.set([".sd-g__item", ".sd-reveal"], { opacity: 1, y: 0 }); return; }
    g.fromTo(".sd-hero__img", { yPercent: 0 }, { yPercent: 10, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".sd-hero", start: "top top", end: "bottom top", scrub: 1.2 } });
    g.to(".sd-hero__body", { yPercent: -25, opacity: 0, ease: "none", scrollTrigger: { trigger: ".sd-hero__stage", start: "top top", end: "bottom 35%", scrub: 1 } });
    g.fromTo(".sd-hero__down", { opacity: 1 }, { opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".sd-hero__stage", start: "top top", end: "40% top", scrub: 1 } });
    g.fromTo(".sd-hero__shade", { opacity: 0.85 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: ".sd-hero__text", start: "top 90%", end: "bottom 60%", scrub: 1 } });
    if (words.length) g.fromTo(words, { opacity: 0.18 }, { opacity: 1, ease: "none", stagger: 0.5, scrollTrigger: { trigger: ".sd-hero__text", start: "top 80%", end: "bottom 65%", scrub: 1 } });
    g.utils.toArray(".sd-reveal").forEach(function (el) {
      g.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    // Three cards: the side cards start tucked behind the centre card, then slide out and tilt as the section scrolls into view
    var fanTrig = { trigger: ".sd-fan", start: "top 92%", end: "top 35%", scrub: 1 };
    [["l", -1], ["r", 1]].forEach(function (p) {
      g.fromTo(".sd-fan__card--" + p[0], { xPercent: p[1] * 35, scale: 0.9, rotation: 0, opacity: 0.95 }, { xPercent: p[1] * 61, scale: 0.9, rotation: p[1] * 8, opacity: 1, ease: "none", immediateRender: true, scrollTrigger: fanTrig });
    });
    g.fromTo(".sd-fan__card--c", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".sd-fan", start: "top 92%" } });
    // Title fills in (grey to black) while scrolling
    var ttl = document.querySelector(".sd-show__title");
    if (ttl) g.fromTo(ttl, { "--fill": "0%" }, { "--fill": "100%", ease: "none", scrollTrigger: { trigger: ttl, start: "top 90%", end: "top 45%", scrub: 1 } });
    items.forEach(function (el) {
      var im = el.querySelector("img");
      g.fromTo(el, { opacity: 0, clipPath: "inset(12% 12% 12% 12%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } });
      if (im) g.fromTo(im, { scale: 1.25 }, { scale: 1, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } });
    });
    var next = document.querySelector(".sd-next__img");
    if (next) g.fromTo(next, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".sd-next", start: "top bottom", end: "bottom top", scrub: 1 } });
  }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
