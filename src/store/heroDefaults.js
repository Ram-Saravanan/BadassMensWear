// Default hero content. The admin panel can edit all of it.
export const DEFAULT_STOREFRONT = {
  title: 'Dress like you mean it',
  subtitle: 'Shirts, trousers and jackets for men.',
  buttonText: 'Shop new arrivals',
  buttonLink: '/collections/new-arrivals',
  image: '/images/photos/jackets/black-faux-leather-1.jpg',
}

export const DEFAULT_HERO_MOODS = [
  { id: 'linen', name: 'Linen', image: '/images/photos/shirts/green-stripe-oxford-1.jpg', title: 'Linen for hot days', subtitle: 'Light shirts that breathe in the Chennai heat.', buttonText: 'Shop shirts', buttonLink: '/collections/shirts' },
  { id: 'layers', name: 'Layers', image: '/images/photos/jackets/beige-blazer-1.jpg', title: 'Layer it up', subtitle: 'Jackets, blazers and hoodies.', buttonText: 'Shop jackets', buttonLink: '/collections/jackets' },
  { id: 'sale', name: 'Sale', image: '/images/photos/shirts/navy-check-1.jpg', title: 'Sale', subtitle: 'Selected shirts, trousers and shoes at lower prices.', buttonText: 'Shop the sale', buttonLink: '/collections/sale' },
]

// Second hero photo for each main photo: chosen by eye.
// Keyed by image path, so slides already saved in the browser get it too.
export const HERO_PAIRS = {
  '/images/photos/jackets/black-faux-leather-1.jpg': '/images/photos/shirts/red-stripe-linen-2.jpg',
  '/images/photos/shirts/green-stripe-oxford-1.jpg': '/images/photos/shirts/blue-check-overshirt-1.jpg',
  '/images/photos/jackets/beige-blazer-1.jpg': '/images/photos/tshirts/stripe-rugby-polo-1.jpg',
  '/images/photos/shirts/navy-check-1.jpg': '/images/photos/trousers/black-washed-jeans-1.jpg',
}

// Hero accent colour per slide, picked from its photos. Slides not listed use the site accent.
export const HERO_ACCENTS = {
  '/images/photos/jackets/black-faux-leather-1.jpg': '#D98A84', // red stripe
  '/images/photos/shirts/green-stripe-oxford-1.jpg': '#8FA8E0', // blue check
  '/images/photos/jackets/beige-blazer-1.jpg': '#E4D3B2', // beige blazer
  '/images/photos/shirts/navy-check-1.jpg': '#5FB295', // green cap
}

// Hero-only copies with extra headroom, for photos where the head touches the top edge.
export const HERO_FRAMED = Object.fromEntries(
  ['red-stripe-linen-2', 'green-stripe-oxford-1'].map(n => [`/images/photos/shirts/${n}.jpg`, `/images/photos/shirts/${n}-hero.jpg?v=2`]),
)
