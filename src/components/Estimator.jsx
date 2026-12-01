import { useState } from 'react'
import { PACKAGES, SHOP, inr, priceFor } from '../lib/content'
import { BandPicker } from './Services'

// Which service does my bike need? Based on km since the last service.
export default function Estimator({ band, setBand }) {
  const [km, setKm] = useState(3500)
  const [trip, setTrip] = useState(false)
  const pick = km >= 9000 ? 'major' : km >= 2500 ? 'general' : null
  const pack = PACKAGES.find((p) => p.id === pick)
  const pre = PACKAGES.find((p) => p.id === 'touring')

  return (
    <section id="estimate" className="band" aria-labelledby="est-title">
      <div className="band__head">
        <h2 id="est-title" className="h2">
          Which service does your bike need?
        </h2>
        <p className="lede">A rule of thumb from the usual Indian service schedules. Your owner’s manual wins if it says otherwise.</p>
      </div>
      <div className="est">
        <div className="est__in">
          <BandPicker band={band} setBand={setBand} name="est-band" />
          <label className="range">
            <span>
              Kilometres since the last service <output>{km.toLocaleString('en-IN')} km</output>
            </span>
            <input type="range" min="0" max="15000" step="250" value={km} onChange={(e) => setKm(Number(e.target.value))} />
          </label>
          <label className="toggle">
            <input type="checkbox" checked={trip} onChange={(e) => setTrip(e.target.checked)} />
            <span>I am riding a long trip soon</span>
          </label>
        </div>
        <div className="est__out" aria-live="polite">
          {pack ? (
            <>
              <p className="est__verdict">{pack.name}</p>
              <p className="est__price">{inr(priceFor(pack.price, band))}</p>
              <p>{pack.every}. You are at {km.toLocaleString('en-IN')} km.</p>
            </>
          ) : (
            <>
              <p className="est__verdict">Not due yet</p>
              <p>Under 2,500 km since the last service. Check the chain and tyre pressure every couple of weeks.</p>
            </>
          )}
          {trip && (
            <p className="est__add">
              Add a {pre.name.toLowerCase()} for {inr(priceFor(pre.price, band))} before you go.
            </p>
          )}
          <a className="btn" href={`tel:${SHOP.phone.replace(/\s/g, '')}`}>
            Call to book, {SHOP.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  )
}
