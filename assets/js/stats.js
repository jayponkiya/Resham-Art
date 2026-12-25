/* Resham Art: stats counters, odometer style. Each digit is a column 0-9 (twice) that rolls to its final digit
   when the block scrolls into view (GSAP + ScrollTrigger, once). The suffix pops in after the roll.
   The real value stays in the DOM (aria-label on the number), reduced motion shows the final numbers at once.
   Years of Experience is computed from data-since (current year minus 1991). */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function build(el) {
    var value = parseInt(el.getAttribute("data-odo"), 10);
    var since = parseInt(el.getAttribute("data-since"), 10);
    if (since) value = new Date().getFullYear() - since;
    var suffix = el.getAttribute("data-suffix") || "";
    var label = el.getAttribute("aria-label") || "";
    el.setAttribute("aria-label", value.toLocaleString("en-IN") + suffix + label.replace(/^[\d.,]+\+?/, ""));
    var text = value.toLocaleString("en-IN"), cols = [], html = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (/\d/.test(ch)) {
        var stack = "";
        for (var k = 0; k < 20; k++) stack += "<i>" + (k % 10) + "</i>";
        html += '<span class="odo__d" aria-hidden="true"><span class="odo__col" data-digit="' + ch + '">' + stack + "</span></span>";
      } else html += '<span class="odo__sep" aria-hidden="true">' + ch + "</span>";
    }
    html += '<span class="odo__suf" aria-hidden="true">' + suffix + "</span>";
    el.innerHTML = html;
    el.classList.add("is-built");
    return {
      cols: Array.prototype.slice.call(el.querySelectorAll(".odo__col")),
      suf: el.querySelector(".odo__suf")
    };
  }
  // Digits are moved with "top" (not transform) so the background-clip gradient text stays visible
  function place(col, cycle) { col.style.top = -(cycle * 10 + parseInt(col.getAttribute("data-digit"), 10)) * 1.1 + "em"; }

  // Digit box width = the widest digit of the current heading font (the display fonts are wide), so nothing overlaps or jumps
  function measure(el) {
    var cs = getComputedStyle(el), probe = document.createElement("span");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:" + cs.font + ";letter-spacing:" + cs.letterSpacing + ";font-variant-numeric:" + cs.fontVariantNumeric;
    var widest = 0;
    for (var d = 0; d < 10; d++) { probe.textContent = String(d); el.appendChild(probe); widest = Math.max(widest, probe.getBoundingClientRect().width); }
    el.removeChild(probe);
    el.style.setProperty("--dw", (widest / parseFloat(cs.fontSize) + 0.04).toFixed(3) + "em");
  }
  function measureAll() { document.querySelectorAll("[data-odo]").forEach(measure); }

  function init() {
    var groups = document.querySelectorAll("[data-stats]");
    groups.forEach(function (group) {
      var items = Array.prototype.slice.call(group.querySelectorAll("[data-odo]")).map(function (el) { return build(el); });
      var animate = !reduce && window.gsap && window.ScrollTrigger;
      if (!animate) { items.forEach(function (it) { it.cols.forEach(function (c) { place(c, 1); }); }); return; }
      gsap.registerPlugin(ScrollTrigger);
      items.forEach(function (it) { it.cols.forEach(function (c) { c.style.top = "0em"; }); gsap.set(it.suf, { opacity: 0, scale: 0 }); });
      // the cards swing up one after another
      gsap.from(group.children, { opacity: 0, y: 90, rotationX: -55, transformPerspective: 900, duration: 0.9, stagger: 0.14, ease: "back.out(1.6)", clearProps: "transform,opacity", scrollTrigger: { trigger: group, start: "top 85%", once: true } });
      ScrollTrigger.create({
        trigger: group, start: "top 85%", once: true,
        onEnter: function () {
          items.forEach(function (it, n) {
            var delay = n * 0.12;
            it.cols.forEach(function (c, i) {
              var d = parseInt(c.getAttribute("data-digit"), 10);
              gsap.to(c, { top: (-(10 + d) * 1.1) + "em", duration: 1.6 + Math.min(i, 4) * 0.12, delay: delay + i * 0.09, ease: "power3.out" });
            });
            var total = 1.6 + Math.min(it.cols.length - 1, 4) * 0.12 + (it.cols.length - 1) * 0.09 + delay;
            gsap.to(it.suf, { opacity: 1, scale: 1, duration: 0.5, delay: total - 0.2, ease: "back.out(2.4)" });
          });
        }
      });
    });
  }
  function start() {
    init(); measureAll();
    if (document.fonts) { document.fonts.ready.then(measureAll); document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", measureAll); }
    new MutationObserver(function () { setTimeout(measureAll, 60); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-font"] });
    window.addEventListener("resize", measureAll);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
