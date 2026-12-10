import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { PARTS, PART_BY_ID } from '../lib/content'
import { prefersReducedMotion } from '../lib/store'

const SNAP = 0.65 // how close (on the bench plane) a part must be to its slot to snap in
const LIFT = 2.6 // height a part is carried at

/* ---------------- materials ---------------- */
// Procedural grain used as bump map so cast and brushed metal catch the light unevenly.
function grainTexture(kind) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 256, 256)
  if (kind === 'cast') {
    // sand-cast speckle
    for (let i = 0; i < 6000; i++) {
      const v = 100 + Math.random() * 60
      g.fillStyle = `rgb(${v},${v},${v})`
      g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 1.5, 1 + Math.random() * 1.5)
    }
  } else {
    // machined: fine lines
    for (let i = 0; i < 500; i++) {
      const v = 110 + Math.random() * 40
      g.fillStyle = `rgb(${v},${v},${v})`
      g.fillRect(0, Math.random() * 256, 256, 1)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(2, 2)
  return t
}

function useMats(theme) {
  return useMemo(() => {
    const cast = grainTexture('cast')
    const machined = grainTexture('machined')
    const std = (o) => new THREE.MeshStandardMaterial(o)
    return {
      alu: std({ color: '#b9bec4', metalness: 0.9, roughness: 0.42, bumpMap: cast, bumpScale: 0.6 }),
      cast: std({ color: '#7d838a', metalness: 0.75, roughness: 0.6, bumpMap: cast, bumpScale: 1.2 }),
      // black crinkle-finish paint on the barrel and covers
      paint: std({ color: '#5a6068', metalness: 0.55, roughness: 0.5, bumpMap: cast, bumpScale: 0.8 }),
      black: std({ color: '#1b1d20', metalness: 0.3, roughness: 0.7 }),
      rubber: std({ color: '#111214', metalness: 0, roughness: 0.95 }),
      steel: std({ color: '#d4d8dd', metalness: 1, roughness: 0.28, bumpMap: machined, bumpScale: 0.3 }),
      zinc: std({ color: '#b8bcae', metalness: 0.9, roughness: 0.4 }),
      brass: std({ color: '#c8a24a', metalness: 1, roughness: 0.3 }),
      ceramic: std({ color: '#f3f0e6', roughness: 0.25 }),
      oil: std({ color: '#2b44ff', metalness: 0.35, roughness: 0.4 }),
      gasket: std({ color: '#c9b48a', roughness: 0.9 }),
      ghost: new THREE.MeshBasicMaterial({ color: theme === 'dark' ? '#8f9bff' : '#2b44ff', wireframe: true, transparent: true, opacity: 0.35, depthWrite: false }),
    }
  }, [theme])
}

/* ---------------- small building blocks ---------------- */
// Hex-head bolt lying along +Y at its position (rotate the parent to aim it).
function Bolt({ position, rotation, size = 0.045, len = 0.04, mat }) {
  return (
    <mesh position={position} rotation={rotation} material={mat} castShadow>
      <cylinderGeometry args={[size, size, len, 6]} />
    </mesh>
  )
}

// A ring of bolts around a circle in the XZ plane at height y.
function BoltRing({ r, n, y, size, mat, phase = 0 }) {
  return Array.from({ length: n }, (_, i) => {
    const a = phase + (i / n) * Math.PI * 2
    return <Bolt key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} size={size} mat={mat} />
  })
}

// Round cooling fins: thin discs stacked up a cylinder (a real barrel has round fins, not square plates).
function Fins({ r, h, n, mat, y0 = 0, grow = 0.09 }) {
  return Array.from({ length: n }, (_, i) => (
    <mesh key={i} position={[0, y0 + (i / (n - 1) - 0.5) * h, 0]} material={mat} castShadow receiveShadow>
      <cylinderGeometry args={[r + grow, r + grow * 0.85, 0.032, 32]} />
    </mesh>
  ))
}

// Straight fins running front to back on the head (they run along the airflow on real air-cooled heads).
function HeadFins({ mat, ghost }) {
  if (ghost) return null
  return Array.from({ length: 6 }, (_, i) => (
    <mesh key={i} position={[(i / 5 - 0.5) * 0.62, 0.02, 0]} material={mat} castShadow>
      <boxGeometry args={[0.04, 0.34, 0.9]} />
    </mesh>
  ))
}

/* ---------------- part models (built in code, origin at the part's centre) ---------------- */
function PartModel({ id, m, ghost }) {
  const g = ghost ? m.ghost : null
  switch (id) {
    case 'barrel':
      return (
        <group>
          <mesh material={g || m.paint} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.34, 0.8, 32]} />
          </mesh>
          {!ghost && <Fins r={0.34} h={0.66} n={8} mat={m.paint} />}
          {/* machined top and bottom flanges with studs */}
          <mesh material={g || m.alu} position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.43, 0.43, 0.06, 32]} />
          </mesh>
          <mesh material={g || m.alu} position={[0, -0.4, 0]} castShadow>
            <cylinderGeometry args={[0.43, 0.43, 0.06, 32]} />
          </mesh>
          {!ghost && <BoltRing r={0.37} n={4} y={0.45} size={0.04} mat={m.steel} phase={Math.PI / 4} />}
        </group>
      )
    case 'head':
      return (
        <group>
          <RoundedBox args={[0.82, 0.42, 0.82]} radius={0.05} smoothness={3} material={g || m.alu} castShadow receiveShadow />
          <HeadFins mat={m.alu} ghost={ghost} />
          {/* cam cover */}
          <RoundedBox args={[0.58, 0.16, 0.66]} radius={0.04} smoothness={3} position={[0, 0.28, 0]} material={g || m.cast} castShadow />
          {!ghost && (
            <>
              <Bolt position={[0.22, 0.37, 0.25]} mat={m.steel} />
              <Bolt position={[-0.22, 0.37, 0.25]} mat={m.steel} />
              <Bolt position={[0.22, 0.37, -0.25]} mat={m.steel} />
              <Bolt position={[-0.22, 0.37, -0.25]} mat={m.steel} />
              {/* exhaust stub and its flange */}
              <mesh material={m.steel} position={[0, -0.04, 0.5]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 0.18, 20]} />
              </mesh>
              <mesh material={m.alu} position={[0, -0.04, 0.43]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.17, 0.17, 0.04, 20]} />
              </mesh>
              {/* spark plug boss */}
              <mesh material={m.alu} position={[0.3, 0.22, 0.3]} rotation={[0.55, 0, -0.55]}>
                <cylinderGeometry args={[0.1, 0.12, 0.1, 6]} />
              </mesh>
            </>
          )}
        </group>
      )
    case 'plug':
      return (
        <group>
          {/* terminal nut, ribbed ceramic insulator, hex, gasket washer, thread, electrode */}
          <mesh material={g || m.steel} position={[0, 0.33, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.08, 10]} />
          </mesh>
          <mesh material={g || m.ceramic} position={[0, 0.17, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.065, 0.28, 20]} />
          </mesh>
          {!ghost &&
            [0.1, 0.16, 0.22].map((y) => (
              <mesh key={y} material={m.ceramic} position={[0, y, 0]}>
                <cylinderGeometry args={[0.072, 0.072, 0.015, 20]} />
              </mesh>
            ))}
          <mesh material={g || m.steel} position={[0, -0.02, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.1, 6]} />
          </mesh>
          <mesh material={g || m.zinc} position={[0, -0.09, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.025, 20]} />
          </mesh>
          <mesh material={g || m.zinc} position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.16, 16]} />
          </mesh>
          {!ghost && (
            <mesh material={m.steel} position={[0.02, -0.27, 0]} rotation={[0, 0, 0.6]}>
              <boxGeometry args={[0.04, 0.012, 0.012]} />
            </mesh>
          )}
        </group>
      )
    case 'oil':
      return (
        <group>
          {/* painted canister with a rolled seam, domed end, knurled grip band and rubber seal */}
          <mesh material={g || m.oil} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.36, 32]} />
          </mesh>
          <mesh material={g || m.oil} position={[0, 0.18, 0]} scale={[1, 0.35, 1]} castShadow>
            <sphereGeometry args={[0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {!ghost && (
            <>
              <mesh material={m.zinc} position={[0, -0.17, 0]}>
                <cylinderGeometry args={[0.205, 0.205, 0.05, 32]} />
              </mesh>
              <mesh material={m.black} position={[0, -0.2, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 0.05, 32]} />
              </mesh>
              <mesh material={m.rubber} position={[0, -0.225, 0]}>
                <torusGeometry args={[0.13, 0.018, 8, 32]} />
              </mesh>
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2
                return (
                  <mesh key={i} material={m.steel} position={[Math.cos(a) * 0.2, 0.02, Math.sin(a) * 0.2]}>
                    <boxGeometry args={[0.015, 0.14, 0.015]} />
                  </mesh>
                )
              })}
            </>
          )}
        </group>
      )
    case 'air':
      return (
        <group>
          <RoundedBox args={[0.56, 0.6, 0.72]} radius={0.06} smoothness={3} material={g || m.black} castShadow receiveShadow />
          {!ghost && (
            <>
              {/* moulded ribs on the lid */}
              {[-0.18, -0.06, 0.06, 0.18].map((z) => (
                <mesh key={z} material={m.black} position={[0, 0.32, z]}>
                  <boxGeometry args={[0.42, 0.03, 0.05]} />
                </mesh>
              ))}
              {/* spring clips */}
              {[-0.22, 0.22].map((z) => (
                <mesh key={z} material={m.steel} position={[0.285, 0.1, z]}>
                  <boxGeometry args={[0.02, 0.22, 0.04]} />
                </mesh>
              ))}
              {/* ribbed rubber hose to the throttle body, with a worm-drive clamp */}
              <mesh material={m.rubber} position={[0.4, -0.12, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.12, 0.12, 0.3, 24]} />
              </mesh>
              {[0.32, 0.4, 0.48].map((x) => (
                <mesh key={x} material={m.rubber} position={[x, -0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.125, 0.014, 8, 24]} />
                </mesh>
              ))}
              <mesh material={m.steel} position={[0.53, -0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.125, 0.02, 8, 24]} />
              </mesh>
            </>
          )}
          {ghost && (
            <mesh material={g} position={[0.4, -0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.12, 0.12, 0.3, 16]} />
            </mesh>
          )}
        </group>
      )
    case 'clutch':
      return (
        <group>
          <mesh material={g || m.alu} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.46, 0.14, 40]} />
          </mesh>
          {!ghost && (
            <>
              {/* raised centre boss, inspection cap and radial cooling ribs */}
              <mesh material={m.alu} position={[0, 0.1, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.26, 0.08, 32]} />
              </mesh>
              <mesh material={m.steel} position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.03, 6]} />
              </mesh>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2 + Math.PI / 8
                return (
                  <mesh key={i} material={m.alu} position={[Math.cos(a) * 0.32, 0.075, Math.sin(a) * 0.32]} rotation={[0, -a, 0]}>
                    <boxGeometry args={[0.16, 0.04, 0.025]} />
                  </mesh>
                )
              })}
              <BoltRing r={0.38} n={8} y={0.095} size={0.032} mat={m.steel} />
              {/* gasket */}
              <mesh material={m.gasket} position={[0, -0.075, 0]}>
                <cylinderGeometry args={[0.455, 0.455, 0.012, 40]} />
              </mesh>
            </>
          )}
        </group>
      )
    case 'sprocket':
      return <Sprocket mat={g || m.steel} ghost={ghost} />
    default:
      return null
  }
}

function Sprocket({ mat, ghost }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    const n = 15
    // pointed, slightly hooked teeth rather than a plain zig-zag
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2
      const da = (Math.PI * 2) / n
      const pts = [
        [a0, 0.27],
        [a0 + da * 0.3, 0.33],
        [a0 + da * 0.55, 0.33],
        [a0 + da * 0.8, 0.27],
      ]
      pts.forEach(([a, r], j) => {
        if (i === 0 && j === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
        else s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      })
    }
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.09, 0, Math.PI * 2, true)
    s.holes.push(hole)
    // lightening holes
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const h = new THREE.Path()
      h.absarc(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.04, 0, Math.PI * 2, true)
      s.holes.push(h)
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 })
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
      <RoundedBox args={[1.7, 0.8, 1.5]} radius={0.08} smoothness={3} material={m.cast} position={[0, 0.55, 0]} castShadow receiveShadow />
      <mesh material={m.cast} position={[-0.2, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 1.58, 40]} />
      </mesh>
      {/* sump below the case with a drain bolt and washer */}
      <RoundedBox args={[1.2, 0.18, 1.1]} radius={0.05} smoothness={3} material={m.cast} position={[0, 0.08, 0]} castShadow receiveShadow />
      <mesh material={m.steel} position={[-0.35, -0.04, 0.2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.07, 6]} />
      </mesh>
      {/* crankcase split line, a machined strip with bolts along both sides */}
      <mesh material={m.alu} position={[0, 0.55, 0.755]}>
        <boxGeometry args={[1.66, 0.04, 0.012]} />
      </mesh>
      <mesh material={m.alu} position={[0, 0.55, -0.755]}>
        <boxGeometry args={[1.66, 0.04, 0.012]} />
      </mesh>
      {[-0.7, -0.35, 0, 0.35, 0.7].map((x) => (
        <group key={x}>
          <Bolt position={[x, 0.78, 0.77]} rotation={[Math.PI / 2, 0, 0]} mat={m.steel} />
          <Bolt position={[x, 0.78, -0.77]} rotation={[Math.PI / 2, 0, 0]} mat={m.steel} />
        </group>
      ))}
      {/* oil level sight glass on the near side */}
      <mesh position={[0.5, 0.45, 0.77]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 24]} />
        <meshStandardMaterial color="#8a6a2b" metalness={0.2} roughness={0.1} transparent opacity={0.85} />
      </mesh>
      <mesh material={m.steel} position={[0.5, 0.45, 0.75]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.095, 0.015, 8, 24]} />
      </mesh>
      {/* gearbox output shaft, splined, with its seal */}
      <mesh material={m.steel} position={[-0.55, 0.48, -0.82]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.2, 16]} />
      </mesh>
      <mesh material={m.rubber} position={[-0.55, 0.48, -0.77]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 24]} />
      </mesh>
      {/* cylinder base: gasket and studs where the barrel sits */}
      <mesh material={m.gasket} position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.012, 32]} />
      </mesh>
      <mesh material={m.black} position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.06, 32]} />
      </mesh>
      <BoltRing r={0.37} n={4} y={1.0} size={0.03} mat={m.steel} phase={Math.PI / 4} />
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
    // scratches, a few oil stains and countersunk screws on the grid corners
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(${theme === 'dark' ? '255,255,255' : '40,40,40'},${0.04 + Math.random() * 0.06})`
      g.beginPath()
      const x = Math.random() * 512
      const y = Math.random() * 512
      g.moveTo(x, y)
      g.lineTo(x + (Math.random() - 0.5) * 120, y + (Math.random() - 0.5) * 40)
      g.stroke()
    }
    for (let i = 0; i < 5; i++) {
      const gr = g.createRadialGradient(0, 0, 2, 0, 0, 30 + Math.random() * 30)
      gr.addColorStop(0, 'rgba(20,16,10,0.12)')
      gr.addColorStop(1, 'rgba(20,16,10,0)')
      g.save()
      g.translate(Math.random() * 512, Math.random() * 512)
      g.fillStyle = gr
      g.fillRect(-70, -70, 140, 140)
      g.restore()
    }
    g.fillStyle = theme === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.35)'
    for (let x = 0; x <= 512; x += 128) for (let y = 0; y <= 512; y += 128) {
      g.beginPath()
      g.arc(x, y, 3.5, 0, Math.PI * 2)
      g.fill()
    }
    const t = new THREE.CanvasTexture(c)
    t.anisotropy = 4
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(2, 1.4)
    return t
  }, [theme])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.5, 6.6]} />
        <meshStandardMaterial map={tex} bumpMap={tex} bumpScale={0.4} metalness={0.5} roughness={0.55} />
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
      <directionalLight position={[3, 9, 5]} intensity={theme === 'dark' ? 1.8 : 2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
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
      <ContactShadows position={[0, 0.002, 0]} opacity={0.55} scale={10} blur={2.2} far={3} resolution={512} />
    </Canvas>
  )
}

export { PART_BY_ID }
