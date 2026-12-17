import { Suspense, useEffect, useRef, useState } from 'react'
import { Box } from 'lucide-react'
import { imgProps } from '../lib/img'
import { hasWebGL, deviceTier } from '../lib/motion'

/*
  Shows a real lorry photograph first, then swaps in the interactive 3D scene:
  - capable devices: automatically, once the section is about 300 px from the viewport
  - low-end / data-saver devices: only when the visitor taps "View in 3D"
  - no WebGL: the photograph stays
  Three.js is only downloaded at that moment, never during the first page load.
*/
export default function Poster3D({ children, height = 'h-[460px]', image = 'sand-lorry.webp', label = 'JL lorry — reference photograph' }) {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  const [optIn, setOptIn] = useState(false)
  const [gl] = useState(() => typeof window !== 'undefined' && hasWebGL())
  const [tier] = useState(() => (typeof window !== 'undefined' ? deviceTier() : 'high'))
  const auto = gl && tier !== 'low'

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const show = gl && ((auto && near) || optIn)
  const poster = (msg) => (
    <div className={`poster3d relative ${height} overflow-hidden rounded-2xl border border-white/10 bg-jl-char/40`}>
      <img {...imgProps(image, '(min-width: 1280px) 1240px, 100vw')} alt={label} width="1280" height="853" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#211c13] via-[#211c13]/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 p-5">
        <span className="rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-jl-yellow">{msg}</span>
        {gl && !auto && !optIn && (
          <button type="button" onClick={() => setOptIn(true)} className="btn3d btn3d--sm inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider">
            <span className="btn-label"><Box size={15} aria-hidden />View in 3D</span>
          </button>
        )}
      </div>
    </div>
  )

  return (
    <div ref={ref}>
      {show
        ? <Suspense fallback={poster('Loading 3D view…')}>{children}</Suspense>
        : poster(gl ? (auto ? 'Interactive 3D loads as you scroll' : '3D view available') : 'Photograph view')}
    </div>
  )
}
