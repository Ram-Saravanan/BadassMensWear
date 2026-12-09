import AccentLast from '../ui/AccentLast'
import { useRef, useState } from 'react'
import TargetCursor from '../ui/TargetCursor'
import { Link } from 'react-router-dom'
import useCartStore from '../../store/useCartStore'
import useWishlistStore from '../../store/useWishlistStore'
import toast from 'react-hot-toast'
import { useAdminStore } from '../../store/useAdminStore'
import { formatPrice } from '../../utils'

const DEFAULT_FEATURED_SLUG = 'navy-check-flannel-shirt'
const DEFAULT_COLOR = { name: 'Default', value: '#d8d2c8' }

function PickCard({ product }) {
  const addItem = useCartStore(state => state.addItem)
  const toggleItem = useWishlistStore(state => state.toggleItem)
  const isWishlisted = useWishlistStore(state => state.isWishlisted(product.id))
  const href = `/products/${product.slug}`

  const quickAdd = () => {
    addItem(product, product.sizes[0], product.colors[0] || DEFAULT_COLOR)
    toast.success(`${product.name} added to cart`)
  }

  return (
    <article className="min-w-0">
      <div className="group relative mb-3 aspect-[4/5] overflow-hidden rounded-[24px] bg-[#e7e4e0]">
        <Link to={href} aria-label={`Shop ${product.name}`} className="absolute inset-0">
          <img src={product.images[0]} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transform-none" />
        </Link>
        {product.discount && <span className="absolute left-3 top-3 rounded-full border border-white/80 bg-white/90 px-3 py-2 text-[12px] font-semibold text-[#477c4d]">-{product.discount}%</span>}
        <button type="button" aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => { const added = toggleItem(product); toast.success(added ? 'Added to wishlist' : 'Removed from wishlist') }} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-lg shadow-sm">
          <span className={isWishlisted ? 'text-rose-600' : 'text-black'}>{isWishlisted ? '♥' : '♡'}</span>
        </button>
        <button type="button" aria-label={`Quick add ${product.name}`} onClick={quickAdd} className="absolute bottom-3 right-3 grid h-9 w-9 md:h-11 md:w-11 place-items-center rounded-full bg-black/55 text-[20px] md:text-[25px] leading-none text-white backdrop-blur transition-colors hover:bg-black">+</button>
      </div>
      <Link to={href} className="line-clamp-2 text-[13px] md:text-[14px] font-medium leading-5 text-[#171717] hover:underline" title={product.name}>{product.name}</Link>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[14px]">
        <span className="font-bold text-[#171717]">{formatPrice(product.price)}</span>
        {product.comparePrice && <span className="text-[#999] line-through">{formatPrice(product.comparePrice)}</span>}
      </div>
    </article>
  )
}

export default function BadassPicks() {
  const [selectedSize, setSelectedSize] = useState('XL')
  const addItem = useCartStore(state => state.addItem)
  const targets = useRef(null)
  const products = useAdminStore(s => s.products)
  const cms = useAdminStore(s => s.storefrontCMS)

  // Admin > Storefront > Spotlight Product picks the big card; the grid shows the other new products.
  const active = products.filter(p => !p.lifecycleStatus || p.lifecycleStatus === 'Active')
  const featured = active.find(p => p.id === cms?.spotlightProductId) || active.find(p => p.slug === DEFAULT_FEATURED_SLUG) || active[0]
  if (!featured) return null
  const newArrivals = active.filter(p => p.isNew && p.id !== featured.id).slice(0, 6)

  const addFeatured = () => {
    addItem(featured, selectedSize, featured.colors[0] || DEFAULT_COLOR)
    toast.success(`${featured.name} added to cart`)
  }

  return (
    <section className="px-4 py-10 md:px-8">
      <div className="mx-auto max-w-[1440px]">
        <h2 className="mb-6 text-[24px] font-semibold tracking-tight text-[#111] md:text-[32px]"><AccentLast text={cms?.sectionLabels?.newArrivalsTitle || 'Just landed'} /></h2>

        <div className="grid gap-6 lg:grid-cols-[0.94fr_1.16fr] lg:gap-8">
          <div className="relative min-h-[550px] overflow-hidden rounded-[30px] bg-[#f1efed] md:min-h-[680px]">
            <img src={featured.images[0]} alt={featured.name} className="absolute inset-0 h-full w-full object-cover object-top" />
            <div ref={targets} className="absolute inset-x-3 bottom-3 rounded-[25px] bg-white/95 p-5 backdrop-blur md:inset-x-5 md:bottom-5 md:p-7">
              {/* Corner brackets that lock on to buttons, only inside this box. Mouse users only. */}
              <TargetCursor container={targets} targetSelector="button" />
              <h3 className="text-[20px] font-bold leading-tight text-[#171717] md:text-[25px]">{featured.name}</h3>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-bold text-[#151515]">{formatPrice(featured.price)}</span>
                {featured.comparePrice && <span className="text-[#999] line-through">{formatPrice(featured.comparePrice)}</span>}
                <button type="button" onClick={addFeatured} className="ml-auto rounded-full bg-[#111] px-6 py-3 text-[13px] font-bold text-white transition-colors hover:bg-[#333]">Add to cart</button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {featured.sizes.map(size => (
                  <button key={size} type="button" onClick={() => setSelectedSize(size)} aria-pressed={selectedSize === size} className={`grid h-10 min-w-10 place-items-center rounded-xl border px-3 text-[12px] font-semibold ${selectedSize === size ? 'border-[#111] text-[#111]' : 'border-[#e7e7e7] text-[#777] hover:border-[#777]'}`}>{size}</button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-7">
              {newArrivals.map(product => <PickCard key={product.id} product={product} />)}
              {/* Fills the sixth slot, since the big card took one of the six new products. */}
              <Link to="/collections/new-arrivals" className="grid aspect-[4/5] place-items-center rounded-[24px] bg-white p-4 text-center text-[14px] font-semibold text-[#171717] transition-colors hover:bg-[#111] hover:text-white">View all new arrivals →</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
