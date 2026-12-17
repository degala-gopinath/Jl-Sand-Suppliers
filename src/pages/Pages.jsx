import CustomerReviews from '../components/CustomerReviews'
import { lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion, useScroll } from 'framer-motion'
import { Phone, MessageCircle, Search, Check, ArrowRight, Info, MapPin, Send, AlertCircle, Mail, Clock, ExternalLink } from 'lucide-react'
import {
  business, telLink, products, priceTabs, rateFactors, fleet, SHOW_UNVERIFIED_CAPACITY, services, areas,
  faqs, deliverySteps, lorryOptions, materialOptions, productCategories,
} from '../config/site'
import { waLink, quoteMessage, validateQuote } from '../lib/whatsapp'
import { useSEO } from '../lib/seo'
import { PageHero, Heading, Reveal, Btn, EnquiryButtons, Swatch, Tilt, RoadScene, Eyebrow, usePointerFx, Backdrop, MaskReveal } from '../components/ui'
import Poster3D from '../components/Poster3D'
import Stats from '../components/Stats'
import { imgProps } from '../lib/img'
import { useDepth } from '../lib/pointer'
import { LoadEstimator } from '../components/LoadEstimator'

const MaterialViewer = lazy(() => import('../three/Viewer').then((m) => ({ default: m.MaterialViewer })))
const FleetShowcase3D = lazy(() => import('../three/FleetShowcase3D'))

/* ───────────── Products ───────────── */
export function Products() {
  useSEO({
    title: 'Construction Materials',
    description: 'Order river sand, M sand / robo sand, P sand, crushed granite aggregates (10mm, 20mm, 40mm), Karimnagar red bricks, kankara and crusher dust in Hyderabad.',
    path: '/products',
  })
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const list = products.filter((p) => (cat === 'all' || p.category === cat) && (p.name + p.short + p.applications.join()).toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHero variant="blinds" image="aggregates.webp" eyebrow="Products" title="Construction materials, supplied by the load" sub="River sand, M sand, aggregates, bricks, kankara and crusher dust for every stage of construction.">
        <label className="relative block max-w-md">
          <span className="sr-only">Search materials</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-jl-ivory/50" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search materials or applications…" className="w-full rounded-lg border border-white/15 bg-jl-primary/10 py-3 pl-10 pr-4 text-jl-ivory placeholder:text-jl-ivory/40 focus:border-jl-yellow focus:outline-none" />
        </label>
      </PageHero>
      <section className="relative isolate overflow-hidden bg-jl-black pb-24 pt-4">
        <Backdrop />
        <div className="mx-auto mb-8 flex max-w-7xl flex-wrap gap-2 px-5" role="group" aria-label="Filter materials by category">
          {productCategories.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className="key3d px-4 py-2.5 text-xs font-bold uppercase tracking-wider">
              {c.label} <span className="ml-1 opacity-60">{c.id === 'all' ? products.length : products.filter((p) => p.category === c.id).length}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="mx-auto grid max-w-7xl gap-6 px-5 md:grid-cols-2" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.94, rotateX: -8 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 1200 }}>
            <Reveal variant={i % 2 ? 'swingR' : 'swingL'} delay={(i % 2) * 0.08} className="h-full">
              <Tilt className="h-full rounded-2xl">
                <article className="card-cine group grid h-full overflow-hidden rounded-2xl border border-jl-primary/20 bg-white sm:grid-cols-5">
                  <Link to={`/products/${p.slug}`} className="sm:col-span-2" aria-label={`${p.name} details`}>
                    <Swatch sw={p.swatch} label={p.name} className="h-48 sm:h-full" seed={i + 11} sizes="(min-width: 768px) 260px, 100vw" />
                  </Link>
                  <div className="flex flex-col justify-between p-6 sm:col-span-3">
                    <div>
                      <span className="inline-block rounded-full bg-jl-yellow/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-jl-yellow">{p.unit}</span>
                      <h2 className="mt-2 font-display text-2xl uppercase text-jl-ivory"><Link to={`/products/${p.slug}`} className="hover:text-jl-yellow">{p.name}</Link></h2>
                      <p className="mt-2 text-sm text-jl-ivory/70">{p.short}</p>
                      <ul className="mt-4 flex flex-wrap gap-1.5">{p.grades.map((g) => <li key={g} className="rounded-md bg-jl-primary/10 px-2 py-1 text-[11px] text-[#8A6418]">{g}</li>)}</ul>
                    </div>
                    <div className="mt-5"><EnquiryButtons item={p.name} small /></div>
                  </div>
                </article>
              </Tilt>
            </Reveal>
            </motion.div>
          ))}
          </AnimatePresence>
          {!list.length && <p className="text-jl-ivory/60">No materials match “{q}”. <a href={waLink(`Hello, do you supply ${q}?`)} className="text-jl-yellow underline">Ask us on WhatsApp</a>.</p>}
        </motion.div>
      </section>
    </>
  )
}

export function ProductDetail() {
  const { slug } = useParams()
  const p = products.find((x) => x.slug === slug)
  const productSchema = useMemo(() => p ? ({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${p.name} — Hyderabad Supply`,
    description: p.description,
    image: `${business.domain}/assets/images/${p.slug}.webp`,
    brand: { '@type': 'Brand', name: business.name },
    areaServed: 'Hyderabad, Telangana',
  }) : null, [p])

  useSEO({
    title: p ? `${p.name} Supplier in Hyderabad` : 'Product',
    description: p ? `${p.description} Grades: ${p.grades.join(', ')}. Quoted ${p.unit}.` : undefined,
    path: p ? `/products/${p.slug}` : '/products',
    image: p ? `/assets/images/${p.slug}.webp` : undefined,
    jsonLd: productSchema,
  })

  if (!p) return <Navigate to="/products" replace />
  const idx = products.indexOf(p)
  const next = products[(idx + 1) % products.length]

  return (
    <>
      <PageHero variant="zoom" image={`${p.slug}.webp`} eyebrow={`Material · ${p.unit}`} title={p.name} sub={p.description}>
        <EnquiryButtons item={p.name} />
      </PageHero>
      <section className="bg-jl-black pb-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-2">
          <Reveal variant="spin" className="overflow-hidden rounded-2xl border border-jl-primary/20 bg-white">
            <Poster3D height="h-80 sm:h-[26rem]" image={`${p.slug}.webp`} label={`${p.name} photograph`}>
              <MaterialViewer slug={p.slug} height="h-80 sm:h-[26rem]" />
            </Poster3D>
            <p className="border-t border-jl-primary/20 px-4 py-3 text-[11px] text-jl-ivory/50">Interactive 3D illustration — drag to rotate. Not a product photograph.</p>
          </Reveal>
          <div className="grid gap-6">
            <Reveal variant="flipX" className="group overflow-hidden rounded-2xl border border-jl-primary/20">
              <Swatch sw={p.swatch} label={p.name} className="h-56" seed={idx + 21} sizes="(min-width: 1024px) 600px, 100vw" />
            </Reveal>
            <Reveal variant="depth" delay={0.1} className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-jl-primary/20 bg-white p-5">
                <h2 className="font-display text-sm uppercase tracking-wider text-jl-yellow">Grades &amp; sizes</h2>
                <ul className="mt-3 space-y-2 text-sm text-jl-ivory/85">{p.grades.map((g) => <li key={g} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-jl-yellow" />{g}</li>)}</ul>
              </div>
              <div className="rounded-xl border border-jl-primary/20 bg-white p-5">
                <h2 className="font-display text-sm uppercase tracking-wider text-jl-yellow">Applications</h2>
                <ul className="mt-3 space-y-2 text-sm text-jl-ivory/85">{p.applications.map((g) => <li key={g} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-jl-yellow" />{g}</li>)}</ul>
              </div>
            </Reveal>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl px-5">
          <div className="flex flex-col justify-between gap-4 border-t border-jl-primary/20 pt-8 sm:flex-row sm:items-center">
            <p className="flex items-start gap-2 text-sm text-jl-ivory/65"><Info size={16} className="mt-0.5 shrink-0 text-jl-yellow" />Suitability for specific structural work should be confirmed with your engineer. Rates are quoted {p.unit}.</p>
            <Link to={`/products/${next.slug}`} className="inline-flex items-center gap-2 font-display uppercase text-jl-yellow hover:underline">Next: {next.name}<ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  )
}

/* ───────────── Lorry Delivery ───────────── */
export function LorryDelivery() {
  useSEO({
    title: 'Lorry Delivery & Sand Tippers',
    description: 'Book 10-wheel lorries, 14-wheel tippers and 20-ton bulk transport for sand, aggregates and brick delivery across Hyderabad.',
    path: '/lorry-delivery',
    image: '/assets/images/sand-lorry.webp',
  })

  return (
    <>
      <PageHero variant="slide" image="sand-lorry.webp" eyebrow="Lorry Delivery" title="The right lorry for every site" sub="Choose a vehicle class and send a booking request. We confirm vehicle, load and timing with you directly." />

      <section className="bg-gradient-to-b from-[#FFFDF8] to-[#F7F0E1] py-14">
        <div className="mx-auto max-w-7xl px-5">
          <Poster3D height="h-[420px]">
            <FleetShowcase3D compact />
          </Poster3D>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-jl-black py-20">
        <Backdrop />
        <div className="mx-auto grid max-w-7xl gap-6 overflow-hidden px-5 lg:grid-cols-3">
          {fleet.map((f, i) => (
            <Reveal key={f.id} variant="drive" delay={i * 0.14} className="h-full">
              <Tilt className="h-full rounded-2xl">
                <article className="card-cine flex h-full flex-col overflow-hidden rounded-2xl border border-jl-primary/20 bg-white">
                  <div className="group relative h-64 overflow-hidden">
                    <img {...imgProps(`fleet/${f.id}.webp`, '(min-width: 1024px) 400px, 100vw')} alt={`${f.name} — reference lorry photograph`} width="640" height="427" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" decoding="async" />
                    <span className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2.5 py-1 text-xs text-white">Reference vehicle · class to be confirmed</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="font-display text-2xl uppercase text-jl-ivory">{f.name}</h2>
                    <p className="mt-1 text-xs text-[#8A6418]">{SHOW_UNVERIFIED_CAPACITY ? f.listedCapacity : 'Load capacity confirmed when you book.'}</p>
                    <ul className="mt-4 flex-1 space-y-2 text-sm text-jl-ivory/80">{f.uses.map((u) => <li key={u} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-jl-yellow" />{u}</li>)}</ul>
                    <div className="mt-6 flex flex-wrap gap-2">
                      <Btn small href={waLink(`Hello JL Sand Suppliers, I'd like to book a ${f.name}.\nMaterial: \nDelivery area: \nPreferred date: `)} variant="yellow">Book this lorry</Btn>
                      <Btn small href={telLink} variant="ghost" icon={Phone}>Call</Btn>
                    </div>
                  </div>
                </article>
              </Tilt>
            </Reveal>
          ))}
        </div>
        <p className="mx-auto mt-4 max-w-7xl px-5 text-xs text-jl-ivory/45">Reference vehicle photograph; actual vehicle configuration and availability are confirmed at booking.</p>
      </section>

      <section className="bg-gradient-to-b from-[#FBF7EF] to-white py-20">
        <div className="mx-auto max-w-7xl px-5">
          <Heading eyebrow="Delivery process" title="Five steps from order to unloading" />
          <div className="relative">
          <div className="absolute left-0 right-0 top-6 hidden h-[3px] bg-jl-primary/20 md:block" aria-hidden="true">
            <motion.div className="h-full origin-left bg-jl-yellow" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
          </div>
          <ol className="relative grid gap-6 md:grid-cols-5">
            {deliverySteps.map((s, i) => (
              <Reveal as="li" key={s} variant="flipX" delay={i * 0.12} className="relative">
                <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full bg-white font-display text-[#A87817] shadow-[0_0_0_2px_#E5BE65]">{i + 1}</span>
                <p className="mt-3 font-display text-lg uppercase text-jl-secondary">{s}</p>
                {i < 4 && <span className="sr-only">then</span>}
              </Reveal>
            ))}
          </ol>
          </div>
          <RoadScene className="mt-12" image="hero-unloading.webp" />
        </div>
      </section>
    </>
  )
}

/* ───────────── Prices ───────────── */
export function Prices() {
  useSEO({
    title: "Today's Material Rates in Hyderabad",
    description: 'Request today’s river sand, M sand, P sand, 10mm/20mm/40mm aggregates, red bricks, kankara and crusher dust rates for your Hyderabad delivery area.',
    path: '/prices',
    image: '/assets/images/m-sand.webp',
  })

  const [tab, setTab] = useState(priceTabs[0].id)
  const current = priceTabs.find((t) => t.id === tab)
  const onKey = (e) => {
    const i = priceTabs.findIndex((t) => t.id === tab)
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = priceTabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + priceTabs.length) % priceTabs.length]
      setTab(n.id)
      document.getElementById(`tab-${n.id}`)?.focus()
    }
  }

  return (
    <>
      <PageHero variant="cube" image="m-sand.webp" eyebrow="Prices" title="Today's rates, on request" sub="Material rates change daily. Pick an item or use the estimator below and we'll send you the current rate for your area." />
      <section className="relative isolate overflow-hidden bg-jl-black pb-24">
        <Backdrop />
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-12"><LoadEstimator /></div>

          <div role="tablist" aria-label="Material categories" onKeyDown={onKey} className="flex gap-2 overflow-x-auto border-b border-jl-primary/20 px-1 pb-2">
            {priceTabs.map((t) => (
              <button key={t.id} id={`tab-${t.id}`} role="tab" aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)}
                className="key3d relative mb-2 mt-1 whitespace-nowrap px-4 py-2.5 text-xs font-bold uppercase tracking-wider">
                {t.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              id={`panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab}`}
              initial={{ opacity: 0, rotateX: -20, y: 16 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={{ opacity: 0, rotateX: 16, y: -12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 1000 }}
              className="mt-6 grid gap-3"
            >
              {current.items.map((it, i) => (
                <motion.div
                  key={it.name}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card-cine flex flex-col justify-between gap-4 rounded-xl border border-jl-primary/20 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="font-display text-lg uppercase text-jl-ivory">{it.name}</h2>
                    <p className="text-xs uppercase tracking-wider text-[#8A6418]">{it.unit}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-display text-xl text-jl-yellow">{it.rate ? `₹${it.rate}` : "Request Today's Rate"}</span>
                    <Btn small href={waLink(`Hello JL Sand Suppliers, please share today's rate for ${it.name} (${it.unit}). My delivery area: `)} variant="wa" icon={MessageCircle}>WhatsApp</Btn>
                    <Btn small href={telLink} variant="ghost" icon={Phone}>Call</Btn>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          <Reveal variant="unfold" className="mt-10 grid gap-6 rounded-2xl border border-jl-yellow/30 bg-jl-yellow/5 p-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <h2 className="flex items-center gap-2 font-display uppercase text-jl-ivory"><Info size={18} className="text-jl-yellow" />Why rates vary</h2>
              <p className="mt-2 text-sm text-jl-ivory/75">Construction material rates may vary based on:</p>
              <ul className="mt-3 flex flex-wrap gap-2">{rateFactors.map((r) => <li key={r} className="rounded-lg bg-jl-primary/10 px-3 py-1.5 text-xs text-[#7A5A14]">{r}</li>)}</ul>
            </div>
            <div className="flex flex-col justify-center gap-2">
              <Btn href={waLink("Hello JL Sand Suppliers, I need a bulk quotation.\nProject location: \nMaterials: \nApprox. loads: \nSchedule: ")} variant="yellow">Bulk Quotation</Btn>
              <Btn to="/contact" variant="ghost">Detailed Quote Form</Btn>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

/* ───────────── Services ───────────── */
const servicePhotos = [
  'services/01-residential-construction.webp',
  'services/02-commercial-construction.webp',
  'services/03-apartment-project.webp',
  'services/04-bulk-sand-transportation.webp',
  'services/05-builder-contractor-supply.webp',
  'services/06-road-construction.webp',
  'services/07-foundation-rcc.webp',
  'services/08-construction-site-delivery.webp',
]

function ServicePhoto({ index, className = '', sizes = '(min-width: 1024px) 420px, (min-width: 640px) 50vw, 85vw' }) {
  const photo = servicePhotos[index]
  return (
    <div className={`service-photo relative overflow-hidden ${className}`}>
      {photo ? <img {...imgProps(photo, sizes)} alt={services[index].title} width="640" height="427" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <div className="service-placeholder absolute inset-0 flex items-start justify-center pt-8 text-xs uppercase tracking-widest text-white/60">Material supply for your project</div>}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
    </div>
  )
}

export function Services() {
  useSEO({
    title: 'Construction Material Services',
    description: 'Residential, commercial, apartment and road construction material supply with scheduled bulk sand lorry transport across Hyderabad.',
    path: '/services',
    image: '/assets/images/services/02-commercial-construction.webp',
  })

  const track = useRef()
  useEffect(() => {
    const el = track.current
    if (!el) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        for (const card of el.children) {
          const c = card.getBoundingClientRect()
          const d = Math.max(-1, Math.min(1, (c.left + c.width / 2 - r.left - r.width / 2) / (r.width * 0.5)))
          card.style.setProperty('--cover-angle', `${-d * 20}deg`)
          card.style.setProperty('--cover-scale', `${1 - Math.abs(d) * 0.1}`)
        }
      })
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { cancelAnimationFrame(frame); el.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])
  const scroll = (d) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <>
      <PageHero variant="split" image="services/02-commercial-construction.webp" eyebrow="Services" title="Supply for every kind of project" sub="From a single house to a multi-tower apartment project — material supply and transport scheduled around your site." />
      <section className="bg-jl-black pb-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-4 flex items-center justify-between">
            <Eyebrow>Swipe through our services</Eyebrow>
            <div className="flex gap-2">
              <button onClick={() => scroll(-1)} type="button" className="key3d h-11 w-11" aria-label="Previous services">←</button>
              <button onClick={() => scroll(1)} type="button" className="key3d h-11 w-11" aria-label="Next services">→</button>
            </div>
          </div>
          <div ref={track} className="coverflow-track no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4" tabIndex={0} aria-label="Services carousel">
            {services.map((s, i) => (
              <motion.article key={s.title} initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.06 }} className="service-card group relative w-[82%] shrink-0 snap-start overflow-hidden rounded-xl border border-jl-primary/20 sm:w-[46%] lg:w-[31%]">
                <ServicePhoto index={i} className="h-72" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="font-display text-4xl text-jl-yellow/85">0{i + 1}</span>
                  <h2 className="font-display text-xl uppercase text-white">{s.title}</h2>
                  <p className="mt-1 text-sm text-white/80">{s.text}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-gradient-to-b from-[#FBF7EF] to-white py-20">
        <div className="mx-auto max-w-7xl space-y-16 px-5">
          {services.map((s, i) => (
            <div key={s.title} className={`grid items-center gap-8 md:grid-cols-2 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
              <MaskReveal from={i % 2 ? 'right' : 'left'} className="group overflow-hidden rounded-2xl shadow-lg">
                <Tilt className="rounded-2xl" tilt={4}>
                  <ServicePhoto index={i} className="h-64 sm:h-72" sizes="(min-width: 768px) 600px, 100vw" />
                </Tilt>
              </MaskReveal>
              <Reveal variant={i % 2 ? 'swingL' : 'swingR'}>
                <Eyebrow>Service 0{i + 1}</Eyebrow>
                <h2 className="font-display text-3xl uppercase text-jl-secondary">{s.title}</h2>
                <p className="mt-3 text-jl-secondary/75">{s.text}</p>
                <div className="mt-5"><Btn href={waLink(`Hello JL Sand Suppliers, I'm enquiring about ${s.title.toLowerCase()}.`)} variant="dark" icon={MessageCircle}>Enquire</Btn></div>
              </Reveal>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

/* ───────────── Delivery Areas ───────────── */
export function DeliveryAreas() {
  useSEO({
    title: 'Delivery Areas in Hyderabad',
    description: 'Sand and construction material lorry delivery across Kukatpally, Miyapur, Gachibowli, Madhapur, Kondapur, Bachupally, Secunderabad, Jubilee Hills and Cyberabad.',
    path: '/delivery-areas',
    image: '/assets/images/services/08-construction-site-delivery.webp',
  })

  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)
  const filtered = areas.filter((a) => a.toLowerCase().includes(q.trim().toLowerCase()))
  const target = sel || (q.trim() && !filtered.length ? q.trim() : filtered.length === 1 ? filtered[0] : null)
  const nodes = useMemo(() => areas.map((a, i) => {
    const ang = (i / areas.length) * Math.PI * 2
    const r = 120 + (i % 3) * 38
    return { a, x: 300 + Math.cos(ang) * r * 1.35, y: 230 + Math.sin(ang) * r * 0.9 }
  }), [])

  return (
    <>
      <PageHero variant="curtain" image="services/08-construction-site-delivery.webp" eyebrow="Delivery areas" title="Delivering across Hyderabad" sub="We serve Hyderabad, Secunderabad and Cyberabad. Search your area and send an availability enquiry — every delivery is confirmed individually." />
      <section className="relative isolate overflow-hidden bg-jl-black pb-24">
        <Backdrop />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2">
          <div>
            <label className="relative block">
              <span className="sr-only">Search your area</span>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-jl-ivory/50" size={18} />
              <input value={q} onChange={(e) => { setQ(e.target.value); setSel(null) }} placeholder="Search your area (e.g. Kondapur)" className="w-full rounded-lg border border-white/15 bg-jl-primary/10 py-3.5 pl-10 pr-4 text-jl-ivory placeholder:text-jl-ivory/40 focus:border-jl-yellow focus:outline-none" />
            </label>
            <motion.ul layout className="mt-5 flex flex-wrap gap-x-2 gap-y-3" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                {filtered.map((a, i) => (
                  <motion.li key={a} layout initial={{ opacity: 0, y: 14, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }} transition={{ duration: 0.35, delay: q ? 0 : Math.min(i, 12) * 0.035, ease: [0.22, 1, 0.36, 1] }}>
                    <button onClick={() => setSel(a)} aria-pressed={sel === a} type="button" className="key3d area-chip flex items-center gap-1.5 px-3 py-2 text-sm"><MapPin size={14} className="area-pin" aria-hidden />{a}</button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
            {!filtered.length && <p className="mt-4 text-sm text-jl-ivory/70">“{q}” isn't in our listed areas yet — we may still deliver there. Ask us below.</p>}
            <div className="mt-8 rounded-xl border border-jl-primary/20 bg-white p-5">
              <p className="text-sm text-jl-ivory/85">{target ? <>Check delivery availability for <strong className="text-jl-yellow">{target}</strong>:</> : 'Select or search an area to check delivery availability.'}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Btn href={waLink(`Hello JL Sand Suppliers, do you deliver to ${target || '[my area]'}?\nMaterial: \nQuantity: `)} variant="wa" icon={MessageCircle}>Ask on WhatsApp</Btn>
                <Btn href={telLink} variant="ghost" icon={Phone}>Call</Btn>
              </div>
              <p className="mt-3 text-xs text-jl-ivory/45">Listing an area does not guarantee availability on a given day.</p>
            </div>
          </div>
          <Tilt className="rounded-2xl">
            <Reveal variant="depth" className="relative overflow-hidden rounded-2xl border border-jl-primary/20 bg-[#292217]">
              <svg viewBox="0 0 600 460" className="h-full w-full" role="img" aria-label="Stylised illustration of delivery routes from the depot to Hyderabad areas (not to scale)">
                <defs><pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#ffffff10" /></pattern></defs>
                <rect width="600" height="460" fill="url(#grid)" />
                <path d="M40 300 C 160 200, 260 360, 360 240 S 540 160, 580 220" stroke="#554630" strokeWidth="14" fill="none" opacity="0.6" />
                <ellipse cx="300" cy="230" rx="250" ry="175" fill="none" stroke="#ffffff18" strokeDasharray="4 6" />
                {nodes.map((n, i) => {
                  const on = !target || n.a === target || filtered.includes(n.a)
                  return (
                    <g key={n.a} opacity={on ? 1 : 0.25} style={{ cursor: 'pointer' }} onClick={() => setSel(n.a)}>
                      <path d={`M300 230 Q ${(300 + n.x) / 2 + (i % 2 ? 40 : -40)} ${(230 + n.y) / 2 - 30} ${n.x} ${n.y}`} className="route" stroke={n.a === target ? '#C99524' : '#C9952466'} strokeWidth={n.a === target ? 3 : 1.5} fill="none" style={{ animationDelay: `${i * 0.15}s` }} />
                      <circle cx={n.x} cy={n.y} r={n.a === target ? 7 : 4.5} fill={n.a === target ? '#C99524' : '#D8BE96'} />
                      <text x={n.x} y={n.y - 10} textAnchor="middle" fontSize="11" fill="#F5F2EA" opacity="0.9">{n.a}</text>
                    </g>
                  )
                })}
                <circle cx="300" cy="230" r="12" fill="#C99524" /><circle cx="300" cy="230" r="22" fill="none" stroke="#C99524" className="ping" />
                <text x="300" y="262" textAnchor="middle" fontSize="11" fill="#C99524" fontWeight="bold">JL DEPOT</text>
              </svg>
              <p className="absolute bottom-2 left-3 text-[10px] text-jl-ivory/45">Stylised illustration — tap a hub to check availability.</p>
            </Reveal>
          </Tilt>
        </div>
      </section>
    </>
  )
}

/* ───────────── About ───────────── */
export function About() {
  useSEO({
    title: 'About JL Sand Suppliers',
    description: 'Serving Hyderabad, Secunderabad and Cyberabad since 2009 with quarry-direct river sand, M sand, aggregates, bricks and reliable tipper lorry transport.',
    path: '/about',
    image: '/assets/images/hero-loading.webp',
  })

  const blocks = [
    ['Company introduction', `${business.name} is a Hyderabad-based construction material supply and transportation business, supplying sand, aggregates, bricks and fill materials to homeowners, contractors and builders.`],
    ['Material sourcing', 'Materials are sourced from quarries and suppliers serving the Hyderabad region, with grade and size selected to match each enquiry.'],
    ['Transportation process', 'Every order follows the same path — material selection, loading, transportation, site delivery and unloading — with vehicle size chosen for the quantity and site access.'],
    ['Quality-focused supply', 'We focus on supplying the right material for the job, and confirm grade, quantity and rate with every customer before dispatch.'],
    ['Residential & commercial needs', 'Single-load deliveries for independent houses through to scheduled multi-load supply for apartments and commercial projects.'],
  ]

  return (
    <>
      <PageHero variant="tilt" image="hero-loading.webp" eyebrow="About us" title={`Supplying Hyderabad since ${business.since}`} sub="Construction materials and lorry transport — delivered with clear communication from enquiry to unloading." />
      <section className="relative isolate overflow-hidden bg-jl-black pb-20">
        <Backdrop />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2">
          <Tilt className="rounded-2xl" tilt={6}>
            <MaskReveal from="diagonal" className="about-photo group relative overflow-hidden rounded-2xl border border-jl-yellow/25">
              <AboutPhoto />
            </MaskReveal>
          </Tilt>
          <div className="space-y-6">
            {blocks.map(([t, d], i) => (
              <Reveal key={t} variant="skew" delay={i * 0.08} className="border-l-2 border-jl-yellow/60 pl-5">
                <h2 className="font-display text-lg uppercase text-jl-ivory">{t}</h2>
                <p className="mt-1 text-jl-ivory/75">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-gradient-to-b from-[#FBF7EF] to-white py-20">
        <div className="mx-auto max-w-7xl px-5">
          <Heading eyebrow="Timeline" title="Our journey" />
          <Timeline>
            {[[business.since, 'JL Sand Suppliers begins supplying construction materials in Hyderabad.'], ['Growth', 'Product range expands to river sand, M sand, aggregates, red bricks, kankara and crusher dust.'], ['Today', 'Serving homeowners, contractors and builders across Hyderabad, Secunderabad and Cyberabad.']].map(([y, t], i) => (
              <Reveal as="li" key={y} variant="flipY" delay={i * 0.12} className="relative mb-10 last:mb-0">
                <span className="absolute -left-[2.6rem] top-1 h-4 w-4 rounded-full border-4 border-white bg-jl-yellow" />
                <p className="font-display text-2xl text-jl-secondary">{y}</p>
                <p className="text-jl-secondary/75">{t}</p>
              </Reveal>
            ))}
          </Timeline>
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <Reveal variant="swingL" className="rounded-2xl border border-jl-primary/20 bg-white p-8 shadow-[0_18px_40px_-28px_rgba(120,90,20,0.55)]"><Eyebrow>Mission</Eyebrow><p className="text-lg text-jl-ivory/85">To make buying construction materials in Hyderabad simple — the right material, a clear rate and dependable delivery to site.</p></Reveal>
            <Reveal variant="swingR" delay={0.1} className="rounded-2xl bg-jl-yellow p-8"><Eyebrow>Vision</Eyebrow><p className="text-lg text-jl-secondary/85">To be the supplier Hyderabad's builders, contractors and homeowners call first for every load.</p></Reveal>
          </div>
        </div>
      </section>
      <Stats only={['since', 'materials', 'services', 'areas']} eyebrow="Company facts" title="What we supply today" />
    </>
  )
}

/* Company photograph with mouse-driven depth: photo and caption move at different speeds. */
function AboutPhoto() {
  const ref = useRef(null)
  useDepth(ref)
  return (
    <div ref={ref} className="depth-photo relative h-[28rem]">
      <img {...imgProps('river-sand.webp', '(min-width: 1024px) 620px, 100vw')} alt="River sand supplied by JL Sand Suppliers" width="1280" height="853" loading="lazy" decoding="async" className="depth-photo__img absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-black/10" />
      <div className="depth-photo__copy absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="font-display text-8xl text-jl-yellow drop-shadow-lg sm:text-9xl">{business.since}</p>
          <p className="font-display uppercase tracking-[0.3em] text-white">Established</p>
        </div>
      </div>
    </div>
  )
}

/* Timeline whose line draws itself as you scroll. */
function Timeline({ children }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] })
  return (
    <ol ref={ref} className="relative pl-8">
      <span className="absolute bottom-0 left-0 top-0 w-[2px] bg-jl-black/15" aria-hidden="true" />
      <motion.span className="absolute bottom-0 left-0 top-0 w-[2px] origin-top bg-jl-yellow" style={{ scaleY: reduced ? 1 : scrollYProgress }} aria-hidden="true" />
      {children}
    </ol>
  )
}

/* ───────────── Reviews & FAQ ───────────── */
export function ReviewsFaq() {
  const faqSchema = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }), [])

  useSEO({
    title: 'Reviews & FAQ',
    description: 'Frequently asked questions about river sand rates, M sand vs river sand, 10-wheel & 14-wheel lorry sizes, and same-day delivery in Hyderabad.',
    path: '/reviews-faq',
    image: '/assets/images/services/01-residential-construction.webp',
    jsonLd: faqSchema,
  })

  const [open, setOpen] = useState(0)

  return (
    <>
      <PageHero variant="door" image="services/01-residential-construction.webp" eyebrow="Reviews & FAQ" title="Answers before you order" />
      <CustomerReviews />
      <section className="concrete-bg relative overflow-hidden py-20">
        <div className="mx-auto max-w-4xl px-5">
          <Heading eyebrow="FAQ" title="Frequently asked questions" />
          <ol className="space-y-4">
            {faqs.map((f, i) => (
              <Reveal as="li" key={f.q} variant="drop" delay={Math.min(i, 4) * 0.05}>
                <FaqItem f={f} i={i} isOpen={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

function FaqItem({ f, i, isOpen, onToggle }) {
  const ref = useRef()
  usePointerFx(ref, { tilt: 1.5 })
  const reduced = useReducedMotion()
  return (
    <div ref={ref} className={`faq-card ${isOpen ? 'is-open' : ''}`}>
      <h3>
        <button id={`faq-btn-${i}`} type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={onToggle}
          className="flex w-full items-center gap-4 rounded-[14px] py-4 pl-6 pr-4 text-left font-bold text-jl-black focus:outline-none focus-visible:ring-2 focus-visible:ring-jl-yellow sm:py-5">
          <span className="faq-num grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-jl-black/[.06] text-xs font-extrabold text-jl-char" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
          <span className="flex-1">{f.q}</span>
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-300 ${isOpen ? 'bg-jl-yellow text-jl-black' : 'bg-jl-black/[.06] text-jl-char'}`} aria-hidden><span className="pm" /></span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`faq-${i}`}
            role="region"
            aria-labelledby={`faq-btn-${i}`}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? { height: 0, opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.3, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.2 } }}
            className="overflow-hidden"
          >
            <div className="faq-panel mx-4 mb-4 rounded-xl bg-[#f1ece1] px-5 pb-5 pt-4 text-jl-char/85 sm:ml-[4.25rem]">
              <p>{f.a || 'The best answer depends on your project. Send us your details and we will advise you directly.'}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Btn small href={waLink(`Hello JL Sand Suppliers, question: ${f.q}`)} variant="wa" icon={MessageCircle}>Ask on WhatsApp</Btn>
                <Btn small href={telLink} variant="dark" icon={Phone}>Call</Btn>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────────── Contact & Quote ───────────── */
function Field({ id, label, req, err, children }) {
  return (
    <div>
      <label htmlFor={`f-${id}`} className="text-xs font-bold uppercase tracking-wider text-jl-ivory/80">{label}{req && <span className="text-jl-yellow"> *</span>}</label>
      {children}
      {err[id] && <p id={`e-${id}`} className="mt-1 flex items-center gap-1 text-xs text-red-400"><AlertCircle size={12} />{err[id]}</p>}
    </div>
  )
}
const empty = { name: '', phone: '', area: '', material: '', grade: '', quantity: '', lorry: '', date: '', notes: '' }

export function Contact() {
  useSEO({
    title: 'Get a Quote or Book a Lorry',
    description: 'Request today’s construction material rate or book a 10-wheel / 14-wheel sand lorry across Hyderabad. Call +91 76749 34373 or WhatsApp.',
    path: '/contact',
    image: '/assets/images/hero-unloading.webp',
  })

  const [f, setF] = useState(empty)
  const [err, setErr] = useState({})
  const [preview, setPreview] = useState(null)
  const set = (k) => (e) => {
    const value = e.target.value
    setF((s) => ({ ...s, [k]: value }))
    setErr((old) => ({ ...old, [k]: undefined }))
    setPreview(null)
  }
  const grades = products.find((p) => p.name === f.material)?.grades || []
  const submit = (e) => {
    e.preventDefault()
    const v = validateQuote(f)
    setErr(v)
    if (Object.keys(v).length) { document.getElementById(`f-${Object.keys(v)[0]}`)?.focus(); return }
    setPreview(quoteMessage(f))
  }
  const field = 'mt-1.5 w-full rounded-lg border border-white/15 bg-jl-primary/10 px-3.5 py-3 text-jl-ivory placeholder:text-jl-ivory/35 focus:border-jl-yellow focus:outline-none'
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' })

  return (
    <>
      <PageHero variant="flip" image="hero-unloading.webp" eyebrow="Contact & quote" title="Request a quote or book a lorry" sub="Fill in your requirement — we'll prepare a WhatsApp message for you to send. Your booking is confirmed only after we reply." />
      <section className="relative isolate overflow-hidden bg-jl-black pb-24">
        <Backdrop />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-5">
          <motion.form
            noValidate
            onSubmit={submit}
            initial={{ opacity: 0, y: 40, rotateX: 10 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1400, transformOrigin: '50% 0%' }}
            className="quote-form grid gap-5 rounded-2xl border border-jl-primary/20 bg-white p-6 sm:grid-cols-2 sm:p-8 lg:col-span-3"
            aria-label="Quote request form"
          >
            <Field err={err} id="name" label="Customer name" req><input id="f-name" required className={field} value={f.name} onChange={set('name')} autoComplete="name" aria-invalid={!!err.name} aria-describedby={err.name ? 'e-name' : undefined} /></Field>
            <Field err={err} id="phone" label="Mobile number" req><input id="f-phone" required className={field} value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" aria-invalid={!!err.phone} aria-describedby={err.phone ? 'e-phone' : undefined} /></Field>
            <Field err={err} id="area" label="Delivery area" req><input id="f-area" required className={field} value={f.area} onChange={set('area')} list="area-list" placeholder="e.g. Miyapur" aria-invalid={!!err.area} aria-describedby={err.area ? 'e-area' : undefined} /><datalist id="area-list">{areas.map((a) => <option key={a} value={a} />)}</datalist></Field>
            <Field err={err} id="material" label="Material" req><select id="f-material" required aria-invalid={!!err.material} aria-describedby={err.material ? 'e-material' : undefined} className={field} value={f.material} onChange={(e) => {
              const material = e.target.value
              setF((s) => ({ ...s, material, grade: '' }))
              setErr((old) => ({ ...old, material: undefined, grade: undefined }))
              setPreview(null)
            }}><option value="">Select material</option>{materialOptions.map((m) => <option key={m}>{m}</option>)}</select></Field>
            <Field err={err} id="grade" label="Grade or size" req>{grades.length ? <select id="f-grade" required aria-invalid={!!err.grade} aria-describedby={err.grade ? 'e-grade' : undefined} className={field} value={f.grade} onChange={set('grade')}><option value="">Select grade / size</option>{grades.map((g) => <option key={g}>{g}</option>)}</select> : <input id="f-grade" required aria-invalid={!!err.grade} aria-describedby={err.grade ? 'e-grade' : undefined} className={field} value={f.grade} onChange={set('grade')} placeholder="e.g. 20 mm, fine" />}</Field>
            <Field err={err} id="quantity" label="Estimated quantity" req><input id="f-quantity" required aria-invalid={!!err.quantity} aria-describedby={err.quantity ? 'e-quantity' : undefined} className={field} value={f.quantity} onChange={set('quantity')} placeholder="e.g. 2 loads / 5,000 bricks" /></Field>
            <Field err={err} id="lorry" label="Lorry type" req><select id="f-lorry" required aria-invalid={!!err.lorry} aria-describedby={err.lorry ? 'e-lorry' : undefined} className={field} value={f.lorry} onChange={set('lorry')}><option value="">Select lorry</option>{lorryOptions.map((m) => <option key={m}>{m}</option>)}</select></Field>
            <Field err={err} id="date" label="Preferred delivery date" req><input id="f-date" required aria-invalid={!!err.date} aria-describedby={err.date ? 'e-date' : undefined} type="date" min={today} className={`${field} [color-scheme:dark]`} value={f.date} onChange={set('date')} /></Field>
            <div className="sm:col-span-2"><Field err={err} id="notes" label="Additional requirements (Optional)"><textarea id="f-notes" aria-invalid={!!err.notes} aria-describedby={err.notes ? 'e-notes' : undefined} rows={4} className={field} value={f.notes} onChange={set('notes')} placeholder="Site access, unloading point, timing…" /></Field></div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <Btn type="submit" variant="wa" icon={Send} magnetic>Prepare WhatsApp Message</Btn>
              <span className="text-xs text-jl-ivory/55">Nothing is sent until you press Send in WhatsApp. We don't store your details on this website.</span>
            </div>
          </motion.form>

          <div className="space-y-5 lg:col-span-2">
            <AnimatePresence>
              {preview && (
                <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="rounded-2xl border border-jl-wa/40 bg-jl-wa/10 p-5" role="status">
                  <h2 className="font-display uppercase text-jl-ivory">Review your message</h2>
                  <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-black/40 p-4 font-sans text-sm text-jl-ivory/85">{preview}</pre>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Btn href={waLink(preview)} variant="wa" icon={MessageCircle}>Open WhatsApp to Send</Btn>
                    <Btn onClick={() => setPreview(null)} variant="ghost">Edit</Btn>
                  </div>
                  <p className="mt-3 text-xs text-jl-ivory/55">This is a request, not a confirmed booking. We will reply to confirm rate, vehicle and timing.</p>
                </motion.div>
              )}
            </AnimatePresence>
            <Reveal variant="coin" delay={0.15}>
              <Tilt className="rounded-2xl" tilt={6}>
                <div className="contact-card card-cine rounded-2xl bg-jl-yellow p-6">
                  <h2 className="font-display text-2xl uppercase text-jl-black">Prefer to talk?</h2>
                  <p className="mt-1 flex items-center gap-2 text-jl-black/75"><Clock size={15} aria-hidden />{business.hours}</p>
                  <a href={telLink} className="btn-call mt-4 flex items-center gap-2 font-display text-2xl text-jl-black hover:underline"><Phone className="btn-icon" aria-hidden />{business.phoneDisplay}</a>
                </div>
              </Tilt>
            </Reveal>
            <Reveal variant="flipX" delay={0.22}>
              <Tilt className="rounded-2xl" tilt={6}>
                <a href={waLink('Hello JL Sand Suppliers, I would like a quote.')} target="_blank" rel="noopener noreferrer" className="contact-card card-cine flex items-center gap-4 rounded-2xl border border-jl-wa/40 bg-jl-wa/10 p-6 text-jl-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-jl-yellow">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#25B860] text-white"><MessageCircle aria-hidden /></span>
                  <span><span className="block font-display uppercase text-jl-secondary">Chat on WhatsApp</span><span className="text-sm text-jl-ivory/70">Send your area, material and quantity</span></span>
                </a>
              </Tilt>
            </Reveal>
            <Reveal variant="flipX" delay={0.29}>
              <Tilt className="rounded-2xl" tilt={6}>
                <div className="contact-card card-cine rounded-2xl border border-jl-primary/20 bg-white/60 p-6 text-sm text-jl-ivory/75">
                  <p className="flex items-center gap-2 font-semibold text-jl-secondary"><MapPin size={16} className="text-jl-yellow" aria-hidden />{business.city}, {business.region}</p>
                  <a href={`mailto:${business.email}`} className="mt-3 flex items-center gap-2 break-all hover:text-jl-yellow"><Mail size={16} className="shrink-0 text-jl-yellow" aria-hidden />{business.email}</a>
                  <a href="https://www.google.com/maps/search/?api=1&query=JL+Sand+Suppliers+Hyderabad" target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-2 hover:text-jl-yellow"><ExternalLink size={16} className="shrink-0 text-jl-yellow" aria-hidden />Find us on Google Maps</a>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}

export function NotFound() {
  useSEO({ title: 'Page Not Found', description: 'The requested page could not be found on JL Sand Suppliers.', path: '/404', noindex: true })
  return <PageHero variant="zoom" image="hero-quarry.webp" eyebrow="404" title="This road is closed" sub="The page you're looking for doesn't exist."><Btn to="/">Back to home</Btn></PageHero>
}
