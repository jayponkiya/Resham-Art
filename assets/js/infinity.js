/* Home "infinity" section: the round images drift along the loop (a figure-eight). Dots are big at the crossing and small
   at the two ends. Runs only while the section is on screen and not at all with reduced motion. */
(function () {
  "use strict";
  var stage = document.querySelector("[data-infinity]");
  if (!stage) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var A = parseFloat(stage.getAttribute("data-a")) || 42, K = parseFloat(stage.getAttribute("data-k")) || 2;
  var dots = [].slice.call(stage.querySelectorAll(".inf__dot")).map(function (el) { return { el: el, t: parseFloat(el.style.getPropertyValue("--t")) || 0 }; });
  var running = false, last = 0, shift = 0;

  function place(shiftT) {
    for (var i = 0; i < dots.length; i++) {
      var t = dots[i].t + shiftT, s = Math.sin(t), c = Math.cos(t), x = c, y = s * c; // Gerono lemniscate: two near-round loops
      var st = dots[i].el.style;
      st.left = (50 + A * x).toFixed(2) + "%";
      st.top = (50 + A * K * y).toFixed(2) + "%";
      var size = 2.8 + 4.2 * Math.pow(1 - Math.abs(x), 1.25);
      st.setProperty("--s", size.toFixed(2));
      st.zIndex = Math.round(size * 10);
    }
  }
  function frame(now) {
    if (!running) return;
    if (last) shift += (now - last) / 1000 * 0.12; // radians per second: one lap in about 52 s
    last = now;
    place(shift);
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
