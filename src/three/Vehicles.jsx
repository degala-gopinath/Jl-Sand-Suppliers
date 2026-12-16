import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M } from './materials'
import { products } from '../config/site'

// Conventions: vehicles face +X, axles run along Z, units ≈ metres.
// Each vehicle reads a mutable `state` ref: { spin, tilt, bounce, load }

const swatch = (slug) => products.find((p) => p.slug === slug).swatch

/* ───────── Instanced wheel treads & hub bolts (cuts ~78 draw calls per wheel down to 2) ───────── */
export function Wheel({ radius = 1, width = 0.6, rimColor = 'yellow', dual = false, flip = false }) {
  const lugs = Math.min(28, Math.max(16, Math.round(radius * 22)))
  const treadsRef = useRef()
  const boltsRef = useRef()
  const rimMat = rimColor === 'yellow' ? M.rim() : M.rimGrey()

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const offsets = dual ? [0, (flip ? 1 : -1) * width * 1.05] : [0]

    if (treadsRef.current) {
      let idx = 0
      for (const zOff of offsets) {
        for (let i = 0; i < lugs; i++) {
          const a = (i / lugs) * Math.PI * 2
          const side = i % 2 ? 1 : -1
          dummy.position.set(
            Math.cos(a) * radius * 0.97,
            Math.sin(a) * radius * 0.97,
            zOff + side * width * 0.24,
          )
          dummy.rotation.set(0, 0, a + side * 0.35)
          dummy.updateMatrix()
          treadsRef.current.setMatrixAt(idx++, dummy.matrix)
        }
      }
      treadsRef.current.instanceMatrix.needsUpdate = true
    }

    if (boltsRef.current) {
      let idx = 0
      for (const zOff of offsets) {
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2
          dummy.position.set(
            Math.cos(a) * radius * 0.4,
            Math.sin(a) * radius * 0.4,
            zOff + (flip ? -1 : 1) * width * 0.5,
          )
          dummy.rotation.set(Math.PI / 2, 0, 0)
          dummy.updateMatrix()
          boltsRef.current.setMatrixAt(idx++, dummy.matrix)
        }
      }
      boltsRef.current.instanceMatrix.needsUpdate = true
    }
  }, [lugs, radius, width, dual, flip])

  const offsets = dual ? [0, (flip ? 1 : -1) * width * 1.05] : [0]

  return (
    <group>
      {offsets.map((zOff, oi) => (
        <group key={oi} position={[0, 0, zOff]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.95, radius * 0.95, width, 28, 1]} />
            <primitive object={M.rubber()} attach="material" />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, 0, (s * width) / 2]}>
              <torusGeometry args={[radius * 0.82, radius * 0.13, 8, 28]} />
              <primitive object={M.rubber()} attach="material" />
            </mesh>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, (flip ? -1 : 1) * width * 0.08]}>
            <cylinderGeometry args={[radius * 0.6, radius * 0.6, width * 0.9, 22]} />
            <primitive object={rimMat} attach="material" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, (flip ? -1 : 1) * width * 0.5]}>
            <cylinderGeometry args={[radius * 0.25, radius * 0.3, width * 0.12, 16]} />
            <primitive object={M.steel()} attach="material" />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={treadsRef} args={[null, null, lugs * offsets.length]} material={M.rubber()}>
        <boxGeometry args={[radius * 0.16, radius * 0.09, width * 0.46]} />
      </instancedMesh>
      <instancedMesh ref={boltsRef} args={[null, null, 10 * offsets.length]} material={M.chrome()}>
        <cylinderGeometry args={[radius * 0.035, radius * 0.035, width * 0.16, 6]} />
      </instancedMesh>
    </group>
  )
}

/* Wheel that spins from state.spin */
function SpinWheel({ state, factor = 1, position, ...p }) {
  const ref = useRef()
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = -(state.current.spin || 0) * factor
  })
  return (
    <group position={position}>
      <group ref={ref}>
        <Wheel {...p} />
      </group>
    </group>
  )
}

/* ───────── Heap of loose material for truck beds & piles (instanced stones = 1 draw call) ───────── */
export function LoadHeap({ length, width, height, slug = 'river-sand', stones = false, seed = 1 }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(length, width, 28, 16)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    let s = seed * 9301
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (length / 2), z = pos.getZ(i) / (width / 2)
      const d = Math.max(Math.abs(x) ** 2.2, Math.abs(z) ** 2.2)
      const h = height * Math.max(0, 1 - d) ** 0.7 + (r() - 0.5) * height * 0.08
      pos.setY(i, Math.max(0, h))
    }
    g.computeVertexNormals()
    return g
  }, [length, width, height, seed])

  const sw = swatch(slug)
  const rocksRef = useRef()
  const rocks = useMemo(() => {
    if (!stones) return []
    let s = seed * 777
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    return Array.from({ length: 120 }).map(() => {
      const x = (r() - 0.5) * length * 0.85, z = (r() - 0.5) * width * 0.85
      const d = Math.max(Math.abs(x / (length / 2)) ** 2.2, Math.abs(z / (width / 2)) ** 2.2)
      return { x, z, y: height * Math.max(0, 1 - d) ** 0.7, s: 0.06 + r() * 0.1, rot: [r() * 3, r() * 3, r() * 3], c: sw.grains[Math.floor(r() * sw.grains.length)] }
    })
  }, [stones, length, width, height, seed, sw])

  useLayoutEffect(() => {
    if (!stones || !rocksRef.current) return
    const dummy = new THREE.Object3D()
    const col = new THREE.Color()
    rocks.forEach((k, i) => {
      dummy.position.set(k.x, k.y, k.z)
      dummy.rotation.set(...k.rot)
      dummy.scale.setScalar(k.s)
      dummy.updateMatrix()
      rocksRef.current.setMatrixAt(i, dummy.matrix)
      rocksRef.current.setColorAt(i, col.set(k.c))
    })
    rocksRef.current.instanceMatrix.needsUpdate = true
    if (rocksRef.current.instanceColor) rocksRef.current.instanceColor.needsUpdate = true
  }, [stones, rocks])

  return (
    <group>
      <mesh geometry={geo} receiveShadow castShadow>
        <primitive object={M.load(sw)} attach="material" />
      </mesh>
      {stones && (
        <instancedMesh ref={rocksRef} args={[null, null, rocks.length]} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial roughness={0.95} flatShading />
        </instancedMesh>
      )}
    </group>
  )
}

/* ───────── Hydraulic cylinder between two moving points ───────── */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _dn = new THREE.Vector3()
function Hydraulic({ getA, getB, radius = 0.14 }) {
  const barrel = useRef(), rod = useRef()
  useFrame(() => {
    getA(_a); getB(_b)
    _d.subVectors(_b, _a)
    const len = _d.length() || 0.001
    _dn.copy(_d).divideScalar(len)
    _q.setFromUnitVectors(_up, _dn)
    const bl = Math.min(len, 1.6)
    barrel.current.position.copy(_a).addScaledVector(_d, bl / 2 / len)
    barrel.current.quaternion.copy(_q)
    barrel.current.scale.set(1, bl, 1)
    rod.current.position.copy(_a).addScaledVector(_d, 0.5)
    rod.current.quaternion.copy(_q)
    rod.current.scale.set(1, len, 1)
  })
  return (
    <group>
      <mesh ref={barrel} castShadow>
        <cylinderGeometry args={[radius, radius, 1, 12]} />
        <primitive object={M.steel()} attach="material" />
      </mesh>
      <mesh ref={rod}>
        <cylinderGeometry args={[radius * 0.55, radius * 0.55, 1, 10]} />
        <primitive object={M.rod()} attach="material" />
      </mesh>
    </group>
  )
}

function Box({ args, position, rotation, mat, cast = true }) {
  return (
    <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow>
      <boxGeometry args={args} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}

function Rail({ from, to, r = 0.035 }) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
  const d = b.clone().sub(a)
  const q = new THREE.Quaternion().setFromUnitVectors(_up, d.clone().normalize())
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q}>
      <cylinderGeometry args={[r, r, d.length(), 6]} />
      <primitive object={M.steel()} attach="material" />
    </mesh>
  )
}

/* ───────── Mining dump truck (hero vehicle) ───────── */
const _zAxis = new THREE.Vector3(0, 0, 1)
const _bodyAnchor = new THREE.Vector3(4.2, -0.1, 0)
const _pivotVec = new THREE.Vector3(-3.6, 2.35, 0)

export function MiningDumpTruck({ state, scale = 1 }) {
  const body = useRef()
  const root = useRef()
  const R = 1.45
  const pivot = [-3.6, 2.35, 0]
  const loadRefs = { 'river-sand': useRef(), 'm-sand': useRef(), aggregates: useRef() }

  const sideGeo = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0); s.lineTo(7.2, 0); s.lineTo(7.4, 1.9); s.lineTo(9.0, 2.4); s.lineTo(9.0, 2.6)
    s.lineTo(7.0, 2.6); s.lineTo(-0.5, 2.1); s.lineTo(-0.6, 1.2); s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 })
  }, [])

  useFrame(() => {
    const st = state.current
    body.current.rotation.z = st.tilt || 0
    root.current.position.y = (st.bounce || 0) * 0.04
    root.current.rotation.z = (st.bounce || 0) * 0.004
    for (const k in loadRefs) if (loadRefs[k].current) loadRefs[k].current.visible = (st.load || 'river-sand') === k
  })

  const getB = (side) => (v) => {
    v.copy(_bodyAnchor).setZ(side * 1.2)
    v.applyAxisAngle(_zAxis, state.current.tilt || 0)
    v.add(_pivotVec)
    v.y += (state.current.bounce || 0) * 0.04
  }
  const getA = (side) => (v) => v.set(1.6, 1.25, side * 1.2)

  return (
    <group scale={scale}>
      <SpinWheel state={state} factor={1} position={[3.2, R, 2.05]} radius={R} width={0.95} />
      <SpinWheel state={state} factor={1} position={[3.2, R, -2.05]} radius={R} width={0.95} flip />
      <SpinWheel state={state} factor={1} position={[-2.7, R, 1.95]} radius={R} width={0.85} dual flip />
      <SpinWheel state={state} factor={1} position={[-2.7, R, -1.95]} radius={R} width={0.85} dual />

      <group ref={root}>
        <Box args={[8.6, 0.5, 0.35]} position={[0.2, 1.35, 0.8]} mat={M.steel()} />
        <Box args={[8.6, 0.5, 0.35]} position={[0.2, 1.35, -0.8]} mat={M.steel()} />
        <Box args={[0.6, 0.45, 4.0]} position={[3.2, R, 0]} mat={M.steel()} />
        <Box args={[1.2, 0.9, 2.6]} position={[-2.7, R, 0]} mat={M.steel()} />
        {[1, -1].map((s) => (
          <group key={s}>
            <mesh position={[3.0, 2.1, s * 1.3]} castShadow><cylinderGeometry args={[0.2, 0.2, 1.3, 12]} /><primitive object={M.chrome()} attach="material" /></mesh>
            <mesh position={[3.0, 2.6, s * 1.3]}><cylinderGeometry args={[0.28, 0.28, 0.5, 12]} /><primitive object={M.paint()} attach="material" /></mesh>
          </group>
        ))}
        <Box args={[1.8, 1.9, 2.6]} position={[3.8, 2.5, 0]} mat={M.paint()} />
        <Box args={[0.12, 1.5, 2.2]} position={[4.75, 2.45, 0]} mat={M.dark()} />
        {Array.from({ length: 9 }).map((_, i) => (
          <Box key={i} args={[0.06, 0.08, 2.1]} position={[4.83, 1.85 + i * 0.15, 0]} mat={M.steel()} cast={false} />
        ))}
        <Box args={[0.45, 0.6, 4.4]} position={[4.9, 1.25, 0]} mat={M.paint()} />
        {[1.5, -1.5].map((z) => (
          <group key={z}>
            <Box args={[0.1, 0.35, 0.55]} position={[5.14, 1.35, z]} mat={M.light()} cast={false} />
            <Box args={[0.08, 0.15, 0.2]} position={[5.14, 1.05, z]} mat={M.amber()} cast={false} />
          </group>
        ))}
        <Box args={[2.8, 0.14, 5.0]} position={[3.75, 3.5, 0]} mat={M.paint()} />
        {[2.45, -2.45].map((z) => (
          <group key={z}>
            <Rail from={[2.4, 3.55, z]} to={[2.4, 4.4, z]} />
            <Rail from={[5.1, 3.55, z]} to={[5.1, 4.4, z]} />
            <Rail from={[2.4, 4.4, z]} to={[5.1, 4.4, z]} />
            <Rail from={[2.4, 4.0, z]} to={[5.1, 4.0, z]} r={0.025} />
          </group>
        ))}
        <Rail from={[5.1, 4.4, 2.45]} to={[5.1, 4.4, -2.45]} />
        {Array.from({ length: 7 }).map((_, i) => (
          <Box key={i} args={[0.35, 0.05, 0.9]} position={[5.0 - i * 0.05, 0.8 + i * 0.4, -1.9]} mat={M.steel()} cast={false} />
        ))}
        <Rail from={[5.25, 0.6, -1.45]} to={[4.9, 3.5, -1.45]} />
        <Rail from={[5.25, 0.6, -2.35]} to={[4.9, 3.5, -2.35]} />
        <group position={[3.4, 4.4, 1.35]}>
          <Box args={[2.1, 1.7, 1.9]} position={[0, 0.2, 0]} mat={M.paint()} />
          <Box args={[0.05, 1.05, 1.55]} position={[1.07, 0.35, 0]} mat={M.glass()} cast={false} />
          <Box args={[1.6, 1.0, 0.05]} position={[0.1, 0.35, 0.96]} mat={M.glass()} cast={false} />
          <Box args={[1.6, 1.0, 0.05]} position={[0.1, 0.35, -0.96]} mat={M.glass()} cast={false} />
          <Box args={[2.3, 0.12, 2.1]} position={[0, 1.1, 0]} mat={M.paint()} />
          <Box args={[0.2, 0.12, 0.5]} position={[1.0, 1.2, 0.5]} mat={M.light()} cast={false} />
          <Box args={[0.2, 0.12, 0.5]} position={[1.0, 1.2, -0.5]} mat={M.light()} cast={false} />
          <mesh position={[0.4, 1.3, -0.7]}><sphereGeometry args={[0.1, 10, 8]} /><primitive object={M.amber()} attach="material" /></mesh>
        </group>
        {[-0.6, 0.6].map((z) => (
          <mesh key={z} position={[2.6, 4.0, z - 0.6]} castShadow><cylinderGeometry args={[0.28, 0.28, 0.9, 14]} /><primitive object={M.dark()} attach="material" /></mesh>
        ))}
        <mesh position={[2.3, 4.7, -1.8]} castShadow><cylinderGeometry args={[0.1, 0.12, 1.6, 10]} /><primitive object={M.steel()} attach="material" /></mesh>
        <Box args={[1.6, 1.0, 0.7]} position={[0.8, 1.6, 1.55]} mat={M.paint()} />
        <Box args={[1.4, 1.0, 0.7]} position={[0.8, 1.6, -1.55]} mat={M.dark()} />
        {[1.95, -1.95].map((z) => <Box key={z} args={[0.06, 0.9, 1.4]} position={[-4.1, 1.0, z]} mat={M.rubber()} />)}
        {[1.4, -1.4].map((z) => <Box key={z} args={[0.06, 0.18, 0.4]} position={[-4.35, 1.5, z]} mat={M.red()} cast={false} />)}

        <group position={pivot}>
          <group ref={body}>
            <group position={[-1.1, 0.05, 0]}>
              <mesh geometry={sideGeo} position={[0, 0, 2.08]} castShadow receiveShadow><primitive object={M.paint()} attach="material" /></mesh>
              <mesh geometry={sideGeo} position={[0, 0, -2.2]} castShadow receiveShadow><primitive object={M.paint()} attach="material" /></mesh>
              <Box args={[7.5, 0.18, 4.3]} position={[3.45, 0.05, 0]} mat={M.paint()} />
              <Box args={[0.18, 2.3, 4.3]} position={[7.25, 1.1, 0]} rotation={[0, 0, 0.1]} mat={M.paint()} />
              <Box args={[1.9, 0.14, 4.5]} position={[8.05, 2.42, 0]} rotation={[0, 0, -0.08]} mat={M.paint()} />
              {[0.8, 2.2, 3.6, 5.0, 6.4].map((x) => (
                <group key={x}>
                  <Box args={[0.16, 2.0, 0.12]} position={[x, 1.05, 2.27]} mat={M.paint()} />
                  <Box args={[0.16, 2.0, 0.12]} position={[x, 1.05, -2.27]} mat={M.paint()} />
                </group>
              ))}
              {[1.5, 3.4, 5.4].map((x) => <Box key={x} args={[0.22, 0.25, 4.5]} position={[x, -0.12, 0]} mat={M.paint()} />)}
              <Box args={[7.6, 0.16, 0.2]} position={[3.4, 2.38, 2.2]} rotation={[0, 0, 0.065]} mat={M.paint()} />
              <Box args={[7.6, 0.16, 0.2]} position={[3.4, 2.38, -2.2]} rotation={[0, 0, 0.065]} mat={M.paint()} />
              <group position={[3.4, 0.15, 0]}>
                <group ref={loadRefs['river-sand']}><LoadHeap length={7.2} width={4.1} height={2.5} slug="river-sand" seed={2} /></group>
                <group ref={loadRefs['m-sand']} visible={false}><LoadHeap length={7.2} width={4.1} height={2.4} slug="m-sand" seed={4} /></group>
                <group ref={loadRefs.aggregates} visible={false}><LoadHeap length={7.2} width={4.1} height={2.3} slug="aggregates" stones seed={6} /></group>
              </group>
            </group>
          </group>
        </group>
        <Hydraulic getA={getA(1)} getB={getB(1)} radius={0.17} />
        <Hydraulic getA={getA(-1)} getB={getB(-1)} radius={0.17} />
      </group>
    </group>
  )
}

/* ───────── Indian tipper / sand lorry (supports live load switching & tipping) ───────── */
export function Lorry({ state, axles = 3, cab = '#e8a400', bodyColor = '#c8321e', loadSlug = 'river-sand', stones = false, length = 9.5, scale = 1 }) {
  const body = useRef(), root = useRef()
  const R = 0.55
  const bodyLen = length - 2.6
  useFrame(() => {
    const st = state.current
    if (body.current) body.current.rotation.z = st.tilt || 0
    if (root.current) root.current.position.y = (st.bounce || 0) * 0.03
  })
  const front = length / 2 - 0.9
  const rearAxles = axles === 3 ? [-bodyLen / 2 + 0.6, -bodyLen / 2 + 2.0] : [-bodyLen / 2 + 0.5, -bodyLen / 2 + 1.75]
  const frontAxles = axles >= 4 ? [front, front - 1.5] : [front]
  const cabMat = M.lorryCab(cab), bodyMat = M.lorryCab(bodyColor)
  return (
    <group scale={scale}>
      {frontAxles.map((x) => [1.05, -1.05].map((z) => <SpinWheel key={x + '' + z} state={state} factor={2.6} position={[x, R, z]} radius={R} width={0.32} rimColor="grey" flip={z < 0} />))}
      {rearAxles.map((x) => [1.0, -1.0].map((z) => <SpinWheel key={x + '' + z} state={state} factor={2.6} position={[x, R, z]} radius={R} width={0.3} dual rimColor="grey" flip={z > 0} />))}
      <group ref={root}>
        <Box args={[length - 0.4, 0.3, 0.9]} position={[0, 0.85, 0]} mat={M.steel()} />
        <group position={[length / 2 - 1.05, 0, 0]}>
          <Box args={[1.9, 1.5, 2.35]} position={[0, 1.85, 0]} mat={cabMat} />
          <Box args={[1.6, 0.9, 2.3]} position={[-0.1, 3.0, 0]} mat={cabMat} />
          <Box args={[0.05, 0.75, 2.1]} position={[0.71, 3.0, 0]} rotation={[0, 0, 0.12]} mat={M.glass()} cast={false} />
          <Box args={[1.1, 0.65, 0.05]} position={[-0.05, 3.0, 1.17]} mat={M.glass()} cast={false} />
          <Box args={[1.1, 0.65, 0.05]} position={[-0.05, 3.0, -1.17]} mat={M.glass()} cast={false} />
          <Box args={[0.08, 0.7, 1.4]} position={[0.97, 1.75, 0]} mat={M.dark()} />
          {Array.from({ length: 5 }).map((_, i) => <Box key={i} args={[0.04, 0.05, 1.35]} position={[1.02, 1.5 + i * 0.13, 0]} mat={M.chrome()} cast={false} />)}
          <Box args={[0.3, 0.35, 2.5]} position={[1.0, 1.05, 0]} mat={M.dark()} />
          {[0.9, -0.9].map((z) => <Box key={z} args={[0.06, 0.22, 0.32]} position={[0.98, 1.4, z]} mat={M.light()} cast={false} />)}
          <Box args={[1.7, 0.08, 2.4]} position={[-0.1, 3.5, 0]} mat={M.dark()} />
          {[1.25, -1.25].map((z) => <Box key={z} args={[0.05, 0.3, 0.18]} position={[0.85, 2.9, z * 1.05]} mat={M.chrome()} cast={false} />)}
        </group>
        <group position={[-length / 2 + 0.3, 1.1, 0]}>
          <group ref={body}>
            <group position={[bodyLen / 2, 0, 0]}>
              <Box args={[bodyLen, 0.15, 2.4]} position={[0, 0.08, 0]} mat={bodyMat} />
              <Box args={[bodyLen, 1.2, 0.08]} position={[0, 0.7, 1.2]} mat={bodyMat} />
              <Box args={[bodyLen, 1.2, 0.08]} position={[0, 0.7, -1.2]} mat={bodyMat} />
              <Box args={[0.1, 1.5, 2.45]} position={[bodyLen / 2, 0.85, 0]} mat={bodyMat} />
              <Box args={[0.1, 1.2, 2.4]} position={[-bodyLen / 2, 0.7, 0]} mat={bodyMat} />
              {Array.from({ length: Math.floor(bodyLen / 1.1) }).map((_, i) => (
                <group key={i}>
                  <Box args={[0.1, 1.2, 0.06]} position={[-bodyLen / 2 + 0.6 + i * 1.1, 0.7, 1.25]} mat={M.steel()} cast={false} />
                  <Box args={[0.1, 1.2, 0.06]} position={[-bodyLen / 2 + 0.6 + i * 1.1, 0.7, -1.25]} mat={M.steel()} cast={false} />
                </group>
              ))}
              <Box args={[bodyLen, 0.08, 0.12]} position={[0, 1.32, 1.24]} mat={M.paintClean()} />
              <Box args={[bodyLen, 0.08, 0.12]} position={[0, 1.32, -1.24]} mat={M.paintClean()} />
              <group position={[0, 0.15, 0]}><LoadHeap key={loadSlug} length={bodyLen - 0.2} width={2.3} height={1.7} slug={loadSlug} stones={stones || loadSlug === 'aggregates' || loadSlug === 'kankara'} seed={axles} /></group>
            </group>
          </group>
        </group>
        {[1.15, -1.15].map((z) => <Box key={z} args={[0.05, 0.12, 0.3]} position={[-length / 2 + 0.2, 0.95, z]} mat={M.red()} cast={false} />)}
      </group>
    </group>
  )
}

/* ───────── Excavator ───────── */
export function Excavator({ state }) {
  const upper = useRef(), boom = useRef(), arm = useRef()
  useFrame(({ clock }) => {
    const t = state?.current?.time ?? clock.elapsedTime
    upper.current.rotation.y = Math.sin(t * 0.3) * 0.6
    boom.current.rotation.z = -0.5 + Math.sin(t * 0.6) * 0.15
    arm.current.rotation.z = -1.3 + Math.sin(t * 0.6 + 1) * 0.3
  })
  return (
    <group>
      {[1.2, -1.2].map((z) => (
        <group key={z} position={[0, 0.5, z]}>
          <Box args={[4.2, 0.9, 0.7]} position={[0, 0, 0]} mat={M.dark()} />
          {Array.from({ length: 22 }).map((_, i) => <Box key={i} args={[0.1, 0.95, 0.75]} position={[-2 + i * 0.19, 0, 0]} mat={M.steel()} cast={false} />)}
        </group>
      ))}
      <group ref={upper} position={[0, 1.15, 0]}>
        <Box args={[3.2, 1.1, 2.6]} position={[-0.4, 0.55, 0]} mat={M.paint()} />
        <Box args={[1.2, 1.4, 1.0]} position={[0.6, 1.8, 0.75]} mat={M.paint()} />
        <Box args={[0.05, 1.1, 0.85]} position={[1.21, 1.85, 0.75]} mat={M.glass()} cast={false} />
        <Box args={[0.9, 0.8, 2.5]} position={[-1.8, 0.7, 0]} mat={M.dark()} />
        <group ref={boom} position={[0.9, 1.2, -0.3]}>
          <Box args={[3.6, 0.5, 0.5]} position={[1.8, 0, 0]} mat={M.paint()} />
          <group ref={arm} position={[3.6, 0, 0]}>
            <Box args={[2.6, 0.38, 0.38]} position={[1.3, 0, 0]} mat={M.paint()} />
            <group position={[2.6, 0, 0]} rotation={[0, 0, -0.8]}>
              <Box args={[0.9, 0.8, 1.0]} position={[0.3, -0.3, 0]} mat={M.steel()} />
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}
