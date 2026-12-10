// Every fact on the page, in the JSON-LD and in llms.txt comes from this file.
export const SITE_URL = (
  (typeof process !== 'undefined' && process.env && process.env.VITE_SITE_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  'https://www.example.com'
).replace(/\/$/, '')

export const LAST_UPDATED = '2026-12-10'

export const SHOP = {
  name: 'Spanner Lane',
  legalName: 'Spanner Lane Motorcycle Works',
  summary:
    'Spanner Lane is a motorcycle and scooter service garage in Edappally, Kochi. We service bikes from 100 cc commuters to 650 cc twins, with fixed prices by engine size, same-day service for most jobs, and old parts handed back to you. A general service starts at ₹899 for bikes up to 160 cc.',
  street: '37/1120, Toll Junction Road, Edappally',
  city: 'Kochi',
  region: 'Kerala',
  postcode: '682024',
  country: 'IN',
  phone: '+91 484 400 6500',
  phoneDisplay: '0484 400 6500',
  email: 'hello@spannerlane.example',
  geo: { lat: 10.0261, lng: 76.3083 },
  coupon: 'SPANNER15',
  couponOff: 15,
  pickupKm: 8,
  pickupFee: 149,
  warrantyDays: 30,
  warrantyKm: 500,
  payments: 'cash, UPI, debit and credit cards',
}

export const HOURS = [
  { day: 'Monday', short: 'Mo', open: '09:00', close: '19:00' },
  { day: 'Tuesday', short: 'Tu', open: '09:00', close: '19:00' },
  { day: 'Wednesday', short: 'We', open: '09:00', close: '19:00' },
  { day: 'Thursday', short: 'Th', open: '09:00', close: '19:00' },
  { day: 'Friday', short: 'Fr', open: '09:00', close: '19:00' },
  { day: 'Saturday', short: 'Sa', open: '09:00', close: '18:00' },
  { day: 'Sunday', short: 'Su', open: null, close: null },
]

// Engine-size bands and their price multiplier.
export const BANDS = [
  { id: 'small', name: 'Up to 160 cc', eg: 'Splendor, Activa, Pulsar 150', factor: 1 },
  { id: 'mid', name: '161 to 400 cc', eg: 'Classic 350, Duke 250, Apache RR 310', factor: 1.35 },
  { id: 'big', name: '401 to 650 cc', eg: 'Interceptor 650, Himalayan 450', factor: 1.8 },
]

// The engine puzzle. Each part unlocks a service when fitted. `needs` = part that must be on first.
// target: where it goes on the engine; rest: where it lies on the bench; rot: fitted rotation (radians).
export const PARTS = [
  { id: 'barrel', name: 'Cylinder barrel', needs: null, service: 'compression', target: [0, 1.32, 0], rot: [0, 0, 0], rest: [-2.6, 0, 1.3] },
  { id: 'head', name: 'Cylinder head', needs: 'barrel', service: 'tappet', target: [0, 1.98, 0], rot: [0, 0, 0], rest: [2.7, 0, -1.4] },
  { id: 'plug', name: 'Spark plug', needs: 'head', service: 'plug', target: [0.42, 2.02, 0.42], rot: [0.55, 0, -0.55], rest: [1.5, 0, 1.9] },
  { id: 'oil', name: 'Oil filter', needs: null, service: 'oil', target: [0.86, 0.55, 0.55], rot: [0, 0, Math.PI / 2], rest: [-1.4, 0, 2.1] },
  { id: 'air', name: 'Air filter box', needs: null, service: 'air', target: [-1.12, 1.12, 0], rot: [0, 0, 0], rest: [3.0, 0, 1.0] },
  { id: 'clutch', name: 'Clutch cover', needs: null, service: 'clutch', target: [0.25, 0.62, 0.86], rot: [Math.PI / 2, 0, 0], rest: [-3.0, 0, -1.0] },
  { id: 'sprocket', name: 'Front sprocket', needs: null, service: 'chain', target: [-0.55, 0.48, -0.86], rot: [Math.PI / 2, 0, 0], rest: [0.3, 0, -2.2] },
]
export const PART_BY_ID = Object.fromEntries(PARTS.map((p) => [p.id, p]))

// Single jobs (prices for bikes up to 160 cc; see BANDS for bigger engines).
export const SERVICES = [
  { id: 'oil', name: 'Engine oil and filter change', price: 149, mins: 30, text: 'Drain, new oil filter fitted, refill with the grade your manual asks for. Oil and filter billed at MRP.' },
  { id: 'plug', name: 'Spark plug check and replacement', price: 99, mins: 15, text: 'Gap checked and the electrode read for running condition; a new plug is fitted if worn (plug at MRP).' },
  { id: 'air', name: 'Air filter clean', price: 149, mins: 20, text: 'Foam filters washed and re-oiled, paper filters blown out. A new filter is billed at MRP.' },
  { id: 'clutch', name: 'Clutch adjustment', price: 149, mins: 30, text: 'Free play set, cable lubricated, plates checked for slip under load. Worn plates are quoted separately.' },
  { id: 'chain', name: 'Chain clean, lube and adjust', price: 199, mins: 30, text: 'Degreased with a chain brush, lubed, slack set to spec and rear wheel aligned.' },
  { id: 'tappet', name: 'Valve clearance (tappet) adjustment', price: 349, mins: 45, text: 'Checked cold with feeler gauges and set to spec. Fixes ticking and hard starting.' },
  { id: 'compression', name: 'Compression test', price: 249, mins: 20, text: 'Tells us if rings and valves are sealing, before you spend on a top-end job.' },
  { id: 'brake', name: 'Brake pad replacement (per wheel)', price: 249, mins: 30, text: 'Old pads out, calliper cleaned and greased, new pads bedded in. Pads billed at MRP.' },
  { id: 'cvt', name: 'Scooter belt and roller service', price: 499, mins: 60, flat: true, text: 'For automatic scooters. CVT cover opened, belt, rollers and clutch springs checked and cleaned. Parts billed at MRP.' },
  { id: 'sprocket', name: 'Chain and sprocket set replacement', price: 599, mins: 60, text: 'Chain and both sprockets replaced as a matched set and the chain adjusted. Set billed at MRP.' },
  { id: 'puncture', name: 'Tubeless puncture repair', price: 100, mins: 15, flat: true, text: 'Plug or patch fitted and the pressure reset. Same price for any engine size.' },
  { id: 'battery', name: 'Battery test and top-up charge', price: 99, mins: 30, flat: true, text: 'Voltage and charging-system check, terminals cleaned. A new battery is billed at MRP.' },
]
export const SERVICE_BY_ID = Object.fromEntries(SERVICES.map((s) => [s.id, s]))

export const PACKAGES = [
  {
    id: 'general',
    name: 'General service',
    price: 899,
    hours: 3,
    every: 'Every 3,000 km or 3 months',
    includes: ['Engine oil and filter change', 'Air filter clean', 'Chain clean, lube and adjust', 'Brake adjustment front and rear', 'Wash and 30-point check'],
  },
  {
    id: 'major',
    name: 'Major service',
    price: 1799,
    hours: 5,
    every: 'Every 10,000 km or once a year',
    includes: ['Everything in the general service', 'Spark plug check', 'Clutch adjustment', 'Valve clearance adjustment', 'Carburettor or throttle body clean', 'Brake fluid check'],
  },
  {
    id: 'touring',
    name: 'Pre-ride check',
    price: 499,
    hours: 1,
    every: 'Before a long trip',
    includes: ['Tyre pressure and tread', 'Chain slack and lube', 'Brake pads and fluid level', 'Lights, horn and battery test'],
  },
]

export const FAQ = [
  {
    q: 'How much does a bike service cost at Spanner Lane?',
    a: 'A general service costs ₹899 for bikes up to 160 cc, ₹1,209 for 161 to 400 cc and ₹1,619 for 401 to 650 cc. Prices are labour including GST. Engine oil and parts are billed at MRP, and we tell you the amount before fitting.',
  },
  {
    q: 'How often should I service my motorcycle?',
    a: 'Most commuter bikes need a general service every 3,000 km or 3 months, and a major service every 10,000 km or once a year. Your owner’s manual has the exact schedule for your model.',
  },
  {
    q: 'How long does a bike service take?',
    a: 'A general service takes about 3 hours. Drop the bike by 10 am and it is usually ready the same afternoon.',
  },
  {
    q: 'Which bikes do you service?',
    a: 'Petrol motorcycles and scooters from 100 cc to 650 cc, including Hero, Honda, Bajaj, TVS, Royal Enfield, KTM, Yamaha and Suzuki. We do not service electric scooters yet.',
  },
  {
    q: 'Do you offer pickup and drop in Kochi?',
    a: 'Yes, within 8 km of Edappally for ₹149 both ways. A rider photographs the bike and odometer at pickup.',
  },
  {
    q: 'What if you find extra work during the service?',
    a: 'We call you before doing anything that is not on your job card, with the part and the price. Nothing extra is fitted or billed without your yes. Replaced parts are handed back.',
  },
  {
    q: 'Is there a warranty on the work?',
    a: 'Yes, 30 days or 500 km, whichever comes first, on our labour. Parts carry the maker’s warranty. If something we did is not right, bring it back and we fix it free.',
  },
  {
    q: 'Do I need to book, and how do I pay?',
    a: 'Walk-ins are welcome, but call ahead for a major service or a 650 cc bike so a bay is free. Saturday mornings fill up first. We take cash, UPI, debit and credit cards.',
  },
  {
    q: 'What is the engine puzzle on this page?',
    a: 'Each engine part you fit shows the service we do on it. Fit all seven to get a 15% discount code for a major service.',
  },
  {
    q: 'When is Spanner Lane open?',
    a: 'Monday to Friday 9 am to 7 pm, and Saturday 9 am to 6 pm. Closed on Sundays.',
  },
]

export const priceFor = (base, band, flat = false) => {
  if (flat) return base
  const f = BANDS.find((b) => b.id === band)?.factor ?? 1
  return Math.round((base * f) / 10) * 10 - 1
}
export const inr = (n) => `₹${n.toLocaleString('en-IN')}`
