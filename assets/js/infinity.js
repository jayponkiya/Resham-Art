/* Home "infinity" section: round work images travel along a tilted, uneven figure eight (the left loop sits low, the
   right one high). Each point is [left %, top %, size cqw]; dots glide from point to point, so size follows place.
   Runs only while on screen, not with reduced motion. */
(function () {
  "use strict";
  var stage = document.querySelector("[data-infinity]");
  if (!stage) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var P = [[49.78,49.8,6.39],[52.8,39.02,5.91],[56.24,28.43,5.44],[60.32,19.61,5.2],[64.84,12.16,4.73],[70.11,7.06,4.26],[76.77,4.51,4.02],[84.3,5.29,3.55],[89.89,9.8,3.31],[93.76,16.86,2.84],[96.34,25.88,2.6],[97.74,36.08,2.13],[98.06,46.27,2.37],[97.2,56.47,2.84],[94.73,65.49,3.31],[90.11,72.75,3.78],[83.12,77.65,4.02],[76.34,79.02,4.49],[70.54,77.06,4.73],[64.84,72.55,5.2],[59.57,66.08,5.68],[54.52,58.24,5.91],[49.78,49.8,6.39],[45.16,41.37,5.91],[40.11,33.53,5.68],[34.95,27.06,5.2],[29.14,22.55,4.73],[23.33,20.59,4.49],[16.56,21.76,4.02],[9.57,26.86,3.78],[4.95,34.12,3.31],[2.47,43.14,2.84],[1.51,53.14,2.6],[1.94,63.53,2.13],[3.33,73.73,2.6],[5.81,82.75,3.08],[9.78,89.8,3.31],[15.38,94.31,3.78],[22.9,95.1,4.02],[29.35,92.35,4.49],[34.84,87.25,4.73],[39.35,79.8,5.2],[43.33,70.78,5.68],[46.77,60.39,6.15]];
  var N = P.length, dots = [].slice.call(stage.querySelectorAll(".inf__dot"));
  var running = false, last = 0, shift = 0;
  function at(u, k) { // Catmull-Rom through the closed loop
    var i = Math.floor(u), f = u - i, a = P[(i - 1 + N) % N][k], b = P[i % N][k], c = P[(i + 1) % N][k], d = P[(i + 2) % N][k];
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  }
  function place() {
    for (var i = 0; i < dots.length; i++) {
      var u = (i + shift) % N, st = dots[i].style, size = at(u, 2);
      st.left = at(u, 0).toFixed(2) + "%";
      st.top = at(u, 1).toFixed(2) + "%";
      st.setProperty("--s", size.toFixed(2));
      st.zIndex = Math.round(size * 10);
    }
  }
  function frame(now) {
    if (!running) return;
    if (last) shift = (shift + Math.min(0.1, (now - last) / 1000) * 0.8) % N; // one lap in about 55 s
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
