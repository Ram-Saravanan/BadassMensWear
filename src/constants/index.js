// ── App Routes ────────────────────────────────────────────────────
export const ROUTES = {
  HOME: '/',
  HOME_LIGHT: '/home-light',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:slug',
  COLLECTION: '/collections/:slug',
  MEN: '/collections/men',
  SNEAKERS: '/collections/sneakers',
  FOOTWEAR: '/collections/footwear',
  ACCESSORIES: '/collections/accessories',
  OVERSIZED: '/collections/oversized',
  PREMIUM: '/collections/premium',
  BEST_SELLERS: '/collections/best-sellers',
  TRENDING: '/collections/trending',
  NEW_ARRIVALS: '/collections/new-arrivals',
  LIMITED: '/collections/limited',
  SALE: '/collections/sale',
  SUMMER: '/collections/summer',
  WINTER: '/collections/winter',
  FESTIVAL: '/collections/festival',
  STREETWEAR: '/collections/streetwear',
  COLLAB: '/collections/collab',
  GYM: '/collections/gym',
  CART: '/cart',
  WISHLIST: '/wishlist',
  CHECKOUT: '/checkout',
  ORDER_SUCCESS: '/order-success',
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  FORGOT_PASSWORD: '/auth/forgot-password',
  DASHBOARD: '/dashboard',
  ORDERS: '/dashboard/orders',
  PROFILE: '/dashboard/profile',
  ADDRESSES: '/dashboard/addresses',
  REWARDS: '/dashboard/rewards',
  ADMIN: '/admin',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ANALYTICS: '/admin/analytics',
}

// ── Product Categories ────────────────────────────────────────────
export const CATEGORIES = [
  { label: 'Men', slug: 'men', icon: 'person_2' },
  { label: 'Sneakers', slug: 'sneakers', icon: 'directions_run' },
  { label: 'Footwear', slug: 'footwear', icon: 'checkroom' },
  { label: 'Accessories', slug: 'accessories', icon: 'watch' },
  { label: 'Oversized', slug: 'oversized', icon: 'dry_cleaning' },
  { label: 'Outerwear', slug: 'outerwear', icon: 'dry' },
]

// ── Product Collections ───────────────────────────────────────────
export const COLLECTIONS = [
  { label: 'New Arrivals', slug: 'new-arrivals', badge: 'NEW' },
  { label: 'Best Sellers', slug: 'best-sellers', badge: 'HOT' },
  { label: 'Trending Now', slug: 'trending', badge: 'TREND' },
  { label: 'Limited Edition', slug: 'limited', badge: 'LTD' },
  { label: 'Sale', slug: 'sale', badge: 'SALE' },
  { label: 'Premium', slug: 'premium', badge: 'PREM' },
  { label: 'Festival Edit', slug: 'festival', badge: 'FEST' },
  { label: 'Summer Edit', slug: 'summer', badge: null },
  { label: 'Winter Edit', slug: 'winter', badge: null },
  { label: 'Gym & Active', slug: 'gym', badge: null },
]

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
export const EXPRESS_SHIPPING_COST = 149
export const STANDARD_SHIPPING_COST = 79

// ── Payment Methods ───────────────────────────────────────────────
export const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: 'credit_card' },
  { id: 'upi', label: 'UPI / Razorpay', icon: 'payments' },
  { id: 'apple', label: 'Apple Pay', icon: 'apple' },
  { id: 'google', label: 'Google Pay', icon: 'g_mobiledata' },
]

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
