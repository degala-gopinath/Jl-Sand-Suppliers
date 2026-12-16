# v5 — Final production update (speed, cinematic hero, interactive backgrounds)

- **Much faster:** home page Lighthouse mobile 59 → 93, desktop 91 → 100; mobile LCP 11.2 s → 2.3 s; data at load 9.6 MB → 1.2 MB. Every page now scores 91–100 on mobile and 99–100 on desktop (details in PERFORMANCE-REPORT.md).
- **Photos** re-encoded (15.3 MB → 6.4 MB) with phone and tablet sizes the browser picks automatically. Same pictures.
- **Opening intro removed** — it held the page back about 2 seconds. The home photo now appears immediately.
- **New hero:** the three hero photos loop automatically with crossfade, slide, diagonal and circular-mask transitions, slow zoom, mouse depth and scroll parallax. Pause/Resume kept for accessibility.
- **Mouse-responsive backgrounds** (grid, gold glow, floating sand, cursor spotlight) across the site; off on phones.
- **Animated statistics** (since 2009, published rating and reviews, materials, services, areas) and an animated rating + review carousel.
- **Cards:** gold border light, tilt, glare and keyboard focus on all card types. Product category filter. Back-to-top button. Sliding gold active-page underline in the menu.
- **3D explorer** now shows a real lorry photo first and loads 3D only when needed (tap "View in 3D" on phones).
- **Fixes:** layout shift on inner pages (CLS 0.16 → 0), page-hero mouse depth that never worked, Three.js loading on the home page by mistake, accessibility issues (all pages now 100).
- **Deployment ready:** Netlify, Vercel and Cloudflare Pages configuration included.

# v4 — Page-by-page 3D update

- **Opening logo only on Home:** the logo + lorry intro now plays only when a visit starts on the Home page. The logo panel that used to appear on every page change is removed.
- **Every page turns in differently (real 3D):** Products turns like a cube face, Product detail flies through, Lorry Delivery slides in skewed, Prices flips down from the top, Services rises like a shutter, Areas opens with a circular reveal, About swings in on a diagonal, Reviews & FAQ opens like a door, Contact drops in like a sheet of paper. Each page also leaves with its own move.
- **3D movement inside each page hero:** as you scroll, each page's heading leaves in its own way (cube tilt, zoom-through, door swing, etc.), and on desktop the photo and text shift in depth with the mouse.
- **Professional buttons:** Quote, WhatsApp, Call and all other buttons now have a clean solid face, hairline border and soft shadow. Removed the thick bottom edge, bounce, spinning glow ring, growing text and wobbling icons. WhatsApp is a richer green with white text.

# v3 — Professional 3D update

Content and photographs are unchanged. What changed:

- **Opening:** the logo turns in 3D with a gold shine, the company name flips in letter by letter, then a JL lorry drives across and pulls the curtain off the site. It plays once per browser session and has a Skip button.
- **Logo fix:** the logo had a navy box behind it. It now has a transparent background (`jl-logo-hd.webp` for the opening, `jl-logo-mark.png` in the header and footer).
- **HD images:** smaller photos were upscaled 2x–4x with AI super-resolution (EDSR/FSRCNN) and lightly sharpened. Originals are kept in your old zip.
- **Page changes:** between pages, a lorry drags a branded panel across the screen. No blur filters, so there's no lag.
- **Each page opens differently:** Products uses blinds, Product detail zoom, Lorry slide, Prices cube, Services split doors, Areas a circle reveal, About a 3D tilt, FAQ a door, Contact letter flip.
- **Home sections each move differently:** the hero is a rotating 3D prism. Delivery is a flip-chart stack pinned while you scroll, with a lorry on a road. Then come a swing-in promo, two counter-running marquees, cards that flip in, a 3D photo ring (drag or spin), a scroll-driven lorry road for the delivery steps, depth-zoom feature cards and a swing-door CTA.
- **Smooth scrolling:** inertial scrolling (Lenis) runs on the GSAP ticker. The full-screen film-grain animation was removed, and the 3D viewer now loads lazily, so the main JS is 1.47 MB → ~575 KB.
- All animation turns off for users who have reduced motion set.

Build: `npm install` → `npm run dev` / `npm run build` (BrowserRouter, for your domain) / `npm run build:preview` (hash routing, relative paths).
