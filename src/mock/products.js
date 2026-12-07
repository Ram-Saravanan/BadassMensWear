// Demo catalogue: every name matches its photos. Prices are placeholders.
// Photos live in public/images/photos/<folder>/<id>-1.jpg, -2.jpg, ...

const COLORS = {
  Black: '#111111', White: '#F4F4F2', Cream: '#EFE9DC', Beige: '#C9B393', Brown: '#4E3122',
  Rust: '#A9492C', Olive: '#5F6B45', Green: '#27402F', Blue: '#8FAFD4', Navy: '#1B2440',
  Charcoal: '#3A3D42', Silver: '#C4C6C8', Amber: '#C98A1B', Red: '#A4524E',
}

// Per category: sizes, description, features
const KINDS = {
  tops: [['S', 'M', 'L', 'XL', 'XXL'], 'An everyday top that works tucked in or worn loose.', ['Regular fit', 'Machine washable']],
  outerwear: [['S', 'M', 'L', 'XL', 'XXL'], 'The layer that finishes the outfit.', ['Regular fit', 'Front pockets']],
  bottoms: [['S', 'M', 'L', 'XL', 'XXL'], 'A clean leg line that pairs with shirts and tees.', ['Side and back pockets', 'Machine washable']],
  footwear: [['39', '40', '41', '42', '43', '44', '45'], 'Dress footwear for work and occasions.', ['Cushioned insole', 'Rubber sole']],
  sneakers: [['39', '40', '41', '42', '43', '44', '45'], 'An easy pair for long days on your feet.', ['Cushioned insole', 'Lace-up front']],
  accessories: [['ONE SIZE'], 'A small thing that makes the outfit look planned.', ['One size']],
}

// [name, photo id, photo count, category, price, price before sale (0 = no sale), colour, tags, flag]
const CATALOG = [
  ['Red Striped Linen Shirt', 'shirts/red-stripe-linen', 6, 'tops', 899, 1499, 'Red', 'shirts linen stripes', 'new'],
  ['Black Faux Leather Jacket', 'jackets/black-faux-leather', 6, 'outerwear', 2999, 0, 'Black', 'jackets', 'new'],
  ['Brown Horsebit Loafers', 'shoes/brown-horsebit-loafer', 3, 'footwear', 2199, 0, 'Brown', 'shoes'],
  ['Brown Pleated Trousers', 'trousers/brown-pleated', 3, 'bottoms', 999, 1799, 'Brown', 'trousers formal', 'new'],
  ['Cream High-Top Sneakers', 'shoes/cream-high-top', 3, 'sneakers', 1899, 0, 'Cream', 'shoes', 'new'],
  ['Navy Check Flannel Shirt', 'shirts/navy-check', 6, 'tops', 899, 1499, 'Navy', 'shirts check', 'new'],
  ['Striped Rugby Polo', 'tshirts/stripe-rugby-polo', 5, 'tops', 899, 0, 'Navy', 't-shirts stripes', 'new'],
  ['Black Oxford Shirt', 'shirts/black-oxford', 5, 'tops', 799, 1299, 'Black', 'shirts solid'],
  ['Blue Check Overshirt', 'shirts/blue-check-overshirt', 5, 'tops', 1199, 0, 'Blue', 'shirts check'],
  ['Green Striped Oxford Shirt', 'shirts/green-stripe-oxford', 5, 'tops', 799, 1199, 'Green', 'shirts stripes'],
  ['White Pinstripe Shirt', 'shirts/white-pinstripe', 5, 'tops', 799, 0, 'White', 'shirts stripes'],
  ['Black Crew Neck Tee', 'tshirts/black-crew', 4, 'tops', 499, 0, 'Black', 't-shirts solid'],
  ['Black Polo T-Shirt', 'tshirts/black-polo', 1, 'tops', 599, 799, 'Black', 't-shirts solid'],
  ['Beige Slim Trousers', 'trousers/beige-slim', 4, 'bottoms', 999, 0, 'Beige', 'trousers formal'],
  ['Black Cargo Trousers', 'trousers/black-cargo', 4, 'bottoms', 1099, 0, 'Black', 'trousers'],
  ['Black Washed Baggy Jeans', 'trousers/black-washed-jeans', 3, 'bottoms', 1299, 0, 'Charcoal', 'trousers denim'],
  ['Light Blue Straight Jeans', 'trousers/light-blue-jeans', 4, 'bottoms', 1199, 1699, 'Blue', 'trousers denim'],
  ['Beige Slim Blazer', 'jackets/beige-blazer', 6, 'outerwear', 2999, 0, 'Beige', 'jackets formal'],
  ['Black Printed Zip Hoodie', 'jackets/black-zip-hoodie', 3, 'outerwear', 1099, 1599, 'Black', 'jackets printed'],
  ['Black Chelsea Boots', 'shoes/black-chelsea', 3, 'footwear', 2499, 2999, 'Black', 'shoes'],
  ['Brown Suede Loafers', 'shoes/brown-suede-loafer', 3, 'footwear', 1999, 0, 'Brown', 'shoes'],
  ['Beige Knit Sneakers', 'shoes/beige-knit-sneaker', 3, 'sneakers', 1599, 2199, 'Beige', 'shoes'],
  ['Steel Octagon Watch', 'accessories/steel-watch', 3, 'accessories', 1999, 0, 'Silver', ''],
  ['Black Octagon Watch', 'accessories/black-watch', 1, 'accessories', 2199, 0, 'Black', ''],
  ['Brown Square Sunglasses', 'accessories/sunglasses', 3, 'accessories', 699, 999, 'Brown', ''],
  ['Black Braided Belt', 'accessories/braided-belt', 3, 'accessories', 499, 0, 'Black', ''],
  ['Olive Tote Bag', 'accessories/olive-tote', 3, 'accessories', 1299, 0, 'Olive', ''],
  ['Strike Eau de Parfum', 'perfume/strike', 3, 'accessories', 899, 0, 'Blue', 'perfume'],
  ['Sinful Eau de Parfum', 'perfume/sinful', 2, 'accessories', 799, 999, 'Amber', 'perfume'],
  ['No Saint Eau de Parfum Duo', 'perfume/no-saint', 2, 'accessories', 1299, 1899, 'Black', 'perfume'],
]

export const PRODUCTS = CATALOG.map(([name, photo, photos, category, price, was, color, tags, flag], index) => {
  const id = index + 1
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const [sizes, description, features] = KINDS[category]
  const comparePrice = was || null
  const isNew = flag === 'new'
  const isLimited = flag === 'limited'
  const revenue = (id * 7919) % 50000 // fixed fake admin numbers

  return {
    id, slug, name, category, price, comparePrice,
    collection: 'men',
    discount: comparePrice ? Math.round(((comparePrice - price) / comparePrice) * 100) : null,
    images: Array.from({ length: photos }, (_, i) => `/images/photos/${photo}-${i + 1}.jpg`),
    colors: [{ name: color, value: COLORS[color] }],
    sizes,
    description,
    features,
    rating: 4.2 + ((id * 3) % 8) / 10,
    reviewCount: 12 + ((id * 53) % 400),
    isNew, isLimited,
    inStock: true,
    badge: isLimited ? 'LIMITED' : isNew ? 'NEW' : comparePrice ? 'SALE' : null,
    tags: [category, 'men', ...tags.split(' '), isNew ? 'new-in' : ''].filter(Boolean),
    lifecycleStatus: 'Active',
    publishDate: null,
    inventoryCount: (id * 37) % 200,
    analytics: {
      revenueYTD: revenue,
      views: Math.floor(revenue / (price * 0.05)),
      conversionRate: (1 + ((id * 7) % 40) / 10).toFixed(1),
      performanceScore: 60 + ((id * 11) % 40),
    },
    seoScore: 70 + ((id * 13) % 30),
    variants: sizes.map(size => ({
      sku: `${slug.toUpperCase()}-${size}`,
      title: size,
      inventory: (id * 17 + size.length) % 50,
      priceOffset: 0,
    })),
  }
})

// Outfits on the home page; the first item supplies the large photo
export const LOOKS = [
  { name: 'Weekend', text: 'Easy layers for slow mornings. A blue check overshirt over light denim, suede loafers you slip into, and a tote that swallows the day.', slugs: ['blue-check-overshirt', 'light-blue-straight-jeans', 'brown-suede-loafers', 'olive-tote-bag'] },
  { name: 'Office', text: 'Sharp without trying. A soft green stripe, clean beige trousers, a braided belt to tie it together and a watch that keeps the meetings short.', slugs: ['green-striped-oxford-shirt', 'beige-slim-trousers', 'black-braided-belt', 'black-octagon-watch'] },
  { name: 'Night out', text: 'Dark, simple, confident. A black polo and Chelsea boots, tinted frames for the walk in, and a scent that stays after you leave.', slugs: ['black-polo-t-shirt', 'black-chelsea-boots', 'brown-square-sunglasses', 'sinful-eau-de-parfum'] },
]
