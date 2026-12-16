import { useEffect } from 'react'

/*
  Inertial wheel scrolling (Lenis) for desktop mice only.
  - Loaded after the page is idle, so it never delays the first paint.
  - Touch devices keep native scrolling; reduced-motion users get none.
  - Lenis drives itself with requestAnimationFrame (autoRaf), which the browser pauses in hidden tabs.
*/
export function useSmoothScroll() {
  useEffect(() => {
    const mq = (q) => window.matchMedia?.(q).matches
    if (mq('(prefers-reduced-motion: reduce)') || !mq('(hover: hover) and (pointer: fine)')) return
    let lenis
    let cancelled = false
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200))
    const id = idle(async () => {
      const { default: Lenis } = await import('lenis')
      if (cancelled) return
      lenis = new Lenis({ lerp: 0.12, smoothWheel: true, syncTouch: false, autoRaf: true })
      window.__lenis = lenis
    })
    return () => {
      cancelled = true
      ;(window.cancelIdleCallback || clearTimeout)(id)
      lenis?.destroy()
      window.__lenis = undefined
    }
  }, [])
}

/** Scroll to top (instantly, or smoothly when `smooth` is set), cooperating with Lenis. */
export function scrollToTop(smooth = false) {
  if (window.__lenis) window.__lenis.scrollTo(0, { immediate: !smooth, force: true })
  else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
}
