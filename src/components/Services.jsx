import { BANDS, PACKAGES, SERVICES, PARTS, SHOP, inr, priceFor } from '../lib/content'

export function BandPicker({ band, setBand, name }) {
  return (
    <div className="bands" role="radiogroup" aria-label="Engine size">
      {BANDS.map((b) => (
        <label key={b.id} className="band-opt">
          <input type="radio" name={name} value={b.id} checked={band === b.id} onChange={() => setBand(b.id)} />
          <span>
            <b>{b.name}</b>
            <small>{b.eg}</small>
          </span>
        </label>
      ))}
    </div>
  )
}

export default function Services({ band, setBand, fitted }) {
  const unlocked = new Set(PARTS.filter((p) => fitted.includes(p.id)).map((p) => p.service))
  return (
    <section id="prices" className="band" aria-labelledby="prices-title">
      <div className="band__head">
        <h2 id="prices-title" className="h2">
          Service packages and prices
        </h2>
        <p className="lede">Labour prices including GST. Engine oil and parts are billed at MRP and shown to you before fitting. Work carries a {SHOP.warrantyDays}-day or {SHOP.warrantyKm} km warranty.</p>
      </div>
      <BandPicker band={band} setBand={setBand} name="price-band" />

      <div className="packs">
        {PACKAGES.map((p) => (
          <article key={p.id} className={`pack ${p.id === 'major' ? 'pack--lead' : ''}`}>
            <h3 className="pack__name">{p.name}</h3>
            <p className="pack__price">{inr(priceFor(p.price, band))}</p>
            <p className="pack__every">
              {p.every}. About {p.hours} {p.hours === 1 ? 'hour' : 'hours'}.
            </p>
            <ul>
              {p.includes.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <h3 className="h3 jobs__title">Single jobs</h3>
      <table className="jobs">
        <caption className="sr-only">Single job prices for the selected engine size</caption>
        <tbody>
          {SERVICES.map((s) => (
            <tr key={s.id} className={unlocked.has(s.id) ? 'is-new' : ''}>
              <th scope="row">
                {s.name}
                <span>{s.text}</span>
              </th>
              <td className="jobs__mins">{s.mins} min</td>
              <td className="jobs__price">{inr(priceFor(s.price, band, s.flat))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
