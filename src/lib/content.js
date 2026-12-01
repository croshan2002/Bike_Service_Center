// Every fact on the page, in the JSON-LD and in llms.txt comes from this file.
export const SITE_URL = (
  (typeof process !== 'undefined' && process.env && process.env.VITE_SITE_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  'https://www.example.com'
).replace(/\/$/, '')

export const LAST_UPDATED = '2026-12-02'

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
  { id: 'oil', name: 'Engine oil and filter change', price: 449, mins: 30, text: 'Drain, new oil filter, refill with the grade your manual asks for. Oil billed at MRP.' },
  { id: 'plug', name: 'Spark plug check and replacement', price: 149, mins: 15, text: 'Gap checked and the electrode read for running condition; a new plug is fitted if worn (plug at MRP).' },
  { id: 'air', name: 'Air filter clean', price: 199, mins: 20, text: 'Foam filters washed and re-oiled, paper filters blown out or replaced.' },
  { id: 'clutch', name: 'Clutch adjustment', price: 249, mins: 30, text: 'Free play set, cable lubricated, plates checked for slip under load.' },
  { id: 'chain', name: 'Chain clean, lube and adjust', price: 299, mins: 30, text: 'Degreased with a chain brush, lubed, slack set to spec and rear wheel aligned.' },
  { id: 'tappet', name: 'Valve clearance (tappet) adjustment', price: 399, mins: 45, text: 'Checked cold with feeler gauges and set to spec. Fixes ticking and hard starting.' },
  { id: 'compression', name: 'Compression test', price: 299, mins: 20, text: 'Tells us if rings and valves are sealing, before you spend on a top-end job.' },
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
    a: 'A general service costs ₹899 for bikes up to 160 cc, ₹1,209 for 161 to 400 cc and ₹1,619 for 401 to 650 cc. Engine oil and parts are billed at MRP and shown to you before fitting.',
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
    q: 'What is the engine puzzle on this page?',
    a: 'Each engine part you fit shows the service we do on it. Fit all seven to get a 15% discount code for a major service.',
  },
  {
    q: 'When is Spanner Lane open?',
    a: 'Monday to Friday 9 am to 7 pm, and Saturday 9 am to 6 pm. Closed on Sundays.',
  },
]

export const priceFor = (base, band) => {
  const f = BANDS.find((b) => b.id === band)?.factor ?? 1
  return Math.round((base * f) / 10) * 10 - 1
}
export const inr = (n) => `₹${n.toLocaleString('en-IN')}`
