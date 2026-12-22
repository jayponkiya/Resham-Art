/* Home "orbit" section: round work images circle the title on two elliptical rings turning opposite ways.
   Images at the front (bottom) are bigger than those at the back. Runs only while on screen, not with reduced motion. */
(function () {
  "use strict";
  var stage = document.querySelector("[data-infinity]");
  if (!stage) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var RINGS = [{ rx: 45, ry: 42, size: 6.4, speed: 0.10 }, { rx: 31, ry: 28, size: 5.4, speed: -0.14 }];
  var dots = [].slice.call(stage.querySelectorAll(".inf__dot")).map(function (el) {
    return { el: el, ring: RINGS[+el.getAttribute("data-r")] || RINGS[0], t: parseFloat(el.style.getPropertyValue("--t")) || 0 };
  });
  var running = false, last = 0, secs = 0;
  function place() {
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i], r = d.ring, t = d.t + secs * r.speed, sin = Math.sin(t), depth = (sin + 1) / 2, st = d.el.style;
      st.left = (50 + r.rx * Math.cos(t)).toFixed(2) + "%";
      st.top = (50 + r.ry * sin).toFixed(2) + "%";
      st.setProperty("--s", (r.size * (0.72 + 0.4 * depth)).toFixed(2));
      st.zIndex = Math.round(depth * 100);
    }
  }
  function frame(now) {
    if (!running) return;
    if (last) secs += Math.min(0.1, (now - last) / 1000);
    last = now;
    place();
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on && !running) { running = true; last = 0; requestAnimationFrame(frame); }
      else if (!on) running = false;
    }, { threshold: 0.05 }).observe(stage);
  }
})();
