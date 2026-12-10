# Spanner Lane: motorcycle service garage site (Day 13)

A page for a fictional bike and scooter service garage in Edappally, Kochi, built with Vite + React, Motion, GSAP + Lenis. The page is prerendered at build time, so search engines and AI crawlers read the full text without running JavaScript.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ = prerendered index.html + robots.txt + sitemap.xml + llms.txt
npm run preview
```

Set your real domain before a production build:

```bash
VITE_SITE_URL=https://your-domain.com npm run build
```

## What's on the page

- **In the garage**: a mechanic photo that zooms with the scroll, with pulsing hotspots on the clutch, brake, chain and tyre. Tap one to see the job and its price for the chosen engine size.
- **Packages and prices** for three engine-size bands (up to 160 cc, 161–400 cc, 401–650 cc), plus single jobs.
- **Which service does your bike need?** Pick an engine size, slide the kilometres since your last service, and tick a long trip. It suggests a package and price.
- Address, map link, opening hours with "open now", FAQ, footer.
- **Dark/light theme**: light is concrete and tool-enamel cobalt, dark is the garage floor.

## SEO / AEO / GEO

| Item | Where |
| --- | --- |
| Prerendered HTML (summary, packages, prices, hours, FAQ) | `scripts/prerender.mjs` |
| Title, description, canonical, Open Graph, Twitter, OG image | `scripts/prerender.mjs`, `public/og.png` |
| JSON-LD: AutoRepair (address, geo, hours, OfferCatalog with prices per engine size), WebSite, WebPage, FAQPage | `scripts/prerender.mjs` |
| `robots.txt` (AI crawlers allowed), `sitemap.xml`, `/llms.txt` | generated at build |
| Answer-first FAQ, prices as a table, `<address>`, "last updated" date | components |
| Every fact in one file | `src/lib/content.js` |

Spanner Lane is a fictional business; the address, phone number and prices are demo content.
