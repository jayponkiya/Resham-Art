/* Resham Art: home banner (letter reveal, card carousel, word spreading on scroll). Uses GSAP when available. */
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

  // card carousel
  var slides = Array.prototype.slice.call(root.querySelectorAll(".hx__slide"));
  var label = root.querySelector(".hx__chip span");
  var cur = 0;
  function show(n) {
    slides[cur].classList.remove("is-on");
    cur = n;
    slides[cur].classList.add("is-on");
    if (label) label.textContent = slides[cur].getAttribute("data-label");
  }
  show(0);
  if (slides.length > 1 && !reduce) setInterval(function () { show((cur + 1) % slides.length); }, 3200);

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
    tl.from(".hx__blobs", { scale: 0.4, opacity: 0, duration: 1.4 }, 0)
      .from(".hx__card", { scale: 0.7, opacity: 0, y: 40, duration: 1.2 }, 0.1)
      .from(chars, { yPercent: 115, duration: 1.1, stagger: 0.05 }, 0.2)
      .from(".hx__foot > *, .hx__down", { opacity: 0, y: 16, duration: 0.9, stagger: 0.1 }, 0.9);
    if (!st) return;
    // the word opens up around the card while scrolling
    g.to(".hx__part--a", { xPercent: -22, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 1 } });
    g.to(".hx__part--b", { xPercent: 22, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 1 } });
    g.to(".hx__stage", { yPercent: 12, scale: 0.9, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 1 } });
  }
  // wait for the opening intro (if it is playing), otherwise start straight away
  var go = function () { if (document.readyState === "complete") start(); else window.addEventListener("load", start); };
  if (document.documentElement.classList.contains("intro-on")) {
    var done = false, once = function () { if (done) return; done = true; go(); };
    window.addEventListener("intro:done", once, { once: true });
    setTimeout(once, 6000);
  } else go();
})();
