import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import { MessageCircle, RotateCw, ArrowUpFromLine, Truck, Layers } from 'lucide-react'
import { Stage } from './Stage'
import { MiningDumpTruck, Lorry } from './Vehicles'
import { waLink } from '../lib/whatsapp'
import { Btn } from '../components/ui'

const FLEET_MODES = [
  { id: '10-wheel', name: '10-Wheel Lorry', tag: '3-Axle Tipper', desc: 'Ideal for individual house construction, tight residential lanes & single-material loads.' },
  { id: '14-wheel', name: '14-Wheel Tipper', tag: '4-Axle Heavy', desc: 'Built for contractor sites, commercial slabs & multi-day RCC pours.' },
  { id: '20-ton', name: '20-Ton Bulk Carrier', tag: 'Long-Haul Bulk', desc: 'High-volume scheduled supply for apartment towers & infrastructure projects.' },
  { id: 'mining', name: 'Quarry Mining Dump', tag: 'Quarry Class', desc: 'Heavy-duty quarry hauler with twin hydraulic cylinders for bulk excavation.' },
]

const LOAD_OPTIONS = [
  { slug: 'river-sand', label: 'River Sand', color: '#cfae7c' },
  { slug: 'm-sand', label: 'M Sand / Robo', color: '#8f8a83' },
  { slug: 'aggregates', label: 'Aggregates (20mm)', color: '#6e6c6a' },
]

function InteractiveRig({ vehicleId, loadSlug, tipping, autoSpin }) {
  const rig = useRef()
  const stateRef = useRef({ spin: 0, tilt: 0, bounce: 0, load: loadSlug })

  useFrame((_, dt) => {
    const st = stateRef.current
    st.load = loadSlug
    const targetTilt = tipping ? 0.68 : 0
    st.tilt += (targetTilt - st.tilt) * Math.min(1, dt * 4.5)
    if (autoSpin && rig.current) {
      rig.current.rotation.y += dt * 0.22
    }
  })

  return (
    <group ref={rig} position={[0, 0, 0]}>
      {vehicleId === 'mining' ? (
        <group scale={0.58} position={[0, 0, 0]}>
          <MiningDumpTruck state={stateRef} />
        </group>
      ) : vehicleId === '14-wheel' ? (
        <group scale={0.78}>
          <Lorry state={stateRef} axles={4} length={11} cab="#E5BE65" bodyColor="#c8321e" loadSlug={loadSlug} stones={loadSlug === 'aggregates'} />
        </group>
      ) : vehicleId === '20-ton' ? (
        <group scale={0.74}>
          <Lorry state={stateRef} axles={4} length={12} cab="#c6972f" bodyColor="#d8be96" loadSlug={loadSlug} stones={loadSlug === 'aggregates'} />
        </group>
      ) : (
        <group scale={0.85}>
          <Lorry state={stateRef} axles={3} length={9.5} cab="#E5BE65" bodyColor="#473b28" loadSlug={loadSlug} stones={loadSlug === 'aggregates'} />
        </group>
      )}
      {/* Industrial turntable plinth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[6.4, 56]} />
        <meshStandardMaterial color="#2d2519" roughness={0.82} metalness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
        <ringGeometry args={[6.28, 6.42, 64]} />
        <meshBasicMaterial color="#E5BE65" transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

export default function FleetShowcase3D({ compact = false }) {
  const [vehicleId, setVehicleId] = useState('10-wheel')
  const [loadSlug, setLoadSlug] = useState('river-sand')
  const [tipping, setTipping] = useState(false)
  const [autoSpin, setAutoSpin] = useState(true)

  const currentVehicle = FLEET_MODES.find((v) => v.id === vehicleId) || FLEET_MODES[0]
  const currentLoad = LOAD_OPTIONS.find((l) => l.slug === loadSlug) || LOAD_OPTIONS[0]

  return (
    <div className="grid gap-6 overflow-hidden rounded-2xl border border-jl-yellow/25 bg-gradient-to-br from-[#2d2519] via-[#211c13] to-[#17130d] p-4 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] sm:p-6 lg:grid-cols-[1.25fr_0.95fr]">
      {/* 3D WebGL Stage */}
      <div className={`relative overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(circle_at_50%_40%,#FFFFFF_0%,#E5D5B8_72%)] ${compact ? 'h-[340px] sm:h-[400px]' : 'h-[360px] sm:h-[460px]'}`}>
        <Stage camera={{ position: [9.2, 4.6, 10.5], fov: 36 }} fog={false}>
          <InteractiveRig vehicleId={vehicleId} loadSlug={loadSlug} tipping={tipping} autoSpin={autoSpin} />
          <ContactShadows frames={1} resolution={256} position={[0, 0.01, 0]} opacity={0.55} scale={16} blur={2} />
          <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.35} maxPolarAngle={Math.PI / 2.1} target={[0, 1.4, 0]} />
        </Stage>

        {/* HUD Badges */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-jl-yellow/40 bg-[#211c13]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-jl-yellow">
            <RotateCw size={12} /> 	Explore Vehicle · Drag to Rotate
          </span>
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTipping((t) => !t)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition ${tipping ? 'border-jl-yellow bg-jl-yellow text-[#211c13]' : 'border-white/20 bg-[#211c13]/85 text-white hover:border-jl-yellow'}`}
            >
              <ArrowUpFromLine size={12} /> {tipping ? 'Lower Bed' : 'Hydraulic Unloading'}
            </button>
            <button
              type="button"
              onClick={() => setAutoSpin((a) => !a)}
              className="rounded-full border border-white/20 bg-[#211c13]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/85 transition hover:border-jl-yellow hover:text-jl-yellow"
            >
              {autoSpin ? 'Pause Rotation' : 'Auto Spin'}
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/75">
          <span className="rounded-md bg-black/50 px-2.5 py-1 font-semibold">
            {currentVehicle.name} · <span className="text-jl-yellow">{currentLoad.label}</span>
          </span>
          <span className="hidden rounded-md bg-black/50 px-2.5 py-1 text-white/60 sm:inline">Vehicle Preview</span>
        </div>
      </div>

      {/* Configurator Controls */}
      <div className="flex flex-col justify-between gap-5 py-1">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-jl-yellow">
            <Truck size={14} /> Fleet & Material Showcase
          </p>
          <h3 className="mt-2 font-display text-2xl uppercase text-white sm:text-3xl">{currentVehicle.name}</h3>
          <p className="mt-2 text-sm text-jl-ivory/75">{currentVehicle.desc}</p>

          {/* Vehicle selector */}
          <div className="mt-5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-jl-sand">1. Select Vehicle Class</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {FLEET_MODES.map((v) => {
                const active = v.id === vehicleId
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicleId(v.id)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-2.5 text-left transition ${active ? 'border-jl-yellow bg-jl-yellow/15 text-white shadow-[0_0_20px_-6px_rgba(229,190,101,0.5)]' : 'border-white/10 bg-white/[0.03] text-jl-ivory/75 hover:border-white/30'}`}
                  >
                    <span className="block text-xs font-extrabold uppercase tracking-wide">{v.name}</span>
                    <span className="mt-0.5 block text-[10px] uppercase tracking-wider text-jl-yellow/80">{v.tag}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Load selector */}
          <div className="mt-5">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-jl-sand">
              <Layers size={12} /> 2. Preview Material Load
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {LOAD_OPTIONS.map((l) => {
                const active = l.slug === loadSlug
                return (
                  <button
                    key={l.slug}
                    type="button"
                    onClick={() => setLoadSlug(l.slug)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${active ? 'border-jl-yellow bg-jl-yellow text-[#211c13]' : 'border-white/15 bg-white/5 text-jl-ivory/80 hover:border-white/35'}`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full border border-black/30" style={{ backgroundColor: l.color }} />
                    {l.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
          <Btn
            href={waLink(`Hello JL Sand Suppliers, I'd like today's rate for a ${currentVehicle.name} carrying ${currentLoad.label}.\nDelivery area: `)}
            variant="wa"
            icon={MessageCircle}
          >
            Quote This Load
          </Btn>
          <Btn to="/contact" variant="ghost">Custom Booking</Btn>
        </div>
      </div>
    </div>
  )
}
