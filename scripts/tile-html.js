/* Shared markup for the compact animated service tiles (home preview, services page JS mirrors it, related services). */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function tile(s, n, href, extra) {
  const no = (n < 10 ? "0" : "") + n;
  return `<a class="tile" href="${href}"${extra || ""}>
            <span class="tile__no" aria-hidden="true">${no}</span>
            <span class="tile__ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.icon}</svg></span>
            <h3 class="tile__title">${esc(s.title)}</h3>
            <p class="tile__desc">${esc(s.desc)}</p>
            <span class="tile__go" aria-hidden="true">${ARROW}</span>
          </a>`;
}
module.exports = { tile, ARROW };
