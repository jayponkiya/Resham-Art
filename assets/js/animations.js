/* Resham Art: all animations live here. Requires GSAP 3 + ScrollTrigger (loaded before this file). */
(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // data-animate values -> starting state
  var FROM = {
    "fade-up": { opacity: 0, y: 40 },
    "fade-in": { opacity: 0 },
    "slide-left": { opacity: 0, x: -60 },
    "slide-right": { opacity: 0, x: 60 }
  };

  /**
   * Reveal an element (or its children) when scrolled into view.
   * Optional attributes: data-delay (s), data-duration (s), data-stagger (s, for stagger-children).
   */
  function reveal(el) {
    if (el.closest(".page-hero")) return; // handled by CSS (base.css: hero-rise)
    var type = el.getAttribute("data-animate");
    var delay = parseFloat(el.getAttribute("data-delay")) || 0;
    var duration = parseFloat(el.getAttribute("data-duration")) || 0.8;
    var trigger = { trigger: el, start: "top 85%", once: true };

    if (type === "stagger-children") {
      var stagger = parseFloat(el.getAttribute("data-stagger")) || 0.12;
      gsap.fromTo(el.children, { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: duration, delay: delay, clearProps: "transform",
        ease: "power3.out", stagger: stagger, scrollTrigger: trigger
      });
      return;
    }

    var from = FROM[type];
    if (!from) return;
    // fromTo with explicit end values: the CSS hides [data-animate] until revealed (html.anim), so
    // gsap.from() would read opacity 0 as the end state.
    gsap.fromTo(el, from, {
      opacity: 1, x: 0, y: 0, duration: duration, delay: delay, clearProps: "transform",
      ease: "power3.out", scrollTrigger: trigger
    });
  }

  function initReveals(root) {
    (root || document).querySelectorAll("[data-animate]").forEach(reveal);
  }

  // Split a heading into words (manual, no paid plugins) so each word can slide up from a mask.
  function splitWords(el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var inners = [];
    var accent = el.getAttribute("data-highlight");
    var outline = el.getAttribute("data-outline");
    text.split(/\s+/).forEach(function (w, i, all) {
      var word = document.createElement("span");
      word.className = "word" + (accent && w === accent ? " word--accent" : "") + (outline && w === outline ? " text-outline-primary" : "");
      word.setAttribute("aria-hidden", "true");
      var inner = document.createElement("span");
      inner.className = "word__inner";
      inner.textContent = w;
      word.appendChild(inner);
      el.appendChild(word);
      if (i < all.length - 1) el.appendChild(document.createTextNode(" "));
      inners.push(inner);
    });
    return inners;
  }

  // Hero comparison: the splits sweep in (draft, then print, then finished), then drift gently until the visitor touches them.
  function triTo(a, b) {
    var tri = window.Resham && window.Resham.tri;
    if (!tri) return;
    gsap.killTweensOf(tri.state);
    gsap.to(tri.state, { a: a, b: b, duration: 0.9, ease: "power3.inOut", onUpdate: tri.apply });
  }
  function initTri(root) {
    var tri = window.Resham && window.Resham.tri;
    if (!tri) return;
    var st = tri.state, idle = null, intro = null;
    st.a = 96; st.b = 96; tri.apply();
    intro = gsap.timeline({ onComplete: startIdle })
      .to(st, { a: 33, duration: 1.4, ease: "power3.inOut", onUpdate: tri.apply })
      .to(st, { b: 66, duration: 1.4, ease: "power3.inOut", onUpdate: tri.apply }, "-=0.3");
    function startIdle() {
      idle = gsap.timeline({ repeat: -1, yoyo: true }).to(st, { a: 26, b: 72, duration: 3.4, ease: "sine.inOut", onUpdate: tri.apply });
    }
    root.addEventListener("tri:interact", function () { if (intro) intro.kill(); if (idle) idle.kill(); idle = null; });
    root.addEventListener("mouseenter", function () { if (idle) idle.pause(); });
    root.addEventListener("mouseleave", function () { if (idle) idle.play(); });
  }

  // Press fan: the hand of cards opens up, the headline's ink plates snap into register, the pointer fans them out
  function initFan(hero, fan, title, tl) {
    var cards = fan.querySelectorAll(".fan__card");
    fan.style.setProperty("--k", 0);
    tl.fromTo(cards, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, "-=0.9")
      .fromTo(fan, { "--k": 0 }, { "--k": 1, duration: 1.1, ease: "back.out(1.5)" }, "<")
      .fromTo(fan.querySelector(".fan__bar"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.5");
    if (title) tl.fromTo(title, { "--mis": 16 }, { "--mis": 0, duration: 1.1, ease: "elastic.out(1, 0.5)" }, 0.5);
    if (window.matchMedia("(hover: hover)").matches) {
      hero.addEventListener("pointermove", function (ev) {
        var r = hero.getBoundingClientRect();
        var nx = (ev.clientX - r.left) / r.width - 0.5;
        gsap.to(fan, { "--k": 1 + Math.abs(nx) * 0.35, duration: 0.8, overwrite: "auto" });
        if (title) gsap.to(title, { "--mis": Math.abs(nx) * 7, duration: 0.6, overwrite: "auto" });
      });
      hero.addEventListener("pointerleave", function () {
        gsap.to(fan, { "--k": 1, duration: 0.8, overwrite: "auto" });
        if (title) gsap.to(title, { "--mis": 0, duration: 0.8, overwrite: "auto" });
      });
    }
  }

  function initHero() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var title = hero.querySelector("[data-split]");
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (title) {
      var words = splitWords(title);
      title.style.visibility = "visible";
      tl.fromTo(hero.querySelector(".hero__eyebrow"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 })
        .from(words, { yPercent: 110, duration: 0.9, stagger: 0.07 }, "-=0.3");
      var accentWord = title.querySelector(".word--accent .word__inner");
      if (accentWord) tl.fromTo(accentWord, { "--u": 0 }, { "--u": 1, duration: 0.8, ease: "power2.out" }, "-=0.2"); // underline draws in
    }
    tl.fromTo(hero.querySelectorAll(".hero__text, .hero__cta, .trust"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, "-=0.5");

    // "Design. Print. Brand." demo fades in, then plays through its three stages
    var forge = hero.querySelector("[data-hero-tri]");
    if (forge) tl.fromTo(forge, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, onComplete: function () { initTri(forge); } }, "-=1.3");
    var fan = hero.querySelector("[data-fan]");
    if (fan) initFan(hero, fan, title, tl);
    hero.querySelectorAll(".hero__blobs i").forEach(function (blob, i) {
      gsap.to(blob, { x: (i % 2 ? -1 : 1) * 60, y: (i === 1 ? -1 : 1) * 40, duration: 9 + i * 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });

    var mockups = hero.querySelectorAll("[data-float]");
    if (mockups.length) {
      tl.fromTo(mockups, { opacity: 0, scale: 0.85, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.9, stagger: 0.15 }, "-=1.2");
      mockups.forEach(function (m, i) {
        gsap.to(m, {
          y: i % 2 ? 16 : -16, rotation: "+=" + (i % 2 ? 2 : -2),
          duration: 3 + i * 0.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.4
        });
      });
    }
  }

  function initProcess() {
    var wrap = document.querySelector(".process");
    if (!wrap) return;
    var bar = wrap.querySelector(".process__progress");
    var steps = wrap.querySelectorAll(".process__step");
    var mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", function () {
      gsap.fromTo(bar, { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: wrap, start: "top 70%", end: "bottom 60%", scrub: true }
      });
    });
    mm.add("(max-width: 767px)", function () {
      gsap.fromTo(bar, { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: wrap, start: "top 70%", end: "bottom 60%", scrub: true }
      });
    });
    gsap.from(steps, {
      opacity: 0, y: 30, duration: 0.7, stagger: 0.2, ease: "power3.out",
      scrollTrigger: { trigger: wrap, start: "top 80%", once: true }
    });
  }

  // Timeline (About): line draws with scroll, each milestone slides in.
  function initTimeline() {
    var wrap = document.querySelector(".timeline");
    if (!wrap) return;
    var bar = wrap.querySelector(".timeline__progress");
    var desktop = window.matchMedia("(min-width: 768px)").matches;
    gsap.fromTo(bar, { scaleY: 0 }, {
      scaleY: 1, ease: "none",
      scrollTrigger: { trigger: wrap, start: "top 70%", end: "bottom 60%", scrub: true }
    });
    wrap.querySelectorAll(".timeline__item").forEach(function (item, i) {
      var x = desktop ? (i % 2 ? 50 : -50) : 30;
      gsap.from(item, {
        opacity: 0, x: x, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 85%", once: true }
      });
    });
  }

  // 404: digits drop in, then the zero keeps gently spinning.
  function initNotFound() {
    var num = document.querySelector(".nf__num");
    if (!num) return;
    var digits = num.querySelectorAll("span");
    gsap.from(digits, { y: -120, opacity: 0, rotation: function (i) { return i % 2 ? 25 : -25; }, duration: 1.1, ease: "bounce.out", stagger: 0.15 });
    gsap.to(num.querySelector(".nf__zero"), { rotationY: 360, duration: 4, ease: "none", repeat: -1, delay: 1.5, transformPerspective: 600 });
  }

  // Inner page banners: the press fan opens and the headline snaps into register (or, if a page still has one, the draft | print | finished comparison)
  function initPageHero() {
    var hero = document.querySelector(".page-hero");
    if (!hero) return;
    var fan = hero.querySelector("[data-fan]");
    if (fan) {
      var tl = gsap.timeline({ delay: 0.15, defaults: { ease: "power3.out" } });
      tl.to({}, { duration: 0.9 });
      initFan(hero, fan, hero.querySelector("h1"), tl);
    }
    var tri = hero.querySelector("[data-hero-tri]");
    if (tri) gsap.fromTo(tri, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.3, ease: "power3.out", onComplete: function () { initTri(tri); } });
  }

  function init() {
    // Reduced motion: leave everything visible and static.
    if (reduceMotion) return;
    initReveals();
    // Opening intro (intro.js) is playing: the hero reveal waits for its "intro:done" event (with a safety timeout)
    if (document.documentElement.classList.contains("intro-on")) {
      var heroStarted = false;
      var startHero = function () { if (heroStarted) return; heroStarted = true; initHero(); };
      window.addEventListener("intro:done", startHero, { once: true });
      setTimeout(startHero, 8000);
    } else initHero();
    initProcess();
    initTimeline();
    initPageHero();
    initNotFound();
  }

  // Exposed for later phases (e.g. dynamically added portfolio items)
  window.Resham = window.Resham || {};
  // Mobile menu (called from main.js). Overlay fade, panel slide, staggered links.
  function menuOpen(menu) {
    var overlay = menu.querySelector(".mobile-menu__overlay");
    var panel = menu.querySelector(".mobile-menu__panel");
    var items = menu.querySelectorAll("[data-menu-item]");
    var k = reduceMotion ? 0.01 : 1;
    gsap.killTweensOf([overlay, panel, items]);
    menu.classList.add("is-open");
    gsap.to(overlay, { opacity: 1, duration: 0.3 * k, ease: "power2.out" });
    gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.5 * k, ease: "power3.out" });
    gsap.fromTo(items, { opacity: 0, x: 30 }, {
      opacity: 1, x: 0, duration: 0.4 * k, delay: 0.15 * k,
      stagger: reduceMotion ? 0 : 0.06, ease: "power2.out"
    });
  }

  function menuClose(menu) {
    var overlay = menu.querySelector(".mobile-menu__overlay");
    var panel = menu.querySelector(".mobile-menu__panel");
    var k = reduceMotion ? 0.01 : 1;
    gsap.killTweensOf([overlay, panel]);
    gsap.to(overlay, { opacity: 0, duration: 0.3 * k, ease: "power2.in" });
    gsap.to(panel, {
      xPercent: 100, duration: 0.4 * k, ease: "power3.in",
      onComplete: function () { menu.classList.remove("is-open"); }
    });
  }

  // Filter cards: fade/scale out the ones that no longer match, then fade/scale in the matches.
  function filterCards(cards, match) {
    var toShow = cards.filter(match);
    var toHide = cards.filter(function (c) { return !match(c); });
    gsap.killTweensOf(cards);
    if (reduceMotion) {
      toHide.forEach(function (c) { c.hidden = true; });
      toShow.forEach(function (c) { c.hidden = false; });
      return;
    }
    var visibleOut = toHide.filter(function (c) { return !c.hidden; });
    var entering = toShow.filter(function (c) { return c.hidden; });
    function reveal() {
      toHide.forEach(function (c) { c.hidden = true; });
      toShow.forEach(function (c) { c.hidden = false; });
      gsap.set(toShow, { opacity: 1, clearProps: "transform" });
      if (toShow.length && toShow[0].classList.contains("tile")) {
        toShow.forEach(function (c) { c.classList.add("is-in"); });
        gsap.fromTo(toShow, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.5)", stagger: 0.04, clearProps: "transform,opacity", overwrite: true });
        if (window.ScrollTrigger) ScrollTrigger.refresh();
        return;
      }
      gsap.fromTo(entering, { opacity: 0, scale: 0.92, y: 16 }, {
        opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.03, clearProps: "transform"
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }
    if (!visibleOut.length) { reveal(); return; }
    gsap.to(visibleOut, { opacity: 0, scale: 0.92, duration: 0.2, ease: "power2.in", onComplete: reveal });
  }

  // Lightbox (portfolio): scale/fade the dialog in and out, fade image on prev/next.
  function lightboxOpen(dlg) {
    if (reduceMotion) return;
    gsap.killTweensOf(dlg);
    gsap.fromTo(dlg, { opacity: 0, scale: 0.92, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "power3.out", clearProps: "transform" });
  }
  function lightboxClose(dlg, done) {
    if (reduceMotion) { done(); return; }
    gsap.killTweensOf(dlg);
    gsap.to(dlg, {
      opacity: 0, scale: 0.95, y: 12, duration: 0.2, ease: "power2.in",
      onComplete: function () { gsap.set(dlg, { clearProps: "opacity,transform" }); done(); }
    });
  }
  function lightboxSwap(img) {
    if (reduceMotion) return;
    gsap.killTweensOf(img);
    gsap.fromTo(img, { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out", clearProps: "opacity,transform" });
  }

  document.documentElement.classList.add("gsap-ready");
  window.Resham.animations = {
    reveal: reveal, initReveals: initReveals, filterCards: filterCards,
    triTo: triTo, lightboxOpen: lightboxOpen, lightboxClose: lightboxClose, lightboxSwap: lightboxSwap, menuOpen: menuOpen, menuClose: menuClose,
    refresh: function () { ScrollTrigger.refresh(); }
  };

  // Images (and fonts) change layout height once loaded: recalculate trigger positions
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  // Deferred scripts run while readyState is "interactive", before DOMContentLoaded. Wait for DOMContentLoaded so that
  // grids rendered by other scripts (services.js, portfolio.js) already have their cards when the reveals are set up.
  if (document.readyState === "complete") {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
