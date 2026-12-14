# Open Graph image spec

Used by every page in `og:image` and `twitter:image`:
`https://reshamart.in/assets/images/placeholders/og-image.jpg`

The current file is a temporary version (brand gradient plus the logo on a white rounded pill). Replace it with a designed one.

## Specification
- **Size:** 1200 x 630 px (1.91:1). Keep the important content inside the central 1000 x 500 px (platforms crop edges).
- **Format:** JPG, quality about 80, under 300 KB. Same file name and path so no HTML changes are needed.
- **Colours:** light base `#F7F6F9`, brand gradient crimson `#C8274F` to plum `#6A3469`, text `#1B1220`.
- **Fonts:** Plus Jakarta Sans ExtraBold for the headline, Inter for supporting text.

## What to design
1. Logo (`assets/logo/Resham_Art_Logo_2.png`) on a light rounded pill, top left or centre, at least 400 px wide.
2. Headline: "Design. Print. Brand." in large type.
3. Sub-line: "Graphic design and printing studio in Rajkot".
4. Background: dark with a soft red glow top right and a plum glow bottom left, plus a subtle paper texture or a
   mockup of a business card, brochure and box (no client logos, no faces).
5. Optional: reshamart.in at the bottom right.

## Optional per-page images
Service pages, the portfolio and the about page can have their own 1200 x 630 images later. Name them
`og-<page>.jpg` in `assets/images/placeholders/` and update that page's `og:image` and `twitter:image`.

## Test
After upload, check with the Facebook Sharing Debugger, the LinkedIn Post Inspector and a WhatsApp link preview
(WhatsApp caches the image, so use a new URL query to refresh).
