/** Everything in "What I can offer" comes from this file, including what the four examples show. */

export type OfferId = 'systems' | 'websites' | 'upgrades' | 'ai'

export interface Offer {
  id: OfferId
  title: string
  text: string
  proof: { label: string; href: string }
}

export const audience = 'For small and mid-size businesses in any industry.'

/** Shown until a visitor types a name. Made up. */
export const sampleCompany = 'Tala Bakery'

export const offers: Offer[] = [
  {
    id: 'systems',
    title: 'Business systems',
    text: 'ERP, inventory, point of sale, HR, payroll and more, built around how your company already works. Enter something once, and every part knows.',
    proof: { label: 'See my projects', href: '#projects' },
  },
  {
    id: 'websites',
    title: 'Company websites',
    text: 'A modern site in your own colours that moves as people scroll and fits every screen.',
    proof: { label: 'See the agency website', href: '#agency-website' },
  },
  {
    id: 'upgrades',
    title: 'Backend and system upgrades',
    text: 'Java and Spring Boot APIs, and careful moves from an old system to a new one. It’s the work I do every day for GCash at NCS.',
    proof: { label: 'See my projects', href: '#projects' },
  },
  {
    id: 'ai',
    title: 'AI-assisted development',
    text: 'I set your team up to build with Claude, Codex and Antigravity, with checks in place so the AI that wrote the code never approves it.',
    proof: { label: 'See how I work with AI', href: '#workflow' },
  },
]

/** The film under the four examples. The clip plays once, without sound, before anyone presses play. */
export const film = {
  title: 'Custom business systems, built around the way you work',
  length: '1:24',
  videoUrl: '/videos/offers.mp4',
  clipUrl: '/clips/offers.mp4',
  posterUrl: '/screenshots/offers-film.webp',
}

/** What the shop in the business systems example sells. Prices are in pesos. */
export const products = [
  { name: 'Mug', price: 250 },
  { name: 'Shirt', price: 480 },
  { name: 'Bag', price: 650 },
]

/** The made-up applicants in the same example. */
export const applicants = ['Ana', 'Ben', 'Carla']

export interface Palette {
  name: string
  background: string
  text: string
  accent: string
}

/** The colours a visitor can try on the example website. */
export const palettes: Palette[] = [
  { name: 'Mango', background: '#ffc42e', text: '#2a1700', accent: '#e0421b' },
  { name: 'Ube', background: '#4a2184', text: '#f6eeff', accent: '#ff9fd8' },
  { name: 'Dagat', background: '#07506b', text: '#e8fbff', accent: '#6ff0c4' },
  { name: 'Calamansi', background: '#d3f25a', text: '#14290a', accent: '#0f7d3e' },
]

export interface Order {
  number: string
  customer: string
  amount: string
  status: string
  /** The same status in the old system. */
  code: string
}

/** Made-up orders. The old and the new system show the same ones. */
export const orders: Order[] = [
  { number: '1041', customer: 'Ana R.', amount: '1,250.00', status: 'Delivered', code: 'ST=04' },
  { number: '1042', customer: 'Ben S.', amount: '480.00', status: 'Shipped', code: 'ST=03' },
  { number: '1043', customer: 'Carla M.', amount: '2,115.00', status: 'Packing', code: 'ST=02' },
  { number: '1044', customer: 'Dan V.', amount: '760.00', status: 'Paid', code: 'ST=01' },
]

export interface CodeLine {
  text: string
  /** What the line turns into when a visitor breaks it, and what the check then says. */
  broken?: { text: string; finding: string }
}

/** Keep lines under 36 characters, so they fit on a phone. */
export const payment: CodeLine[] = [
  { text: 'Receipt pay(Order order) {' },
  {
    text: '  requirePositive(order.total());',
    broken: { text: '  // requirePositive(…);', finding: 'An order of ₱0 would go through.' },
  },
  {
    text: '  lock(order.id());',
    broken: { text: '  // lock(order.id());', finding: 'Two people could pay for the same order at once.' },
  },
  {
    text: '  var receipt = charge(order);',
    broken: { text: '  charge(order); charge(order);', finding: 'The customer would be charged twice.' },
  },
  {
    text: '  save(receipt);',
    broken: { text: '  // save(receipt);', finding: 'The payment would leave no record.' },
  },
  { text: '  return receipt;' },
  { text: '}' },
]
