/*
 * Resham Art: image lightbox (used by the portfolio and the service page galleries).
 * A fixed overlay (not the native <dialog>), so it always opens centred over the page.
 *   var lb = Resham.createLightbox("Project viewer");
 *   lb.open([{ src, alt, title, meta, desc }, ...], startIndex);
 * Keyboard: Esc, arrow keys, Tab trap. Touch: swipe. Opening and closing are animated by animations.js (GSAP) when available.
 */
(function () {
  "use strict";

  var doc = document.documentElement;
  var ICON = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };

  function createLightbox(label) {
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", label || "Image viewer");
    lb.innerHTML =
      '<div class="lightbox__backdrop" data-lb-close></div>' +
      '<div class="lightbox__panel">' +
        '<figure class="lightbox__figure"><img class="lightbox__img" alt="" width="800" height="600">' +
        '<figcaption class="lightbox__caption"><strong class="lightbox__title"></strong><span class="lightbox__meta"></span>' +
        '<span class="lightbox__desc"></span><span class="lightbox__count" aria-live="polite"></span></figcaption></figure>' +
        '<button class="lightbox__btn lightbox__close" type="button" aria-label="Close viewer">' + ICON('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>') + "</button>" +
        '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Previous image">' + ICON('<polyline points="15 18 9 12 15 6"/>') + "</button>" +
        '<button class="lightbox__btn lightbox__next" type="button" aria-label="Next image">' + ICON('<polyline points="9 18 15 12 9 6"/>') + "</button>" +
      "</div>";
    document.body.appendChild(lb);

    var panel = lb.querySelector(".lightbox__panel");
    var img = lb.querySelector(".lightbox__img");
    var elTitle = lb.querySelector(".lightbox__title");
    var elMeta = lb.querySelector(".lightbox__meta");
    var elDesc = lb.querySelector(".lightbox__desc");
    var elCount = lb.querySelector(".lightbox__count");
    var closeBtn = lb.querySelector(".lightbox__close");
    var items = [], idx = 0, isOpen = false, closing = false, lastFocus = null;

    function anim() { return (window.Resham && window.Resham.animations) || null; }

    function show(i, swap) {
      idx = (i + items.length) % items.length;
      var it = items[idx];
      img.src = it.src;
      img.alt = it.alt || "";
      elTitle.textContent = it.title || "";
      elMeta.textContent = it.meta || "";
      elDesc.textContent = it.desc || "";
      elCount.textContent = (idx + 1) + " of " + items.length;
      var a = anim();
      if (swap && a && a.lightboxSwap) a.lightboxSwap(img);
    }

    // Everything behind the overlay becomes inert (no focus, no clicks, hidden from screen readers)
    function setInert(on) {
      Array.prototype.forEach.call(document.body.children, function (el) {
        if (el === lb || el.tagName === "SCRIPT") return;
        if (on) el.setAttribute("inert", ""); else el.removeAttribute("inert");
      });
    }

    function open(list, start) {
      if (!list || !list.length) return;
      items = list;
      lastFocus = document.activeElement;
      closing = false;
      show(start || 0, false);
      lb.hidden = false;
      isOpen = true;
      setInert(true);
      doc.classList.add("lightbox-open");
      var a = anim();
      if (a && a.lightboxOpen) a.lightboxOpen(panel);
      closeBtn.focus({ preventScroll: true });
    }

    function close() {
      if (!isOpen || closing) return;
      closing = true;
      var done = function () {
        lb.hidden = true;
        isOpen = false;
        closing = false;
        setInert(false);
        doc.classList.remove("lightbox-open");
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      };
      var a = anim();
      if (a && a.lightboxClose) a.lightboxClose(panel, done); else done();
    }

    lb.addEventListener("click", function (e) {
      if (e.target.closest("[data-lb-close]") || e.target.closest(".lightbox__close")) close();
      else if (e.target.closest(".lightbox__prev")) show(idx - 1, true);
      else if (e.target.closest(".lightbox__next")) show(idx + 1, true);
    });

    document.addEventListener("keydown", function (e) {
      if (!isOpen) return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "ArrowLeft") { show(idx - 1, true); return; }
      if (e.key === "ArrowRight") { show(idx + 1, true); return; }
      if (e.key === "Tab") { // focus trap
        var f = Array.prototype.slice.call(lb.querySelectorAll("button"));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!lb.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      }
    });

    // Swipe (touch)
    var sx = 0, sy = 0;
    lb.addEventListener("touchstart", function (e) { sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(idx + (dx < 0 ? 1 : -1), true);
    }, { passive: true });

    return { open: open, close: close };
  }

  window.Resham = window.Resham || {};
  window.Resham.createLightbox = createLightbox;
})();
