/* Resham Art: immersive project showcase (see showcase.css, markup from scripts/build-showcase.js).
   - Active card full size, neighbours scaled to .9 and dimmed, image parallax (image moves slower than the card).
   - Drag / swipe, arrows, keyboard, progress bar and "03 / 08" counter. Horizontal wheel/trackpad scrolls natively;
     vertical page scroll is never hijacked, except in pin mode where it is the control by design.
   - PIN: on desktop the block is pinned and vertical scroll scrubs the horizontal movement. Set PIN = false to turn it off
     (falls back to the normal swipe showcase, which is also used on mobile and with reduced motion). */
(function () {
  "use strict";
  var PIN = true;
  var PIN_MQ = "(min-width: 992px) and (hover: hover) and (prefers-reduced-motion: no-preference)";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function init(root) {
    var vp = root.querySelector(".showcase__viewport");
    var slides = Array.prototype.slice.call(root.querySelectorAll(".show"));
    var bar = root.querySelector(".showcase__progress");
    var count = root.querySelector(".showcase__count b");
    var live = root.querySelector("[data-showcase-live]");
    var prev = root.querySelector(".showcase__prev"), next = root.querySelector(".showcase__next");
    var n = slides.length, active = -1, raf = 0, st = null, tween = null;
    if (!vp || !n) return;

    function max() { return Math.max(0, vp.scrollWidth - vp.clientWidth); }
    function step() { return n > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : slides[0].offsetWidth; }

    function update() {
      raf = 0;
      var center = vp.scrollLeft + vp.clientWidth / 2, s = step() || 1, best = 0, bestD = Infinity;
      slides.forEach(function (el, i) {
        var d = (el.offsetLeft + el.offsetWidth / 2 - center) / s, a = Math.abs(d);
        if (a < bestD) { bestD = a; best = i; }
        var card = el.firstElementChild;
        el.style.setProperty("--d", Math.max(-1.2, Math.min(1.2, d)).toFixed(3));
        if (!reduce) {
          card.style.setProperty("--s", (1 - Math.min(a, 1) * 0.1).toFixed(3));
          card.style.setProperty("--o", (1 - Math.min(a, 1) * 0.45).toFixed(3));
        }
      });
      if (best !== active) {
        active = best;
        slides.forEach(function (el, i) { el.classList.toggle("is-active", i === best); });
        if (count) count.textContent = String(best + 1).padStart(2, "0");
        if (live) live.textContent = "Project " + (best + 1) + " of " + n;
      }
      var m = max(); if (bar) bar.style.transform = "scaleX(" + (m ? Math.max(0.04, vp.scrollLeft / m) : 1).toFixed(3) + ")";
      if (prev) prev.disabled = active <= 0;
      if (next) next.disabled = active >= n - 1;
    }
    function queue() { if (!raf) raf = requestAnimationFrame(update); }
    vp.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);

    function goTo(i) {
      i = Math.max(0, Math.min(n - 1, i));
      if (st) { // pin mode: move the page scroll to the matching progress
        var y = st.start + (n > 1 ? i / (n - 1) : 0) * (st.end - st.start);
        window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
        return;
      }
      var x = Math.min(max(), slides[i].offsetLeft - (vp.clientWidth - slides[i].offsetWidth) / 2);
      x = Math.max(0, x);
      if (tween) tween.kill();
      if (reduce || !window.gsap) { vp.scrollTo({ left: x, behavior: reduce ? "auto" : "smooth" }); return; }
      vp.style.scrollSnapType = "none";
      tween = gsap.to(vp, { scrollLeft: x, duration: 0.8, ease: "power3.out", onComplete: function () { vp.style.scrollSnapType = ""; tween = null; } });
    }
    if (prev) prev.addEventListener("click", function () { goTo(active - 1); });
    if (next) next.addEventListener("click", function () { goTo(active + 1); });
    vp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
    });

    // mouse drag with inertia (touch uses native scroll); off in pin mode
    var down = false, moved = 0, sx = 0, sl = 0, lx = 0, lt = 0, vel = 0, suppress = false;
    vp.addEventListener("pointerdown", function (e) {
      if (st || e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = 0; sx = lx = e.clientX; sl = vp.scrollLeft; lt = performance.now(); vel = 0;
      if (tween) { tween.kill(); tween = null; }
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5 && !root.classList.contains("is-dragging")) { root.classList.add("is-dragging"); suppress = true; }
      if (!root.classList.contains("is-dragging")) return;
      var t = performance.now(); vel = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t;
      vp.scrollLeft = sl - dx;
    });
    function release() {
      if (!down) return; down = false;
      if (!root.classList.contains("is-dragging")) return;
      var s = step(), target = Math.round((vp.scrollLeft - vel * 260) / s);
      root.classList.remove("is-dragging");
      goTo(target);
      setTimeout(function () { suppress = false; }, 0);
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    vp.addEventListener("click", function (e) { if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; } }, true);
    vp.addEventListener("dragstart", function (e) { e.preventDefault(); });

    // pin mode: desktop only, never with reduced motion
    if (PIN && window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      var mm = gsap.matchMedia();
      mm.add(PIN_MQ, function () {
        root.classList.add("is-pinned");
        vp.scrollLeft = 0;
        var t = gsap.to(vp, {
          scrollLeft: function () { return max(); }, ease: "none",
          scrollTrigger: {
            trigger: root, start: "top 96px", end: function () { return "+=" + Math.round((n - 1) * window.innerHeight * 0.75); },
            pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
            snap: { snapTo: n > 1 ? 1 / (n - 1) : 1, duration: { min: 0.2, max: 0.5 }, ease: "power1.inOut" }
          }
        });
        st = t.scrollTrigger;
        return function () { root.classList.remove("is-pinned"); st = null; };
      });
    }
    update();
  }

  function initAll() { document.querySelectorAll("[data-showcase]").forEach(init); }
  // after DOMContentLoaded so animations.js (deferred, earlier) has registered; refresh once fonts/images settle
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll); else initAll();
  window.addEventListener("load", function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
