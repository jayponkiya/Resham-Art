/* Resham Art: compact service tiles. Entrance pop (scroll, staggered wave) and desktop-only magnetic tilt.
   Hover, focus and the gradient fill are pure CSS (see .tile in pages.css). Respects prefers-reduced-motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function entrance(grid) {
    var tiles = Array.prototype.slice.call(grid.querySelectorAll(".tile"));
    if (!window.gsap || reduce) { tiles.forEach(function (t) { t.classList.add("is-in"); }); return; }
    var useST = !!window.ScrollTrigger;
    if (useST) gsap.registerPlugin(ScrollTrigger);
    function pop(batch) {
      batch = batch.filter(function (t) { return !t.hidden; });
      batch.forEach(function (t) { t.classList.add("is-in"); });
      gsap.fromTo(batch, { opacity: 0, scale: 0.9 }, {
        opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)", stagger: 0.04,
        clearProps: "transform,opacity", overwrite: "auto"
      });
    }
    if (useST) {
      ScrollTrigger.batch(tiles, { start: "top 92%", once: true, onEnter: pop });
    } else {
      pop(tiles);
    }
  }

  function tilt(grid) {
    if (reduce || !finePointer) return;
    var MAX = 6, raf = 0, cur = null, px = 0, py = 0;
    function paint() {
      raf = 0;
      if (!cur) return;
      var r = cur.getBoundingClientRect();
      var x = (px - r.left) / r.width - 0.5, y = (py - r.top) / r.height - 0.5;
      cur.style.setProperty("--ry", (x * MAX * 2).toFixed(2) + "deg");
      cur.style.setProperty("--rx", (-y * MAX * 2).toFixed(2) + "deg");
    }
    grid.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var t = e.target.closest(".tile");
      if (cur && cur !== t) reset(cur);
      cur = t; if (!t) return;
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    });
    grid.addEventListener("pointerleave", function () { if (cur) reset(cur); cur = null; });
    grid.addEventListener("pointerout", function (e) { var t = e.target.closest(".tile"); if (t && !t.contains(e.relatedTarget)) reset(t); });
    function reset(t) { t.style.removeProperty("--rx"); t.style.removeProperty("--ry"); }
  }

  function init() {
    document.querySelectorAll("[data-tiles]").forEach(function (g) { entrance(g); tilt(g); });
  }
  if (document.readyState === "complete" || document.readyState === "interactive" && false) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
