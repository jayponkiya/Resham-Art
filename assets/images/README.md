# Images

## Folders

```
assets/images/
  work/                      service and portfolio images (optimized WebP): work/<service-slug>/<service-slug>-<n>-<width>.webp
                             + manifest.json. Made by scripts/build-work-images.js. Do not edit by hand.
  _originals/portfolio/      your original service images, one folder per service (NOT uploaded). See the README there.
  services/                  illustration fallbacks (<service-slug>-cover.svg), used only if a service has no photos
  clients/                   client logos and sample logos (see the README there)
  placeholders/              og-image.jpg (1200x630, social sharing), about-studio.svg
  README.md  OG-IMAGE-SPEC.md
```

## Service and portfolio images (the main flow)

1. Put originals in `assets/images/_originals/portfolio/<Service Folder>/` (for example `Business Card/bc1.png`).
2. `npm run images:work`  (creates 480, 800 and up to 1200 px WebP, and rewrites `assets/js/portfolio-data.js` and `assets/js/service-photos.js`)
3. `npm run build`  (rebuilds the 29 service pages, the portfolio page, header/footer, sitemap and runs the audit)

Each service page shows all of its images in the gallery and uses the first landscape one as the header image. Every image is also
a project on the portfolio page, under the filter that matches its service. Alt text is generated ("Business Card 01 design sample by Resham Art").

## Markup pattern (what the scripts write)

```html
<img src="assets/images/work/business-card/business-card-1-800.webp"
     srcset=".../business-card-1-480.webp 480w, .../business-card-1-800.webp 800w, .../business-card-1-1200.webp 1200w"
     sizes="(min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw"
     alt="Business Card 01 design sample by Resham Art" width="800" height="533" loading="lazy">
```

The page header image uses `fetchpriority="high"` instead of lazy loading.

## Other images

- Service fallbacks and the About studio image are drawn by `node scripts/build-illustrations.js` (SVG).
- Favicons: `node scripts/make-favicons.js`. Social sharing image: see `OG-IMAGE-SPEC.md`.
- Client logos: `node scripts/build-client-logos.js` (see `clients/README.md`).
