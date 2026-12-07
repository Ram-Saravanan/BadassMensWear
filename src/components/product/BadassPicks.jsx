import AccentLast from '../ui/AccentLast'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import useCartStore from '../../store/useCartStore'
import useWishlistStore from '../../store/useWishlistStore'
import toast from 'react-hot-toast'
import { PRODUCTS } from '../../mock/products'
import { formatPrice } from '../../utils'

const FEATURED = ['navy-check-flannel-shirt', 'black-crew-neck-tee', 'beige-slim-blazer'].map(slug => PRODUCTS.find(p => p.slug === slug))
const NEW_ARRIVALS = PRODUCTS.filter(p => p.isNew).slice(0, 6)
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
        <button type="button" aria-label={`Quick add ${product.name}`} onClick={quickAdd} className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-black/55 text-[25px] leading-none text-white backdrop-blur transition-colors hover:bg-black">+</button>
      </div>
      <Link to={href} className="block truncate text-[14px] font-medium leading-5 text-[#171717] hover:underline" title={product.name}>{product.name}</Link>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[14px]">
        <span className="font-bold text-[#171717]">{formatPrice(product.price)}</span>
        {product.comparePrice && <span className="text-[#999] line-through">{formatPrice(product.comparePrice)}</span>}
      </div>
    </article>
  )
}

export default function BadassPicks() {
  const [index, setIndex] = useState(0)
  const [dragStart, setDragStart] = useState(null)
  const [selectedSize, setSelectedSize] = useState('XL')
  const addItem = useCartStore(state => state.addItem)
  const featured = FEATURED[index]

  const handlePointerUp = event => {
    if (dragStart === null) return
    const delta = event.clientX - dragStart
    if (Math.abs(delta) > 25) setIndex((index + (delta < 0 ? 1 : -1) + FEATURED.length) % FEATURED.length)
    setDragStart(null)
  }

  const addFeatured = () => {
    addItem(featured, selectedSize, featured.colors[0] || DEFAULT_COLOR)
    toast.success(`${featured.name} added to cart`)
  }

  return (
    <section className="px-4 py-10 md:px-8">
      <div className="mx-auto max-w-[1440px]">
        <h2 className="mb-6 text-[28px] font-semibold tracking-tight text-[#111] md:text-[40px]"><AccentLast text="Just landed" /></h2>

        <div className="grid gap-6 lg:grid-cols-[0.94fr_1.16fr] lg:gap-8">
          <div className="relative min-h-[550px] touch-pan-y overflow-hidden rounded-[30px] bg-[#f1efed] md:min-h-[680px]" onPointerDown={event => setDragStart(event.clientX)} onPointerUp={handlePointerUp} onPointerCancel={() => setDragStart(null)}>
            <img src={featured.images[0]} alt={featured.name} draggable="false" className="absolute inset-0 h-full w-full select-none object-cover object-top" />
            <div className="absolute right-5 top-5 z-10 flex flex-col gap-2 rounded-full bg-white/80 p-1.5 shadow-lg backdrop-blur">
              {FEATURED.map((item, i) => (
                <button key={item.id} type="button" onClick={() => setIndex(i)} aria-label={`Show ${item.name}`} aria-current={i === index} className={`h-[62px] w-[56px] overflow-hidden rounded-[17px] border-2 bg-[#f1efed] ${i === index ? 'border-[#111]' : 'border-transparent'}`}>
                  <img src={item.images[0]} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="absolute inset-x-3 bottom-3 rounded-[25px] bg-white/95 p-5 backdrop-blur md:inset-x-5 md:bottom-5 md:p-7">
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
              {NEW_ARRIVALS.map(product => <PickCard key={product.id} product={product} />)}
            </div>
            <div className="mt-8 text-center">
              <Link to="/collections/new-arrivals" className="inline-flex rounded-full bg-white px-7 py-3.5 text-[14px] font-semibold text-[#171717] hover:bg-[#111] hover:text-white">View all new arrivals</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
