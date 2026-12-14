# SEO checklist (after launch)

Run before every deploy: `node scripts/sync-layout.js`, `node scripts/build-sitemap.js`, `node scripts/check-seo.js`.

## Before going live
- [ ] Confirm the opening hours (placeholder: Mon-Sat 10 AM to 7 PM) and keep `assets/js/site-config.js` plus the JSON-LD in sync with the real details.
- [ ] Add LinkedIn, YouTube and Google Analytics only when real accounts exist (then add them to the footer, `site-config.js` and `sameAs`).
- [ ] Replace placeholder images, client logos, portfolio work, team photos and testimonials with real ones.
- [ ] Design the real `og-image.jpg` (see `assets/images/OG-IMAGE-SPEC.md`) and a proper favicon export.
- [ ] Delete `services/_template.html` from the live server (build source only).
- [ ] Upload `.htaccess`, `robots.txt`, `sitemap.xml`, `site.webmanifest`. Test the HTTPS and www redirects and the custom 404.
- [ ] Review all service page copy (specs, timelines, minimum orders) with the studio.

## Week 1
- [ ] **Google Search Console:** add the domain property `reshamart.in` (DNS verification), submit `https://reshamart.in/sitemap.xml`, request indexing for Home, Services, Contact.
- [ ] **Bing Webmaster Tools:** import from Search Console, submit the sitemap.
- [ ] **Google Business Profile:** create or claim the listing for the Rajkot address (Resham Art, Muktiram Complex, Opp. Uday Multispeciality Hospital, Rashtriya Shala Main Road, Rajkot - 360002), verify it, and use the exact same name, address and phone (+91 82383 02010) as the site. Pick categories (Graphic designer, Printing service), add photos, hours and the website link, and ask early clients for reviews.
- [ ] **GA4:** create a property, add the tag to every page, mark WhatsApp clicks and contact form submits as events.
- [ ] Keep the Facebook and Instagram links in the `sameAs` lists (Home, About, Clients, Contact) matching the live profiles.

## Checks
- [ ] Rich Results Test (search.google.com/test/rich-results): Home (LocalBusiness), a service page (Service, Breadcrumb), Contact, Portfolio.
- [ ] Schema Markup Validator (validator.schema.org) on the same pages.
- [ ] PageSpeed Insights (mobile and desktop): aim for 90+; check LCP, CLS, INP. Largest wins: optimized WebP images, `fetchpriority="high"` on the hero image.
- [ ] Mobile-friendly check, and test the site at 360, 768 and 1280 px.
- [ ] Search Console: Pages (indexing) report has no "Not indexed" surprises, and Experience / Core Web Vitals look healthy after 28 days.

## Ongoing
- [ ] Publish new portfolio work monthly (`assets/js/portfolio-data.js`, then `node scripts/build-portfolio.js`).
- [ ] Ask every happy client for a Google review and reply to all reviews.
- [ ] Keep NAP (name, address, phone) identical on every directory listing (Justdial, Sulekha, IndiaMART, Facebook, Instagram).
- [ ] Re-run the audit after any change and re-submit the sitemap.
