/* Resham Art: reusable slider. Progressive enhancement of .slider[data-slider] markup (see slider.css).
   Native CSS scroll-snap for touch, GSAP for mouse drag inertia and button/keyboard moves (falls back to scrollTo).
   Options: data-autoplay="ms", data-loop (wrap around at the ends), data-label="Region name". */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ICON = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };

  function init(root) {
    if (root.__slider) return;
    var vp = root.querySelector(".slider__viewport");
    var track = root.querySelector(".slider__track");
    var slides = Array.prototype.slice.call(root.querySelectorAll(".slide"));
    if (!vp || !track || !slides.length) return;
    root.__slider = true;

    // accessibility
    root.setAttribute("role", "region");
    root.setAttribute("aria-roledescription", "carousel");
    if (!root.getAttribute("aria-label")) root.setAttribute("aria-label", root.getAttribute("data-label") || "Image slider");
    slides.forEach(function (s, i) {
      s.setAttribute("role", "group");
      s.setAttribute("aria-roledescription", "slide");
      if (!s.getAttribute("aria-label")) s.setAttribute("aria-label", (i + 1) + " of " + slides.length);
    });
    vp.setAttribute("tabindex", "0");
    vp.setAttribute("data-cursor", "drag");
    vp.setAttribute("aria-label", (root.getAttribute("aria-label") || "Slider") + ", use arrow keys to move");

    // controls
    var ctrl = root.querySelector(".slider__ctrl");
    if (!ctrl) {
      ctrl = document.createElement("div");
      ctrl.className = "slider__ctrl";
      ctrl.innerHTML = '<div class="slider__bar" aria-hidden="true"><span class="slider__progress"></span></div><div class="slider__btns">' +
        '<button class="slider__btn slider__prev" type="button" aria-label="Previous slide">' + ICON('<polyline points="15 18 9 12 15 6"/>') + "</button>" +
        '<button class="slider__btn slider__next" type="button" aria-label="Next slide">' + ICON('<polyline points="9 18 15 12 9 6"/>') + "</button></div>";
      root.appendChild(ctrl);
    }
    var prev = ctrl.querySelector(".slider__prev"), next = ctrl.querySelector(".slider__next");
    var bar = ctrl.querySelector(".slider__progress");
    var loop = root.hasAttribute("data-loop");
    var live = document.createElement("span");
    live.className = "visually-hidden"; live.setAttribute("aria-live", "polite");
    root.appendChild(live);

    function max() { return Math.max(0, vp.scrollWidth - vp.clientWidth); }
    function step() { var a = slides[0], b = slides[1]; return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth; }
    function index() { return Math.min(slides.length - 1, Math.round(vp.scrollLeft / (step() || 1))); }
    function update() {
      var m = max(), p = m ? vp.scrollLeft / m : 1;
      var visible = Math.min(1, vp.clientWidth / (vp.scrollWidth || 1));
      if (bar) bar.style.transform = "scaleX(" + Math.max(visible, p).toFixed(3) + ")";
      if (!loop) { prev.disabled = vp.scrollLeft <= 2; next.disabled = vp.scrollLeft >= m - 2; }
      if (!m) ctrl.style.display = "none"; else ctrl.style.display = "";
    }
    var tween = null;
    function scrollToX(x, instant) {
      x = Math.max(0, Math.min(max(), x));
      if (tween) { tween.kill(); tween = null; }
      if (instant || reduce) { vp.style.scrollSnapType = "none"; vp.scrollLeft = x; vp.style.scrollSnapType = ""; return; }
      if (window.gsap) {
        vp.style.scrollSnapType = "none";
        tween = gsap.to(vp, { scrollLeft: x, duration: 0.7, ease: "power3.out", onComplete: function () { vp.style.scrollSnapType = ""; tween = null; } });
      } else vp.scrollTo({ left: x, behavior: "smooth" });
    }
    function go(dir) {
      var m = max(), s = step();
      var target = Math.round(vp.scrollLeft / s) * s + dir * s;
      if (loop && dir > 0 && vp.scrollLeft >= m - 2) target = 0;
      else if (loop && dir < 0 && vp.scrollLeft <= 2) target = m;
      scrollToX(target);
    }
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    vp.addEventListener("scroll", function () { update(); }, { passive: true });
    window.addEventListener("resize", update);
    vp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === "Home") { e.preventDefault(); scrollToX(0); }
      else if (e.key === "End") { e.preventDefault(); scrollToX(max()); }
    });
    var lastIdx = -1;
    vp.addEventListener("scrollend", function () { var i = index(); if (i !== lastIdx) { lastIdx = i; live.textContent = "Slide " + (i + 1) + " of " + slides.length; } });

    // mouse drag with inertia (touch uses native scrolling)
    var down = false, moved = 0, startX = 0, startLeft = 0, lastX = 0, lastT = 0, vel = 0, suppress = false;
    vp.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = 0; startX = lastX = e.clientX; startLeft = vp.scrollLeft; lastT = performance.now(); vel = 0;
      if (tween) { tween.kill(); tween = null; }
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5 && !root.classList.contains("is-dragging")) { root.classList.add("is-dragging"); suppress = true; }
      if (!root.classList.contains("is-dragging")) return;
      var now = performance.now();
      vel = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
      vp.scrollLeft = startLeft - dx;
    });
    function release() {
      if (!down) return; down = false;
      if (!root.classList.contains("is-dragging")) return;
      var s = step(), proj = vp.scrollLeft - vel * 240; // inertia: where the flick would land
      var target = Math.round(proj / s) * s;
      root.classList.remove("is-dragging");
      scrollToX(target);
      setTimeout(function () { suppress = false; }, 0);
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    vp.addEventListener("click", function (e) { if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; } }, true);
    vp.addEventListener("dragstart", function (e) { e.preventDefault(); });

    // autoplay (optional): pauses on hover, focus, hidden tab and when off screen; never with reduced motion
    var ms = parseInt(root.getAttribute("data-autoplay"), 10);
    if (ms && !reduce) {
      var timer = null, hovering = false, focused = false, visible = true;
      var toggle = document.createElement("button");
      toggle.className = "slider__btn slider__play"; toggle.type = "button"; toggle.setAttribute("aria-label", "Pause autoplay");
      var PAUSE = ICON('<line x1="9" y1="6" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="18"/>'), PLAY = ICON('<polygon points="7 4 19 12 7 20 7 4"/>');
      toggle.innerHTML = PAUSE; ctrl.querySelector(".slider__btns").appendChild(toggle);
      var userPaused = false;
      var run = function () {
        stop();
        if (userPaused || hovering || focused || !visible || document.hidden) return;
        timer = setInterval(function () { loop = true; go(1); }, ms);
      };
      var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
      toggle.addEventListener("click", function () { userPaused = !userPaused; toggle.innerHTML = userPaused ? PLAY : PAUSE; toggle.setAttribute("aria-label", userPaused ? "Start autoplay" : "Pause autoplay"); run(); });
      root.addEventListener("mouseenter", function () { hovering = true; run(); });
      root.addEventListener("mouseleave", function () { hovering = false; run(); });
      root.addEventListener("focusin", function () { focused = true; run(); });
      root.addEventListener("focusout", function () { focused = false; run(); });
      document.addEventListener("visibilitychange", run);
      if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; run(); }).observe(root);
      run();
    }
    update();
  }

  function initAll() { document.querySelectorAll("[data-slider]").forEach(init); }
  window.Resham = window.Resham || {};
  window.Resham.slider = { init: init, initAll: initAll };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll); else initAll();
})();
