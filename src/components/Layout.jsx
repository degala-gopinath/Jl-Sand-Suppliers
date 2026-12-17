import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Btn } from './ui'
import { Menu, X, Phone, MessageCircle, FileText, MapPin, Clock, Mail, ArrowRight, ExternalLink, ArrowUp } from 'lucide-react'
import { business, nav, telLink, products } from '../config/site'
import { waLink } from '../lib/whatsapp'
import { imgSmall } from '../lib/img'
import { scrollToTop } from '../lib/smooth'

function Logo() {
  return (
    <Link to="/" className="logo-link flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-jl-yellow" aria-label="JL Sand Suppliers home">
      <img src="/assets/images/jl-logo-mark.webp" alt="" width="192" height="166" className="logo-mark h-11 w-auto object-contain sm:h-12" />
      <span className="leading-tight">
        <span className="block font-display text-sm uppercase tracking-wide text-jl-ivory">JL Sand Suppliers</span>
        <span className="block text-[10px] uppercase tracking-[0.2em] text-[#8A6418]">Hyderabad · Construction Supplies</span>
      </span>
    </Link>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 ${solid || open ? 'header-scrolled' : 'bg-gradient-to-b from-white/85 to-transparent'}`}>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-jl-yellow focus:px-3 focus:py-2 focus:text-jl-black">Skip to content</a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20">
        <Logo />
        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end={n.to === '/'}
                  className={({ isActive }) => `nav-item relative block rounded-md px-2 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors hover:text-jl-yellow focus:outline-none focus-visible:ring-2 focus-visible:ring-jl-yellow ${isActive ? 'is-active text-jl-yellow' : 'text-jl-ivory/85'}`}
                >
                  {({ isActive }) => (
                    <>
                      {n.label}
                      {isActive && <motion.span layoutId="nav-active" className="nav-active" transition={{ type: 'spring', stiffness: 420, damping: 34 }} aria-hidden="true" />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={telLink} className="btn-call hidden items-center gap-2 rounded-lg bg-jl-yellow px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-jl-black shadow-[0_6px_20px_-6px_rgba(229,190,101,0.6)] transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:flex">
            <Phone size={14} className="btn-icon" aria-hidden />{business.phoneDisplay}
          </a>
          <button className="grid h-11 w-11 place-items-center text-jl-ivory xl:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-nav" aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0, transition: { duration: 0.22 } }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }} className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-white/10 bg-jl-black/95 backdrop-blur-md xl:hidden">
            <ul className="mx-auto grid max-w-7xl gap-1 px-5 py-4 sm:grid-cols-2">
              {nav.map((n, i) => (
                <motion.li key={n.to} initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.025 }}>
                  <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => `block border-l-2 px-3 py-3 font-display text-lg uppercase ${isActive ? 'border-jl-yellow text-jl-yellow' : 'border-transparent text-jl-ivory'}`}>{n.label}</NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

/* Appears after scrolling down; toggled through a class (no re-render on every scroll event). */
function BackToTop() {
  const ref = useRef(null)
  useEffect(() => {
    let on = false, raf = 0
    const f = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const next = window.scrollY > 700
        if (next !== on) { on = next; ref.current?.classList.toggle('is-on', on); ref.current && (ref.current.tabIndex = on ? 0 : -1) }
      })
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', f) }
  }, [])
  return (
    <button ref={ref} type="button" tabIndex={-1} onClick={() => { scrollToTop(true); document.getElementById('main')?.focus({ preventScroll: true }) }} className="to-top btn3d btn3d--dark btn3d--round fixed bottom-4 left-4 z-40 grid h-12 w-12 place-items-center" aria-label="Back to top">
      <span className="sweep-x" aria-hidden /><span className="btn-label"><ArrowUp size={18} aria-hidden /></span>
    </button>
  )
}

export function FloatingActions() {
  const fab = 'btn3d btn3d--round group inline-flex items-center font-bold uppercase tracking-wider focus:outline-none'
  return (
    <>
    <BackToTop />
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3" role="group" aria-label="Quick contact">
      <Link to="/contact" className={`${fab} btn3d--ivory btn3d--sm px-4 py-2.5 text-xs`}>
        <span className="sweep-x" aria-hidden /><span className="btn-label"><FileText size={16} className="btn-icon" aria-hidden />Get Quote</span>
      </Link>
      <a href={telLink} className={`${fab} btn3d--sm btn-call px-4 py-2.5 text-xs`} aria-label="Call now">
        <span className="sweep-x" aria-hidden /><span className="btn-label"><Phone size={16} className="btn-icon" aria-hidden /><span className="hidden sm:inline">Call Now</span></span>
      </a>
      <a href={waLink('Hello JL Sand Suppliers, I would like a quote.')} target="_blank" rel="noopener noreferrer" className={`${fab} btn3d--wa fab-wa h-14 justify-center px-4 text-xs text-white`} style={{ '--ink': '#fff' }} aria-label="Chat on WhatsApp">
        <span className="sweep-x" aria-hidden />
        <span className="btn-label gap-0">
          <MessageCircle size={26} className="btn-icon" aria-hidden />
          <span className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 ease-out group-hover:ml-2 group-hover:max-w-[7rem] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-[7rem] group-focus-visible:opacity-100 sm:inline">WhatsApp</span>
        </span>
      </a>
    </div>
    </>
  )
}

function FLink({ to, href, children, external }) {
  const inner = <>{children}<span className="f-arrow" aria-hidden><ArrowRight size={12} /></span></>
  if (to) return <Link className="f-link" to={to}>{inner}</Link>
  return <a className="f-link" href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a>
}

function FCol({ i, reduced, children }) {
  const col = { hidden: { opacity: 0, y: reduced ? 0 : 20 }, show: { opacity: 1, y: 0, transition: { delay: reduced ? 0 : 0.06 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] } } }
  return <motion.div variants={col} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }}>{children}</motion.div>
}

export function Footer() {
  const root = useRef(), rule = useRef()
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = rule.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in-view'); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <footer ref={root} className="footer-3d relative isolate overflow-hidden border-t border-jl-primary/25 text-jl-secondary/75">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <img src={imgSmall('hero-unloading.webp')} alt="" width="640" height="427" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center opacity-[0.06] mix-blend-multiply grayscale" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFFDF8] via-[#FFFDF8]/90 to-[#F3EADA]" />
        <div className="absolute inset-x-0 bottom-6 select-none whitespace-nowrap text-center font-display uppercase leading-none text-jl-primary/[0.07]" style={{ fontSize: 'clamp(3.5rem, 11.5vw, 11rem)' }}>JL Sand Suppliers</div>
      </div>

      {/* quotation CTA band */}
      <div className="relative border-b border-[#A87817]/40 bg-[linear-gradient(135deg,#F4DFA4_0%,#E5BE65_40%,#C99524_100%)] shadow-[0_12px_30px_-16px_rgba(120,90,20,.6)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-8">
          <motion.div initial={{ opacity: 0, x: reduced ? 0 : -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="font-lux text-xs font-bold uppercase tracking-[0.25em] text-[#5E4410]">Your construction supply partner</p>
            <h2 className="mt-2 font-display text-2xl text-jl-secondary">Let’s build your next project.</h2>
          </motion.div>
          <Btn to="/contact" magnetic>Request a quote</Btn>
        </div>
      </div>
      <div ref={rule} className="footer-rule" aria-hidden />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-24 pt-14 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1.3fr]">
        <FCol reduced={reduced} i={0}>
          <motion.div initial={{ opacity: 0, scale: reduced ? 1 : 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <Logo />
          </motion.div>
          <p className="mt-4 text-sm">Construction material supply and sand lorry transportation for Hyderabad, Secunderabad and Cyberabad.</p>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-jl-yellow">Quality materials · Reliable supply</p>
        </FCol>
        <FCol reduced={reduced} i={1}>
          <h3 className="mb-4 flex items-center gap-2 font-display text-sm uppercase tracking-wider text-jl-ivory"><span className="h-[2px] w-5 bg-gradient-to-r from-[#E5BE65] to-[#A87817]" aria-hidden />Materials</h3>
          <ul className="space-y-2.5 text-sm">{products.map((p) => <li key={p.slug}><FLink to={`/products/${p.slug}`}>{p.name}</FLink></li>)}</ul>
        </FCol>
        <FCol reduced={reduced} i={2}>
          <h3 className="mb-4 flex items-center gap-2 font-display text-sm uppercase tracking-wider text-jl-ivory"><span className="h-[2px] w-5 bg-gradient-to-r from-[#E5BE65] to-[#A87817]" aria-hidden />Company</h3>
          <ul className="space-y-2.5 text-sm">{nav.map((n) => <li key={n.to}><FLink to={n.to}>{n.label}</FLink></li>)}</ul>
        </FCol>
        <FCol reduced={reduced} i={3}>
          <h3 className="mb-4 flex items-center gap-2 font-display text-sm uppercase tracking-wider text-jl-ivory"><span className="h-[2px] w-5 bg-gradient-to-r from-[#E5BE65] to-[#A87817]" aria-hidden />Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="f-row flex items-center gap-3"><span className="f-icon" aria-hidden><Phone size={14} /></span><FLink href={telLink}>{business.phoneDisplay}</FLink></li>
            <li className="f-row flex items-center gap-3"><span className="f-icon" aria-hidden><MessageCircle size={14} /></span><FLink href={waLink()} external>WhatsApp</FLink></li>
            <li className="f-row flex items-center gap-3"><span className="f-icon" aria-hidden><Mail size={14} /></span><span className="min-w-0 break-all"><FLink href={`mailto:${business.email}`}>{business.email}</FLink></span></li>
            <li className="f-row flex items-center gap-3"><span className="f-icon" aria-hidden><MapPin size={14} /></span>{business.city}, {business.region}</li>
            <li className="f-row flex items-center gap-3"><span className="f-icon" aria-hidden><ExternalLink size={14} /></span><FLink href="https://www.google.com/maps/search/?api=1&query=JL+Sand+Suppliers+Hyderabad" external>Find us on Google Maps</FLink></li>
            <li className="f-row flex items-center gap-3"><span className="f-icon" aria-hidden><Clock size={14} /></span>{business.hours}</li>
          </ul>
        </FCol>
      </div>
      <div className="relative border-t border-white/10 bg-jl-primary/10 px-5 pb-36 pt-6 text-center text-xs text-jl-secondary/60 sm:pb-6 sm:pr-40">
        © {new Date().getFullYear()} {business.name}, {business.city}. All rights reserved. Rates are confirmed by phone or WhatsApp. Reference visuals are illustrative.
      </div>
    </footer>
  )
}
