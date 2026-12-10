import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/store'

// An animated mechanic fixing a bike. The arm is a two-bone chain solved every frame, so the elbow
// follows the hand while the wrench ratchets on the bolt: slow pull, quick return.
const S = [340, 245] // shoulder
const B = [555, 338] // bolt the wrench is on
const L1 = 118
const L2 = 112
const HAND = [-68, -19] // hand position in the wrench's own frame
const CYCLE = 2.6

function pose(t) {
  const p = (t % CYCLE) / CYCLE
  const pull = p < 0.66
  const e = pull ? p / 0.66 : 1 - (p - 0.66) / 0.34
  const eased = e * e * (3 - 2 * e)
  const a = -16 + 32 * eased // degrees
  const r = (a * Math.PI) / 180
  const hx = B[0] + HAND[0] * Math.cos(r) - HAND[1] * Math.sin(r)
  const hy = B[1] + HAND[0] * Math.sin(r) + HAND[1] * Math.cos(r)
  const dx = hx - S[0]
  const dy = hy - S[1]
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1)
  const th = Math.atan2(dy, dx)
  const al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))
  const ex = S[0] + L1 * Math.cos(th + al)
  const ey = S[1] + L1 * Math.sin(th + al)
  return { a, hx, hy, ex, ey }
}

function Wheel({ cx, cy }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r="62" fill="none" stroke="#15171a" strokeWidth="18" />
      <circle r="47" fill="none" stroke="#aab0b8" strokeWidth="4" />
      <g className="mech__spin">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" y1="0" x2="0" y2="-46" stroke="#c4c9cf" strokeWidth="1.6" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle r="9" fill="#6c727a" />
    </g>
  )
}

export default function Mechanic() {
  const ref = useRef(null)
  const arm = useRef(null)
  const fore = useRef(null)
  const wrench = useRef(null)
  const glove = useRef(null)

  useEffect(() => {
    const apply = (t) => {
      const { a, hx, hy, ex, ey } = pose(t)
      arm.current.setAttribute('d', `M${S[0]} ${S[1]} L${ex.toFixed(1)} ${ey.toFixed(1)}`)
      fore.current.setAttribute('d', `M${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`)
      wrench.current.setAttribute('transform', `rotate(${a.toFixed(2)} ${B[0]} ${B[1]})`)
      glove.current.setAttribute('transform', `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(a + 20).toFixed(1)})`)
    }
    apply(0.9)
    if (prefersReducedMotion) return
    let raf
    let on = true
    const io = new IntersectionObserver(([e]) => (on = e.isIntersecting))
    io.observe(ref.current)
    const loop = (ms) => {
      if (on) apply(ms / 1000)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  return (
    <svg ref={ref} className="mech" viewBox="0 0 820 480" role="img" aria-label="Animation: a Spanner Lane mechanic kneeling beside a motorcycle on a lift, turning a spanner on the engine">
      {/* room */}
      <rect width="820" height="480" fill="#eef0f3" />
      <rect y="462" width="820" height="18" fill="#cfd3d9" />
      <rect x="30" y="22" width="360" height="44" rx="4" fill="#2b44ff" />
      <text x="210" y="53" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff" letterSpacing="2">
        SPANNER LANE
      </text>
      <rect x="30" y="84" width="270" height="150" rx="4" fill="#2b44ff" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i} transform={`translate(${52 + i * 30} 100)`}>
          <rect width="9" height={70 + (i % 3) * 8} rx="4" fill="#dfe4ee" />
          <circle cx="4.5" cy="-2" r="9" fill="none" stroke="#dfe4ee" strokeWidth="5" />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={60 + i * 18} y="190" width="7" height="34" rx="3" fill="#c33b2f" />
      ))}
      <rect x="20" y="330" width="175" height="132" rx="4" fill="#2b44ff" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="30" y={342 + i * 28} width="155" height="18" rx="3" fill="#1b2fc9" stroke="#dfe4ee" strokeWidth="2" />
      ))}
      <defs>
        <radialGradient id="mech-glow">
          <stop offset="0" stopColor="#fff3b8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="mech__lamp" cx="560" cy="70" r="130" fill="url(#mech-glow)" />
      <rect x="520" y="0" width="80" height="10" fill="#b9bec6" />
      <rect x="530" y="10" width="60" height="6" rx="3" fill="#fff8d6" />

      {/* lift */}
      <rect x="395" y="450" width="410" height="16" fill="#2b44ff" />
      <rect x="420" y="466" width="14" height="14" fill="#1b2fc9" />
      <rect x="760" y="466" width="14" height="14" fill="#1b2fc9" />

      {/* bike */}
      <g>
        <path d="M600 380 Q560 410 440 405 L440 392 Q540 396 575 368Z" fill="#8a9098" />
        <path d="M585 358 L480 385" stroke="#2a2d33" strokeWidth="12" strokeLinecap="round" />
        <Wheel cx={480} cy={385} />
        <Wheel cx={730} cy={385} />
        <path d="M695 238 L730 385" stroke="#c4c9cf" strokeWidth="9" strokeLinecap="round" />
        <path d="M690 232 L666 212" stroke="#1d1f24" strokeWidth="7" strokeLinecap="round" />
        <circle cx="716" cy="262" r="16" fill="#f4f1d2" stroke="#8a9098" strokeWidth="3" />
        <path d="M585 268 L690 240" stroke="#1d1f24" strokeWidth="10" strokeLinecap="round" />
        <rect x="525" y="300" width="112" height="82" rx="14" fill="#6c727a" />
        <rect x="560" y="262" width="42" height="46" fill="#565c63" />
        {[268, 276, 284, 292, 300].map((y) => (
          <rect key={y} x="554" y={y} width="54" height="3" fill="#7d838a" />
        ))}
        <rect x="552" y="248" width="58" height="18" rx="4" fill="#8a9098" />
        <path d="M540 258 Q560 214 650 224 L692 240 L660 264 Q590 272 540 258Z" fill="#1d1f24" />
        <path d="M560 244 Q600 228 668 238" stroke="#c33b2f" strokeWidth="4" fill="none" />
        <path d="M440 264 Q480 250 545 260 L545 278 Q480 282 440 280Z" fill="#1d1f24" />
        <path d="M440 264 L410 252 L420 282 L440 280Z" fill="#1d1f24" />
        <rect x="404" y="258" width="14" height="12" rx="3" fill="#e0352a" />
        <path d="M520 292 L502 366" stroke="#c33b2f" strokeWidth="9" strokeDasharray="2 4" />
        <circle cx="545" cy="372" r="18" fill="none" stroke="#3a3e44" strokeWidth="5" strokeDasharray="4 3" />
        <circle cx="480" cy="385" r="27" fill="none" stroke="#3a3e44" strokeWidth="5" strokeDasharray="4 3" className="mech__spin" />
        <path className="mech__chain" d="M545 354 L480 358 M545 390 L480 412" stroke="#2a2d33" strokeWidth="4" strokeDasharray="4 3" />
        <circle className="mech__drip" cx="598" cy="384" r="3.5" fill="#d8a41f" />
      </g>

      {/* mechanic: legs, body, head */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M280 342 L318 442 L228 450" fill="none" stroke="#172252" strokeWidth="34" />
        <path d="M290 340 L392 372 L398 440" fill="none" stroke="#1b2a66" strokeWidth="34" />
        <ellipse cx="418" cy="452" rx="30" ry="11" fill="#2b2118" />
        <ellipse cx="212" cy="452" rx="26" ry="9" fill="#2b2118" />
      </g>
      <g className="mech__body">
        <path d="M252 334 L326 338 L380 264 L346 226 L290 238Z" fill="#1f2f7a" />
        <path d="M296 306 L352 252" stroke="#c33b2f" strokeWidth="9" strokeLinecap="round" opacity="0.9" />
        <g className="mech__head">
          <path d="M370 234 L358 248" stroke="#b9805a" strokeWidth="18" strokeLinecap="round" />
          <circle cx="392" cy="206" r="29" fill="#c48a63" />
          <path d="M366 204 C360 172 424 166 422 198 C410 184 386 182 366 204Z" fill="#17120f" />
          <path d="M374 222 C388 248 416 242 421 214 C410 228 388 230 374 222Z" fill="#2a1f1a" />
          <ellipse cx="372" cy="212" rx="6" ry="9" fill="#b07751" />
          <circle cx="408" cy="204" r="2.6" fill="#17120f" />
          <path d="M401 196 L414 195" stroke="#17120f" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>

      {/* arm: sleeve at the shoulder, bare forearm, glove, wrench */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path ref={arm} d="" stroke="#c48a63" strokeWidth="22" />
        <path ref={fore} d="" stroke="#c48a63" strokeWidth="19" />
      </g>
      <path d="M340 245 L372 262" stroke="#1f2f7a" strokeWidth="32" strokeLinecap="round" opacity="0" />
      <circle cx="340" cy="245" r="17" fill="#1f2f7a" />
      <g ref={wrench}>
        <line x1={B[0]} y1={B[1]} x2={B[0] - 96} y2={B[1] - 28} stroke="#c9ced4" strokeWidth="11" strokeLinecap="round" />
        <line x1={B[0] - 8} y1={B[1] - 3} x2={B[0] - 88} y2={B[1] - 28} stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <circle cx={B[0]} cy={B[1]} r="17" fill="#c9ced4" />
        <polygon points={`${B[0] + 8},${B[1]} ${B[0] + 4},${B[1] - 7} ${B[0] - 4},${B[1] - 7} ${B[0] - 8},${B[1]} ${B[0] - 4},${B[1] + 7} ${B[0] + 4},${B[1] + 7}`} fill="#565c63" />
      </g>
      <g ref={glove}>
        <rect x="-13" y="-12" width="30" height="24" rx="10" fill="#7b8087" />
        <path d="M-6 -10 L-6 10 M2 -11 L2 11 M10 -10 L10 10" stroke="#5d6269" strokeWidth="1.6" />
      </g>
    </svg>
  )
}
