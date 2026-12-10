import { useEffect, useRef, useState } from 'react'
import { GARAGE_VIDEO } from '../lib/content'
import { prefersReducedMotion } from '../lib/store'

// A short film of the mechanic at work. Plays silently while it is on screen (unless the visitor asked
// for reduced motion), and the controls give sound and full screen.
export default function GarageVideo() {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v || prefersReducedMotion) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.5 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  if (!GARAGE_VIDEO) return null
  return (
    <section id="watch" className="band" aria-labelledby="watch-title">
      <div className="band__head">
        <h2 id="watch-title" className="h2">
          Watch us work
        </h2>
        <p className="lede">A few seconds from the bay: the chain gets its adjustment while the bike is on the lift.</p>
      </div>
      <div className={`film ${playing ? 'is-playing' : ''}`}>
        <video
          ref={ref}
          className="film__video"
          src={GARAGE_VIDEO}
          poster="/garage.webp"
          muted
          loop
          playsInline
          controls
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          aria-label="Video: a Spanner Lane mechanic adjusting the chain on a motorcycle"
        />
      </div>
    </section>
  )
}
