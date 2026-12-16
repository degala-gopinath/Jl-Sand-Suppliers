import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF, Environment as DreiEnv } from '@react-three/drei'
import { assets } from '../config/site'

export { hasWebGL, usePrefersReducedMotion } from '../lib/motion'
import { hasWebGL, deviceTier } from '../lib/motion'

const existsCache = {}
export function useAssetExists(url) {
  const [ok, setOk] = useState(existsCache[url])
  useEffect(() => {
    if (existsCache[url] !== undefined || location.protocol === 'about:') return
    fetch(url, { method: 'HEAD' })
      .then((r) => { const t = r.headers.get('content-type') || ''; existsCache[url] = r.ok && !t.includes('text/html'); setOk(existsCache[url]) })
      .catch(() => { existsCache[url] = false; setOk(false) })
  }, [url])
  return !!ok
}

class Boundary extends Component {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  componentDidCatch(e) { console.warn('[3D] falling back:', e?.message) }
  render() { return this.state.err ? this.props.fallback : this.props.children }
}

function GLB({ url, scale = 1 }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} scale={scale} />
}

export function ModelOrProcedural({ url, procedural, scale }) {
  const exists = useAssetExists(url)
  if (!exists) return procedural
  return (
    <Boundary fallback={procedural}>
      <Suspense fallback={procedural}><GLB url={url} scale={scale} /></Suspense>
    </Boundary>
  )
}

function HDR() {
  const exists = useAssetExists(assets.environment)
  return exists ? <DreiEnv files={assets.environment} /> : null
}

export function Lights({ shadowSize = 40, shadows = true }) {
  return (
    <>
      <hemisphereLight args={['#cfe4ff', '#b89a72', 0.95]} />
      <directionalLight
        position={[24, 38, 22]}
        intensity={2.4}
        color="#fff3dc"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-left={-shadowSize / 2}
        shadow-camera-right={shadowSize / 2}
        shadow-camera-top={shadowSize / 2}
        shadow-camera-bottom={-shadowSize / 2}
        shadow-camera-far={120}
      />
      <directionalLight position={[-18, 12, -16]} intensity={0.75} color="#4d79ff" />
      <Suspense fallback={null}><HDR /></Suspense>
    </>
  )
}

/**
 * Guarded, viewport-aware Canvas: pauses frame loop when scrolled out of view
 * so offscreen 3D scenes consume zero GPU cycles.
 */
export function Stage({ children, fallback = null, camera = { position: [12, 5, 14], fov: 38 }, fog = true, shadows = true, className = '' }) {
  const [ok] = useState(hasWebGL)
  const [visible, setVisible] = useState(true)
  const wrapRef = useRef(null)
  // Lower pixel ratio and no real-time shadows on phones / mid-range devices.
  const tier = useMemo(deviceTier, [])
  const dpr = tier === 'high' ? [1, 1.5] : [1, 1.15]
  const castShadows = shadows && tier === 'high'

  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '120px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (!ok) return fallback
  return (
    <div ref={wrapRef} className={`relative h-full w-full ${className}`}>
      <Boundary fallback={fallback}>
        <Canvas
          shadows={castShadows}
          frameloop={visible ? 'always' : 'never'}
          dpr={dpr}
          gl={{ antialias: tier === 'high', alpha: true, powerPreference: 'high-performance' }}
          camera={camera}
          onCreated={({ gl }) => { gl.toneMappingExposure = 1.08 }}
        >
          {fog && <fog attach="fog" args={['#091134', 32, 130]} />}
          <Lights shadows={castShadows} />
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </Boundary>
    </div>
  )
}
