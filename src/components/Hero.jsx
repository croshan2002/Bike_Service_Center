import Mechanic from './Mechanic'
import { SHOP } from '../lib/content'
import { scrollToId } from '../lib/smooth'

export default function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <div>
          <h1 id="hero-title" className="h1">
            Motorcycle service in Edappally, Kochi
          </h1>
          <p className="hero__cta">
            <a className="btn" href={`tel:${SHOP.phone.replace(/\s/g, '')}`}>
              Call to book, {SHOP.phoneDisplay}
            </a>
            <a
              className="link"
              href="#prices"
              onClick={(e) => {
                e.preventDefault()
                scrollToId('prices')
              }}
            >
              See prices
            </a>
          </p>
        </div>
        <p className="summary">{SHOP.summary}</p>
      </div>
      <Mechanic />
    </section>
  )
}
