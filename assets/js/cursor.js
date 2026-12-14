/* Resham Art: custom cursor. A dot that follows the pointer instantly plus a trail of 5 smaller dots that lag behind.
   Active only with (hover: hover) and (pointer: fine) and no prefers-reduced-motion; otherwise nothing is created.
   States: link/button = 48px inverting ring; [data-cursor="view|drag"] (and lightbox links / slider cards) = label;
   text inputs = hidden (native cursor); mouse down = shrink; leaving the window = fade out.
   One rAF loop, transform only, stops when idle and while the tab is hidden. */
(function () {
  "use strict";
  var mq = window.matchMedia;
  if (!mq || !mq("(hover: hover) and (pointer: fine)").matches || mq("(prefers-reduced-motion: reduce)").matches) return;

  var root = document.documentElement;
  var el = document.createElement("div");
  el.className = "cursor";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<span class="cursor__dot"><span class="cursor__bg"></span><span class="cursor__label"></span></span>' +
    '<span class="cursor__trail"></span><span class="cursor__trail"></span><span class="cursor__trail"></span><span class="cursor__trail"></span><span class="cursor__trail"></span>';
  document.body.appendChild(el);
  root.classList.add("has-custom-cursor");

  var dot = el.querySelector(".cursor__dot");
  var label = el.querySelector(".cursor__label");
  var trails = Array.prototype.slice.call(el.querySelectorAll(".cursor__trail"));
  var EASE = [0.34, 0.26, 0.2, 0.15, 0.11]; // smaller = more lag
  var mx = -100, my = -100, pos = trails.map(function () { return { x: -100, y: -100 }; });
  var raf = 0, seen = false, inside = true;

  var LINK = "a[href], button, [role='button'], summary, label[for], .tile, .slider__btn, .showcase__btn, select, input[type='submit'], input[type='button'], input[type='checkbox'], input[type='radio']";
  var FIELD = "input:not([type='submit']):not([type='button']):not([type='checkbox']):not([type='radio']), textarea, [contenteditable='true']";
  var VIEW = "[data-lightbox-item], .pf-card, .slide__box:not(.logo-box), .lightbox__img";

  function frame() {
    raf = 0;
    dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    var moving = false;
    for (var i = 0; i < trails.length; i++) {
      var p = pos[i];
      p.x += (mx - p.x) * EASE[i]; p.y += (my - p.y) * EASE[i];
      if (Math.abs(mx - p.x) > 0.1 || Math.abs(my - p.y) > 0.1) moving = true;
      trails[i].style.transform = "translate3d(" + p.x.toFixed(2) + "px," + p.y.toFixed(2) + "px,0)";
    }
    if (moving && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; pos.forEach(function (p) { p.x = mx; p.y = my; }); el.classList.add("is-on"); }
    kick();
  }, { passive: true });

  function setState(link, text, hide) {
    el.classList.toggle("is-link", link);
    el.classList.toggle("is-label", !!text);
    el.classList.toggle("is-hidden", hide);
    if (text !== undefined && text !== label.textContent) label.textContent = text || label.textContent;
  }
  function resolve(t) {
    if (!(t instanceof Element)) return setState(false, "", false);
    if (t.closest(FIELD)) return setState(false, "", true);
    var pill = t.closest(".show__pill");
    var v = !pill && t.closest(VIEW);
    var d = t.closest("[data-cursor]"), l = t.closest(LINK);
    if (v && !(d && d.contains(v) === false && v.contains(d))) return setState(false, "View", false);
    if (d && (!l || l === d || l.contains(d))) {
      var kind = d.getAttribute("data-cursor");
      if (kind === "none") return setState(false, "", false);
      return setState(false, kind.charAt(0).toUpperCase() + kind.slice(1), false);
    }
    if (l) return setState(true, "", false);
    setState(false, "", false);
  }
  document.addEventListener("pointerover", function (e) { if (!e.pointerType || e.pointerType === "mouse") resolve(e.target); });
  // slider/showcase cards that are links keep "View"; while dragging show "Drag"
  document.addEventListener("pointerdown", function () { el.classList.add("is-down"); });
  window.addEventListener("pointerup", function () { el.classList.remove("is-down"); });
  window.addEventListener("pointercancel", function () { el.classList.remove("is-down"); });

  // leaving / re-entering the window, tab visibility
  root.addEventListener("mouseleave", function () { inside = false; el.classList.remove("is-on"); });
  root.addEventListener("mouseenter", function () { inside = true; if (seen) el.classList.add("is-on"); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  window.addEventListener("blur", function () { el.classList.remove("is-down"); });
})();
