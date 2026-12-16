/* Fast, GPU-composited 3D route transitions (transform + opacity only; zero clip-path repaint lag) */

const IN = [0.22, 1, 0.36, 1]
const OUT = [0.65, 0, 0.35, 1]
const snap = { originX: { duration: 0 }, originY: { duration: 0 } }
const enter = (d = 0.48) => ({ duration: d, ease: IN, ...snap })
const leave = (d = 0.24) => ({ duration: d, ease: OUT, ...snap })
const at = (c, f = 0.5) => `${Math.round((c?.y ?? 0) + (c?.h ?? 800) * f)}px`
const rest = { opacity: 1, x: 0, y: 0, z: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0 }

const T = {
  home: {
    from: { opacity: 0, scale: 0.96, y: 18 }, fo: [0.5, 0.4],
    to: { opacity: 0, scale: 0.98 }, to_o: [0.5, 0.5],
  },
  products: {
    from: { opacity: 0, rotateY: 16, x: 48 }, fo: [0, 0.5],
    to: { opacity: 0, rotateY: -14, x: -36 }, to_o: [1, 0.5],
  },
  detail: {
    from: { opacity: 0, scale: 1.06 }, fo: [0.5, 0.45],
    to: { opacity: 0, scale: 0.95 }, to_o: [0.5, 0.5],
  },
  lorry: {
    from: { opacity: 0, x: 64 }, fo: [0, 0.5],
    to: { opacity: 0, x: -48 }, to_o: [1, 0.5],
  },
  prices: {
    from: { opacity: 0, rotateX: -14, y: -24 }, fo: [0.5, 0],
    to: { opacity: 0, rotateX: 12 }, to_o: [0.5, 1],
  },
  services: {
    from: { opacity: 0, rotateX: 14, y: 36 }, fo: [0.5, 1],
    to: { opacity: 0, scale: 0.96 }, to_o: [0, 0.5],
  },
  areas: {
    from: { opacity: 0, scale: 0.93, rotateZ: -1.5 }, fo: [0.5, 0.45],
    to: { opacity: 0, scale: 0.97 }, to_o: [0.5, 0.5],
  },
  about: {
    from: { opacity: 0, rotateY: -12, x: -48 }, fo: [0, 0.3],
    to: { opacity: 0, rotateY: 12, x: 40 }, to_o: [1, 0.5],
  },
  faq: {
    from: { opacity: 0, rotateY: -18, x: -32 }, fo: [0, 0.5],
    to: { opacity: 0, rotateY: 16, x: 32 }, to_o: [1, 0.5],
  },
  contact: {
    from: { opacity: 0, y: -36, rotateX: 12 }, fo: [0.5, 0],
    to: { opacity: 0, y: 32 }, to_o: [0.5, 1],
  },
  other: {
    from: { opacity: 0, scale: 0.97 }, fo: [0.5, 0.5],
    to: { opacity: 0 }, to_o: [0.5, 0.5],
  },
}

export function routeKind(path) {
  if (path === '/') return 'home'
  if (path.startsWith('/products/')) return 'detail'
  const map = {
    '/products': 'products',
    '/lorry-delivery': 'lorry',
    '/prices': 'prices',
    '/services': 'services',
    '/delivery-areas': 'areas',
    '/about': 'about',
    '/reviews-faq': 'faq',
    '/contact': 'contact',
  }
  return map[path] || 'other'
}

export function pageVariants(path, reduced) {
  if (reduced) return { initial: { opacity: 1 }, enter: { opacity: 1 }, exit: { opacity: 1, transition: { duration: 0 } } }
  const t = T[routeKind(path)]
  const vw = () => (typeof window !== 'undefined' ? window.innerHeight : 800)
  return {
    initial: () => ({ ...t.from, originX: t.fo[0], originY: `${Math.round(vw() * t.fo[1])}px` }),
    enter: () => ({ ...rest, transition: enter(t.d_in || 0.48) }),
    exit: (c) => ({ ...t.to, originX: t.to_o[0], originY: at(c, t.to_o[1]), transition: leave(t.d || 0.24) }),
  }
}
