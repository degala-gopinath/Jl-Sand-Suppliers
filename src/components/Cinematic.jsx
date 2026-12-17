import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion, useMotionValueEvent } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { Truck } from './Truck'
import { imgProps, imgSmall } from '../lib/img'

/* The full-screen opening was removed (it delayed the first paint by ~2 s).
   These stay so existing components keep working: page content is always "ready" at once. */
export function markIntroDone() {}
export function useIntroReady() { return true }

/* Thin gold scroll-progress bar (GPU scaleX directly from scrollYProgress — no redundant spring overhead) */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  return <motion.div className="cine-progress" style={{ scaleX: scrollYProgress }} aria-hidden />
}

/* Global click ripple for every 3D button / key */
export function useGlobalRipple() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const down = (e) => {
      const el = e.target.closest?.('.btn3d, .key3d')
      if (!el) return
      const r = el.getBoundingClientRect()
      const s = document.createElement('span')
      const d = Math.max(r.width, r.height) * 2
      s.className = 'ripple'
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`
      ;(el.querySelector('.sweep-x') || el).appendChild(s)
      setTimeout(() => s.remove(), 600)
    }
    document.addEventListener('pointerdown', down)
    return () => document.removeEventListener('pointerdown', down)
  }, [])
}

/* ───────── Lightweight one-shot 3D section entrance (zero continuous scroll-jacking repaints!) ───────── */
const SCENES = {
  rise:   { opacity: 0, y: 36, rotateX: 8, scale: 0.97 },
  swing:  { opacity: 0, x: -40, rotateY: -10, scale: 0.97 },
  swingR: { opacity: 0, x: 40, rotateY: 10, scale: 0.97 },
  depth:  { opacity: 0, scale: 0.92, y: 24 },
  unfold: { opacity: 0, rotateX: -12, y: 20 },
}

export function ScrollScene({ children, className = '', variant = 'rise' }) {
  const reduced = useReducedMotion()
  if (reduced) return <div className={className}>{children}</div>
  const init = SCENES[variant] || SCENES.rise
  return (
    <div className="scene-wrap">
      <motion.div
        className={className}
        initial={init}
        whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1400 }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/* GPU-composited Parallax image */
export function Parallax({ src, alt = '', className = '', amount = 40 }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-amount, amount])
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.img
        {...imgProps(src, '(min-width: 768px) 448px, 90vw')}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="h-[114%] w-full object-cover will-change-transform"
        style={{ y: reduced ? 0 : y, marginTop: '-7%' }}
      />
    </div>
  )
}

/* ───────── Scroll-driven road: a lorry drives across as you scroll ───────── */
export function ScrollRoad({ steps, dark = false }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const left = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const [at, setAt] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const n = Math.floor(v * (steps.length - 1) + 0.2)
    if (n !== at) setAt(n)
  })
  return (
    <div ref={ref} className={`sroad ${dark ? 'sroad--dark' : ''}`}>
      <div className="sroad-track">
        <div className="sroad-asphalt"><motion.i style={{ scaleX: scrollYProgress }} /></div>
        {steps.map((s, i) => (
          <div key={s} className={`sroad-stop ${i <= at ? 'is-on' : ''}`} style={{ left: `${(i / (steps.length - 1)) * 100}%` }}>
            <span className="sroad-pin">{String(i + 1).padStart(2, '0')}</span>
            <span className="sroad-label">{s}</span>
          </div>
        ))}
        <motion.div className="sroad-lane" style={{ x: left }}><div className="sroad-truck"><Truck /></div></motion.div>
      </div>
    </div>
  )
}

/* ───────── Lag-free 3D rotating ring gallery (positions cards once on resize, rotates ONLY parent ring in rAF) ───────── */
export function CineGallery({ items }) {
  const [open, setOpen] = useState(-1)
  const [front, setFront] = useState(0)
  const reduced = useReducedMotion()
  const ring = useRef()
  const stage = useRef()
  const st = useRef({ rot: 0, target: null, vel: 0, drag: null, hover: false, r: 520, front: 0, lastMoved: 0 })
  const N = items.length
  const step = 360 / N

  useLayoutEffect(() => {
    const s = st.current
    const layoutCards = () => {
      if (!stage.current || !ring.current) return
      const w = Math.min(340, Math.max(210, stage.current.clientWidth * 0.29))
      stage.current.style.setProperty('--cw', `${w}px`)
      s.r = Math.round((w / 2) / Math.tan(Math.PI / N) + 32)
      ring.current.style.transform = `translate3d(0,0,${-s.r}px) rotateY(${s.rot}deg)`
      for (const el of ring.current.children) {
        el.style.transform = `rotateY(${el.dataset.i * step}deg) translateZ(${s.r}px)`
      }
    }
    layoutCards()
    const ro = new ResizeObserver(layoutCards)
    ro.observe(stage.current)

    let raf = 0
    let last = performance.now()
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '80px' })
    io.observe(stage.current)

    const tick = (now) => {
      const dt = Math.min(48, now - last)
      last = now
      if (visible && open < 0 && ring.current) {
        let moved = false
        if (s.target != null) {
          s.rot += (s.target - s.rot) * 0.14
          moved = true
          if (Math.abs(s.target - s.rot) < 0.05) { s.rot = s.target; s.target = null }
        } else if (!s.drag) {
          if (Math.abs(s.vel) > 0.01) {
            s.rot += s.vel
            s.vel *= 0.92
            moved = true
          } else if (!s.hover && !reduced) {
            s.rot -= dt * 0.0075
            moved = true
          }
        } else {
          moved = true
        }

        if (moved) {
          ring.current.style.transform = `translate3d(0,0,${-s.r}px) rotateY(${s.rot}deg)`
          const f = ((Math.round(-s.rot / step) % N) + N) % N
          if (f !== s.front) { s.front = f; setFront(f) }
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [N, step, reduced, open])

  const go = (d) => { const s = st.current; s.target = Math.round((s.target ?? s.rot) / step) * step - d * step }

  useEffect(() => {
    if (open < 0) return
    const key = (e) => {
      if (e.key === 'Escape') setOpen(-1)
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % N)
      if (e.key === 'ArrowLeft') setOpen((i) => (i + N - 1) % N)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, N])

  const down = (e) => { const s = st.current; s.lastMoved = 0; s.drag = { x: e.clientX, rot: s.rot, moved: 0 }; s.target = null }
  const move = (e) => {
    const s = st.current
    if (!s.drag) return
    const dx = e.clientX - s.drag.x
    s.drag.moved = Math.max(s.drag.moved, Math.abs(dx))
    const nr = s.drag.rot + dx * 0.24
    s.vel = nr - s.rot
    s.rot = nr
  }
  const up = () => {
    const s = st.current
    if (!s.drag) return
    const moved = s.drag.moved
    s.lastMoved = moved
    s.drag = null
    if (moved > 6) s.target = Math.round((s.rot + s.vel * 7) / step) * step
  }

  return (
    <>
      <div
        ref={stage}
        className="ring-stage"
        onPointerEnter={() => { st.current.hover = true }}
        onPointerLeave={() => { st.current.hover = false; up() }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
      >
        <div ref={ring} className="ring">
          {items.map((it, i) => (
            <button
              type="button"
              key={it.src}
              data-i={i}
              className={`ring-card ${i === front ? 'is-front' : ''}`}
              onClick={() => { if (st.current.lastMoved > 6) { st.current.lastMoved = 0; return } setOpen(i) }}
              aria-label={`Open photo: ${it.title}`}
              tabIndex={i === front ? 0 : -1}
              aria-hidden={i === front ? undefined : true}
            >
              <img src={imgSmall(it.src)} alt="" width="640" height="427" loading="lazy" decoding="async" draggable="false" />
              <span className="ring-card__shade" />
              <span className="ring-card__cap"><small>{String(i + 1).padStart(2, '0')}</small><strong>{it.title}</strong></span>
              <span className="ring-card__zoom"><Expand size={15} /></span>
            </button>
          ))}
        </div>
        <div className="ring-floor" aria-hidden />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} className="btn3d btn3d--dark btn3d--round grid h-12 w-12 place-items-center" aria-label="Previous photo">
          <span className="btn-label"><ChevronLeft size={20} /></span>
        </button>
        <div className="min-w-[12rem] text-center" aria-live="polite">
          <p className="text-[11px] font-bold uppercase tracking-[.3em] text-jl-yellow">{String(front + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</p>
          <p className="font-display text-xl uppercase text-jl-secondary">{items[front].title}</p>
        </div>
        <button type="button" onClick={() => go(1)} className="btn3d btn3d--dark btn3d--round grid h-12 w-12 place-items-center" aria-label="Next photo">
          <span className="btn-label"><ChevronRight size={20} /></span>
        </button>
      </div>

      <AnimatePresence>
        {open >= 0 && (
          <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label={items[open].title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(-1)}>
            <AnimatePresence mode="wait">
              <motion.figure
                key={open}
                onClick={(e) => e.stopPropagation()}
                initial={{ rotateY: -25, opacity: 0, scale: 0.9 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                exit={{ rotateY: 25, opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformPerspective: 1200 }}
              >
                <img {...imgProps(items[open].src, '(min-width: 1100px) 1100px, 94vw')} alt={items[open].alt || items[open].title} />
                <figcaption>{items[open].title}</figcaption>
              </motion.figure>
            </AnimatePresence>
            <button className="btn3d btn3d--dark btn3d--round lb-btn lb-close" onClick={() => setOpen(-1)} aria-label="Close"><span className="btn-label"><X size={18} /></span></button>
            <button className="btn3d btn3d--dark btn3d--round lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i + N - 1) % N) }} aria-label="Previous photo"><span className="btn-label"><ChevronLeft size={20} /></span></button>
            <button className="btn3d btn3d--dark btn3d--round lb-btn lb-next" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i + 1) % N) }} aria-label="Next photo"><span className="btn-label"><ChevronRight size={20} /></span></button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* Headline letters flip up in 3D. Screen readers get the plain text; the letters are hidden from them.
   `instant` renders the letters in place with no entrance (used for the first paint of the hero). */
export function FlipText({ text, className = '', delay = 0, play = true, instant = false }) {
  const reduced = useReducedMotion()
  return (
    <span className={`inline-block ${className}`} style={{ perspective: 800 }}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, wi, arr) => {
        const start = arr.slice(0, wi).join(' ').length + (wi ? 1 : 0)
        return (
          <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
            {word.split('').map((c, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={{ transformOrigin: '50% 100%' }}
                initial={reduced || instant ? false : { rotateX: -90, opacity: 0, y: '0.25em' }}
                animate={play ? { rotateX: 0, opacity: 1, y: 0 } : undefined}
                transition={{ delay: delay + (start + i) * 0.02, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                {c}
              </motion.span>
            ))}
            {wi < arr.length - 1 && '\u00A0'}
          </span>
        )
      })}
    </span>
  )
}

/* Number that counts up once when it scrolls into view.
   Writes straight to the DOM (no React re-render per frame), keeps decimals, prefix and suffix,
   and shows the final value at once for reduced-motion users. */
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
export function CountUp({ to, from = 0, decimals = 0, prefix = '', suffix = '', duration = 1600, group = false, delay = 0 }) {
  const ref = useRef()
  const fmt = (n) => {
    const v = Number(n.toFixed(decimals))
    return prefix + (group ? v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v.toFixed(decimals)) + suffix
  }
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(to); return }
    el.textContent = fmt(from)
    let raf = 0, timer = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      timer = setTimeout(() => {
        const t0 = performance.now()
        const f = (n) => {
          const q = Math.min(1, (n - t0) / duration)
          el.textContent = fmt(from + (to - from) * easeOutCubic(q))
          if (q < 1) raf = requestAnimationFrame(f)
          else el.closest('.stat-card')?.classList.add('is-done')
        }
        raf = requestAnimationFrame(f)
      }, delay)
    }, { threshold: 0.35 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, from, decimals, prefix, suffix, duration, delay])
  // aria-label carries the real value so screen readers never hear the intermediate numbers
  return <><span ref={ref} aria-hidden="true">{fmt(to)}</span><span className="sr-only">{fmt(to)}</span></>
}
