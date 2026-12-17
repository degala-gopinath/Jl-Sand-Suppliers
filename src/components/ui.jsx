import { useEffect, useMemo, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Phone, MessageCircle, FileText, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { telLink, products } from '../config/site'
import { waLink } from '../lib/whatsapp'
import { materialDataURL } from '../lib/textures'
import { FlipText, useIntroReady } from './Cinematic'
import { Truck } from './Truck'
import { imgProps, imgUrl } from '../lib/img'
import { useDepth } from '../lib/pointer'
import Backdrop from './Backdrop'

const REVEAL = {
  rise:   { opacity: 0, y: 36, rotateX: 12, scale: 0.97 },
  flipY:  { opacity: 0, rotateY: -28, x: -20 },
  flipX:  { opacity: 0, rotateX: -28, y: 20 },
  swingL: { opacity: 0, rotateY: 18, x: -36 },
  swingR: { opacity: 0, rotateY: -18, x: 36 },
  depth:  { opacity: 0, scale: 0.9, y: 20 },
  skew:   { opacity: 0, x: -36 },
  spin:   { opacity: 0, rotateY: 16, scale: 0.92 },
  coin:   { opacity: 0, rotateY: 45, scale: 0.93 },
  drop:   { opacity: 0, y: -28, rotateX: -18 },
  door:   { opacity: 0, rotateY: -26, x: -24 },
  unfold: { opacity: 0, rotateX: -24, y: -12 },
  drive:  { opacity: 0, x: 110 },
  fadeDown: { opacity: 0, y: -30 },
  scaleUp: { opacity: 0, scale: 0.82 },
}
const ORIGIN = { flipY: '0% 50%', flipX: '50% 0%', swingL: '0% 50%', swingR: '100% 50%', drop: '50% 0%', door: '0% 50%', unfold: '50% 0%' }

export function Reveal({ children, delay = 0, className = '', as = 'div', variant = 'rise', y }) {
  const C = motion[as]
  const reduced = useReducedMotion()
  const init = { ...(REVEAL[variant] || REVEAL.rise), ...(y != null && variant === 'rise' ? { y } : {}) }
  return (
    <C
      className={className}
      initial={reduced ? false : init}
      whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
      style={{ transformPerspective: 1200, transformOrigin: ORIGIN[variant] || '50% 50%' }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </C>
  )
}

export function Eyebrow({ children, dark }) {
  return (
    <p className={`mb-3 flex items-center gap-3 font-lux text-xs font-bold uppercase tracking-[0.28em] ${dark ? 'text-jl-accent' : 'text-[#A87817]'}`}>
      <span className="h-[2px] w-8 bg-jl-yellow" />{children}
    </p>
  )
}

export function Heading({ eyebrow, title, sub, dark = false, center = false }) {
  const words = title.split(' ')
  return (
    <div className={`mb-10 max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2 className={`font-display text-3xl uppercase leading-[1.06] sm:text-5xl ${dark ? 'text-jl-black' : 'text-jl-ivory'}`}>
        {words.map((w, i) => (
          <motion.span
            key={i}
            className="mr-[0.25em] inline-block"
            style={{ transformOrigin: '50% 100%', transformPerspective: 600 }}
            initial={{ opacity: 0, y: '0.4em', rotateX: -65 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
          </motion.span>
        ))}
      </h2>
      {sub && <p className={`mt-4 text-base sm:text-lg ${dark ? 'text-jl-char/80' : 'text-jl-ivory/75'}`}>{sub}</p>}
    </div>
  )
}

/* Fine-pointer, motion-OK devices only: GPU CSS-variable 3D tilt + specular glare + optional magnetic pull */
const fineMQ = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null
const calmMQ = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

export function usePointerFx(ref, { tilt = 5, magnet = 0, glare = false } = {}) {
  useEffect(() => {
    const el = ref.current
    if (!el || !fineMQ?.matches || calmMQ?.matches) return
    let raf = 0
    const move = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const nx = (e.clientX - r.left) / r.width
        const ny = (e.clientY - r.top) / r.height
        const x = nx - 0.5
        const y = ny - 0.5
        el.style.setProperty('--ry', `${(x * tilt * 2).toFixed(2)}deg`)
        el.style.setProperty('--rx', `${(-y * tilt * 2).toFixed(2)}deg`)
        if (glare) {
          el.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`)
          el.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`)
        }
        if (magnet) {
          el.style.setProperty('--mx', `${(x * magnet).toFixed(1)}px`)
          el.style.setProperty('--my', `${(y * magnet).toFixed(1)}px`)
        }
      })
    }
    const leave = () => {
      cancelAnimationFrame(raf)
      ;['--rx', '--ry', '--mx', '--my', '--gx', '--gy'].forEach((k) => el.style.removeProperty(k))
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [ref, tilt, magnet, glare])
}

export function Btn({ href, to, onClick, variant = 'yellow', children, icon: Icon, className = '', small, magnetic = false, arrow, type = 'button', ...rest }) {
  const ref = useRef()
  usePointerFx(ref, { tilt: 0, magnet: magnetic ? 6 : 0 })
  const v = { yellow: '', wa: 'btn3d--wa', ghost: 'btn3d--ghost', dark: 'btn3d--dark', ivory: 'btn3d--ivory' }[variant] ?? ''
  const showArrow = arrow ?? !!to
  const cls = `btn3d ${v} ${small ? 'btn3d--sm px-3.5 py-2 text-[11px]' : 'px-5 py-3 text-xs sm:text-sm'} group inline-flex items-center justify-center font-bold uppercase tracking-wider focus:outline-none ${className}`
  const inner = (
    <>
      <span className="sweep-x" aria-hidden />
      <span className="btn-label">
        {Icon && <Icon size={small ? 14 : 16} aria-hidden className="btn-icon" />}{children}
        {showArrow && <ArrowRight size={small ? 13 : 15} aria-hidden className="btn-arrow" />}
      </span>
    </>
  )
  if (to) return <Link ref={ref} to={to} onClick={onClick} className={cls} {...rest}>{inner}</Link>
  if (href) return <a ref={ref} href={href} onClick={onClick} className={cls} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>{inner}</a>
  return <button ref={ref} type={type} onClick={onClick} className={cls} {...rest}>{inner}</button>
}

export function EnquiryButtons({ item, small, rateLabel = "Request Today's Rate" }) {
  const msg = `Hello JL Sand Suppliers, please share today's rate for ${item}. My delivery area: `
  return (
    <div className="flex flex-wrap gap-2">
      <Btn href={waLink(msg)} variant="yellow" icon={FileText} small={small} aria-label={`${rateLabel} for ${item}`}>{rateLabel}</Btn>
      <Btn href={waLink(`Hello JL Sand Suppliers, I have an enquiry about ${item}.`)} variant="wa" icon={MessageCircle} small={small} aria-label={`WhatsApp enquiry about ${item}`}>WhatsApp</Btn>
      <Btn href={telLink} variant="ghost" icon={Phone} small={small} aria-label="Call JL Sand Suppliers">Call</Btn>
    </div>
  )
}

export function Swatch({ sw, className = '', label, seed = 7, sizes = '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw', eager = false }) {
  const product = products.find((p) => p.swatch === sw)
  const img = useMemo(() => product ? imgProps(`${product.slug}.webp`, sizes) : { src: materialDataURL(sw, 512, seed) }, [product, sw, seed, sizes])
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img {...img} width="640" height="427" alt={product ? product.name : label ? `${label} texture illustration` : ''} className="h-full w-full scale-100 object-cover transition-transform duration-700 ease-out group-hover:scale-110" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
      {!product && <span className="absolute bottom-2 right-2 rounded-sm bg-black/50 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-white/70">Illustrative texture</span>}
    </div>
  )
}

/* Lightweight GPU CSS-variable 3D tilt card with optional golden specular highlight */
export function Tilt({ children, className = '', tilt = 5 }) {
  const ref = useRef()
  usePointerFx(ref, { tilt, glare: true })
  return (
    <div ref={ref} className={`tilt-3d ${className}`}>
      {children}
      <span className="tilt-3d__glare" aria-hidden />
    </div>
  )
}

/* Page openings — GPU-friendly hero entrances and smooth scroll fade */
const SLICES = 6
const HERO_CONTENT = {
  flip:    { initial: { opacity: 0, y: 24 }, origin: '50% 50%' },
  blinds:  { initial: { opacity: 0, rotateY: -22, x: 40 }, origin: '100% 50%' },
  split:   { initial: { opacity: 0, scale: 0.92 }, origin: '50% 50%' },
  curtain: { initial: { opacity: 0, y: 40, rotateX: 16 }, origin: '50% 100%' },
  slide:   { initial: { opacity: 0, x: -48 }, origin: '0% 50%' },
  cube:    { initial: { opacity: 0, rotateX: -28, y: 28 }, origin: '50% 100%' },
  zoom:    { initial: { opacity: 0, scale: 1.12 }, origin: '50% 50%' },
  tilt:    { initial: { opacity: 0, rotateY: 16, x: -30 }, origin: '0% 50%' },
  door:    { initial: { opacity: 0, rotateY: 28 }, origin: '0% 50%' },
}

function HeroBg({ image, variant, ready }) {
  const src = imgUrl(image)
  const t = { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }
  const img = <img {...imgProps(image, '100vw')} alt="" className="ph-img" decoding="async" fetchpriority="high" />
  if (variant === 'blinds') return (
    <div className="ph-bg ph-blinds">
      {Array.from({ length: SLICES }, (_, i) => (
        <motion.div
          key={i}
          className="ph-slice"
          style={{ left: `${(i / SLICES) * 100}%`, width: `${100 / SLICES + 0.2}%`, transformOrigin: '0% 50%', transformPerspective: 1000 }}
          initial={{ rotateY: 45, opacity: 0 }}
          animate={ready ? { rotateY: 0, opacity: 1 } : undefined}
          transition={{ ...t, duration: 0.7, delay: 0.1 + i * 0.045 }}
        >
          <img {...imgProps(image, '100vw')} alt="" style={{ width: `${SLICES * 100}%`, left: `${-i * 100}%` }} />
        </motion.div>
      ))}
    </div>
  )
  if (variant === 'split') return (
    <div className="ph-bg">
      <motion.div className="ph-half ph-half--top" initial={{ y: '-40%', opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : undefined} transition={t}>{img}</motion.div>
      <motion.div className="ph-half ph-half--bot" initial={{ y: '40%', opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : undefined} transition={t}>{img}</motion.div>
    </div>
  )
  const anim = {
    flip: [{ scale: 1.15, opacity: 0 }, { scale: 1.03, opacity: 1 }],
    curtain: [{ scale: 1.12, opacity: 0 }, { scale: 1.03, opacity: 1 }],
    slide: [{ x: '12%', opacity: 0 }, { x: 0, opacity: 1 }],
    cube: [{ rotateX: 14, scale: 1.1, opacity: 0 }, { rotateX: 0, scale: 1.03, opacity: 1 }],
    zoom: [{ scale: 1.24, opacity: 0 }, { scale: 1.03, opacity: 1 }],
    tilt: [{ rotateY: -12, scale: 1.1, opacity: 0 }, { rotateY: 0, scale: 1.03, opacity: 1 }],
    door: [{ scale: 1.1, opacity: 0 }, { scale: 1.03, opacity: 1 }],
  }[variant] || [{ opacity: 0 }, { opacity: 1 }]
  return (
    <motion.div className="ph-bg" style={{ transformPerspective: 1200 }} initial={anim[0]} animate={ready ? anim[1] : undefined} transition={t}>
      <div className="ph-kb">{img}</div>
    </motion.div>
  )
}

export function PageHero({ eyebrow, title, sub, children, bg, image = 'hero-quarry.webp', variant = 'flip' }) {
  const ready = useIntroReady()
  const reduced = useReducedMotion()
  const c = HERO_CONTENT[variant] || HERO_CONTENT.flip
  const sec = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: sec, offset: ['start start', 'end start'] })
  const fade = useTransform(p, [0, 0.55, 0.95], [1, 0.9, 0])
  const contentY = useTransform(p, [0, 1], [0, 56])
  const bgY = useTransform(p, [0, 1], ['0%', '14%'])

  useDepth(sec) // writes --dx/--dy/--sx/--sy; CSS moves photo, glow and copy at different depths

  return (
    <section ref={sec} className={`page-hero page-hero--${variant} relative isolate overflow-hidden bg-jl-black pb-20 pt-36 sm:pt-44`}>
      {!reduced ? (
        <motion.div className="ph-depth will-change-transform" style={{ y: bgY }}>
          <HeroBg image={image} variant={variant} ready={ready} />
        </motion.div>
      ) : (
        <div className="ph-bg"><img {...imgProps(image, '100vw')} alt="" className="ph-img" fetchpriority="high" /></div>
      )}
      <div className="ph-shade" />
      <div className="ph-spot" aria-hidden="true" />
      {bg}
      <div className="sweep pointer-events-none absolute inset-0" />
      <div className="ph-copy relative mx-auto w-full max-w-7xl px-5">
        <motion.div style={reduced ? undefined : { opacity: fade, y: contentY }}>
          <motion.div
            initial={reduced ? false : c.initial}
            animate={ready ? { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0 } : undefined}
            style={{ transformOrigin: c.origin, transformPerspective: 1200 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="max-w-4xl font-display text-4xl uppercase leading-[1.02] text-jl-ivory drop-shadow-[0_6px_24px_rgba(0,0,0,.6)] sm:text-6xl lg:text-7xl">
              {typeof title === 'string' && variant === 'flip' ? <FlipText text={title} delay={0.25} play={ready} /> : title}
            </h1>
            {sub && <p className="mt-5 max-w-2xl text-lg text-jl-ivory/85">{sub}</p>}
            {children && <div className="mt-8">{children}</div>}
          </motion.div>
        </motion.div>
      </div>
      <div className="ph-edge" aria-hidden />
    </section>
  )
}

/* Photo strip with a lorry driving across it */
export function RoadScene({ className = '', image = 'hero-quarry.webp' }) {
  return (
    <div className={`photo-road relative h-48 overflow-hidden rounded-xl sm:h-56 ${className}`} aria-hidden="true">
      <img {...imgProps(image, '(min-width: 1280px) 1240px, 100vw')} alt="" width="1280" height="853" loading="lazy" decoding="async" className="h-full w-full object-cover object-center" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      <div className="road-lane"><span /></div>
      <Truck className="road-truck" />
    </div>
  )
}

/* Image unveiled by a sliding mask (clip-path) when it scrolls into view. from: 'left' | 'right' | 'bottom' | 'diagonal' */
const MASKS = {
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
  bottom: 'inset(100% 0% 0% 0%)',
  diagonal: 'polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)',
}
const OPEN = { diagonal: 'polygon(0% 0%, 200% 0%, 0% 200%, 0% 0%)' }
export function MaskReveal({ children, from = 'left', className = '', delay = 0 }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { clipPath: MASKS[from] }}
      whileInView={{ clipPath: OPEN[from] || 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: [0.77, 0, 0.18, 1] }}
    >
      {children}
    </motion.div>
  )
}

export { Backdrop }
