# Performance Report — JL Sand Suppliers v5

All numbers below were **measured**, not estimated. Nothing here is a projection of live-site results.

## Test conditions

* Production build (`npm run build`) served by `npm run preview` (Vite preview server, **no compression**,
  no CDN) on `localhost`, inside a Linux container with 2 CPU cores.
* Lighthouse 13.0, headless Chrome. **Mobile** = Lighthouse default (Moto G-class device, 4× CPU slowdown,
  simulated slow 4G: 150 ms RTT, 1.6 Mbps). **Desktop** = Lighthouse `--preset=desktop`.
  One run per page; expect ±3–5 points of run-to-run variation.
* The "before" run used the original v4 ZIP. Google Fonts could not be reached from the test machine,
  so the before numbers are slightly **flattering** to v4 (its font request failed fast instead of
  downloading). v5 self-hosts its fonts, so it is unaffected.
* Real-world numbers will differ: a CDN with Brotli (Netlify / Vercel / Cloudflare) will make transfers
  ~20–25 % smaller than measured here; real phones and networks vary widely.
* Not tested: real devices, Safari / iOS, Firefox, a real WhatsApp send, GPU memory on real hardware.
  3D rendering was tested with Chrome's software renderer (SwiftShader) only.

## Headline (home page)

| Metric | Before (v4) | After (v5) |
|---|---|---|
| Lighthouse Performance — mobile | 59 | **93** |
| Lighthouse Performance — desktop | 91 | **100** |
| Largest Contentful Paint — mobile (simulated) | 11.2 s | **2.3 s** |
| Largest Contentful Paint — desktop | 1.8 s | **0.5 s** |
| First Contentful Paint — mobile | 2.3 s | **0.9 s** |
| Total Blocking Time — mobile | 426 ms | **270 ms** |
| Cumulative Layout Shift | 0.000–0.004 | **0.000** |
| Total transferred at load (Lighthouse) | 9,587 KB | **1,170 KB (mobile) / 1,421 KB (desktop)** |
| JavaScript downloaded at first load (gzip) | ≈ 440 KB (incl. 241 KB Three.js) | **≈ 159 KB** (no Three.js) |
| Accessibility score | 96 / 89 | **100 / 100** |

## All pages


#### After — mobile

| Page | Perf | A11y | Best pr. | SEO | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|---|
| `/` | **93** | 100 | 100 | 100 | 0.9 s | 2.3 s | 270 ms | 0.000 | 1,170 KB |
| `/products` | **100** | 100 | 100 | 100 | 0.9 s | 0.9 s | 67 ms | 0.000 | 1,801 KB |
| `/products/river-sand` | **93** | 100 | 100 | 100 | 0.9 s | 3.1 s | 110 ms | 0.000 | 536 KB |
| `/lorry-delivery` | **99** | 100 | 100 | 100 | 0.9 s | 2.3 s | 62 ms | 0.000 | 478 KB |
| `/prices` | **91** | 100 | 100 | 100 | 0.9 s | 3.3 s | 113 ms | 0.000 | 581 KB |
| `/services` | **93** | 100 | 100 | 100 | 0.9 s | 3.1 s | 92 ms | 0.000 | 1,457 KB |
| `/delivery-areas` | **95** | 100 | 100 | 100 | 0.9 s | 2.9 s | 66 ms | 0.000 | 493 KB |
| `/about` | **95** | 100 | 100 | 100 | 0.9 s | 2.9 s | 75 ms | 0.000 | 647 KB |
| `/reviews-faq` | **93** | 100 | 100 | 100 | 0.9 s | 3.2 s | 100 ms | 0.000 | 563 KB |
| `/contact` | **97** | 100 | 100 | 100 | 0.9 s | 2.6 s | 58 ms | 0.000 | 454 KB |

#### After — desktop

| Page | Perf | A11y | Best pr. | SEO | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|---|
| `/` | **100** | 100 | 100 | 100 | 0.2 s | 0.5 s | 52 ms | 0.000 | 1,421 KB |
| `/products` | **100** | 100 | 100 | 100 | 0.2 s | 0.2 s | 10 ms | 0.000 | 1,102 KB |
| `/products/river-sand` | **100** | 100 | 100 | 100 | 0.2 s | 0.8 s | 6 ms | 0.000 | 706 KB |
| `/lorry-delivery` | **100** | 100 | 100 | 100 | 0.2 s | 0.6 s | 4 ms | 0.000 | 585 KB |
| `/prices` | **99** | 100 | 100 | 100 | 0.2 s | 0.8 s | 1 ms | 0.000 | 771 KB |
| `/services` | **100** | 100 | 100 | 100 | 0.2 s | 0.8 s | 4 ms | 0.000 | 933 KB |
| `/delivery-areas` | **100** | 100 | 100 | 100 | 0.2 s | 0.7 s | 0 ms | 0.000 | 653 KB |
| `/about` | **100** | 100 | 100 | 100 | 0.2 s | 0.7 s | 9 ms | 0.000 | 685 KB |
| `/reviews-faq` | **100** | 100 | 100 | 100 | 0.2 s | 0.8 s | 4 ms | 0.000 | 755 KB |
| `/contact` | **100** | 100 | 100 | 100 | 0.2 s | 0.7 s | 0 ms | 0.000 | 576 KB |

#### Before (original v4 project) — same machine, same settings

| Page | Perf | A11y | Best pr. | SEO | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|---|
| `/` (mobile) | **59** | 96 | 96 | 100 | 2.3 s | 11.2 s | 426 ms | 0.000 | 9,587 KB |
| `/` (desktop) | **91** | 89 | 96 | 100 | 0.4 s | 1.8 s | 22 ms | 0.004 | 9,587 KB |
| `/services` (mobile) | **89** | 100 | 96 | 100 | 1.4 s | 1.4 s | 151 ms | 0.153 | 6,735 KB |
| `/services` (desktop) | **78** | 100 | 96 | 100 | 0.6 s | 2.5 s | 42 ms | 0.163 | 9,338 KB |

Note on `/services` mobile LCP: in v4 the heading was the largest element because the hero photo arrived
late; in v5 the photo is preloaded and becomes the largest element, so Lighthouse times a different
element. The real, unthrottled LCP measured in the same runs fell from **535 ms to 336 ms**.

## What was slowing the site down (root causes found)

1. **Oversized photographs** — 19 photos totalling 15.3 MB, most 2560 px wide and 0.7–1.9 MB each, served
   at full size to every device.
2. **Three.js loaded on the home page by accident** — `Home.jsx` imported a tiny hook
   (`usePrefersReducedMotion`) from `src/three/Stage.jsx`, which pulled the entire 877 KB (241 KB gzip)
   Three.js / React Three Fiber / drei chunk into the first load. The hero also rendered a WebGL particle
   canvas.
3. **A 2-second full-screen intro** in front of the home page, with the hero animations waiting for it.
4. **Render-blocking Google Fonts** (5 weights + Archivo Black) from a third-party origin.
5. **One 585 KB main bundle** (all pages, GSAP, Lenis, Framer Motion) parsed before anything showed.
6. **A layout animation running forever** — the page-hero light sweep animated the CSS `left` property,
   forcing layout every frame (this was the 0.15–0.16 CLS on inner pages). Two scroll-driven lorries
   also animated `left`.
7. **Page entrance fade on first load** — the route transition started the first page at opacity 0.
8. The mouse-depth effect on page heroes wrote CSS variables that no style used (no effect, wasted work).

## What was changed

### JavaScript
| | Before | After |
|---|---|---|
| Entry + vendor JS on first load (gzip) | 199 KB + 241 KB Three.js | 43 KB app + 56 KB React/Router + 60 KB Framer Motion = **159 KB** |
| Three.js / R3F / drei | first load | **on demand only** (`vendor-3d`, 244 KB gzip) |
| GSAP | 70 KB (used only to drive Lenis) | **removed** |
| Lenis smooth scroll | first load, all devices | **desktop only, loaded after idle** (6.7 KB gzip) |

* Vendor chunks (`vendor-react`, `vendor-motion`, `vendor-3d`) are split so repeat visits reuse them from cache.
* Vite's module-preload helper was pinned to the core chunk — Rollup had placed it inside the Three.js
  chunk, which forced that chunk to preload.
* Counters write straight to the DOM (no React re-render per frame); the pointer system uses one shared
  `requestAnimationFrame` loop that stops when idle; back-to-top toggles a class instead of state.
* Removed unused code: WebGL hero particles, the intro, `StoryScene.jsx`, `Environment.jsx`, `Fallbacks.jsx`.

### Images
| | Before | After |
|---|---|---|
| 19 photos, full-size files | 15.3 MB | **6.4 MB** (1920 px, WebP q80) |
| Phone-size set (640 px) | — | 1.2 MB total (≈ 25–90 KB each) |
| Tablet/laptop set (1280 px) | — | 3.6 MB total |
| Trust badge | 159 KB (2508 px) | 16 KB (480 px) |
| Header logo | 275 KB PNG | 14 KB WebP (PNG kept for structured data) |

* Every photo uses `srcset` + `sizes`; below-the-fold images are `loading="lazy"` with width/height set.
* The current page's hero photo is preloaded at `fetchpriority="high"` before any JavaScript runs.
* The home hero is painted directly from `index.html` (app shell), then the live slider takes over.
* Slider photos are preloaded and decoded one slide ahead, only after the page is idle.

### 3D
* No GLB/glTF models or HDR files exist in the project (the 3D trucks are procedural Three.js geometry),
  so there was nothing to Draco/Meshopt/KTX2-compress. The drop-in paths and a compression command are in
  the README.
* 3D viewers show a real photograph first. Capable devices load the 3D scene when it comes within 300 px
  of the screen; low-end / data-saver devices get a "View in 3D" button instead.
* Pixel ratio capped (1.5 desktop, 1.15 phones/mid-range), real-time shadows and antialiasing only on
  high-tier devices, and the render loop stops (`frameloop="never"`) when the canvas is off screen.

### Fonts
* Self-hosted WOFF2 in `public/fonts/` (latin subset), `font-display: swap`, the three above-the-fold
  files preloaded, and fallback fonts with `size-adjust` / ascent / descent overrides computed from the
  font files, so text does not jump when the web fonts arrive.

## Remaining bottlenecks and options

* **Mobile LCP on inner pages is 2.6–3.3 s (simulated)**, above the 2.5 s target, and **home-page mobile TBT
  is 270 ms**, above 200 ms. Both come from the JavaScript (≈ 159 KB gzip) that must run before React draws
  the page; Framer Motion alone is 60 KB. Options, in order of payoff:
  1. Pre-render each route to static HTML at build time (e.g. `vite-react-ssg`), so every page paints before
     JavaScript runs — the home page already does this for its hero.
  2. Switch Framer Motion to `LazyMotion` + `m` components (saves roughly 20–30 KB gzip; touches most files).
  3. Shorten the home page (it is very long: 15+ sections) or render far-below sections lazily.
* `/products` and `/services` transfer 1.4–1.8 MB on mobile because their first screen shows several photos;
  these are already the 640/1280 px versions.
* Hosting with Brotli and HTTP/2 (any of the three included configs) will improve on these localhost numbers.
