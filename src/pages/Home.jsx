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

const clients = [
  { img: 'ncc-limited', name: 'NCC Limited', place: 'Hitech City, Hyderabad' },
  { img: 'shapoorji-pallonji', name: 'Shapoorji Pallonji', place: 'Gachibowli, Hyderabad' },
  { img: 'dsr-group', name: 'DSR Group', place: 'Narsingi, Hyderabad' },
  { img: 'dsr-builders-developers', name: 'DSR Builders & Developers', place: 'Kondapur, Hyderabad' },
  { img: 'divine-space', name: 'Divine Space', place: 'Tellapur, Hyderabad' },
  { img: 'jain-constructions', name: 'Jain Constructions', place: 'Kokapet, Hyderabad' },
  { img: 'vrg-elegances', name: 'VRG Elegances', place: 'Financial District, Hyderabad' },
]
const STEP = 360 / clients.length

/* 3D client ring: the project photos stand on a rotating golden carousel.
   Auto-spins, can be dragged / swiped, pauses on hover, off screen and for reduced motion.
   Rotation is written straight to the DOM in one rAF loop, so React never re-renders while it turns. */
function ClientRing() {
  const reduced = usePrefersReducedMotion()
  const stage = useRef(null)
  const spin = useRef(null)
  const st = useRef({ angle: 0, vel: 0, drag: false, lastX: 0, hover: false, visible: true })
  const [front, setFront] = useState(0)

  useEffect(() => {
    const s = st.current
    let raf = 0, last = performance.now(), shown = 0
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting })
    io.observe(stage.current)
    const tick = (now) => {
      const dt = Math.min(64, now - last); last = now
      if (!s.drag) {
        const auto = reduced || s.hover || !s.visible ? 0 : -0.012 * dt
        s.vel *= 0.94
        s.angle += auto + s.vel
      }
      if (spin.current) spin.current.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${s.angle}deg)`
      const f = ((Math.round(-s.angle / STEP) % clients.length) + clients.length) % clients.length
      if (f !== shown) { shown = f; setFront(f) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [reduced])

  const down = (e) => { const s = st.current; s.drag = true; s.lastX = e.clientX; s.vel = 0; e.currentTarget.setPointerCapture?.(e.pointerId) }
  const move = (e) => { const s = st.current; if (!s.drag) return; const d = (e.clientX - s.lastX) * 0.28; s.angle += d; s.vel = d; s.lastX = e.clientX }
  const up = () => { st.current.drag = false }
  const nudge = (dir) => { st.current.vel = 0; st.current.angle = Math.round(st.current.angle / STEP) * STEP - dir * STEP }

  return (
    <div className="lux-ring-wrap">
      <div ref={stage} className="lux-ring" role="region" aria-roledescription="carousel" aria-label="Projects we supply"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') st.current.hover = true }} onPointerLeave={() => { st.current.hover = false; up() }}>
        <div className="lux-ring__halo" aria-hidden="true" />
        <div className="lux-ring__tilt">
          <div ref={spin} className="lux-ring__spin">
            {clients.map((c, i) => (
              <figure key={c.img} className={`lux-card ${i === front ? 'is-front' : ''}`} style={{ '--a': `${i * STEP}deg` }}>
                <div className="lux-card__face">
                  <div className="lux-card__photo">
                    <img src={`/assets/images/clients/${c.img}.webp`} alt={`${c.name} project, ${c.place}`} width="960" height="600" draggable="false" loading={i < 3 ? 'eager' : 'lazy'} decoding="async" />
                    <span className="lux-card__sheen" aria-hidden="true" />
                  </div>
                  <figcaption className="lux-card__cap">
                    <strong>{c.name}</strong>
                    <span><MapPin size={12} aria-hidden /> {c.place}</span>
                  </figcaption>
                </div>
                <div className="lux-card__back" aria-hidden="true">
                  <span className="lux-card__mono">JL</span>
                  <span className="lux-card__bname">{c.name}</span>
                </div>
                <i className="lux-card__edge lux-card__edge--l" aria-hidden="true" />
                <i className="lux-card__edge lux-card__edge--r" aria-hidden="true" />
              </figure>
            ))}
          </div>
        </div>
        <div className="lux-ring__floor" aria-hidden="true"><i /><i /></div>
      </div>
      <div className="lux-ring__ctrl">
        <button type="button" onClick={() => nudge(-1)} className="lux-arrow" aria-label="Previous project">‹</button>
        <p aria-live="polite"><span>Trusted by</span> {clients[front].name}</p>
        <button type="button" onClick={() => nudge(1)} className="lux-arrow" aria-label="Next project">›</button>
      </div>
    </div>
  )
}

/* White & gold hero: premium serif headline on the left, the rotating 3D client ring on the right. */
function HeroSlider() {
  const reduced = usePrefersReducedMotion()
  const hero = useRef(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 70])
  const copyO = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  return (
    <section ref={hero} aria-label="JL Sand Suppliers — construction supply partner" className="lux-hero relative isolate overflow-hidden">
      <div className="lux-hero__bg" aria-hidden="true">
        <i className="lux-glow lux-glow--a" /><i className="lux-glow lux-glow--b" />
        <div className="lux-lines" />
        <div className="lux-dust">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--d': `${-(i * 1.1)}s`, '--t': `${10 + (i % 5) * 2}s`, '--s': `${2 + (i % 3)}px` }} />)}</div>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-6 px-5 pb-10 pt-28 sm:px-8 lg:min-h-[max(680px,92svh)] lg:grid-cols-[0.92fr_1.08fr] lg:gap-4 lg:pt-24">
        <motion.div className="lux-copy" style={reduced ? undefined : { y: copyY, opacity: copyO }}>
          <div className="hs-in lux-chip" style={{ '--d': '0ms' }}>
            <span className="lux-chip__dot" /> Hyderabad · Since {business.since}
          </div>
          <p className="hs-in lux-kicker" style={{ '--d': '60ms' }}>Your trusted</p>
          <h1 className="hs-in lux-title" style={{ '--d': '120ms' }}>
            <span className="gold-text">Construction</span>
            <span className="block">Supply Partner</span>
          </h1>
          <div className="hs-in lux-rule" style={{ '--d': '170ms' }} aria-hidden="true"><i /></div>
          <p className="hs-in lux-lead" style={{ '--d': '200ms' }}>
            Quality materials for projects that build communities — river sand, M sand, aggregates, bricks &amp; lorry transport.
          </p>

          <div className="hs-in mt-6 flex flex-wrap items-center gap-4" style={{ '--d': '260ms' }}>
            <div className="lux-years">
              <strong>25+</strong>
              <span>Years of<br />Trust</span>
            </div>
            <div className="lux-meta">
              <span className="block text-jl-primary">Government &amp; Commercial Projects</span>
              <span>10-Wheel · 14-Wheel · 20-Ton Bulk Fleet</span>
            </div>
          </div>

          <div className="hs-in mt-7 flex flex-wrap gap-2.5" style={{ '--d': '320ms' }}>
            <Btn to="/contact" magnetic>Get a Quote</Btn>
            <Btn to="/products" variant="ghost">Explore Materials</Btn>
            <Btn href={telLink} variant="dark" icon={Phone} className="btn-call">{business.phoneDisplay}</Btn>
            <Btn href={waLink('Hello JL Sand Suppliers, please send me today\'s rate.')} variant="wa" icon={MessageCircle}>WhatsApp</Btn>
          </div>
        </motion.div>

        <div className="hs-in" style={{ '--d': '200ms' }}>
          <ClientRing />
        </div>
      </div>

      <div className="lux-strip relative z-10 mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-5 text-center sm:grid-cols-4">
        {[
          { label: 'Quality Materials', Icon: ShieldCheck },
          { label: 'Reliable Supply', Icon: Award },
          { label: 'On-time Delivery', Icon: Clock },
          { label: 'All Hyderabad Zones', Icon: MapPin },
        ].map(({ label, Icon }, i) => (
          <div key={label} className="hs-in flex items-center justify-center gap-2.5 font-lux text-xs font-semibold uppercase tracking-[0.12em] text-jl-secondary sm:text-sm" style={{ '--d': `${380 + i * 70}ms` }}>
            <Icon size={20} className="shrink-0 text-jl-primary" aria-hidden />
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

<<<<<<< HEAD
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
            <p className="font-lux text-sm font-bold uppercase tracking-[0.25em] text-[#A87817]">Your trusted construction supply partner</p>
            <h2 className="mt-4 font-display text-3xl text-jl-secondary sm:text-4xl">Quality materials for projects that build communities.</h2>
            <p className="mt-5 text-base leading-relaxed text-jl-ivory/80">
              Whether you are pouring a residential slab, plastering an apartment tower, or laying a commercial foundation, we match grade-specific quarry materials with the right lorry for your site access.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Reveal variant="coin" delay={0.15}>
                <img src="/assets/images/trust-badge.webp" alt="JL Construction Supplies — 25+ years of trust" width="480" height="480" className="badge-spin w-40 rounded-lg sm:w-44" loading="lazy" decoding="async" />
              </Reveal>
              <div className="space-y-2 text-sm text-jl-ivory/80">
                <p className="font-bold text-jl-secondary">7 AM – 9 PM · All 7 Days</p>
                <p>Hyderabad · Secunderabad · Cyberabad</p>
                <div className="pt-2"><Btn to="/contact" magnetic>Request a quote</Btn></div>
              </div>
            </div>
          </Reveal>
        </ScrollScene>
      </section>

=======
>>>>>>> 5b3dd70 (Update white gold theme, fleet images, carousel and remove intro animation)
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
                  <Link to={`/products/${p.slug}`} className="card-cine group flex h-full flex-col overflow-hidden rounded-2xl border border-jl-primary/20 bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-jl-yellow">
                    <div className="relative">
                      <Swatch sw={p.swatch} label={p.name} className="h-56" seed={i + 3} />
                      <span className="absolute left-3 top-3 rounded-full border border-jl-yellow/40 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#A87817]">
                        {p.unit}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-xl uppercase text-jl-ivory group-hover:text-jl-yellow transition-colors">{p.name}</h3>
                      <p className="mt-2 flex-1 text-sm text-jl-ivory/70">{p.short}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.grades.slice(0, 2).map((g) => (
                          <span key={g} className="rounded-md bg-jl-primary/10 px-2 py-1 text-[11px] font-semibold text-[#7A5A14]">{g}</span>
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
      <section className="relative overflow-hidden border-y border-jl-primary/20 bg-gradient-to-b from-[#FFFDF8] to-[#F7F0E1] py-24">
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
      <section className="relative overflow-hidden bg-[#FFFDF8] py-24">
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
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FBF7EF] to-white py-24">
        <div className="mx-auto max-w-7xl px-5">
          <ScrollScene variant="unfold"><Heading eyebrow="How delivery works" title="From quarry to your site" /></ScrollScene>
          <ScrollRoad steps={deliverySteps} />
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {deliverySteps.map((s, i) => (
              <Reveal as="li" key={s} variant="drop" delay={i * 0.08} className="step-cine relative rounded-xl border-t-4 border-jl-yellow bg-white p-5 shadow-sm">
                <span className="font-display text-4xl text-jl-primary">0{i + 1}</span>
                <p className="mt-2 font-display text-lg text-jl-secondary">{s}</p>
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
                  <div className="card-cine h-full rounded-xl border border-jl-primary/20 bg-white p-6">
                    <span className="font-display text-lg text-jl-yellow">0{i + 1}</span>
                    <h3 className="mt-2 text-base font-bold text-jl-secondary">{item}</h3>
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
      <section className="cta-doors relative overflow-hidden bg-[linear-gradient(135deg,#F4DFA4_0%,#E5BE65_35%,#C99524_70%,#A87817_100%)] py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-center">
          <Reveal variant="swingL">
            <h2 className="font-display text-3xl text-jl-secondary sm:text-5xl">Need today’s rate?</h2>
            <p className="mt-2 max-w-xl font-medium text-jl-secondary/85">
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
