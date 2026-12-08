// ── Sizes ─────────────────────────────────────────────────────────
export const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL']
export const SHOE_SIZES_EU = ['38', '39', '40', '41', '42', '43', '44', '45', '46']
export const SHOE_SIZES_UK = ['5', '6', '7', '8', '9', '10', '11', '12']

// ── Sort Options ──────────────────────────────────────────────────
export const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest First', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Best Sellers', value: 'best-sellers' },
]

// ── Price Ranges ──────────────────────────────────────────────────
export const PRICE_RANGES = [
  { label: 'Under ₹100', min: 0, max: 100 },
  { label: '₹100 - ₹250', min: 100, max: 250 },
  { label: '₹250 - ₹500', min: 250, max: 500 },
  { label: '₹500 - ₹1000', min: 500, max: 1000 },
  { label: 'Over ₹1000', min: 1000, max: Infinity },
]

// ── Nav Links ─────────────────────────────────────────────────────
export const NAV_LINKS = [
  { label: 'New Arrivals', href: '/collections/new-arrivals' },
  { label: 'Collections', href: '/products', hasMenu: true },
  { label: 'Editorial', href: '/editorial' },
  { label: 'Archive', href: '/collections/sale' },
]

// ── Colors ────────────────────────────────────────────────────────
export const PRODUCT_COLORS = [
  { name: 'Black', value: '#111111' },
  { name: 'White', value: '#F4F4F2' },
  { name: 'Cream', value: '#EFE9DC' },
  { name: 'Beige', value: '#C9B393' },
  { name: 'Brown', value: '#4E3122' },
  { name: 'Rust', value: '#A9492C' },
  { name: 'Olive', value: '#5F6B45' },
  { name: 'Green', value: '#27402F' },
  { name: 'Blue', value: '#8FAFD4' },
  { name: 'Navy', value: '#1B2440' },
  { name: 'Charcoal', value: '#3A3D42' },
]

// ── Trending Searches ─────────────────────────────────────────────
export const TRENDING_SEARCHES = [
  'Linen shirt',
  'Gurkha trousers',
  'Leather jacket',
  'Loafers',
  'Hoodie',
  'Perfume',
]

// ── Coupon Codes (mock) ───────────────────────────────────────────
export const COUPON_CODES = {
  BADASS10: { type: 'percent', value: 10, label: '10% off' },
  ARCHIVE20: { type: 'percent', value: 20, label: '20% off on Archive items' },
  FIRST50: { type: 'fixed', value: 50, label: '₹50 off first order' },
  MEMBER: { type: 'percent', value: 15, label: '15% member discount' },
}

// ── Shipping Thresholds ────────────────────────────────────────────
export const FREE_SHIPPING_THRESHOLD = 999
export const STANDARD_SHIPPING_COST = 79

// ── Admin Constants ───────────────────────────────────────────────
export const ADMIN_SIDEBAR_ITEMS = [
  { id: 'overview', icon: 'dashboard', label: 'Overview' },
  { id: 'products', icon: 'inventory_2', label: 'Products' },
  { id: 'orders', icon: 'receipt_long', label: 'Orders' },
  { id: 'customers', icon: 'group', label: 'Customers' },
  { id: 'analytics', icon: 'bar_chart', label: 'Analytics' },
  { id: 'marketing', icon: 'campaign', label: 'Marketing' },
  { id: 'storefront', icon: 'web', label: 'Storefront' },
  { id: 'inventory', icon: 'warehouse', label: 'Inventory' },
  { id: 'support', icon: 'support_agent', label: 'Support' },
  { id: 'financials', icon: 'account_balance', label: 'Financials' },
  { id: 'settings', icon: 'settings', label: 'Settings' },
]

export const ADMIN_STATUS_COLORS = {
  Processing: 'bg-blue-100 text-blue-700',
  Shipped: 'bg-amber-100 text-amber-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
}
