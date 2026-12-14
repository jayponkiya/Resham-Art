/* Resham Art: deterrents on client logos and client work only (not site-wide).
   Blocks the context menu (right click, long press) and dragging on those elements and marks their images draggable="false".
   This raises the effort of copying; it cannot stop screenshots. See README ("Protecting client logos"). */
(function () {
  "use strict";
  var SEL = ".logo-img, .logo-box, .slide__box, .show__card, .pf-card, .lightbox__figure, .marquee__track";
  function hit(e) { var t = e.target; return t && t.closest && t.closest(SEL); }
  document.addEventListener("contextmenu", function (e) { if (hit(e)) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if (hit(e)) e.preventDefault(); });
  function lock(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll(SEL.split(",").map(function (s) { return s.trim() + " img"; }).join(",")).forEach(function (img) { img.setAttribute("draggable", "false"); });
  }
  lock(document);
  if (window.MutationObserver) {
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { lock(n); if (n.matches && n.matches("img") && n.closest(SEL)) n.setAttribute("draggable", "false"); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
