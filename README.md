# JL Sand Suppliers — Website (v5, production)

React + Vite + Tailwind website for JL Sand Suppliers, Hyderabad. A lead-generation site: every action
ends in a phone call or a pre-filled WhatsApp message. Framer Motion drives the animations; Three.js /
React Three Fiber power the optional 3D viewers, which load only on demand.

See also: `PERFORMANCE-REPORT.md` (before/after measurements), `IMPLEMENTATION-CHECKLIST.md`
(section-by-section status) and `UPDATE-NOTES.md` (what changed in each version).

## Run it

Requires Node 18 or newer (20 recommended).

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # production build → dist/   (BrowserRouter, for your domain)
npm run preview        # serve dist/ locally on http://localhost:4173
npm run build:preview  # dist-preview/ — relative paths + hash routing (for a sub-folder test host)
npm run build:single   # dist-single/index.html — one self-contained file (hash routing)
```

## Deploy

The output of `npm run build` is the `dist/` folder. It is a single-page app, so the host must
serve `index.html` for unknown paths (so `/products/river-sand` works on refresh). Ready-made
configuration is included:

| Host | What to do | Config used |
|---|---|---|
| **Netlify** | New site from Git (or drag `dist/` into the dashboard). Build command `npm run build`, publish directory `dist`. | `netlify.toml` (build, SPA fallback, cache headers, security headers). `public/_redirects` and `public/_headers` are copied into `dist/` as a fallback. |
| **Vercel** | Import the repository; framework preset "Vite". | `vercel.json` (SPA rewrites, cache headers). |
| **Cloudflare Pages** | Build command `npm run build`, output `dist`. | `public/_redirects`, `public/_headers`. |
| Any other static host | Upload `dist/`. Add an SPA fallback rule (serve `/index.html` with status 200 for unknown paths) and the cache rules below. | — |

Caching: hashed files in `/assets/*.js|css` are cached for a year (`immutable`); fonts in `/fonts/`
for a year (rename a font file if you ever replace it); photos for 30 days; `index.html` is always revalidated so a new deployment shows at
once. Netlify, Vercel and Cloudflare compress with Brotli/Gzip automatically — no setting needed.

Before going live: confirm the domain in `src/config/site.js` (`business.domain`), `index.html`
(canonical, Open Graph, JSON-LD) and `public/sitemap.xml` / `public/robots.txt` — all use
`https://jlsandsuppliers.com`. No environment variables or credentials are used.

## Where to edit

| What | File |
|---|---|
| Phone, WhatsApp, email, hours, nav, products (+ filter categories), grades, price items, fleet, services, areas, FAQ, reviews | `src/config/site.js` |
| WhatsApp message format & form validation | `src/lib/whatsapp.js` |
| Home page (hero slider, sections) | `src/pages/Home.jsx` |
| Inner pages | `src/pages/Pages.jsx` |
| Animated statistics (values come from `site.js`) | `src/components/Stats.jsx` |
| Reviews section + carousel | `src/components/CustomerReviews.jsx` |
| Header, footer, floating buttons, back-to-top | `src/components/Layout.jsx` |
| Mouse-responsive backgrounds | `src/components/Backdrop.jsx`, `src/lib/pointer.js` |
| Shared UI (buttons, cards, page heroes, reveals) | `src/components/ui.jsx` |
| Page-to-page transitions | `src/lib/pageTransitions.js` |
| 3D viewers (procedural lorries, material heaps) | `src/three/` |
| Styles | `src/index.css`, `tailwind.config.js` |

## Images

Photos live in `public/assets/images/`. Each photo has three sizes, chosen by the browser:
`name.webp` (1920 px), `name-1280.webp` and `name-640.webp`.

To replace or add a photo: put the original (any size, `.webp`) at the same path, add it to
`PHOTOS` in `scripts/optimize_images.py` if it is new, and run `python3 scripts/optimize_images.py`
(needs Python 3 and Pillow: `pip install pillow`). The script overwrites the file with the 1920 px
version, so run it only on a fresh original. Use `imgProps('name.webp', sizes)` from
`src/lib/img.js` in components to get `src`, `srcset` and `sizes`.

If you change a page's hero photo, also update the small route → photo map in the first `<script>`
of `index.html` (it preloads each page's hero photo before JavaScript runs).

## Performance notes (keep the site fast)

* Nothing heavy is in the first page load: Three.js (≈245 KB gzipped) loads only when a 3D viewer is
  near the screen on capable devices, or when the visitor taps "View in 3D" on phones and low-end
  devices. A real lorry photograph is shown until then.
* The home hero is painted straight from `index.html` (an app shell), then the live slider takes
  over. Don't add an intro or loading screen in front of it.
* Mouse effects write CSS variables from one shared `requestAnimationFrame` loop (`src/lib/pointer.js`)
  and stop when idle. Don't use React state for pointer or scroll positions.
* Animate only `transform` and `opacity` (never `left`, `top`, `width` or `height`) — the old
  page-hero light sweep animated `left`, which caused constant layout shift.
* Fonts are self-hosted WOFF2 in `public/fonts/` with metric-matched fallbacks (no layout shift).
* Everything respects `prefers-reduced-motion`; touch devices get no cursor effects.

## 3D models

No licensed GLB/glTF truck models or HDR environment were supplied, so the 3D garage uses the existing
procedural Three.js lorries. Drop real files at these paths and they are picked up automatically
(`ModelOrProcedural` in `src/three/Stage.jsx`):

```
public/assets/models/sand-lorry-10wheel.glb     public/assets/models/tipper-14wheel.glb
public/assets/models/bulk-transport-truck.glb   public/assets/models/mining-dump-truck.glb
public/assets/environments/quarry-daylight.hdr
```

Compress before adding: `npx gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp`.
For animated wheels, steering and tipping, the GLB must have separately named wheel, tipper-body (pivot
at the rear hinge) and hoist-cylinder nodes.

## Owner must confirm before publishing

* Phone/WhatsApp, email `njlsandsupplyers@gmail.com`, hours `7 AM – 9 PM` (from the old site).
* **"25+ years of trust"** (hero and trust badge) vs. **"since 2009"** (≈17 years) — these disagree;
  please confirm which is correct. The new statistics section uses only "since 2009".
* **Rating 4.8 / 312 reviews and the three testimonials** are shown as published by JL Sand Suppliers,
  with a note that they are not independently verified. They could not be checked against a public
  Google/Justdial/Facebook listing. They are deliberately **not** in the structured data.
* **Prices** — none published; every item shows "Request Today's Rate". Add verified figures as `rate`.
* **Vehicle capacities** — hidden (`SHOW_UNVERIFIED_CAPACITY = false`).
* **Delivery areas** — 13 listed; the map is stylised, not geographic.
* Product claims (IS codes, source rivers, grades) were left out pending evidence.

## Quote form behaviour

Required: name, valid Indian 10-digit mobile, delivery area. On submit the site shows the formatted
message for review; only pressing **Open WhatsApp to Send** opens WhatsApp, and the user sends it.
No data is stored and no booking confirmation is ever shown.
