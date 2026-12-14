/* Resham Art: site behaviour (header, menu, back-to-top, year). Animations live in animations.js */
(function () {
  "use strict";

  var doc = document.documentElement;

  // Current year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Business details from site-config.js (static HTML values stay as the no-JS fallback)
  (function applySiteConfig() {
    var c = window.RESHAM_SITE;
    if (!c) return;
    var each = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
    var tail = function (href) { var i = href.search(/[?]/); return i < 0 ? "" : href.slice(i); };

    each('[data-site="phone"]', function (el) { el.textContent = c.phone.display; });
    each('[data-site="email"]', function (el) { el.textContent = c.email; });
    each('[data-site="address"]', function (el) { el.textContent = c.address.full; });
    each('[data-site="address-lines"]', function (el) { el.innerHTML = c.address.lines.map(esc).join("<br>"); });
    each('[data-site="hours"]', function (el) { el.textContent = c.hours; });

    each('a[href^="tel:"]', function (a) { a.setAttribute("href", "tel:" + c.phone.tel); });
    each('a[href^="mailto:"]', function (a) { a.setAttribute("href", "mailto:" + c.email + tail(a.getAttribute("href"))); });
    each('a[href^="https://wa.me/"]', function (a) { a.setAttribute("href", c.whatsapp.url + tail(a.getAttribute("href"))); });
    each("a[data-social]", function (a) { var u = c.social[a.getAttribute("data-social")]; if (u) a.setAttribute("href", u); });
    each("a[data-site-directions]", function (a) { a.setAttribute("href", c.maps.directions); });
    each("iframe[data-site-map]", function (f) { f.setAttribute("src", c.maps.embed); });
  })();

  // Mega menu hover intent: open after a short delay, close after a grace period (no flicker when crossing gaps)
  (function () {
    var item = document.querySelector(".nav__item--dropdown");
    if (!item || !window.matchMedia) return;
    var t;
    function set(on, d) { clearTimeout(t); t = setTimeout(function () { item.classList.toggle("is-open", on); }, d); }
    var link = item.querySelector(".nav__link");
    link.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") set(true, 90); });
    link.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !item.classList.contains("is-open")) clearTimeout(t); });
    item.querySelector(".mega").addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") clearTimeout(t); });
    item.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") set(false, 220); });
    item.addEventListener("click", function (e) { if (e.target.closest("a")) set(false, 0); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false, 0); });
  })();

  // Esc closes the services mega menu while keyboard focus is inside it
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var item = document.querySelector(".nav__item--dropdown");
    if (item && item.contains(document.activeElement)) {
      var link = item.querySelector(".nav__link");
      document.activeElement.blur();
      if (link) link.focus({ preventScroll: true });
      item.classList.add("is-dismissed");
      setTimeout(function () { item.classList.remove("is-dismissed"); }, 400);
    }
  });

  // Header scroll state + back-to-top visibility
  var header = document.getElementById("site-header");
  var toTop = document.querySelector(".back-to-top");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 50);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0 }); });

  // Hero comparison (index.html): two draggable split handles. Intro/idle motion lives in animations.js.
  (function () {
    var root = document.querySelector("[data-hero-tri]");
    if (!root) return;
    var frame = root.querySelector(".tri__frame");
    var h1 = root.querySelector(".tri__handle--1"), h2 = root.querySelector(".tri__handle--2");
    var st = { a: 33, b: 66 }, MIN = 4, MAX = 96, GAP = 8;
    var PRESETS = { design: [74, 88], print: [14, 86], brand: [14, 28], all: [33, 66] };
    function apply() {
      root.style.setProperty("--d1", st.a + "%");
      root.style.setProperty("--d2", st.b + "%");
      h1.setAttribute("aria-valuenow", String(Math.round(st.a)));
      h2.setAttribute("aria-valuenow", String(Math.round(st.b)));
    }
    window.Resham = window.Resham || {};
    window.Resham.tri = { state: st, apply: apply };
    function interact() { root.dispatchEvent(new CustomEvent("tri:interact")); }
    function setA(v) { st.a = Math.max(MIN, Math.min(st.b - GAP, v)); }
    function setB(v) { st.b = Math.min(MAX, Math.max(st.a + GAP, v)); }
    function pct(e) { var r = frame.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; }

    [h1, h2].forEach(function (h, i) {
      h.addEventListener("pointerdown", function (e) { h.setPointerCapture(e.pointerId); root.classList.add("is-dragging"); interact(); e.preventDefault(); });
      h.addEventListener("pointermove", function (e) { if (!h.hasPointerCapture(e.pointerId)) return; if (i === 0) setA(pct(e)); else setB(pct(e)); apply(); });
      h.addEventListener("pointerup", function () { root.classList.remove("is-dragging"); });
      h.addEventListener("pointercancel", function () { root.classList.remove("is-dragging"); });
      h.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowLeft" ? -3 : e.key === "ArrowRight" ? 3 : 0;
        if (e.key === "Home") d = -100; if (e.key === "End") d = 100;
        if (!d) return;
        e.preventDefault(); interact();
        if (i === 0) setA(st.a + d); else setB(st.b + d);
        apply();
      });
    });

    root.querySelectorAll("[data-focus]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = PRESETS[b.getAttribute("data-focus")] || PRESETS.all;
        interact();
        var a = window.Resham.animations;
        if (a && a.triTo) a.triTo(t[0], t[1]); else { st.a = t[0]; st.b = t[1]; apply(); }
      });
    });
    apply();
  })();

  // "How it works" stepper: auto-advances when the active tab's bar animation ends, click or arrow keys to jump, pauses on hover/focus/off-screen
  document.querySelectorAll("[data-flow]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".flow__tab"));
    var panes = Array.prototype.slice.call(root.querySelectorAll(".flow__pane"));
    var idx = 0, hover = false, visible = true;
    function show(i, focus) {
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, n) {
        var on = n === idx;
        t.classList.remove("is-active");
        if (on) { void t.offsetWidth; t.classList.add("is-active"); }
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panes[n].classList.toggle("is-active", on);
      });
      if (focus) tabs[idx].focus();
    }
    function sync() { root.classList.toggle("is-paused", hover || !visible); }
    tabs.forEach(function (t, n) {
      t.addEventListener("click", function () { show(n); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); show(idx + 1, true); }
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1, true); }
      });
    });
    root.addEventListener("animationend", function (e) { if (e.target.classList.contains("flow__bar")) show(idx + 1); });
    root.addEventListener("mouseenter", function () { hover = true; sync(); });
    root.addEventListener("mouseleave", function () { hover = false; sync(); });
    root.addEventListener("focusin", function () { hover = true; sync(); });
    root.addEventListener("focusout", function () { hover = false; sync(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }).observe(root);
  });

  // Closing CTA: the round button leans a little towards the pointer when it is near
  document.querySelectorAll(".cta3__orb").forEach(function (orb) {
    var wrap = orb.closest(".cta3");
    if (!wrap || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    wrap.addEventListener("pointermove", function (e) {
      var r = orb.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      orb.style.transform = Math.hypot(dx, dy) < 300 ? "translate(" + dx * 0.22 + "px," + dy * 0.22 + "px)" : "";
    });
    wrap.addEventListener("pointerleave", function () { orb.style.transform = ""; });
  });

  // Lightbox for [data-lightbox] galleries (a[data-lightbox-item][href=image][data-caption]); see lightbox.js
  document.querySelectorAll("[data-lightbox]").forEach(function (group) {
    var lb = null;
    group.addEventListener("click", function (e) {
      var link = e.target.closest("a[data-lightbox-item]");
      if (!link) return;
      e.preventDefault();
      if (!window.Resham || !window.Resham.createLightbox) { window.location.href = link.getAttribute("href"); return; }
      if (!lb) lb = window.Resham.createLightbox("Image viewer");
      var links = Array.prototype.slice.call(group.querySelectorAll("a[data-lightbox-item]"));
      lb.open(links.map(function (a) { return { src: a.getAttribute("href"), alt: a.getAttribute("data-caption") || "", title: a.getAttribute("data-caption") || "" }; }), links.indexOf(link));
    });
  });

  // Mobile menu
  var toggle =document.querySelector(".nav-toggle");
  var menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  var isOpen = false;
  function anim() { return (window.Resham && window.Resham.animations) || null; }

  function focusables() {
    return Array.prototype.slice.call(menu.querySelectorAll("a[href], button")).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openMenu() {
    if (isOpen) return;
    isOpen = true;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    doc.classList.add("menu-open");
    if (anim() && anim().menuOpen) anim().menuOpen(menu); else menu.classList.add("is-open");
    var closeBtn = menu.querySelector(".mobile-menu__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu(returnFocus) {
    if (!isOpen) return;
    isOpen = false;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    doc.classList.remove("menu-open");
    if (anim() && anim().menuClose) anim().menuClose(menu); else menu.classList.remove("is-open");
    if (returnFocus !== false) toggle.focus();
  }

  toggle.addEventListener("click", function () { isOpen ? closeMenu() : openMenu(); });

  menu.addEventListener("click", function (e) {
    if (e.target.closest("[data-menu-close]")) closeMenu();
    else if (e.target.closest("a[href]")) closeMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;
    if (e.key === "Escape") { closeMenu(); return; }
    if (e.key === "Tab") {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Services accordion
  menu.querySelectorAll(".mobile-nav__toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      btn.setAttribute("aria-expanded", btn.getAttribute("aria-expanded") === "true" ? "false" : "true");
    });
  });

  // Close if resized to desktop
  window.matchMedia("(min-width: 992px)").addEventListener("change", function (e) {
    if (e.matches) closeMenu(false);
  });
})();
