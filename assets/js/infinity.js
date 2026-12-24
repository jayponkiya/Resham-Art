/* Home "infinity" section: work images travel continuously along a tilted figure eight. Each path point is
   [left %, top %, size]. Images are spaced by their own size, so neighbours never touch; at the crossing the images
   of one branch pass behind those of the other. Runs only while on screen, not with reduced motion. */
(function () {
  "use strict";
  var stage = document.querySelector("[data-infinity]");
  if (!stage) return;
  // entrance: plays when the opening intro starts to open (or at once when there is no intro)
  var section = stage.closest(".inf"), enter = function () { section.classList.add("is-in"); entered = true; };
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  [].forEach.call(stage.querySelectorAll(".inf__dot"), function (d, i) { d.style.setProperty("--i", i); });
  if (document.documentElement.classList.contains("intro-on")) window.addEventListener("intro:done", function () { setTimeout(enter, 450); }, { once: true });
  else enter();
  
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
    k = lo * 0.6; // a little under the largest, so there is air between the images
    table = measure(k);
  }
  function uAt(slot) { // path position of a slot (0..N)
    var want = (slot / N) * table[table.length - 1], lo = 0, hi = table.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (table[mid] > want) hi = mid; else lo = mid; }
    return (lo + (want - table[lo]) / (table[hi] - table[lo] || 1)) * STEP % M;
  }
  // entrance, as in the studio's drawing: one line of images comes up from the bottom left (START 1) and one in
  // from the right (START 2); each runs along its tail onto the top of a loop and on to its own place
  var TAIL = 9, INTRO = 3.4, played = still ? 1 : 0, joins = [];
  function top(from, to) { var best = from; for (var u = from; u < to; u += STEP) if (at(u, 1) < at(best, 1)) best = u; return best; }
  function slotAt(u) { return table[Math.round(u / STEP)] / table[table.length - 1] * N; }
  function findJoins() {
    joins = [{ u: top(M / 2, M), from: [-16, 112] }, { u: top(0, M / 2), from: [116, 34] }];
    joins.forEach(function (J) {
      var dx = at(J.u - STEP, 0) - at(J.u + STEP, 0), dy = at(J.u - STEP, 1) - at(J.u + STEP, 1), m = Math.hypot(dx, dy) || 1;
      J.slot = slotAt(J.u);
      J.ctrl = [at(J.u, 0) - dx / m * 24, at(J.u, 1) - dy / m * 24]; // arrive along the loop's own direction
    });
  }
  function ahead(J, slot) { return ((J.slot - slot) % N + N) % N; } // slots still to run after joining at J
  function tail(J, t) { // curve from the start point to the join
    var a = 1 - t, mid = [(J.from[0] + J.ctrl[0]) / 2, (J.from[1] + J.ctrl[1]) / 2];
    function b(k) { return a * a * a * J.from[k] + 3 * a * a * t * mid[k] + 3 * a * t * t * J.ctrl[k] + t * t * t * at(J.u, k); }
    return [b(0), b(1)];
  }
  function place() {
    var e = played < 0.5 ? 2 * played * played : 1 - Math.pow(-2 * played + 2, 2) / 2; // ease in and out
    var slots = dots.map(function (el, i) { return ((i + shift) % N + N) % N; });
    var route = slots.map(function (s) { var a = ahead(joins[0], s), b = ahead(joins[1], s); return a <= b ? { J: joins[0], run: a } : { J: joins[1], run: b }; });
    var longest = TAIL + Math.max.apply(null, route.map(function (r) { return r.run; }));
    dots.forEach(function (el, i) {
      var st = el.style, r = route[i], gone = e * longest - (longest - TAIL - r.run), x, y, d, u, fade = 1;
      if (played >= 1 || gone >= TAIL + r.run) { u = uAt(slots[i]); x = at(u, 0); y = at(u, 1); d = at(u, 2) * k; }
      else if (gone >= TAIL) { u = uAt(((r.J.slot - (gone - TAIL)) % N + N) % N); x = at(u, 0); y = at(u, 1); d = at(u, 2) * k; }
      else { // still on the tail
        var t = Math.max(0, gone) / TAIL, p = tail(r.J, t);
        u = r.J.u; x = p[0]; y = p[1]; d = at(u, 2) * k; fade = Math.max(0, Math.min(1, gone / 1.5));
      }
      st.left = x.toFixed(3) + "%";
      st.top = y.toFixed(3) + "%";
      st.setProperty("--s", d.toFixed(3));
      st.opacity = fade.toFixed(2);
      st.zIndex = Math.abs(u - M / 2) < M / 4 ? 1 : Math.round(d * 10) + 1; // the second branch passes behind
    });
  }
  var entered = false, speed = still ? 1 : 0;
  function frame(now) {
    if (!running) return;
    if (last && entered) {
      var dt = Math.min(0.1, (now - last) / 1000);
      if (played < 1) played = Math.min(1, played + dt / INTRO);
      else { speed = Math.min(1, speed + dt); shift = ((shift - dt * 0.45 * speed) % N + N) % N; } // one lap in about 55 s
    }
    last = now;
    place();
    requestAnimationFrame(frame);
  }
  fit();
  findJoins();
  place();
  window.addEventListener("resize", function () { fit(); findJoins(); place(); });
  if (still) return;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on && !running) { running = true; last = 0; requestAnimationFrame(frame); }
      else if (!on) running = false;
    }, { threshold: 0.05 }).observe(stage);
  }
})();
