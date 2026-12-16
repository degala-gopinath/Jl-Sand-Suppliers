// Procedural material textures (canvas). Used until real photography is supplied.
const cache = new Map()

function rng(seed) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

export function materialCanvas(sw, size = 512, seed = 7) {
  const key = JSON.stringify(sw) + size + seed
  if (cache.has(key)) return cache.get(key)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const r = rng(seed)
  g.fillStyle = sw.base
  g.fillRect(0, 0, size, size)
  const k = size / 512
  if (sw.type === 'brick') {
    const bw = 120 * k, bh = 40 * k, m = 6 * k
    for (let y = 0, row = 0; y < size; y += bh + m, row++) {
      g.fillStyle = '#cdbfa8'
      g.fillRect(0, y + bh, size, m)
      for (let x = row % 2 ? -bw / 2 : 0; x < size; x += bw + m) {
        g.fillStyle = sw.grains[Math.floor(r() * sw.grains.length)]
        g.fillRect(x, y, bw, bh)
        for (let i = 0; i < 60; i++) {
          g.fillStyle = `rgba(0,0,0,${r() * 0.18})`
          g.fillRect(x + r() * bw, y + r() * bh, 2 * k, 2 * k)
        }
        g.fillStyle = 'rgba(255,255,255,0.06)'
        g.fillRect(x, y, bw, 4 * k)
      }
    }
  } else if (sw.type === 'stone') {
    const n = Math.floor((size * size) / (sw.size * sw.size * k * k * 6))
    for (let i = 0; i < n; i++) {
      const x = r() * size, y = r() * size
      const s = sw.size * k * (0.6 + r() * 1.2)
      const col = sw.grains[Math.floor(r() * sw.grains.length)]
      g.beginPath()
      const pts = 5 + Math.floor(r() * 3)
      for (let p = 0; p < pts; p++) {
        const a = (p / pts) * Math.PI * 2
        const rr = s * (0.6 + r() * 0.5)
        g[p ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85)
      }
      g.closePath()
      g.fillStyle = 'rgba(0,0,0,0.35)'
      g.save(); g.translate(s * 0.15, s * 0.2); g.fill(); g.restore()
      g.fillStyle = col
      g.fill()
      g.fillStyle = 'rgba(255,255,255,0.12)'
      g.beginPath(); g.arc(x - s * 0.25, y - s * 0.25, s * 0.3, 0, 7); g.fill()
    }
  } else {
    const n = Math.floor(size * size * 0.9)
    for (let i = 0; i < n; i++) {
      g.fillStyle = sw.grains[Math.floor(r() * sw.grains.length)]
      const s = (0.5 + r() * sw.size) * k
      g.globalAlpha = 0.35 + r() * 0.6
      g.fillRect(r() * size, r() * size, s, s)
    }
    g.globalAlpha = 1
    // soft ripples
    for (let i = 0; i < 18; i++) {
      g.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},0.05)`
      g.lineWidth = 6 * k
      g.beginPath()
      const y = r() * size
      g.moveTo(0, y)
      for (let x = 0; x <= size; x += 32 * k) g.lineTo(x, y + Math.sin(x / (40 * k) + i) * 8 * k)
      g.stroke()
    }
  }
  const url = c
  cache.set(key, url)
  return url
}

export function materialDataURL(sw, size = 512, seed = 7) {
  return materialCanvas(sw, size, seed).toDataURL('image/jpeg', 0.85)
}
