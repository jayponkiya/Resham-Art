/* Home "infinity" section: two streams of work images, following the studio's own drawing. One enters from the
   bottom left (START 1), one from the right (START 2); both pass through the middle, where the images are
   biggest, go round a loop and fade out where they meet the other stream's tail. */
(function () {
  "use strict";
  var stage = document.querySelector("[data-infinity]");
  if (!stage) return;
  var section = stage.closest(".inf"), list = stage.querySelector(".inf__dots");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var enter = function () { section.classList.add("is-in"); };

  // [x, y, radius] read off the drawing, in its own pixels
  var PATHS = [
    [[80,675,4],[170,592,6],[262,511,7],[358,424,7.5],[450,350,10],[543,289,13],[595,265,14],[646,257,15.5],[690,263,16.5],[734,279,18],[776,303,19.5],[815,333,21],[853,366,22],[890,399,21],[931,430,19.5],[973,454,18],[1016,470,16.5],[1060,476,15.5],[1111,467,14],[1163,444,13],[1196,411,11.5],[1213,373,10],[1217,331,9],[1212,289,8],[1199,247,8.5],[1178,211,9]],
    [[1475,388,4],[1415,331,7],[1346,281,7.5],[1279,242,8.5],[1212,208,10],[1146,183,11.5],[1102,167,13],[1046,167,14],[995,180,15.5],[958,204,16.5],[925,237,18],[897,276,19.5],[873,321,21],[853,366,22],[833,412,21],[809,456,19.5],[781,495,18],[748,528,16.5],[710,552,15.5],[660,566,14],[603,566,13],[560,550,11.5],[529,522,10],[508,486,9],[494,445,8],[489,402,8],[493,360,9]]
  ];
  var CROSS = [853, 366], SPEED = 38, view = { s: 1, x: 0, y: 0, k: 1.5 };

  function spline(P, t, j) {
    var i = Math.min(Math.floor(t), P.length - 2), f = t - i;
    var a = P[Math.max(i - 1, 0)][j], b = P[i][j], c = P[i + 1][j], d = P[Math.min(i + 2, P.length - 1)][j];
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  }
  // sample each path once: distance along it and how many image "slots" fit up to that point
  var streams = PATHS.map(function (P) { return { P: P, pts: [], dots: [] }; });
  function measure() {
    streams.forEach(function (st) {
      var pts = [], len = 0, slots = 0, prev;
      for (var n = 0; n <= (st.P.length - 1) * 20; n++) {
        var t = n / 20, q = { x: spline(st.P, t, 0), y: spline(st.P, t, 1), r: spline(st.P, t, 2) };
        if (prev) {
          var step = Math.hypot(q.x - prev.x, q.y - prev.y), d = (prev.r + q.r) * view.k;
          len += step;
          slots += step / Math.max(d * 1.22, 56);
        }
        q.len = len; q.n = slots; pts.push(q); prev = q;
      }
      st.pts = pts; st.len = len; st.count = Math.floor(slots); st.fit = st.count / slots;
    });
  }
  function at(st, slot) {
    var want = slot / st.fit, lo = 0, hi = st.pts.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (st.pts[mid].n > want) hi = mid; else lo = mid; }
    var a = st.pts[lo], b = st.pts[hi], f = (want - a.n) / (b.n - a.n || 1);
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, r: a.r + (b.r - a.r) * f, len: a.len + (b.len - a.len) * f };
  }

  var source = [].slice.call(list.children);
  var used = 0;
  function fill() { // one element per slot, cycling through the images in the page
    streams.forEach(function (st) {
      while (st.dots.length < st.count) {
        var el = used < source.length ? source[used] : source[used % source.length].cloneNode(true);
        el.style.setProperty("--i", used++);
        list.appendChild(el); st.dots.push(el);
      }
      st.dots.forEach(function (el, i) { el.style.display = i < st.count ? "" : "none"; });
    });
  }
  function fit() {
    var w = stage.clientWidth, h = stage.clientHeight, small = w < 700;
    // wide screens show the whole drawing, tails running off the edges; phones show just the two loops
    view.s = small ? w / 790 : Math.min(w / 1390, h / 500);
    view.k = small ? 2.15 : 1.85;
    view.x = w / 2 - (small ? CROSS[0] : 778) * view.s;
    view.y = h / 2 - 385 * view.s;
    measure(); fill();
  }
  var shift = 0;
  function place() {
    streams.forEach(function (st, k) {
      for (var i = 0; i < st.count; i++) {
        var p = at(st, (i + shift + k * 0.5) % st.count), el = st.dots[i].style;
        var d = p.r * 2 * view.k * view.s, near = Math.hypot(p.x - CROSS[0], p.y - CROSS[1]) < 90;
        el.left = (view.x + p.x * view.s).toFixed(1) + "px";
        el.top = (view.y + p.y * view.s).toFixed(1) + "px";
        el.setProperty("--d", d.toFixed(1) + "px");
        el.opacity = Math.max(0, Math.min(1, (st.len - p.len) / 70)).toFixed(2);
        el.zIndex = near && k === 1 ? 1 : Math.round(p.r * 10) + 2; // at the crossing stream 2 passes behind
      }
    });
  }

  fit(); place();
  window.addEventListener("resize", function () { fit(); place(); });
  if (document.documentElement.classList.contains("intro-on")) window.addEventListener("intro:done", function () { setTimeout(enter, 450); }, { once: true });
  else enter();
  if (still) return;

  var running = false, last = 0;
  function frame(now) {
    if (!running) return;
    if (last) shift += Math.min(0.1, (now - last) / 1000) * (SPEED / 45);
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
