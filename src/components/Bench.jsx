import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PARTS, PART_BY_ID, SERVICE_BY_ID, SHOP, inr } from '../lib/content'
import SceneBoundary from './SceneBoundary'

const Scene = lazy(() => import('../three/Scene'))
const ease = [0.23, 1, 0.32, 1]

export default function Bench({ theme, mounted, fitted, fit, reset }) {
  const ref = useRef()
  const [active, setActive] = useState(true)
  const [last, setLast] = useState(null)
  const done = fitted.length === PARTS.length

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '100px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  const onFit = (id) => {
    fit(id)
    setLast(id)
  }
  const lastService = last && SERVICE_BY_ID[PART_BY_ID[last].service]

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <h1 id="hero-title" className="h1">
          Motorcycle service in Edappally, Kochi
        </h1>
        <p className="summary">{SHOP.summary}</p>
      </div>

      <div className="bench">
        <div className="bench__stage" ref={ref}>
          {mounted && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <Scene theme={theme} fitted={fitted} onFit={onFit} active={active} />
              </Suspense>
            </SceneBoundary>
          )}
          <p className="bench__hint" aria-hidden="true">
            Drag a part onto the engine. It snaps in when it is close.
          </p>
          <AnimatePresence mode="popLayout">
            {lastService && !done && (
              <motion.div
                key={last}
                className="toast"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.22, ease }}
                role="status"
              >
                <b>{PART_BY_ID[last].name} fitted.</b> Unlocked: {lastService.name}, {inr(lastService.price)}.
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="kit" aria-labelledby="kit-title">
          <div className="kit__head">
            <h2 id="kit-title" className="kit__title">
              Rebuild the engine
            </h2>
            <p className="kit__count">
              <b>{fitted.length}</b> of {PARTS.length} fitted
            </p>
          </div>
          <div className="meter" aria-hidden="true">
            <span style={{ transform: `scaleX(${fitted.length / PARTS.length})` }} />
          </div>
          <ul className="kit__list">
            {PARTS.map((p) => {
              const on = fitted.includes(p.id)
              const blocked = p.needs && !fitted.includes(p.needs)
              const s = SERVICE_BY_ID[p.service]
              return (
                <li key={p.id} className={`kit__item ${on ? 'is-on' : ''}`}>
                  <span className="kit__check" aria-hidden="true" />
                  <span className="kit__part">
                    {p.name}
                    <small>{on ? `${s.name}, ${inr(s.price)}` : blocked ? `Fit the ${PART_BY_ID[p.needs].name.toLowerCase()} first` : 'Unlocks a service'}</small>
                  </span>
                  {!on && (
                    <button className="link" disabled={!!blocked} onClick={() => onFit(p.id)}>
                      Fit it
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
          <AnimatePresence mode="popLayout" initial={false}>
            {done && (
              <motion.div
                key="done"
                className="reward"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.25, ease }}
                role="status"
              >
                <p>Engine rebuilt. Here is {SHOP.couponOff}% off a major service:</p>
                <p className="reward__code">{SHOP.coupon}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <button className="link" onClick={() => (reset(), setLast(null))} disabled={!fitted.length}>
            Strip it down again
          </button>
        </aside>
      </div>
    </section>
  )
}
