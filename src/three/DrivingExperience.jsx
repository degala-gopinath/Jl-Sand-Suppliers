import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion'
import { Truck } from '../components/Truck'
import { imgProps } from '../lib/img'

const scenes = [
  { image: 'hero-quarry.webp', label: 'Quarry sourcing', alt: 'Loaded mining truck at the quarry' },
  { image: 'hero-loading.webp', label: 'Material loading', alt: 'Excavator loading a truck' },
  { image: 'sand-lorry.webp', label: 'Bulk transportation', alt: 'Heavy duty sand transport lorry' },
  { image: 'hero-unloading.webp', label: 'Hydraulic unloading', alt: 'Tipper unloading sand' },
  { image: 'services/08-construction-site-delivery.webp', label: 'Site delivery', alt: 'Construction material delivery' },
]
const N = scenes.length

/* Lightweight GPU-composited flip-chart sheet (no continuous imgScale or blur filters) */
function Sheet({ scene, i, p }) {
  const a = i / (N - 1)
  const b = (i + 1) / (N - 1)
  const prev = (i - 1) / (N - 1)
  const first = i === 0
  const last = i === N - 1
  const rotateX = useTransform(p, last ? [0, 1] : [a, b], last ? [0, 0] : [0, -102])
  const opacity = useTransform(p, last ? [0, 1] : [a, a + (b - a) * 0.65, b], last ? [1, 1] : [1, 1, 0])
  const scale = useTransform(p, first ? [0, 1] : [prev, a], first ? [1, 1] : [0.92, 1])

  return (
    <motion.div
      className="flip-sheet"
      style={{ rotateX, scale, opacity, zIndex: N - i, transformOrigin: '50% 0%', transformPerspective: 1400 }}
    >
      <img {...imgProps(scene.image, '(min-width: 1024px) 720px, 100vw')} alt={scene.alt} width="1280" height="853" loading="lazy" decoding="async" />
      <div className="flip-sheet__shade" aria-hidden />
      <span className="flip-sheet__tag">{String(i + 1).padStart(2, '0')} · {scene.label}</span>
    </motion.div>
  )
}

export default function DrivingExperience() {
  const section = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)
  useMotionValueEvent(p, 'change', (v) => {
    const n = Math.min(N - 1, Math.round(v * (N - 1)))
    if (n !== active) setActive(n)
  })
  const truckLeft = useTransform(p, [0, 1], ['0%', '100%'])

  if (reduced) {
    return (
      <section aria-label="Construction material delivery photographs" className="bg-[#FBF7EF] px-5 py-16 text-jl-secondary">
        <h2 className="mx-auto max-w-7xl font-display text-3xl uppercase">From quarry to your site</h2>
        <div className="mx-auto mt-6 grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {scenes.map((s) => (
            <figure key={s.image}>
              <img {...imgProps(s.image, '(min-width: 1024px) 240px, 50vw')} alt={s.alt} width="640" height="427" className="h-40 w-full rounded-lg object-cover" loading="lazy" decoding="async" />
              <figcaption className="mt-2 text-sm">{s.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section ref={section} aria-label="Construction material delivery photographs" style={{ height: `${N * 50}vh` }} className="relative bg-[#FBF7EF]">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        <div className="drive-bg" aria-hidden />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-5 pt-20 lg:grid-cols-[.8fr_1.2fr]">
          <div className="relative z-20 text-jl-secondary">
            <p className="font-lux text-sm font-bold uppercase tracking-[0.25em] text-[#A87817]">Construction material delivery</p>
            <h2 className="mt-2 font-display text-3xl uppercase sm:text-5xl">From quarry to your site</h2>
            <ol className="mt-7 space-y-2.5">
              {scenes.map((s, i) => (
                <li key={s.label} className={`drive-step ${i === active ? 'is-active' : ''} ${i < active ? 'is-done' : ''}`}>
                  <span className="drive-step__n">{String(i + 1).padStart(2, '0')}</span>
                  <span>{s.label}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flip-stack" aria-live="polite">
            {scenes.map((s, i) => <Sheet key={s.image} scene={s} i={i} p={p} />)}
          </div>
        </div>
        <div className="relative z-10 mx-auto mb-7 w-full max-w-7xl px-5">
          <div className="drive-road">
            <span className="drive-road__dash" />
            <motion.div className="drive-road__lane" style={{ x: truckLeft }}><div className="drive-road__truck"><Truck /></div></motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
