/* Resham Art: portfolio page. Grid, filters, load more and lightbox, all driven by RESHAM_PORTFOLIO (portfolio-data.js). */
(function () {
  "use strict";

  var data = window.RESHAM_PORTFOLIO;
  var grid = document.getElementById("pf-grid");
  var filterList = document.getElementById("filter-list");
  var status = document.getElementById("filter-status");
  var moreBtn = document.getElementById("pf-more");
  if (!data || !grid || !filterList) return;

  var PAGE = 12;
  var labels = {};
  data.categories.forEach(function (c) { labels[c.id] = c.label; });
  var byId = {};
  data.projects.forEach(function (p) { byId[p.id] = p; });

  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';

  // Same markup as the static HTML in portfolio.html (built by scripts/build-portfolio.js)
  function itemHTML(p) {
    var mid = p.widths.indexOf(800) >= 0 ? 800 : p.widths[p.widths.length - 1];
    var h = Math.round(mid * p.h / p.w);
    var srcset = p.widths.map(function (w) { return p.base + "-" + w + ".webp " + w + "w"; }).join(", ");
    var alt = esc(p.title + " design sample by Resham Art");
    return '<li class="pf-item" data-id="' + p.id + '" data-category="' + p.category + '">' +
      '<a class="pf-card" href="' + p.image + '" data-pf-id="' + p.id + '" style="aspect-ratio: ' + p.w + ' / ' + p.h + '">' +
        '<img src="' + p.base + "-" + mid + '.webp" srcset="' + srcset + '" sizes="(min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw" alt="' + alt + '" width="' + mid + '" height="' + h + '" loading="lazy">' +
        '<span class="badge pf-card__badge">' + esc(labels[p.category]) + '</span>' +
        '<span class="pf-card__overlay"><span class="pf-card__view">' + EYE + '</span><span class="visually-hidden">View ' + esc(p.title) + '</span></span>' +
      '</a>' +
      '<div class="pf-item__info"><h3 class="pf-item__title">' + esc(p.title) + '</h3></div>' +
    '</li>';
  }

  grid.innerHTML = data.projects.map(itemHTML).join("");
  var items = Array.prototype.slice.call(grid.children);

  // Filter buttons
  var counts = { all: data.projects.length };
  data.projects.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
  var tabs = [{ id: "all", label: "All" }].concat(data.categories);
  filterList.innerHTML = tabs.map(function (t) {
    return '<li><button class="filter__btn" type="button" data-filter="' + t.id + '" aria-pressed="false">' +
      esc(t.label) + ' <span class="filter__count">' + counts[t.id] + '</span></button></li>';
  }).join("");
  var buttons = Array.prototype.slice.call(filterList.querySelectorAll("button"));

  var state = { filter: null, visible: PAGE };
  var shownIds = {};

  function anim() { return (window.Resham && window.Resham.animations) || null; }

  function filtered() {
    return data.projects.filter(function (p) { return state.filter === "all" || p.category === state.filter; });
  }

  function update(animate) {
    var list = filtered();
    var show = list.slice(0, state.visible);
    shownIds = {};
    show.forEach(function (p) { shownIds[p.id] = true; });
    var match = function (li) { return !!shownIds[li.getAttribute("data-id")]; };
    var a = anim();
    if (animate && a && a.filterCards) a.filterCards(items, match);
    else items.forEach(function (li) { li.hidden = !match(li); });

    var name = state.filter === "all" ? "" : " in " + labels[state.filter];
    if (status) status.textContent = "Showing " + show.length + " of " + list.length + " projects" + name;
    if (moreBtn) moreBtn.parentNode.hidden = list.length <= state.visible;
  }

  function setFilter(id, animate) {
    if (!labels[id] && id !== "all") id = "all";
    if (id === state.filter) return;
    state.filter = id;
    state.visible = PAGE;
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === id)); });
    update(animate);
  }

  function fromHash() {
    var h = decodeURIComponent(location.hash.replace("#", ""));
    return labels[h] ? h : "all";
  }

  filterList.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    var id = btn.getAttribute("data-filter");
    setFilter(id, true);
    history.replaceState(null, "", id === "all" ? location.pathname + location.search : "#" + id);
  });
  window.addEventListener("hashchange", function () { setFilter(fromHash(), true); });

  if (moreBtn) {
    moreBtn.addEventListener("click", function () {
      var before = shownIds;
      state.visible += PAGE;
      update(true);
      var firstNew = items.filter(function (li) { return shownIds[li.getAttribute("data-id")] && !before[li.getAttribute("data-id")]; })[0];
      if (firstNew) setTimeout(function () { var l = firstNew.querySelector("a"); if (l) l.focus({ preventScroll: false }); }, 50);
    });
  }

  setFilter(fromHash(), false);

  /* ---------------- Lightbox (shared, see lightbox.js) ---------------- */
  var lightbox = null;
  grid.addEventListener("click", function (ev) {
    var link = ev.target.closest("a[data-pf-id]");
    if (!link) return;
    ev.preventDefault();
    if (!window.Resham || !window.Resham.createLightbox) { window.location.href = link.getAttribute("href"); return; }
    if (!lightbox) lightbox = window.Resham.createLightbox("Project viewer");
    var shown = data.projects.filter(function (pr) { return shownIds[pr.id]; });
    var id = parseInt(link.getAttribute("data-pf-id"), 10);
    var start = shown.indexOf(byId[id]);
    if (start < 0) { shown = [byId[id]]; start = 0; }
    lightbox.open(shown.map(function (pr) {
      return { src: pr.image, alt: pr.title + " design sample by Resham Art", title: pr.title, meta: labels[pr.category], desc: pr.description };
    }), start);
  });
})();
