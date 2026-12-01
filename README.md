# Spanner Lane: motorcycle service garage site (Day 13)

A page for a fictional bike and scooter service garage in Edappally, Kochi, built with Vite + React, React Three Fiber, Motion, GSAP + Lenis. The page is prerendered at build time, so search engines and AI crawlers read the full text without running JavaScript.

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

- **Rebuild the engine**: an orthographic 3/4 view of a workbench with a bare crankcase and seven parts lying around it.
  - **Drag a part** up onto the engine. Its slot shows as a wireframe ghost; let go close to it and the part snaps in.
  - Order matters: the cylinder head needs the barrel first, and the spark plug needs the head.
  - Each part you fit unlocks the service we do on it (oil filter → oil change, sprocket → chain service, and so on). A toast and the checklist show what you unlocked, and the matching row in the price table gets a badge.
  - Fit all seven for a 15% discount code.
  - Every part also has a **Fit it** button, for keyboard users or anyone who would rather not drag.
- **Packages and prices** for three engine-size bands (up to 160 cc, 161–400 cc, 401–650 cc), plus single jobs.
- **Which service does your bike need?** Pick an engine size, slide the kilometres since your last service, and tick a long trip. It suggests a package and price.
- Address, map link, opening hours with "open now", FAQ, footer.
- **Dark/light theme**: light is concrete and tool-enamel cobalt, dark is the garage floor. The bench texture follows the theme.
- If WebGL fails, the checklist still works and the rest of the page is untouched.

## Techniques new on this day

| Technique | Where |
| --- | --- |
| Drag-to-snap 3D puzzle: pointer capture on meshes, a ray-plane intersection at carry height, a snap radius, and lerp/slerp into the fitted pose | `Part` in `src/three/Scene.jsx` |
| Dependency-gated slots with wireframe ghost targets that pulse while you carry their part | `Ghost`, `Scene.jsx` |
| Orthographic 3/4 workbench camera that fits the bench to any viewport | `Iso` in `Scene.jsx` |
| Engine parts modelled in code: finned barrel, head, plug, toothed sprocket (ExtrudeGeometry with a hole), clutch cover | `PartModel` in `Scene.jsx` |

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
