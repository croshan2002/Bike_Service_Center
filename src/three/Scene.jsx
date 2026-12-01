import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { PARTS, PART_BY_ID } from '../lib/content'
import { prefersReducedMotion } from '../lib/store'

const SNAP = 0.65 // how close (on the bench plane) a part must be to its slot to snap in
const LIFT = 2.6 // height a part is carried at

/* ---------------- materials ---------------- */
function useMats(theme) {
  return useMemo(
    () => ({
      alu: new THREE.MeshStandardMaterial({ color: '#c3c7cc', metalness: 0.85, roughness: 0.38 }),
      cast: new THREE.MeshStandardMaterial({ color: "#9ea4ab", metalness: 0.7, roughness: 0.55 }),
      black: new THREE.MeshStandardMaterial({ color: '#1f2226', metalness: 0.4, roughness: 0.6 }),
      steel: new THREE.MeshStandardMaterial({ color: '#d9dde2', metalness: 1, roughness: 0.22 }),
      ceramic: new THREE.MeshStandardMaterial({ color: '#f1efe8', roughness: 0.4 }),
      oil: new THREE.MeshStandardMaterial({ color: '#2b44ff', metalness: 0.3, roughness: 0.35 }),
      red: new THREE.MeshStandardMaterial({ color: '#c33b2f', roughness: 0.6 }),
      ghost: new THREE.MeshBasicMaterial({ color: theme === 'dark' ? '#8f9bff' : '#2b44ff', wireframe: true, transparent: true, opacity: 0.35, depthWrite: false }),
    }),
    [theme]
  )
}

/* ---------------- part models (built in code, origin at the part's centre) ---------------- */
function Fins({ r, h, n, mat, y0 = 0 }) {
  return Array.from({ length: n }, (_, i) => (
    <mesh key={i} position={[0, y0 + (i / (n - 1) - 0.5) * h, 0]} material={mat} castShadow>
      <boxGeometry args={[r * 2.25, 0.035, r * 2.25]} />
    </mesh>
  ))
}

function PartModel({ id, m, ghost }) {
  const g = ghost ? m.ghost : null
  switch (id) {
    case 'barrel':
      return (
        <group>
          <mesh material={g || m.cast} castShadow>
            <cylinderGeometry args={[0.32, 0.34, 0.8, 24]} />
          </mesh>
          {!ghost && <Fins r={0.34} h={0.7} n={7} mat={m.cast} />}
        </group>
      )
    case 'head':
      return (
        <group>
          <mesh material={g || m.alu} castShadow>
            <boxGeometry args={[0.82, 0.42, 0.82]} />
          </mesh>
          {!ghost && <Fins r={0.38} h={0.3} n={4} mat={m.alu} y0={0.02} />}
          <mesh material={g || m.alu} position={[0, 0.28, 0]}>
            <boxGeometry args={[0.5, 0.16, 0.6]} />
          </mesh>
        </group>
      )
    case 'plug':
      return (
        <group>
          <mesh material={g || m.ceramic} position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.065, 0.28, 16]} />
          </mesh>
          <mesh material={g || m.steel} position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.1, 6]} />
          </mesh>
          <mesh material={g || m.steel} position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.16, 12]} />
          </mesh>
        </group>
      )
    case 'oil':
      return (
        <group>
          <mesh material={g || m.oil} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.36, 24]} />
          </mesh>
          {!ghost && (
            <mesh material={m.black} position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.05, 24]} />
            </mesh>
          )}
        </group>
      )
    case 'air':
      return (
        <group>
          <mesh material={g || m.black} castShadow>
            <boxGeometry args={[0.56, 0.6, 0.72]} />
          </mesh>
          <mesh material={g || m.black} position={[0.4, -0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.12, 0.3, 16]} />
          </mesh>
        </group>
      )
    case 'clutch':
      return (
        <group>
          <mesh material={g || m.alu} castShadow>
            <cylinderGeometry args={[0.42, 0.46, 0.14, 32]} />
          </mesh>
          {!ghost &&
            Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2
              return (
                <mesh key={i} material={m.steel} position={[Math.cos(a) * 0.36, 0.08, Math.sin(a) * 0.36]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.04, 8]} />
                </mesh>
              )
            })}
        </group>
      )
    case 'sprocket':
      return <Sprocket mat={g || m.steel} />
    default:
      return null
  }
}

function Sprocket({ mat }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    const n = 15
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2
      const r = i % 2 ? 0.27 : 0.33
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.09, 0, Math.PI * 2, true)
    s.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false })
    g.rotateX(-Math.PI / 2)
    g.center()
    return g
  }, [])
  return <mesh geometry={geo} material={mat} castShadow />
}

/* ---------------- the fixed crankcase ---------------- */
function Crankcase({ m }) {
  return (
    <group>
      <mesh material={m.cast} position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.8, 1.5]} />
      </mesh>
      <mesh material={m.cast} position={[-0.2, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 1.58, 32]} />
      </mesh>
      {/* gearbox output shaft and mounting lugs */}
      <mesh material={m.steel} position={[-0.55, 0.48, -0.78]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.2, 12]} />
      </mesh>
      <mesh material={m.black} position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.06, 24]} />
      </mesh>
    </group>
  )
}

/* ---------------- one movable part ---------------- */
function Part({ part, m, fitted, canFit, onFit, dragging, setDragging }) {
  const ref = useRef()
  const restQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.random() * Math.PI * 2, 0)), [])
  const fitQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...part.rot)), [part.rot])
  const home = useRef(new THREE.Vector3(part.rest[0], 0.25, part.rest[2]))
  const goal = useRef(home.current.clone())
  const { camera, raycaster, gl } = useThree()
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -LIFT), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])
  const target = useMemo(() => new THREE.Vector3(...part.target), [part.target])
  const isDrag = dragging === part.id

  useEffect(() => {
    // reset
    if (!fitted && !isDrag) goal.current.copy(home.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitted])

  useFrame((_, dt) => {
    const o = ref.current
    if (!o) return
    const k = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * (isDrag ? 22 : 9))
    o.position.lerp(fitted ? target : goal.current, k)
    o.quaternion.slerp(fitted ? fitQ : isDrag ? fitQ : restQ, prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 8))
  })

  const move = (e) => {
    if (!isDrag) return
    const r = gl.domElement.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    raycaster.setFromCamera(ndc, camera)
    if (raycaster.ray.intersectPlane(plane, hit)) {
      goal.current.set(THREE.MathUtils.clamp(hit.x, -4, 4), LIFT, THREE.MathUtils.clamp(hit.z, -3, 3))
    }
  }
  const up = (e) => {
    if (!isDrag) return
    e.target.releasePointerCapture?.(e.pointerId)
    setDragging(null)
    const p = goal.current
    const d = Math.hypot(p.x - target.x, p.z - target.z)
    if (canFit && d < SNAP) onFit(part.id)
    else {
      // put it down where it was let go
      home.current.set(p.x, 0.25, p.z)
      goal.current.copy(home.current)
    }
  }

  return (
    <group
      ref={ref}
      position={home.current.toArray()}
      onPointerDown={(e) => {
        if (fitted) return
        e.stopPropagation()
        e.target.setPointerCapture?.(e.pointerId)
        setDragging(part.id)
        goal.current.set(ref.current.position.x, LIFT, ref.current.position.z)
      }}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (!fitted) document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <PartModel id={part.id} m={m} />
    </group>
  )
}

/* ---------------- ghost slots ---------------- */
function Ghost({ part, m, hot }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    const s = hot ? 1 + Math.sin(clock.elapsedTime * 8) * 0.03 : 1
    ref.current.scale.setScalar(s)
  })
  return (
    <group ref={ref} position={part.target} rotation={part.rot}>
      <PartModel id={part.id} m={m} ghost />
    </group>
  )
}

/* ---------------- bench ---------------- */
function Bench({ theme }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const g = c.getContext('2d')
    g.fillStyle = theme === 'dark' ? '#2a2d31' : '#a9adb2'
    g.fillRect(0, 0, 512, 512)
    // steel bench: brushed lines + a cutting mat grid in the middle
    for (let i = 0; i < 700; i++) {
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`
      g.fillRect(0, Math.random() * 512, 512, 1)
    }
    g.strokeStyle = theme === 'dark' ? 'rgba(143,155,255,0.25)' : 'rgba(43,68,255,0.22)'
    g.lineWidth = 1
    for (let i = 0; i <= 512; i += 32) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i, 512)
      g.stroke()
      g.beginPath()
      g.moveTo(0, i)
      g.lineTo(512, i)
      g.stroke()
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(2, 1.4)
    return t
  }, [theme])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.5, 6.6]} />
        <meshStandardMaterial map={tex} metalness={0.4} roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.12, 3.3]} >
        <boxGeometry args={[9.5, 0.24, 0.06]} />
        <meshStandardMaterial color="#2b44ff" />
      </mesh>
    </group>
  )
}

/* ---------------- camera: orthographic 3/4 view of the bench ---------------- */
function Iso() {
  const { camera, size } = useThree()
  useEffect(() => {
    camera.position.set(7, 8.5, 9)
    camera.lookAt(0, 0.6, 0)
    camera.zoom = Math.min(size.width / 7.8, size.height / 5.8)
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

export default function Scene({ theme, fitted, onFit, active }) {
  const m = useMats(theme)
  const [dragging, setDragging] = useState(null)
  const can = (p) => !p.needs || fitted.includes(p.needs)
  return (
    <Canvas
      className="bench__canvas"
      orthographic
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [7, 8.5, 9], zoom: 80, near: 0.1, far: 60 }}
      gl={{ alpha: true, antialias: true }}
      frameloop={active ? 'always' : 'never'}
      onPointerMissed={() => setDragging(null)}
    >
      <Iso />
      <ambientLight intensity={theme === 'dark' ? 0.45 : 0.8} />
      <directionalLight position={[3, 9, 5]} intensity={theme === 'dark' ? 1.8 : 2.2} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.5} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 1, 1]} color="#c8d0ff" />
      </Environment>
      <Bench theme={theme} />
      <Crankcase m={m} />
      {PARTS.filter((p) => !fitted.includes(p.id) && can(p)).map((p) => (
        <Ghost key={p.id} part={p} m={m} hot={dragging === p.id} />
      ))}
      {PARTS.map((p) => (
        <Part
          key={p.id}
          part={p}
          m={m}
          fitted={fitted.includes(p.id)}
          canFit={can(p)}
          onFit={onFit}
          dragging={dragging}
          setDragging={setDragging}
          
        />
      ))}
      <ContactShadows position={[0, 0.002, 0]} opacity={0.45} scale={10} blur={2.2} far={3} resolution={512} />
    </Canvas>
  )
}

export { PART_BY_ID }
