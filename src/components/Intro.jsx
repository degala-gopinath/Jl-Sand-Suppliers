import { useEffect, useState } from 'react'
import { Truck } from './Truck'

/*
  Opening (home page, once per browser session, ~2.6 s, skippable):
  a 3D perspective road with moving lane lights, sweeping beams, blowing sand,
  the JL lorry drives in with headlights, logo appears, then the curtain splits open.
  Pure CSS transforms/opacity — no WebGL. The page underneath (hero photo) is already
  loaded and painted, so this does not delay the site. Skipped for reduced motion.
*/
const NAME = 'JL SAND SUPPLIERS'

export default function Intro() {
  const [show, setShow] = useState(() => {
    try {
      if (location.pathname !== '/' && !/^#\/?$/.test(location.hash || '#')) return false
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
      return !sessionStorage.getItem('jl-intro-v5')
    } catch { return false }
  })
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!show) return
    try { sessionStorage.setItem('jl-intro-v5', '1') } catch {}
    const t1 = setTimeout(() => setLeaving(true), 2300)
    const t2 = setTimeout(() => setShow(false), 3200)
    const key = (e) => { if (e.key === 'Escape' || e.key === 'Enter') skip() }
    window.addEventListener('keydown', key)
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('keydown', key) }
  }, [show])

  const skip = () => { setLeaving(true); setTimeout(() => setShow(false), 800) }
  if (!show) return null

  return (
    <div className={`jl-intro ${leaving ? 'is-leaving' : ''}`} onClick={skip} role="presentation">
      <div className="ji-half ji-half--l" /><div className="ji-half ji-half--r" />
      <div className="ji-stage" aria-hidden="true">
        <div className="ji-sky" />
        <div className="ji-beams"><i /><i /><i /></div>
        <div className="ji-floor"><div className="ji-road"><span className="ji-lane" /><span className="ji-edge ji-edge--l" /><span className="ji-edge ji-edge--r" /></div></div>
        <div className="ji-lamps">{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
        <div className="ji-sand">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--y': `${55 + ((i * 53) % 40)}%`, '--d': `${(i % 9) * 0.13}s`, '--s': `${2 + (i % 4)}px` }} />)}</div>
        <div className="ji-truck"><Truck beam /><span className="ji-dust" /></div>
      </div>
      <div className="ji-brand">
        <img src="/assets/images/jl-logo-mark.webp" alt="" width="192" height="166" />
        <p className="ji-name" aria-label={NAME}>{NAME.split('').map((c, i) => <span key={i} style={{ '--i': i }} aria-hidden="true">{c === ' ' ? ' ' : c}</span>)}</p>
        <p className="ji-tag">Construction Materials · Lorry Delivery · Hyderabad</p>
      </div>
      <button type="button" className="ji-skip" onClick={(e) => { e.stopPropagation(); skip() }}>Skip intro</button>
    </div>
  )
}
