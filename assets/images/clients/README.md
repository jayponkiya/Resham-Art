# Client logos

The files `client-logo-01.svg` to `client-logo-20.svg` are SAMPLE logos of fictional brands (drawn by `node scripts/build-sample-logos.js`). Replace them with real logos only
when the client has agreed to be shown.

## Naming and format

- `clientname.svg` (preferred) or `clientname.webp`: lowercase, hyphens, no spaces. Example: `shah-sweets.svg`.
- Transparent background, 400 x 200 px artboard (2:1). Keep the logo centred with some padding.
- SVG for flat logos, WebP (about 400 px wide, under 30 KB) for logos with gradients or photos.
- Use one colour version or the full colour logo; the page turns logos grey and restores colour on hover.

## Replace a placeholder

1. Save the real logo here, for example `shah-sweets.svg`.
2. Run `node scripts/protect-logos.js` (makes the 360 px WebP and moves the original to `_private/originals/clients/`), then list the logo in `scripts/client-logos.json` and run `node scripts/build-sliders.js`. Logos are shown as CSS backgrounds, never as `<img>`.
3. The six case cards and the home page marquee use `client-logo-01` to `client-logo-08`; update those `src`
   values and names as well.
