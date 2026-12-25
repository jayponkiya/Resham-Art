/* Home "Our Valuable Clients": two rows of logo cards running in opposite directions (GSAP).
   Scrolling speeds them up, turns them with the scroll and leans the cards; hovering a row slows it.
   Without GSAP, or with reduced motion, the plain CSS marquee stays. */
(function () {
  "use strict";
  var section = document.getElementById("clients-marquee");
  if (!section || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);

  var first = section.querySelector(".marquee__viewport"), second = first.cloneNode(true);
  second.setAttribute("aria-hidden", "true");
  var list = second.querySelector(".marquee__track"), items = [].slice.call(list.children);
  items.slice().reverse().forEach(function (li) { list.appendChild(li); }); // another order in the lower row
  section.appendChild(second);
  section.classList.add("is-gsap");

  var label = section.querySelector(".marquee__label"), words = label.textContent.trim().split(/\s+/);
  label.setAttribute("aria-label", words.join(" "));
  label.innerHTML = words.map(function (w) { return '<span aria-hidden="true"><i>' + w + "</i></span>"; }).join(" ");

  var rows = [first, second].map(function (view, r) {
    var tween = gsap.fromTo(view.firstElementChild, { xPercent: r ? -50 : 0 }, { xPercent: r ? 0 : -50, duration: 32, ease: "none", repeat: -1 });
    tween.totalTime(tween.duration() * 100); // room to run backwards
    var row = { view: view, tween: tween, hover: false };
    view.addEventListener("mouseenter", function () { row.hover = true; });
    view.addEventListener("mouseleave", function () { row.hover = false; });
    return row;
  });

  // speed follows the scroll, then settles back
  var boost = 0, dir = 1, speed = 1, lean = gsap.quickTo(section.querySelectorAll(".marquee__track li"), "skewX", { duration: 0.4, ease: "power3" });
  ScrollTrigger.create({
    trigger: section, start: "top bottom", end: "bottom top",
    onUpdate: function (self) {
      var v = self.getVelocity();
      dir = self.direction;
      boost = Math.min(Math.abs(v) / 250, 6);
      lean(gsap.utils.clamp(-9, 9, v / -220));
    }
  });
  gsap.ticker.add(function () {
    boost *= 0.94;
    if (boost < 0.3) lean(0);
    speed += (dir * (1 + boost) - speed) * 0.08;
    rows.forEach(function (row) { row.tween.timeScale(row.hover ? speed * 0.15 : speed); });
  });

  // arrival: the heading words rise, then the cards flip up row by row
  var tl = gsap.timeline({ scrollTrigger: { trigger: section, start: "top 85%", once: true } });
  tl.from(label.querySelectorAll("i"), { yPercent: 115, duration: 0.8, stagger: 0.12, ease: "power4.out" })
    .fromTo(label, { "--line": 0 }, { "--line": 1, duration: 0.6, ease: "power2.inOut" }, "-=0.4");
  rows.forEach(function (row, r) {
    tl.from(row.view, { opacity: 0, y: r ? 70 : -70, rotationX: r ? -60 : 60, transformPerspective: 800, duration: 0.9, ease: "back.out(1.5)" }, 0.25 + r * 0.15);
  });
})();
