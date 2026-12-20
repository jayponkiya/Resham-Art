/* About "Our journey": a van drives along the road as the page scrolls, the red trail follows it, each pin pops when the
   van reaches it and the scenery drifts for depth. Two layouts share this script: the wide map is pinned while the
   scroll drives it; on phones the road runs top to bottom (not pinned). Without JS (or with reduced motion) the whole
   road, all pins and the finished trail are simply shown. */
(function () {
  "use strict";
  var els = [].slice.call(document.querySelectorAll("[data-journey]"));
  if (!els.length) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var maps = els.map(function (el) {
    var road = el.querySelector(".jr__road");
    if (!road || !road.getTotalLength) return null;
    var vb = (el.getAttribute("data-vb") || "1600 520").split(" "), VBW = parseFloat(vb[0]), VBH = parseFloat(vb[1]);
    var len = road.getTotalLength(), pins = [].slice.call(el.querySelectorAll(".jr__pin"));
    // road length at which each pin sits (nearest sampled point to the pin's position)
    var at = pins.map(function (li) {
      var x = parseFloat(li.style.left) / 100 * VBW, y = parseFloat(li.style.top) / 100 * VBH, best = 0, bd = 1e9;
      for (var l = 0; l <= len; l += 4) { var p = road.getPointAtLength(l), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = l; } }
      return best;
    });
    var trail = el.querySelector(".jr__trail");
    trail.style.strokeDasharray = len; trail.style.strokeDashoffset = len;
    el.classList.add("jr--live");
    return { el: el, road: road, trail: trail, van: el.querySelector(".jr__van"), pins: pins, at: at, len: len, VBW: VBW, vertical: el.getAttribute("data-orient") === "v",
      track: el.closest("[data-journey-track]") || el, scroller: el.parentNode, dir: 1 };
  }).filter(Boolean);

  function draw(m, progress) {
    var l = progress * m.len, p = m.road.getPointAtLength(l), q = m.road.getPointAtLength(Math.min(m.len, l + 2)), r = m.road.getPointAtLength(Math.max(0, l - 2));
    var tf;
    if (m.vertical) { // the road runs down the screen: the truck follows its direction
      var q2 = m.road.getPointAtLength(Math.min(m.len, l + 14)), r2 = m.road.getPointAtLength(Math.max(0, l - 14));
      tf = "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + (Math.atan2(q2.y - r2.y, q2.x - r2.x) * 180 / Math.PI).toFixed(1) + ") scale(.66) translate(0 -6)";
    } else { // wide map: the truck stays level and faces the way the road is heading sideways
      if (Math.abs(q.x - r.x) > 0.3) m.dir = q.x > r.x ? 1 : -1;
      tf = "translate(" + p.x.toFixed(1) + " " + (p.y - 4).toFixed(1) + ") scale(" + (0.72 * m.dir).toFixed(2) + " 0.72)";
    }
    m.van.setAttribute("transform", tf);
    m.trail.style.strokeDashoffset = m.len - l;
    m.pins.forEach(function (li, i) { li.classList.toggle("is-on", l >= m.at[i] - 6); });
    m.el.style.setProperty("--p", progress.toFixed(3));
    // a wide map that scrolls sideways on a narrow screen: keep the van in view
    if (!m.vertical && m.scroller.scrollWidth > m.scroller.clientWidth + 4) {
      m.scroller.scrollLeft = p.x / m.VBW * m.el.offsetWidth - m.scroller.clientWidth / 2;
    }
  }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    maps.forEach(function (m) {
      if (!m.el.offsetParent) return; // the layout hidden at this screen size
      var p;
      if (m.vertical) {
        var b = m.el.getBoundingClientRect();
        p = (vh * 0.7 - b.top) / b.height;
      } else {
        var r = m.track.getBoundingClientRect(), total = r.height - vh;
        p = total > 0 ? -r.top / total : 0;
      }
      draw(m, Math.max(0, Math.min(1, p)));
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
