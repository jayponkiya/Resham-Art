/* Resham Art: home banner (letter reveal, scroll-driven card stack, word spreading on scroll). Uses GSAP when available. */
(function () {
  "use strict";
  var root = document.querySelector(".hx");
  if (!root) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // letters
  var chars = [];
  root.querySelectorAll(".hx__part").forEach(function (part) {
    var txt = part.textContent;
    part.textContent = "";
    txt.split("").forEach(function (c) {
      var o = document.createElement("span"); o.className = "ch";
      var n = document.createElement("i"); n.textContent = c; o.appendChild(n); part.appendChild(o); chars.push(n);
    });
  });

  // cards: the section stays pinned and each scroll step sends the top card up, revealing the next one.
  // Without JS or with reduced motion only the first card shows and the page scrolls normally.
  var slides = Array.prototype.slice.call(root.querySelectorAll(".hx__slide"));
  var chip = root.querySelector(".hx__chip");
  if (slides.length) slides[0].classList.add("is-on");
  if (slides.length > 1 && !reduce) {
    slides.forEach(function (s, i) {
      var c = chip.cloneNode(true);
      c.querySelector("span").textContent = s.getAttribute("data-label");
      s.appendChild(c);
      s.style.zIndex = slides.length - i;
    });
    chip.remove();
    root.style.setProperty("--steps", slides.length);
    root.classList.add("is-scroll");
    var ticking = false;
    var fan = [0, -8, 8, -15, 15];
    var draw = function () {
      ticking = false;
      var r = root.getBoundingClientRect(), span = r.height - window.innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      // every card leaves, the last one too; the final 10% is a short rest before the page moves on
      var t = Math.min(slides.length, (p / 0.9) * slides.length);
      slides.forEach(function (s, i) {
        var out = Math.min(1, Math.max(0, t - i));           // 0 = in place, 1 = gone above
        var depth = Math.max(0, i - t);                       // how far under the top card
        // cards waiting underneath fan out, so the pile reads as a deck; each straightens as it reaches the top
        var k = Math.min(fan.length - 2, Math.floor(depth));
        var tilt = fan[k] + (fan[k + 1] - fan[k]) * Math.min(1, depth - k);
        s.style.transform = "translate3d(" + (tilt * 1.1) + "%," + (-out * 115) + "vh,0) rotate(" + (tilt - out * 9) + "deg) scale(" + (1 - depth * 0.025) + ")";
        s.style.visibility = out >= 1 ? "hidden" : "visible";
      });
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    draw();
  }

  // arrow: smooth scroll without a #hash in the address bar
  var down = root.querySelector(".hx__down");
  if (down) down.addEventListener("click", function (e) {
    var t = document.getElementById("infinity") || root.nextElementSibling;
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    down.blur();
  });

  function start() {
    var g = window.gsap, st = window.ScrollTrigger;
    if (!g || reduce) return;
    if (st) g.registerPlugin(st);
    var tl = g.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".hx__card", { scale: 0.7, opacity: 0, y: 40, duration: 1.2 }, 0.1)
      .from(chars, { yPercent: 115, duration: 1.1, stagger: 0.05 }, 0.2)
      .from(".hx__down", { opacity: 0, duration: 0.9 }, 0.9);
    if (!st) return;
    // the word opens up around the card while scrolling
    g.to(".hx__part--a", { xPercent: -3, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 1 } });
    g.to(".hx__part--b", { xPercent: 3, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 1 } });
  }
  // wait for the opening intro (if it is playing), otherwise start straight away
  var go = function () { if (document.readyState === "complete") start(); else window.addEventListener("load", start); };
  if (document.documentElement.classList.contains("intro-on")) {
    var done = false, once = function () { if (done) return; done = true; go(); };
    window.addEventListener("intro:done", once, { once: true });
    setTimeout(once, 6000);
  } else go();
})();
