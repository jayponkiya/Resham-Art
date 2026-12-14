# Round 2: what changed (client feedback)

Status: all items below are done and checked, except the three items under "Pending".

> The numbered client points (Vaibhav 1-11, Neel 1-2, Ankit 1-3) are not in the project files, so the table is
> grouped by what was asked. Fill in the "Client point" column from your feedback sheet.

| Client point | Request | How it was done |
|---|---|---|
| | Light theme | New tokens in `assets/css/variables.css` (`--bg #F7F6F9`, `--surface`, `--primary #C8274F`, `--plum`, `--plum-deep`, `--text`, `--muted`, `--grad`). No colours hardcoded in the other CSS files. Footer and CTA keep `--plum-deep` / gradient as dark accent blocks. Contrast checked on 10 pages x 4 widths. |
| | Remove FAQ, Industries We Serve, client case cards | Sections, CSS, JS and FAQPage JSON-LD removed. `scripts/check-seo.js` and a link scan find no leftovers or dead links. |
| | Logo lockup: Resham Art left, Since 1991 right | Header and footer on every page (desktop and mobile). Since 1991 is a placeholder `assets/logo/since-1991.svg`. |
| | Typography options | Three font sets via `<html data-font>` (`assets/css/fonts.css`), with a preview switcher (`assets/js/font-preview.js`). `scripts/finalize-font.js` bakes in the chosen one. |
| | Small animated service boxes | `.tile` boxes with icon animation, category filter (also via `services.html#branding` links) and keyboard focus (`assets/js/tiles.js`, `scripts/build-home-services.js`). |
| | Rounded, draggable product sliders | `assets/js/slider.js` + `assets/css/slider.css`: drag, arrows, keys, autoplay pause, progress bar, lightbox. Used on service galleries, the featured strip and the clients page. |
| | Immersive project slides | `assets/js/showcase.js` (pinned scroll, wheel, drag, arrows) on home and portfolio. |
| | Stats shown once, odometer, years computed | `assets/js/stats.js`: one block per page, odometer roll, "years" = current year minus 1991. |
| | Custom cursor | `assets/js/cursor.js`: fine pointers only, off for touch and reduced motion. |
| | Opening intro | `assets/js/intro.js`: once per session, Skip / Esc, off for reduced motion and without JS. |
| | Protect client logos | `scripts/protect-logos.js`, `assets/js/protect.js`, hotlink rules in `.htaccess`. See "Protecting client logos" in `README.md`. |

## Phase F12 checks (this round)

- Removed content: none left. Link scan over 36 pages: no missing files or broken anchors.
- Light theme: no dark leftover sections; only text-contrast hit was a decorative CMYK swatch and chat mock-up (fixed).
- Header and footer show both logos on all pages at 360, 768, 1280 and 1536 px. No horizontal overflow at any of these widths.
- Stats: once per page, values 500+ / 150+ / 35+ / 5,000+.
- Tiles: 29 tiles, 29 keyboard stops with a visible focus ring.
- Intro: shown once per session, removed after play, not shown on reload. Reduced motion: no intro, no cursor elements.
- GSAP and ScrollTrigger are loaded once per page.
- Logos: client logos are no longer `<img>`; originals live in `_private/` (not uploaded, ignored by git).
- Performance work: 12 CSS files bundled and minified into one `assets/css/site.min.css` (run `node scripts/build-css.js` after any CSS or template change); about 34 KB of dead CSS removed from `pages.css`; Google Fonts CSS no longer blocks the first paint; page-hero text uses a CSS entrance instead of waiting for GSAP.

## Pending

1. **Real Since 1991 logo.** Placeholder `assets/logo/since-1991.svg` is in place. Replace it with the real file.
2. **Final font choice.** Pick option 1, 2 or 3, then run `node scripts/finalize-font.js`. This also removes the unused fonts from the Google Fonts request, which is the biggest remaining speed win.
3. **Logo presentation showcase (F10).** Needs `reference/logo-presentation.png`; not started.

Also open: `about.html` still says "Since 2018" / "Day one 2018", which conflicts with "Since 1991". Lighthouse mobile is below 90 locally (see the summary).

## Build order

`build-services` -> `build-sliders` / `build-showcase` / `build-stats` / `build-home-services` -> `sync-layout` -> `build-css` -> `check-seo`
