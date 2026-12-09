// Default hero content. The admin panel can edit all of it.
export const DEFAULT_STOREFRONT = {
  title: 'Dress like you mean it',
  subtitle: 'Shirts, trousers and jackets for men.',
  buttonText: 'Shop new arrivals',
  buttonLink: '/collections/new-arrivals',
  image: '/images/photos/jackets/black-faux-leather-3.jpg',
}

export const DEFAULT_HERO_MOODS = [
  { id: 'linen', name: 'Linen', image: '/images/photos/shirts/green-stripe-oxford-1.jpg', title: 'Linen for hot days', subtitle: 'Light shirts that breathe in the Chennai heat.', buttonText: 'Shop shirts', buttonLink: '/collections/shirts' },
  { id: 'layers', name: 'Layers', image: '/images/photos/jackets/beige-blazer-1.jpg', title: 'Layer it up', subtitle: 'Jackets, blazers and hoodies.', buttonText: 'Shop jackets', buttonLink: '/collections/jackets' },
  { id: 'sale', name: 'Sale', image: '/images/photos/shirts/navy-check-1.jpg', title: 'Sale', subtitle: 'Selected shirts, trousers and shoes at lower prices.', buttonText: 'Shop the sale', buttonLink: '/collections/sale' },
]

// Second hero photo for each main photo: chosen by eye.
// Keyed by image path, so slides already saved in the browser get it too.
export const HERO_PAIRS = {
  '/images/photos/jackets/black-faux-leather-3.jpg': '/images/photos/shirts/red-stripe-linen-2.jpg',
  '/images/photos/shirts/green-stripe-oxford-1.jpg': '/images/photos/shirts/blue-check-overshirt-1.jpg',
  '/images/photos/jackets/beige-blazer-1.jpg': '/images/photos/tshirts/stripe-rugby-polo-1.jpg',
  '/images/photos/shirts/navy-check-1.jpg': '/images/photos/trousers/black-washed-jeans-1.jpg',
}

// Hero accent colour per slide, picked from its photos. Slides not listed use the site accent.
export const HERO_ACCENTS = {
  '/images/photos/jackets/black-faux-leather-3.jpg': '#D98A84', // red stripe
  '/images/photos/shirts/green-stripe-oxford-1.jpg': '#8FA8E0', // blue check
  '/images/photos/jackets/beige-blazer-1.jpg': '#D4D4D4', // beige blazer
  '/images/photos/shirts/navy-check-1.jpg': '#5FB295', // green cap
}

// Hero-only copies with extra headroom, for photos where the head touches the top edge.
export const HERO_FRAMED = Object.fromEntries(
  ['red-stripe-linen-2', 'green-stripe-oxford-1'].map(n => [`/images/photos/shirts/${n}.jpg`, `/images/photos/shirts/${n}-hero.jpg?v=2`]),
)

// ── Homepage content the admin edits (Admin > Storefront) ──────────────────
export const DEFAULT_HERO_SLIDES = [
  { id: 'main', ...DEFAULT_STOREFRONT, accent: '#D98A84' },
  ...DEFAULT_HERO_MOODS.map(({ name, ...m }) => ({ ...m, accent: HERO_ACCENTS[m.image] || '' })),
]

// Homepage sections in the order they appear
export const DEFAULT_SECTIONS = [
  { id: 'hero', label: 'Hero banner', visible: true },
  { id: 'categories', label: 'Shop by category', visible: true },
  { id: 'bestSellers', label: 'Best sellers', visible: true },
  { id: 'look', label: 'Steal the look', visible: true },
  { id: 'flashSale', label: 'Sale banner', visible: true },
  { id: 'newArrivals', label: 'New arrivals', visible: true },
  { id: 'store', label: 'Visit our store', visible: true },
]

export const DEFAULT_CATEGORIES = [
  ['Solid', 'solid', 'solid'], ['Printed', 'printed', 'printed'], ['Stripes', 'stripes', 'stripes'],
  ['Linen', 'linen', 'linen'], ['Check shirts', 'check', 'check'], ['T-shirts', 'tshirts', 't-shirts'],
  ['Jackets', 'jackets', 'jackets'], ['Formal', 'formal', 'formal'], ['Denim', 'denim', 'denim'],
  ['Shoes', 'shoes', 'shoes'], ['Accessories', 'accessories', 'accessories'], ['Perfumes', 'perfume', 'perfume'],
].map(([name, photo, tag]) => ({ id: tag, name, tag, image: `/images/photos/tiles/${photo}.jpg` }))

export const DEFAULT_STORE = {
  title: 'Try it on in store',
  text: 'Feel the fabric, check the fit and walk out wearing it. Find us in Chennai.',
  buttonText: 'Get directions',
  mapQuery: '13.0315246,80.1914503',
  image: '/images/store-dark.jpg?v=3',
  perks: [
    { title: 'Fast delivery', copy: 'Ask us about delivery to your pincode.' },
    { title: 'Easy returns', copy: 'Return unused items within 3 days.' },
    { title: 'Cash on delivery', copy: 'Pay when your order reaches you.' },
  ],
}
