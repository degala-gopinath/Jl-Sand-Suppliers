import * as THREE from 'three'
import { materialCanvas } from '../lib/textures'

const cache = {}
const once = (k, f) => cache[k] || (cache[k] = f())

function grimeCanvas(base, seed = 3) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  let s = seed
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  // dust gradient toward the bottom (v=1 is bottom after flipY=false usage)
  const grd = g.createLinearGradient(0, 0, 0, 512)
  grd.addColorStop(0, 'rgba(120,95,60,0)')
  grd.addColorStop(0.65, 'rgba(120,95,60,0.18)')
  grd.addColorStop(1, 'rgba(95,72,45,0.55)')
  g.fillStyle = grd
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${90 + r() * 40},${70 + r() * 30},${40 + r() * 20},${r() * 0.18})`
    const w = 1 + r() * 6
    g.fillRect(r() * 512, r() * 512, w, w * (0.3 + r()))
  }
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(60,45,30,${0.04 + r() * 0.08})`
    g.lineWidth = 1 + r() * 2
    const x = r() * 512, y = r() * 512
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 20 + r() * 60); g.stroke()
  }
  return c
}

function tex(canvas, repeat = 1) {
  const t = new THREE.CanvasTexture(canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeat, repeat)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export const M = {
  paint: () => once('paint', () => new THREE.MeshStandardMaterial({ map: tex(grimeCanvas('#f2ad00')), metalness: 0.35, roughness: 0.48 })),
  paintClean: () => once('paintClean', () => new THREE.MeshStandardMaterial({ color: '#f5b300', metalness: 0.4, roughness: 0.38 })),
  lorryCab: (c) => once('cab' + c, () => new THREE.MeshStandardMaterial({ map: tex(grimeCanvas(c, 11)), metalness: 0.3, roughness: 0.45 })),
  steel: () => once('steel', () => new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: 0.7, roughness: 0.45 })),
  chrome: () => once('chrome', () => new THREE.MeshStandardMaterial({ color: '#d9d9d9', metalness: 1, roughness: 0.18 })),
  rod: () => once('rod', () => new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: 1, roughness: 0.1 })),
  rubber: () => once('rubber', () => new THREE.MeshStandardMaterial({ color: '#141414', metalness: 0, roughness: 0.92 })),
  rim: () => once('rim', () => new THREE.MeshStandardMaterial({ color: '#d79d00', metalness: 0.5, roughness: 0.4 })),
  rimGrey: () => once('rimGrey', () => new THREE.MeshStandardMaterial({ color: '#8a8f94', metalness: 0.8, roughness: 0.35 })),
  glass: () => once('glass', () => new THREE.MeshStandardMaterial({ color: '#1b2630', metalness: 0.9, roughness: 0.05, transparent: true, opacity: 0.88 })),
  light: () => once('light', () => new THREE.MeshStandardMaterial({ color: '#fff7e0', emissive: '#fff1c4', emissiveIntensity: 2.2 })),
  amber: () => once('amber', () => new THREE.MeshStandardMaterial({ color: '#ff9a1a', emissive: '#ff8800', emissiveIntensity: 1.2 })),
  red: () => once('redl', () => new THREE.MeshStandardMaterial({ color: '#b31212', emissive: '#7a0000', emissiveIntensity: 0.8 })),
  dark: () => once('dark', () => new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.4, roughness: 0.6 })),
  load: (sw) => once('load' + sw.base, () => new THREE.MeshStandardMaterial({ map: tex(materialCanvas(sw, 512, 5), 2), roughness: 1, metalness: 0 })),
  ground: (sw) => once('ground' + sw.base, () => new THREE.MeshStandardMaterial({ map: tex(materialCanvas(sw, 512, 9), 60), roughness: 1 })),
}
