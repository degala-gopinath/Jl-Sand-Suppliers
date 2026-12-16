import { useEffect, useState } from 'react'

/* Small, dependency-free helpers. Kept out of src/three/ so importing them never pulls Three.js into a page. */

export function usePrefersReducedMotion() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const m = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!m) return
    const f = () => setR(m.matches)
    m.addEventListener?.('change', f)
    return () => m.removeEventListener?.('change', f)
  }, [])
  return r
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch { return false }
}

/* Rough device tier for 3D: 'low' devices get a photo and an opt-in button instead of auto-loading WebGL. */
export function deviceTier() {
  if (typeof navigator === 'undefined') return 'high'
  const c = navigator.connection
  const saveData = !!c?.saveData || /(^|-)2g$/.test(c?.effectiveType || '')
  const mem = navigator.deviceMemory || 8
  const cores = navigator.hardwareConcurrency || 8
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  if (saveData || mem <= 2 || cores <= 2) return 'low'
  if (coarse || mem <= 4 || cores <= 4) return 'mid'
  return 'high'
}
