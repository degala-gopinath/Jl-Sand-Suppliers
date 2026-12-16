import { useRef } from 'react'
import { useDepth } from '../lib/pointer'

/*
  Mouse-responsive layered background. Place it as a child of a section that has
  `relative isolate overflow-hidden`; it sits behind the content (z-index -1).

  Layers, back to front, each moving at its own speed:
    grid  — industrial grid lines (slowest, moves against the pointer)
    orbs  — two soft gold glows (middle)
    dust  — a few floating sand particles (fastest, also drift on their own)
    spot  — gold light that follows the cursor inside the section
  Headings, text and buttons are never moved.
  Touch / reduced motion: no pointer tracking; dust drifts slowly with CSS only (or not at all).
*/
const DUST = [
  [8, 22, 3], [18, 70, 2], [29, 38, 4], [41, 82, 2], [52, 16, 3],
  [63, 58, 2], [74, 30, 4], [86, 74, 3], [93, 44, 2],
]

export default function Backdrop({ tone = 'dark', grid = true, dust = true, className = '' }) {
  const ref = useRef(null)
  useDepth(ref)
  return (
    <div ref={ref} className={`bd bd--${tone} ${className}`} aria-hidden="true">
      {grid && <div className="bd-layer bd-grid" />}
      <div className="bd-layer bd-orbs"><i className="bd-orb bd-orb--a" /><i className="bd-orb bd-orb--b" /></div>
      {dust && (
        <div className="bd-layer bd-dust">
          {DUST.map(([x, y, s], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: s * 2, height: s * 2, animationDelay: `${-i * 1.7}s` }} />)}
        </div>
      )}
      <div className="bd-spot" />
    </div>
  )
}
