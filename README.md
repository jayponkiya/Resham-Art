# Resham Art (reshamart.in)

Static website for Resham Art, a graphic design and printing studio in Rajkot, Gujarat.
Plain HTML5, CSS3 and vanilla JS. GSAP 3.12 and ScrollTrigger are loaded from a CDN. Dark theme only.
No framework and no build step for the site itself: Node scripts only generate or check files.

## Protecting client logos and client work

Run `node scripts/protect-logos.js` after adding real logos or portfolio originals (it is safe to run again).

**What is done**
- Client logos are shown as CSS backgrounds on a `div role="img" aria-label="Client name"` (never an `<img src>`), so there is nothing to drag, "Save image as" or open in a new tab from the page. The name stays in the DOM for screen readers and SEO.
- Only low-resolution WebP logos (max 360 px wide) are published in `assets/images/clients/`. The originals (SVG / PNG / large files) are moved to `_private/originals/clients/`.
- Portfolio images: sizes above 800 px carry a faint repeating "Resham Art" watermark (`scripts/lib-watermark.js`, applied by `build-work-images.js`). The full-quality sources live in `_private/originals/portfolio/` and the public images are always rebuilt from them, so nothing is watermarked twice.
- `_private/` is ignored by git, denied by its own `.htaccess` and by the root `.htaccess`. **Do not upload it** to the web server.
- On logos, sliders, showcase cards, portfolio cards and the lightbox (only there, not site-wide): text/image selection off, iOS long-press callout off, images are `draggable="false"` with `pointer-events: none` under a transparent overlay, and the right-click menu, long-press menu and drag are blocked (`assets/js/protect.js`, `assets/css/protect.css`).
- The print stylesheet hides the logo strip and the home brand marquee.
- `.htaccess` hotlink protection for `/assets/images/clients|portfolio|work/`: other websites cannot embed these files (empty referers stay allowed). Image folders are not blocked in robots.txt, so SEO images stay indexable.
- The clients page footer says the logos belong to their respective owners.

**What is NOT protected (be honest with clients)**
- Screenshots and screen recordings, and the phone "photograph the screen" case. Nothing on the web can stop this.
- Anyone who opens DevTools can read the image URL from the page and download the 360 px logo or the watermarked image. The scripts only make this slower and lower in quality.
- The JavaScript deterrents are off when JavaScript is off or when a user disables them. They are speed bumps, not security.
- Hotlink rules rely on the Referer header, which can be faked or missing. Test them after upload (Apache only; nginx needs its own rule).
- Logos the client already published elsewhere (their own website, Google, social media) can be copied from there.

## Folder map

```
index.html about.html services.html portfolio.html clients.html contact.html 404.html
services/            29 service detail pages (generated) and _template.html (build source, do not upload)
partials/            header.html and footer.html (single source for every page)
assets/
  css/               variables.css (design tokens), base.css, layout.css, components.css, pages.css
  js/                site-config.js (business details), main.js (header, menu, slider, lightbox, config),
                     animations.js (all GSAP animations), services-data.js, services.js,
                     portfolio-data.js, portfolio.js, contact.js
  images/            work/ (optimized service + portfolio images), _originals/portfolio/ (your source images, not uploaded),
                     services/ (illustration fallbacks), clients/, placeholders/ (og-image.jpg), README.md, OG-IMAGE-SPEC.md
  logo/              Resham_Art_Logo_2.png (original), logo-434.webp (optimized header/footer logo)
  favicons/          favicon set generated from the logo mark
scripts/             sync-layout.js, build-services.js (+ services-content.js), build-portfolio.js, build-sitemap.js,
                     check-seo.js, build-work-images.js, build-illustrations.js, build-client-logos.js, make-favicons.js
sitemap.xml robots.txt site.webmanifest .htaccess SEO-CHECKLIST.md
```

## Everyday commands (Node 18+)

```
npm install                          # once (only needed for the image and favicon scripts: sharp)
node scripts/sync-layout.js          # copy partials/header.html and footer.html into every page, set aria-current
node scripts/build-css.js             # bundle + minify assets/css/*.css into site.min.css (run last, after any CSS change)
node scripts/build-work-images.js    # originals in assets/images/_originals/portfolio/<Service>/ -> optimized work images + portfolio data
node scripts/build-services.js       # regenerate the 29 service pages from services/_template.html + services-content.js
node scripts/build-portfolio.js      # regenerate portfolio.html (static first 12 items, JSON-LD) from portfolio-data.js
node scripts/build-sitemap.js        # regenerate sitemap.xml
node scripts/check-seo.js            # full audit (SEO, links, JSON-LD, accessibility basics, contact data consistency)
npm run build                        # all of the above in order
```

Header and footer live between `<!-- HEADER START --> ... <!-- HEADER END -->` and `<!-- FOOTER START --> ... <!-- FOOTER END -->`
in every page. Edit `partials/header.html` or `partials/footer.html`, then run the sync. Never edit between the markers by hand.

## Replacing dummy data

**Phone, WhatsApp, email, address, hours, social links.** Change `assets/js/site-config.js` (JS applies it on every page).
The same values are also written as static HTML (no-JS and SEO fallback) in `partials/header.html`, `partials/footer.html`,
`contact.html`, the JSON-LD blocks in each page head, `site.webmanifest` and `scripts/build-*.js`.
After changing a value, search the project for the old one and update it, then run the sync and `node scripts/check-seo.js`
(it checks that every `wa.me`, `tel:` and `mailto:` link and every displayed phone number is consistent).

**Services (names, descriptions, icons).** `assets/js/services-data.js`; page copy in `scripts/services-content.js`;
page layout in `services/_template.html`. Then run `build-services.js`, `sync-layout.js`, `build-sitemap.js`.

**Portfolio and service images.** Put originals in `assets/images/_originals/portfolio/<Service Folder>/` (see the README there), run `npm run images:work`, then `npm run build`.
Each image becomes a gallery image on its service page and a project on the portfolio page (`assets/js/portfolio-data.js` is generated).

**Client logos.** Replace the files in `assets/images/clients/` (see the README there) and update the `<img>` tags in `clients.html`
and the marquee in `index.html`.


**Favicons and social image.** `node scripts/make-favicons.js` makes the favicon set from the logo mark; replace with a designer's
export if you have one. Design the real `og-image.jpg` using `assets/images/OG-IMAGE-SPEC.md`.

**Colors and fonts.** `assets/css/variables.css` only. Never hardcode colors elsewhere.

## Deployment (shared hosting with Apache)

1. Run `npm run build` locally. Fix anything `check-seo.js` reports.
2. Upload the whole project **except**: `node_modules/`, `scripts/`, `partials/`, `package*.json`,
   `services/_template.html`, `assets/images/_originals/`, `*.md` (the `.htaccess` blocks these if they are uploaded).
3. Upload `.htaccess` too (hidden file). It forces HTTPS and non-www, serves `404.html`, enables compression and caching.
   If the host runs behind Cloudflare or a proxy and you see a redirect loop, remove the HTTPS rewrite block or fix the proxy setting.
4. Point the domain `reshamart.in` to the host and install an SSL certificate (Let's Encrypt or the host's free SSL).
5. Open the live site and check: Home, a service page, the contact form (it opens WhatsApp), the 404 page (open a made-up URL),
   `https://www.reshamart.in` redirects to `https://reshamart.in`, and `/robots.txt` and `/sitemap.xml` load.
6. Follow `SEO-CHECKLIST.md` (Search Console, Bing, Google Business Profile for the Rajkot address, GA4, rich results test, PageSpeed).

## Before going live

- [ ] Opening hours: still a placeholder (Mon-Sat 10:00 AM - 7:00 PM). Confirm and update `site-config.js`, footer, contact page and JSON-LD.
- [ ] Real client logos (`assets/images/clients/`) and permission to show them.
- [ ] Real portfolio images and project details (`portfolio-data.js`, then `build-portfolio.js`), and real client names and results.
- [ ] Real team photos and names (About), the real company story and timeline, and real testimonials (Home, Clients).
- [ ] Review all service page copy: specs, paper sizes, minimum quantities and timelines (`scripts/services-content.js`).
- [ ] Designed `og-image.jpg` and a final favicon export.
- [ ] Privacy and Terms pages (footer links currently point to `#`).
- [ ] LinkedIn and YouTube links: not shown until real URLs exist (add to footer, `site-config.js` and `sameAs`).
- [ ] Google Analytics (GA4) measurement ID: not added yet. Add the tag to every page (or to the partial/template) when you have it.
- [ ] Check the Google Maps embed on the Contact page shows the right pin (it uses a search for the address).
- [ ] Delete `services/_template.html` from the live server; run `check-seo.js` one last time.
