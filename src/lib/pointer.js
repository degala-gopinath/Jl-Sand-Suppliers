import { useEffect } from 'react'

/*
  One shared pointer loop for every mouse-responsive background.
  - A single passive pointermove listener on window (fine pointers only, motion allowed).
  - Registered elements get CSS variables written directly (no React state):
      --dx, --dy : damped pointer position in the viewport, -1 … 1
      --sx, --sy : damped pointer position inside the element in px (moves the gold spotlight with transform only)
      --hot      : 1 while the pointer is over the element, eased back to 0 after it leaves
  - Only elements currently on screen are updated (IntersectionObserver).
  - The rAF loop runs only while values are still moving and stops when everything has settled.
  - Touch devices, reduced-motion users and hidden tabs get no loop at all.
*/

const fine = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
const calm = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const items = new Map() // el -> state
let io = null
let raf = 0
let started = false
const ptr = { x: 0, y: 0, cx: -1, cy: -1, active: false }

function onMove(e) {
  ptr.cx = e.clientX
  ptr.cy = e.clientY
  ptr.x = (e.clientX / window.innerWidth) * 2 - 1
  ptr.y = (e.clientY / window.innerHeight) * 2 - 1
  ptr.active = true
  kick()
}
function onLeave() { ptr.active = false; ptr.x = 0; ptr.y = 0; ptr.cx = -1; kick() }

function kick() { if (!raf && !document.hidden) raf = requestAnimationFrame(tick) }

function tick() {
  raf = 0
  let moving = false
  for (const [el, s] of items) {
    if (!s.visible) continue
    const r = el.getBoundingClientRect()
    const inside = ptr.active && ptr.cx >= r.left && ptr.cx <= r.right && ptr.cy >= r.top && ptr.cy <= r.bottom
    const tx = ptr.active ? ptr.x : 0
    const ty = ptr.active ? ptr.y : 0
    const tsx = inside ? ptr.cx - r.left : s.sx
    const tsy = inside ? ptr.cy - r.top : s.sy
    const th = inside ? 1 : 0
    const k = 0.085 // damping: higher = snappier
    s.dx += (tx - s.dx) * k
    s.dy += (ty - s.dy) * k
    s.sx += (tsx - s.sx) * 0.16
    s.sy += (tsy - s.sy) * 0.16
    s.hot += (th - s.hot) * 0.08
    if (Math.abs(tx - s.dx) > 0.001 || Math.abs(ty - s.dy) > 0.001 || Math.abs(th - s.hot) > 0.005 || Math.abs(tsx - s.sx) > 0.5) moving = true
    el.style.setProperty('--dx', s.dx.toFixed(4))
    el.style.setProperty('--dy', s.dy.toFixed(4))
    el.style.setProperty('--sx', `${s.sx.toFixed(1)}px`)
    el.style.setProperty('--sy', `${s.sy.toFixed(1)}px`)
    el.style.setProperty('--hot', s.hot.toFixed(3))
  }
  if (moving) raf = requestAnimationFrame(tick)
}

function start() {
  if (started) return
  started = true
  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave, { passive: true })
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } })
  io = new IntersectionObserver((entries) => {
    for (const e of entries) { const s = items.get(e.target); if (s) s.visible = e.isIntersecting }
    kick()
  }, { rootMargin: '60px' })
}

/** Make an element mouse-responsive. Returns nothing; the element receives CSS variables. */
export function useDepth(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el || !fine() || calm()) return
    start()
    const r = el.getBoundingClientRect()
    items.set(el, { dx: 0, dy: 0, sx: r.width / 2, sy: r.height / 2, hot: 0, visible: false })
    el.classList.add('has-depth')
    io.observe(el)
    return () => { io.unobserve(el); items.delete(el) }
  }, [ref])
}
