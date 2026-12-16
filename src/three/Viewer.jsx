import { useLayoutEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { RotateCw, Pause, Play } from 'lucide-react'
import { Stage } from './Stage'
import { LoadHeap } from './Vehicles'
import { products } from '../config/site'

function Turntable({ children, auto }) {
  const g = useRef()
  useFrame((_, dt) => { if (auto && g.current) g.current.rotation.y += dt * 0.35 })
  return <group ref={g}>{children}</group>
}

/* Single instancedMesh for all 48 bricks (1 draw call instead of 48) */
function BrickStack() {
  const ref = useRef()
  const count = 6 * 4 * 2
  useLayoutEffect(() => {
    if (!ref.current) return
    const dummy = new THREE.Object3D()
    const col = new THREE.Color()
    const palette = ['#a04c2d', '#b55a36', '#8e4126']
    let i = 0
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 4; x++) {
        for (let z = 0; z < 2; z++) {
          dummy.position.set((x - 1.5) * 0.95 + (y % 2) * 0.2, y * 0.3 + 0.15, (z - 0.5) * 0.48)
          dummy.updateMatrix()
          ref.current.setMatrixAt(i, dummy.matrix)
          ref.current.setColorAt(i, col.set(palette[(x + y + z) % 3]))
          i++
        }
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[null, null, count]} castShadow receiveShadow>
      <boxGeometry args={[0.9, 0.27, 0.44]} />
      <meshStandardMaterial roughness={0.88} />
    </instancedMesh>
  )
}

export function VehicleViewer({ type = '10-wheel', height = 'h-72' }) {
  const photo = type === 'mining' ? 'hero-quarry.webp' : 'sand-lorry.webp'
  return (
    <div className={`photo-road relative ${height} w-full overflow-hidden rounded-lg`}>
      <img src={`/assets/images/${photo}`} alt="Reference photograph of a transport vehicle; actual fleet may vary" className="h-full w-full object-cover" />
    </div>
  )
}

export function MaterialViewer({ slug, height = 'h-72' }) {
  const p = products.find((x) => x.slug === slug)
  const isBrick = slug === 'red-bricks'
  const [auto, setAuto] = useState(true)

  return (
    <div className={`relative ${height} w-full`} role="img" aria-label={`3D illustration of ${p.name}`}>
      <Stage camera={{ position: [5.2, 4.1, 6.2], fov: 34 }} fog={false} fallback={null}>
        <Turntable auto={auto}>
          {isBrick ? (
            <BrickStack />
          ) : (
            <LoadHeap length={4.5} width={4.5} height={1.9} slug={slug} stones={p.swatch.type === 'stone'} seed={3} />
          )}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <circleGeometry args={[3.4, 48]} />
            <meshStandardMaterial color="#182348" roughness={0.85} metalness={0.2} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <ringGeometry args={[3.35, 3.45, 48]} />
            <meshBasicMaterial color="#F5C542" transparent opacity={0.45} />
          </mesh>
        </Turntable>
        <ContactShadows frames={1} resolution={256} position={[0, 0.005, 0]} opacity={0.45} scale={9} blur={2} />
        <OrbitControls enablePan={false} enableZoom={false} target={[0, 0.8, 0]} />
      </Stage>
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-jl-yellow/40 bg-[#050a35]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-jl-yellow">
          <RotateCw size={12} /> Drag to orbit 360°
        </span>
        <button
          type="button"
          onClick={() => setAuto((a) => !a)}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050a35]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white transition hover:border-jl-yellow hover:text-jl-yellow"
          aria-label={auto ? 'Pause 3D rotation' : 'Resume 3D rotation'}
        >
          {auto ? <><Pause size={11} /> Pause</> : <><Play size={11} /> Spin</>}
        </button>
      </div>
    </div>
  )
}
