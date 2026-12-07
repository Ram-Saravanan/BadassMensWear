import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useCartStore from '../../store/useCartStore'
import useWishlistStore from '../../store/useWishlistStore'
import toast from 'react-hot-toast'

const PICKS = [
  { id: 'pick-linen-shirt', slug: 'pick-linen-shirt', name: "Men's Linen Vertical-Striped Full-Sleeve Shirt", image: '/images/picks-linen-shirt.jpg', images: ['/images/picks-linen-shirt.jpg'], price: 699, comparePrice: 1199, sizes: ['M', 'L', 'XL'], category: 'shirts', collectionPath: '/collections/men' },
  { id: 'pick-pleated-trouser', slug: 'pick-pleated-trouser', name: "Men's Single-Pleated Gurkha Trousers", image: '/images/picks-pleated-trouser.jpg', images: ['/images/picks-pleated-trouser.jpg'], price: 999, comparePrice: 1799, sizes: ['S', 'M', 'L', 'XL'], category: 'trousers', collectionPath: '/collections/men' },
  { id: 'pick-printed-shirt', slug: 'pick-printed-shirt', name: "Men's Charcoal Grey Satin Printed Botanical Shirt", image: '/images/picks-printed-shirt.jpg', images: ['/images/picks-printed-shirt.jpg'], price: 799, comparePrice: 1399, sizes: ['M', 'L', 'XL'], category: 'shirts', collectionPath: '/collections/men' },
  { id: 'pick-rust-shirt', slug: 'pick-rust-shirt', name: 'Mercury Fabric Shirt', image: '/images/picks-rust-shirt.jpg', images: ['/images/picks-rust-shirt.jpg'], price: 699, comparePrice: 1299, sizes: ['S', 'M', 'L', 'XL'], category: 'shirts', collectionPath: '/collections/men' },
  { id: 'pick-black-shirt', slug: 'pick-black-shirt', name: "Men's Solid Lachka Fabric Full Sleeve Shirt", image: '/images/picks-black-shirt.jpg', images: ['/images/picks-black-shirt.jpg'], price: 799, comparePrice: 1299, sizes: ['M', 'L', 'XL'], category: 'shirts', collectionPath: '/collections/men' },
  { id: 'pick-plaid-shirt', slug: 'pick-plaid-shirt', name: "Men's Green & Navy Plaid Check Full Sleeve Shirt", image: '/images/picks-plaid-shirt.jpg', images: ['/images/picks-plaid-shirt.jpg'], price: 899, comparePrice: 1499, sizes: ['S', 'M', 'L', 'XL'], category: 'shirts', collectionPath: '/collections/men' },
]

const PERFUME_PICKS = [
  { ...PICKS[0], id: 'pick-perfume-1', name: 'No. 04 — Cedar & Amber Eau de Parfum', image: '/images/perfume-amber.jpg', images: ['/images/perfume-amber.jpg'], sizes: ['ONE SIZE'], category: 'fragrance', collectionPath: '/collections/accessories', price: 1299, comparePrice: 1899 },
  { ...PICKS[1], id: 'pick-perfume-2', name: 'No. 08 — Vetiver Skin Eau de Parfum', image: '/images/perfume-green.jpg', images: ['/images/perfume-green.jpg'], sizes: ['ONE SIZE'], category: 'fragrance', collectionPath: '/collections/accessories', price: 1499, comparePrice: 2199 },
  { ...PICKS[2], id: 'pick-perfume-3', name: 'No. 12 — Santal Smoke Eau de Parfum', image: '/images/perfume-black.jpg', images: ['/images/perfume-black.jpg'], sizes: ['ONE SIZE'], category: 'fragrance', collectionPath: '/collections/accessories', price: 1199, comparePrice: 1799 },
  { ...PICKS[3], id: 'pick-perfume-4', name: 'No. 02 — Fig Leaf Eau de Parfum', image: '/images/perfume-rose.jpg', images: ['/images/perfume-rose.jpg'], sizes: ['ONE SIZE'], category: 'fragrance', collectionPath: '/collections/accessories', price: 999, comparePrice: 1499 },
  { ...PICKS[4], id: 'pick-perfume-5', name: 'No. 06 — Black Tea Eau de Parfum', image: '/images/perfume-blue.jpg', images: ['/images/perfume-blue.jpg'], sizes: ['ONE SIZE'], category: 'fragrance', collectionPath: '/collections/accessories', price: 1399, comparePrice: 1999 },
  { ...PICKS[5], id: 'pick-perfume-6', name: 'No. 10 — Rosewood Mist Eau de Parfum', image: '/images/perfume-wood.jpg', images: ['/images/perfume-wood.jpg'], sizes: ['ONE SIZE'], category: 'fragrance', collectionPath: '/collections/accessories', price: 1099, comparePrice: 1699 },
]

const TABS = ['Best sellers', 'New arrivals', 'Perfume']
const formatRupees = amount => `Rs. ${amount.toLocaleString('en-IN')}`
const FEATURED_MEN_PICKS = [
  { ...PICKS[0], id: 'featured-linen-shirt', name: "Men's Linen Vertical-Stripe Shirt", image: '/images/men-tops-linen.jpg', images: ['/images/men-tops-linen.jpg'] },
  { ...PICKS[4], id: 'featured-heavyweight-tee', name: "Men's Heavyweight Essential Tee", image: '/images/men-tops-tee.jpg', images: ['/images/men-tops-tee.jpg'] },
  { ...PICKS[5], id: 'featured-plaid-shirt', name: "Men's Green Plaid Shirt", image: '/images/men-tops-plaid.jpg', images: ['/images/men-tops-plaid.jpg'] },
]
const FEATURED_PERFUME = { ...PERFUME_PICKS[0], id: 'featured-perfume', image: '/images/perfume-feature.jpg', images: ['/images/perfume-feature.jpg'] }

function PickCard({ product }) {
  const [hovered, setHovered] = useState(false)
  const addItem = useCartStore(state => state.addItem)
  const toggleItem = useWishlistStore(state => state.toggleItem)
  const isWishlisted = useWishlistStore(state => state.isWishlisted(product.id))
  const discount = Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
  const collectionHref = product.collectionPath

  const quickAdd = () => {
    addItem(product, product.sizes[0], { name: 'Default', value: '#d8d2c8' })
    toast.success(`${product.name} added to cart`)
  }

  return (
    <article className="min-w-0">
      <div className="group relative mb-3 aspect-[4/5] overflow-hidden rounded-[24px] bg-[#e7e4e0]" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <Link to={collectionHref} aria-label={`Shop ${product.name}`} className="absolute inset-0">
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
        </Link>
        <span className="absolute left-3 top-3 rounded-full border border-white/80 bg-white/90 px-3 py-2 text-[12px] font-semibold text-[#477c4d]">-{discount}%</span>
        <button type="button" aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => { const added = toggleItem(product); toast.success(added ? 'Added to wishlist' : 'Removed from wishlist') }} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-lg shadow-sm transition hover:scale-105">
          <span className={isWishlisted ? 'text-rose-600' : 'text-black'}>{isWishlisted ? '♥' : '♡'}</span>
        </button>
        <button type="button" aria-label={`Quick add ${product.name}`} onClick={quickAdd} className={`absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-black/55 text-[25px] leading-none text-white backdrop-blur transition hover:bg-black ${hovered ? 'opacity-100' : 'opacity-90'}`}>+</button>
      </div>
      <Link to={collectionHref} className="block truncate text-[14px] font-medium leading-5 text-[#171717] hover:underline" title={product.name}>{product.name}</Link>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[14px]">
        <span className="font-bold text-[#171717]">{formatRupees(product.price)}</span>
        <span className="text-[#999] line-through">{formatRupees(product.comparePrice)}</span>
      </div>
    </article>
  )
}

export default function SnipesPicks() {
  const [activeTab, setActiveTab] = useState(TABS[0])
  const [featuredIndex, setFeaturedIndex] = useState(0)
  const [dragStart, setDragStart] = useState(null)
  const [selectedSize, setSelectedSize] = useState('XL')
  const [isTurning, setIsTurning] = useState(false)
  const activeProducts = activeTab === 'Perfume' ? PERFUME_PICKS : PICKS
  const featuredOptions = useMemo(() => FEATURED_MEN_PICKS, [])
  const activeFeaturedOptions = activeTab === 'Perfume' ? [FEATURED_PERFUME] : featuredOptions
  const featured = activeFeaturedOptions[featuredIndex % activeFeaturedOptions.length]
  const addItem = useCartStore(state => state.addItem)

  const turn = direction => setFeaturedIndex(index => (index + direction + activeFeaturedOptions.length) % activeFeaturedOptions.length)
  const handlePointerUp = event => {
    if (dragStart === null) return
    const delta = event.clientX - dragStart
    if (Math.abs(delta) > 25) turn(delta < 0 ? 1 : -1)
    setDragStart(null)
  }

  return (
    <section className="px-4 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-[1440px]">
        <header className="mb-8 flex flex-col gap-5 md:mb-9 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-[44px] leading-[0.95] tracking-[-0.06em] text-[#141414] md:text-[64px]">
              <span className="mr-3 font-serif italic font-normal">BADASS</span><span className="font-bold">picks</span>
            </h2>
            <p className="mt-3 text-[16px] text-[#777] md:text-[19px]">Turn it around before you buy</p>
          </div>
          <div role="tablist" aria-label="BADASS picks categories" className="flex w-fit items-center rounded-full bg-white p-1.5 shadow-[0_5px_16px_rgba(0,0,0,0.09)]">
            {TABS.map(tab => <button key={tab} role="tab" aria-selected={activeTab === tab} onClick={() => { setActiveTab(tab); setFeaturedIndex(0); setSelectedSize(tab === 'Perfume' ? 'ONE SIZE' : 'XL') }} className={`rounded-full px-5 py-3 text-[13px] font-semibold transition md:px-7 md:text-[15px] ${activeTab === tab ? 'bg-[#111] text-white shadow-md' : 'text-[#777] hover:text-[#111]'}`}>{tab}</button>)}
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[0.94fr_1.16fr] lg:gap-8">
          <div className="relative min-h-[550px] overflow-hidden rounded-[30px] bg-[#f1efed] shadow-[0_14px_35px_rgba(0,0,0,0.06)] md:min-h-[680px]" onPointerDown={event => setDragStart(event.clientX)} onPointerUp={handlePointerUp} onPointerCancel={() => setDragStart(null)}>
            <img src={featured.image} alt={featured.name} draggable="false" className="absolute inset-0 h-full w-full select-none object-cover object-top" />
            {activeTab !== 'Perfume' && <>
              <button type="button" onClick={() => { setIsTurning(true); turn(1); window.setTimeout(() => setIsTurning(false), 450) }} className="absolute left-5 top-5 z-10 flex items-center gap-2 rounded-full bg-white/95 px-4 py-3 text-[13px] font-semibold shadow-[0_5px_16px_rgba(0,0,0,0.1)]"><span className={isTurning ? 'animate-spin' : ''}>⟳</span> 360° view</button>
              <span className="absolute right-5 top-5 rounded-full bg-white/90 px-4 py-3 text-[13px] font-semibold text-[#777] shadow-[0_5px_16px_rgba(0,0,0,0.08)]">Drag to turn</span>
              <div className="absolute right-5 top-[92px] z-10 flex flex-col gap-2 rounded-full bg-white/80 p-1.5 shadow-lg backdrop-blur">
                {activeFeaturedOptions.map((item, index) => <button key={item.id} type="button" onClick={() => setFeaturedIndex(index)} aria-label={`Show ${item.name}`} className={`h-[62px] w-[56px] overflow-hidden rounded-[17px] border-2 bg-[#f1efed] ${featuredIndex === index ? 'border-[#111]' : 'border-transparent'}`}><img src={item.image} alt="" className="h-full w-full object-cover" /></button>)}
              </div>
            </>}
            <div className="absolute inset-x-3 bottom-3 rounded-[25px] bg-white/95 p-5 shadow-[0_8px_28px_rgba(0,0,0,0.08)] backdrop-blur md:inset-x-5 md:bottom-5 md:p-7">
              <h3 className="max-w-[440px] text-[20px] font-bold leading-tight tracking-[-0.03em] text-[#171717] md:text-[25px]">{featured.name}</h3>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-bold text-[#151515]">{formatRupees(featured.price)}</span><span className="text-[#999] line-through">{formatRupees(featured.comparePrice)}</span><span className="text-[13px] font-semibold text-[#477c4d]">{Math.round(((featured.comparePrice - featured.price) / featured.comparePrice) * 100)}% off</span>
                <button type="button" onClick={() => { if (!selectedSize) { toast.error('Choose a size first'); return } addItem(featured, selectedSize, { name: 'Default', value: '#d8d2c8' }); toast.success(`${featured.name} added to cart`) }} className="ml-auto rounded-full bg-[#858585] px-6 py-3 text-[13px] font-bold text-white transition hover:bg-black">Select size & add</button>
              </div>
              <div className="mt-4 flex gap-2">{featured.sizes.map(size => <button key={size} type="button" onClick={() => setSelectedSize(size)} className={`grid h-10 min-w-10 place-items-center rounded-xl border px-3 text-[12px] font-semibold ${selectedSize === size ? 'border-[#111] bg-white text-[#111]' : 'border-[#e7e7e7] text-[#999] hover:border-[#777]'}`}>{size}</button>)}</div>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-7">
              {activeProducts.map(product => <PickCard key={product.id} product={product} />)}
            </div>
            <div className="mt-8 text-center"><Link to={activeTab === 'Perfume' ? '/collections/accessories' : '/collections/men'} className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14px] font-semibold text-[#171717] shadow-[0_5px_15px_rgba(0,0,0,0.08)] transition hover:-translate-y-0.5 hover:shadow-md">View all <span aria-hidden="true">→</span></Link></div>
          </div>
        </div>
      </div>
    </section>
  )
}
