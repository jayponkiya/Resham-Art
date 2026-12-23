/* Home "infinity" section: work images travel continuously along a tilted figure eight. Each path point is
   [left %, top %, size]. Images are spaced by their own size, so neighbours never touch; at the crossing the images
   of one branch pass behind those of the other. Runs only while on screen, not with reduced motion. */
(function () {
  "use strict";
  var stage = document.querySelector("[data-infinity]");
  if (!stage) return;
  // entrance: plays when the opening intro starts to open (or at once when there is no intro)
  var section = stage.closest(".inf"), enter = function () { section.classList.add("is-in"); };
  [].forEach.call(stage.querySelectorAll(".inf__dot"), function (d, i) { d.style.setProperty("--i", i); });
  if (document.documentElement.classList.contains("intro-on")) window.addEventListener("intro:done", function () { setTimeout(enter, 450); }, { once: true });
  else enter();
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var P = [[49.78,49.8,6.39],[52.8,39.02,5.91],[56.24,28.43,5.44],[60.32,19.61,5.2],[64.84,12.16,4.73],[70.11,7.06,4.26],[76.77,4.51,4.02],[84.3,5.29,3.55],[89.89,9.8,3.31],[93.76,16.86,2.84],[96.34,25.88,2.6],[97.74,36.08,2.13],[98.06,46.27,2.37],[97.2,56.47,2.84],[94.73,65.49,3.31],[90.11,72.75,3.78],[83.12,77.65,4.02],[76.34,79.02,4.49],[70.54,77.06,4.73],[64.84,72.55,5.2],[59.57,66.08,5.68],[54.52,58.24,5.91],[49.78,49.8,6.39],[45.16,41.37,5.91],[40.11,33.53,5.68],[34.95,27.06,5.2],[29.14,22.55,4.73],[23.33,20.59,4.49],[16.56,21.76,4.02],[9.57,26.86,3.78],[4.95,34.12,3.31],[2.47,43.14,2.84],[1.51,53.14,2.6],[1.94,63.53,2.13],[3.33,73.73,2.6],[5.81,82.75,3.08],[9.78,89.8,3.31],[15.38,94.31,3.78],[22.9,95.1,4.02],[29.35,92.35,4.49],[34.84,87.25,4.73],[39.35,79.8,5.2],[43.33,70.78,5.68],[46.77,60.39,6.15]];
  var M = P.length, STEP = 0.05, GAP = 0.6;
  var dots = [].slice.call(stage.querySelectorAll(".inf__dot")), N = dots.length;
  var table = [], k = 1, A = 0.48, running = false, last = 0, shift = 0;
  function at(u, j) { // Catmull-Rom through the closed loop
    var i = Math.floor(u), f = u - i, a = P[(i - 1 + M) % M][j], b = P[i % M][j], c = P[(i + 1) % M][j], d = P[(i + 2) % M][j];
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  }
  function dist(a, b) { return Math.hypot(a.x - b.x, (a.y - b.y) * A); } // in % of the stage width
  // table[n] = how many "images with their gap" fit along the path up to sample n, at size factor s
  function measure(s) {
    var t = [0], prev = null, count = Math.round(M / STEP);
    for (var n = 0; n <= count; n++) {
      var u = (n * STEP) % M, q = { x: at(u, 0), y: at(u, 1), d: at(u, 2) * s };
      if (prev) t[n] = t[n - 1] + dist(prev, q) / ((prev.d + q.d) / 2 + GAP);
      prev = q;
    }
    return t;
  }
  function fit() { // the largest size at which all images fit in one lap
    A = stage.clientHeight / stage.clientWidth || A;
    var lo = 0.5, hi = 4;
    for (var i = 0; i < 16; i++) {
      var mid = (lo + hi) / 2, t = measure(mid);
      if (t[t.length - 1] > N) lo = mid; else hi = mid;
    }
    k = lo * 0.75; // a little under the largest, so there is air between the images
    table = measure(k);
  }
  function uAt(slot) { // path position of a slot (0..N)
    var want = (slot / N) * table[table.length - 1], lo = 0, hi = table.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (table[mid] > want) hi = mid; else lo = mid; }
    return (lo + (want - table[lo]) / (table[hi] - table[lo] || 1)) * STEP % M;
  }
  function place() {
    var all = dots.map(function (el, i) {
      var u = uAt((i + shift) % N);
      return { el: el, u: u, x: at(u, 0), y: at(u, 1), d: at(u, 2) * k };
    });
    all.forEach(function (q) {
      var st = q.el.style;
      st.left = q.x.toFixed(3) + "%";
      st.top = q.y.toFixed(3) + "%";
      st.setProperty("--s", q.d.toFixed(3));
      st.zIndex = Math.abs(q.u - M / 2) < M / 4 ? 1 : Math.round(q.d * 10) + 1; // the second branch passes behind
    });
  }
  function frame(now) {
    if (!running) return;
    if (last) shift = (shift + Math.min(0.1, (now - last) / 1000) * 0.45) % N; // one lap in about 55 s
    last = now;
    place();
    requestAnimationFrame(frame);
  }
  fit();
  place();
  window.addEventListener("resize", function () { fit(); place(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on && !running) { running = true; last = 0; requestAnimationFrame(frame); }
      else if (!on) running = false;
    }, { threshold: 0.05 }).observe(stage);
  }
})();
