import CustomerReviews from '../components/CustomerReviews'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { Phone, MessageCircle, ArrowRight, ShieldCheck, Clock, MapPin, Award } from 'lucide-react'
import DrivingExperience from '../three/DrivingExperience'
import { usePrefersReducedMotion } from '../lib/motion'
import { business, telLink, products, deliverySteps } from '../config/site'
import { waLink } from '../lib/whatsapp'
import { useSEO } from '../lib/seo'
import { imgProps, imgUrl, srcSet } from '../lib/img'
import { useDepth } from '../lib/pointer'
import { Btn, Heading, Reveal, Swatch, Tilt, RoadScene, Backdrop } from '../components/ui'
import { CineGallery, ScrollScene, FlipText, Parallax, ScrollRoad } from '../components/Cinematic'
import { LoadEstimator } from '../components/LoadEstimator'
import Stats from '../components/Stats'
import Poster3D from '../components/Poster3D'

const FleetShowcase3D = lazy(() => import('../three/FleetShowcase3D'))

const gallery = [
  { src: '/assets/images/hero-quarry.webp', title: 'Quarry operations' },
  { src: '/assets/images/river-sand.webp', title: 'River sand' },
  { src: '/assets/images/m-sand.webp', title: 'M-Sand' },
  { src: '/assets/images/hero-loading.webp', title: 'Loading at source' },
  { src: '/assets/images/aggregates.webp', title: 'Aggregates' },
  { src: '/assets/images/hero-unloading.webp', title: 'Site unloading' },
  { src: '/assets/images/red-bricks.webp', title: 'Red bricks' },
  { src: '/assets/images/kankara.webp', title: 'Kankara' },
  { src: '/assets/images/crusher-dust.webp', title: 'Crusher dust' },
  { src: '/assets/images/sand-lorry.webp', title: 'Lorry delivery' },
]
const marqueeWords = ['River Sand', 'M-Sand', 'P-Sand', 'Aggregates', 'Red Bricks', 'Kankara', 'Crusher Dust', 'Lorry Delivery']

const slides = [
  { image: 'hero-quarry.webp', alt: 'Loaded yellow mining truck in a quarry', title: 'CONSTRUCTION', subtitle: 'SUPPLY PARTNER' },
  { image: 'hero-unloading.webp', alt: 'Tipper truck unloading sand', title: 'RELIABLE MATERIALS', subtitle: 'ON-TIME DELIVERY' },
  { image: 'hero-loading.webp', alt: 'Excavator loading a mining truck', title: 'QUALITY SUPPLY', subtitle: 'BUILT ON TRUST' },
]
const SLIDE_MS = 6500
// Each change uses the next transition in this list, so the hero never repeats the same move twice in a row.
const FX = ['fade', 'slide', 'diagonal', 'mask']

/* Preload + decode an image before it is shown, so a slide change never flashes a blank frame. */
function ready(image) {
  return new Promise((res) => {
    const im = new Image()
    im.sizes = '100vw'
    im.srcset = srcSet(image) || ''
    im.src = imgUrl(image)
    ;(im.decode ? im.decode() : Promise.reject()).then(res, () => (im.complete ? res() : (im.onload = im.onerror = res)))
  })
}

/* Cinematic hero: real photographs, automatic looping, four transition styles, Ken Burns zoom,
   mouse depth (desktop) and scroll parallax. The first photo and the copy render immediately —
   no WebGL, no intro screen, nothing waits for 3D assets. */
function HeroSlider() {
  const reduced = usePrefersReducedMotion()
  const hero = useRef(null)
  useDepth(hero)
  const [state, setState] = useState({ active: 0, prev: -1, fx: 'fade', n: 0 })
  const [paused, setPaused] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const busy = useRef(false)
  const n = slides.length
  const { active, prev, fx } = state

  const go = useCallback(async (to) => {
    if (busy.current) return
    const target = ((to % n) + n) % n
    if (target === state.active) return
    busy.current = true
    await ready(slides[target].image)
    setState((s) => ({ active: target, prev: s.active, fx: reduced ? 'fade' : FX[(s.n + 1) % FX.length], n: s.n + 1 }))
    setTimeout(() => { busy.current = false }, 300)
  }, [n, state.active, reduced])

  // auto-advance; pauses when the user pauses, when the hero is off screen, and in hidden tabs (timers throttle)
  useEffect(() => {
    if (reduced || paused || !onScreen) return
    const t = setTimeout(() => go(active + 1), SLIDE_MS)
    return () => clearTimeout(t)
  }, [active, paused, onScreen, reduced, go])

  // warm the next photo after the page is idle (not during first load)
  useEffect(() => {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2000))
    const id = idle(() => ready(slides[(active + 1) % n].image), { timeout: 5000 })
    return () => (window.cancelIdleCallback || clearTimeout)(id)
  }, [active, n])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(hero.current)
    return () => io.disconnect()
  }, [])

  // drop the outgoing layer once its transition has finished
  useEffect(() => {
    if (prev < 0) return
    const t = setTimeout(() => setState((s) => (s.prev === prev ? { ...s, prev: -1 } : s)), 1300)
    return () => clearTimeout(t)
  }, [prev, state.n])

  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 90])
  const copyO = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const first = state.n === 0
  // The HTML shell (index.html) painted this same photo before JavaScript ran. Remove it once the
  // live hero's photo is decoded underneath, so there is never a blank frame.
  useEffect(() => {
    const shell = document.getElementById('hero-shell')
    if (!shell) return
    const im = hero.current?.querySelector('.hs-img')
    const drop = () => shell.remove()
    if (!im || im.complete) { const t = setTimeout(drop, 400); return () => { clearTimeout(t); drop() } }
    im.addEventListener('load', drop, { once: true })
    im.addEventListener('error', drop, { once: true })
    return drop
  }, [])

  return (
    <section ref={hero} aria-roledescription="carousel" aria-label="Construction supply highlights" className="hero-cine relative isolate overflow-hidden bg-[#050a35]"
      onFocusCapture={() => setPaused(true)} onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false) }}>
      <div className="hero-immersive relative flex items-center overflow-hidden">
        <motion.div className="hs-media" style={reduced ? undefined : { y: mediaY }} aria-hidden="true">
          <div className="hs-depth">
            {slides.map((sl, i) => (i === active || i === prev) && (
              <div key={sl.image + (i === active ? state.n : 'p')} className={`hs-slide ${i === active ? `is-active ${first ? '' : `enter-${fx}`}` : `is-leaving leave-${fx}`}`}>
                <img {...imgProps(sl.image, '100vw')} alt="" width="1920" height="1280" decoding={i === 0 && first ? 'sync' : 'async'} fetchpriority={i === 0 ? 'high' : 'auto'}
                  className={`hs-img ${i % 2 ? 'kb-out' : 'kb-in'}`} />
              </div>
            ))}
          </div>
        </motion.div>

        <div className="hero-shade pointer-events-none absolute inset-0 z-[3]" />
        <div className="hs-spot" aria-hidden="true" />
        <div className="hs-lines" aria-hidden="true"><i /><i /><i /></div>
        {/* moving 3D background: perspective light grid, light rays, depth orbs, drifting sand */}
        <div className="hs-fx" aria-hidden="true">
          <div className="hs-floor"><div className="hs-grid" /></div>
          <div className="hs-rays"><i /><i /><i /><i /></div>
          <div className="hs-orbs"><i /><i /><i /></div>
          <div className="hs-sand">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--x': `${(i * 41) % 100}%`, '--d': `${-(i * 0.9)}s`, '--t': `${9 + (i % 5) * 2}s`, '--s': `${2 + (i % 3)}px`, '--z': (i % 3) }} />)}</div>
        </div>

        <motion.div className="hero-copy relative z-10 mx-auto w-full max-w-7xl px-12 py-28 sm:px-20" style={reduced ? undefined : { y: copyY, opacity: copyO }}>
          <div className="hs-copy max-w-2xl">
            <div className="hs-in mb-4 inline-flex items-center gap-2 rounded-full border border-jl-yellow/40 bg-[#050a35]/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-jl-yellow" style={{ '--d': '0ms' }}>
              <span className="h-2 w-2 rounded-full bg-jl-yellow" /> Hyderabad · Since {business.since}
            </div>
            <p className="hs-in text-lg font-bold tracking-wide text-white/90 sm:text-2xl" style={{ '--d': '60ms' }}>YOUR TRUSTED</p>
            <h1 className="mt-1 min-h-[2.1em] font-display text-4xl font-bold uppercase leading-[0.98] text-white sm:text-6xl" aria-live={paused ? 'polite' : 'off'}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={active} className="block" exit={reduced ? undefined : { opacity: 0, y: -14, transition: { duration: 0.25 } }}>
                  <span className="gold-text block"><FlipText text={slides[active].title} delay={0.05} instant={first} /></span>
                  <FlipText text={slides[active].subtitle} delay={0.22} instant={first} />
                </motion.span>
              </AnimatePresence>
            </h1>
            <p className="hs-in mt-4 border-l-4 border-jl-yellow pl-3.5 text-base text-white/90 sm:text-lg" style={{ '--d': '140ms' }}>
              Quality Materials for Projects that Build Communities — river sand, M sand, aggregates, bricks &amp; lorry transport.
            </p>

            <div className="hs-in mt-6 flex flex-wrap items-center gap-4" style={{ '--d': '220ms' }}>
              <div className="flex items-center gap-3 rounded-xl border border-jl-yellow/35 bg-black/35 px-4 py-2.5 text-jl-yellow">
                <strong className="font-display text-3xl leading-none sm:text-4xl">25+</strong>
                <span className="text-[11px] font-bold uppercase leading-tight tracking-wider text-white">Years of<br />Trust</span>
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/80">
                <span className="block text-jl-yellow">Government &amp; Commercial Projects</span>
                <span>10-Wheel · 14-Wheel · 20-Ton Bulk Fleet</span>
              </div>
            </div>

            <div className="hs-in mt-7 flex flex-wrap gap-2.5" style={{ '--d': '300ms' }}>
              <Btn to="/contact" magnetic>Get a Quote</Btn>
              <Btn to="/products" variant="ghost">Explore Materials</Btn>
              <Btn href={telLink} variant="dark" icon={Phone} className="btn-call">{business.phoneDisplay}</Btn>
              <Btn href={waLink('Hello JL Sand Suppliers, please send me today\'s rate.')} variant="wa" icon={MessageCircle}>WhatsApp</Btn>
            </div>
          </div>
        </motion.div>

        <button type="button" aria-label="Previous slide" onClick={() => go(active - 1)} className="btn3d btn3d--dark btn3d--round absolute left-2 top-1/2 z-20 hidden h-11 w-11 place-items-center text-2xl leading-none sm:grid sm:left-5"><span className="btn-label -mt-0.5">‹</span></button>
        <button type="button" aria-label="Next slide" onClick={() => go(active + 1)} className="btn3d btn3d--dark btn3d--round absolute right-2 top-1/2 z-20 hidden h-11 w-11 place-items-center text-2xl leading-none sm:grid sm:right-5"><span className="btn-label -mt-0.5">›</span></button>

        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4">
          <span className="hero-count" aria-hidden="true"><b>{String(active + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}</span>
          <div className={`slide-bars ${paused || !onScreen || reduced ? 'is-paused' : ''}`} style={{ '--slide-ms': `${SLIDE_MS}ms` }}>
            {slides.map((sl, i) => (
              <button key={i + '-' + (i === active ? state.n : 'x')} type="button" aria-label={`Show slide ${i + 1}: ${sl.title.toLowerCase()}`} aria-current={i === active ? 'true' : undefined} onClick={() => go(i)} className="slide-bar"><i /></button>
            ))}
          </div>
          {/* WCAG 2.2.2: auto-moving content must be pausable */}
          <button type="button" onClick={() => setPaused((p) => !p)} className="key3d px-2.5 py-1 text-xs" aria-pressed={paused}>{paused ? 'Resume' : 'Pause'}</button>
        </div>
      </div>

      <div className="hero-strip relative mx-auto grid max-w-7xl grid-cols-2 gap-4 border-t-2 border-jl-yellow bg-[#071b38] px-5 py-5 text-center sm:grid-cols-4">
        {[
          { label: 'Quality Materials', Icon: ShieldCheck },
          { label: 'Reliable Supply', Icon: Award },
          { label: 'On-time Delivery', Icon: Clock },
          { label: 'All Hyderabad Zones', Icon: MapPin },
        ].map(({ label, Icon }, i) => (
          <div key={label} className="hs-in flex items-center justify-center gap-2.5 text-xs font-bold uppercase text-white sm:text-sm" style={{ '--d': `${380 + i * 70}ms` }}>
            <Icon size={20} className="shrink-0 text-jl-yellow" aria-hidden />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  useSEO({
    title: null,
    description: "JL Sand Suppliers, Hyderabad — river sand, M sand / robo sand, P sand, crushed aggregates (10mm, 20mm, 40mm), Karimnagar red bricks, kankara and crusher dust with 10-wheel & 14-wheel lorry delivery since 2009.",
    path: '/',
  })

  return (
    <>
      <HeroSlider />
      <DrivingExperience />

      {/* Partner Section */}
      <section className="relative isolate overflow-hidden bg-jl-char py-20">
        <Backdrop />
        <ScrollScene variant="swing" className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:grid-cols-2">
          <Reveal variant="door">
            <Tilt>
              <Parallax src="/assets/images/construction-supply.webp" alt="JL construction supply partner promotional banner" className="mx-auto aspect-[4/5] w-full max-w-md rounded-2xl border border-jl-yellow/35 shadow-2xl" />
            </Tilt>
          </Reveal>
          <Reveal variant="skew">
            <p className="text-sm font-bold uppercase tracking-widest text-jl-yellow">Your trusted construction supply partner</p>
            <h2 className="mt-4 font-display text-3xl uppercase text-white sm:text-4xl">Quality materials for projects that build communities.</h2>
            <p className="mt-5 text-base leading-relaxed text-jl-ivory/80">
              Whether you are pouring a residential slab, plastering an apartment tower, or laying a commercial foundation, we match grade-specific quarry materials with the right lorry for your site access.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Reveal variant="coin" delay={0.15}>
                <img src="/assets/images/trust-badge.webp" alt="JL Construction Supplies — 25+ years of trust" width="480" height="480" className="badge-spin w-40 rounded-lg sm:w-44" loading="lazy" decoding="async" />
              </Reveal>
              <div className="space-y-2 text-sm text-jl-ivory/80">
                <p className="font-bold text-white">7 AM – 9 PM · All 7 Days</p>
                <p>Hyderabad · Secunderabad · Cyberabad</p>
                <div className="pt-2"><Btn to="/contact" magnetic>Request a quote</Btn></div>
              </div>
            </div>
          </Reveal>
        </ScrollScene>
      </section>

      <div className="marquee py-0" aria-hidden="true"><div className="marquee__track">{[...marqueeWords, ...marqueeWords].map((w, i) => <span key={i}>{w} <span className="mx-4">◆</span></span>)}</div></div>
      <div className="marquee marquee--rev py-0" aria-hidden="true"><div className="marquee__track">{[...marqueeWords, ...marqueeWords].reverse().map((w, i) => <span key={i}>{w} <span className="mx-4">◆</span></span>)}</div></div>

      <Stats />

      {/* Materials Grid */}
      <section className="relative isolate overflow-hidden bg-jl-black py-24">
        <Backdrop />
        <ScrollScene variant="rise" className="mx-auto max-w-7xl px-5">
          <Heading eyebrow="Materials" title="Everything your site needs" sub="Sand, aggregates, bricks and fill materials — supplied by the lorry load with rates confirmed for your area and quantity." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <Reveal key={p.slug} variant="rise" delay={(i % 3) * 0.08}>
                <Tilt className="h-full rounded-2xl">
                  <Link to={`/products/${p.slug}`} className="card-cine group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-jl-char focus:outline-none focus-visible:ring-2 focus-visible:ring-jl-yellow">
                    <div className="relative">
                      <Swatch sw={p.swatch} label={p.name} className="h-56" seed={i + 3} />
                      <span className="absolute left-3 top-3 rounded-full border border-jl-yellow/40 bg-[#050a35]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-jl-yellow">
                        {p.unit}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-xl uppercase text-jl-ivory group-hover:text-jl-yellow transition-colors">{p.name}</h3>
                      <p className="mt-2 flex-1 text-sm text-jl-ivory/70">{p.short}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.grades.slice(0, 2).map((g) => (
                          <span key={g} className="rounded-md bg-white/[0.06] px-2 py-1 text-[11px] font-medium text-jl-sand">{g}</span>
                        ))}
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-jl-yellow">
                        Explore Material Specifications <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </ScrollScene>
      </section>

      {/* Interactive 3D Fleet & Hydraulic Showcase */}
      <section className="relative overflow-hidden border-y border-white/10 bg-[#04082a] py-24">
        <div className="mx-auto max-w-7xl px-5">
         <Heading
  eyebrow="Our Fleet & Materials"
  title="RELIABLE TRANSPORTATION & MATERIAL SUPPLY"
  sub="Explore our fleet of heavy-duty lorries, compare construction materials, and discover our efficient loading and unloading capabilities."
/>
          <Poster3D height="h-[460px]">
            <FleetShowcase3D />
          </Poster3D>
        </div>
      </section>

      {/* Instant Quote & Load Estimator */}
      <section className="relative bg-jl-black py-20">
        <div className="mx-auto max-w-7xl px-5">
          <LoadEstimator />
        </div>
      </section>

      {/* 3D Ring Gallery */}
      <section className="relative overflow-hidden bg-[#071b38] py-24">
        <ScrollScene variant="depth" className="mx-auto max-w-7xl px-5">
<Heading
  center
  eyebrow="On Site & At The Quarry"
  title="Our Operations in Action"
  sub="Explore our material sourcing, quarry operations, transportation fleet and construction site deliveries."
/>          <CineGallery items={gallery} />
        </ScrollScene>
      </section>

      {/* Delivery Steps */}
      <section className="relative overflow-hidden bg-jl-ivory py-24">
        <div className="mx-auto max-w-7xl px-5">
          <ScrollScene variant="unfold"><Heading dark eyebrow="How delivery works" title="From quarry to your site" /></ScrollScene>
          <ScrollRoad steps={deliverySteps} />
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {deliverySteps.map((s, i) => (
              <Reveal as="li" key={s} variant="drop" delay={i * 0.08} className="step-cine relative rounded-xl border-t-4 border-jl-yellow bg-white p-5 shadow-sm">
                <span className="font-display text-4xl text-jl-black/55">0{i + 1}</span>
                <p className="mt-2 font-display text-lg uppercase text-jl-black">{s}</p>
              </Reveal>
            ))}
          </ol>
          <RoadScene className="mt-10" />
        </div>
      </section>

      {/* Why Choose Us & Rating */}
      <section className="relative isolate overflow-hidden bg-jl-black py-20">
        <Backdrop dust={false} />
        <div className="mx-auto max-w-7xl px-5">
          <ScrollScene variant="swingR">
            <Heading eyebrow="Why choose us" title="Reliable supply for every project" />
          </ScrollScene>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              'Quarry-direct sourcing',
              'Measured loads & delivery receipts',
              'Bulk project enquiries',
              'Scheduled multi-load dispatch',
              'Grade-specific material selection',
              'Transparent quote requests',
              'Contractor & builder supply',
              'Seven-day service (7 AM – 9 PM)',
            ].map((item, i) => (
              <Reveal key={item} variant={i < 4 ? 'fadeDown' : 'scaleUp'} delay={(i % 4) * 0.07} className="h-full">
                <Tilt className="h-full rounded-xl" tilt={6}>
                  <div className="card-cine h-full rounded-xl border border-white/10 bg-jl-char p-6">
                    <span className="font-display text-lg text-jl-yellow">0{i + 1}</span>
                    <h3 className="mt-2 text-base font-bold text-white">{item}</h3>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-sm text-jl-ivory/60">Service features described on the company website. Confirm availability and specifications when ordering.</p>

        </div>
      </section>

      <CustomerReviews home />

      {/* Final CTA */}
      <section className="cta-doors relative overflow-hidden bg-jl-yellow py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-center">
          <Reveal variant="swingL">
            <h2 className="font-display text-3xl uppercase text-jl-black sm:text-5xl">Need today’s rate?</h2>
            <p className="mt-2 max-w-xl font-medium text-jl-black/80">
              Rates vary with grade, quantity, quarry availability, distance and vehicle size. Tell us what you need and where — we’ll reply with a quote.
            </p>
          </Reveal>
          <Reveal variant="swingR" delay={0.1} className="flex flex-wrap gap-3">
            <Btn href={telLink} variant="dark" icon={Phone}>{business.phoneDisplay}</Btn>
            <Btn href={waLink("Hello JL Sand Suppliers, please share today's rate. Material: , Area: ")} variant="wa" icon={MessageCircle}>WhatsApp</Btn>
          </Reveal>
        </div>
      </section>
    </>
  )
}
