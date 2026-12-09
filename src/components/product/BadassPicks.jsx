import AccentLast from '../ui/AccentLast'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import FlexCarousel from '../ui/FlexCarousel'
import useCartStore from '../../store/useCartStore'
import toast from 'react-hot-toast'
import { useAdminStore } from '../../store/useAdminStore'
import { formatPrice } from '../../utils'

const DEFAULT_FEATURED_SLUG = 'navy-check-flannel-shirt'
const DEFAULT_COLOR = { name: 'Default', value: '#d8d2c8' }
const TEXT_COLOR = 'currentColor' // captions follow the page text colour (the default is white, invisible on a light page)

// Opens when a card is clicked: the product, its sizes and Add to cart.
function QuickView({ product, onClose }) {
  const addItem = useCartStore(state => state.addItem)
  const [size, setSize] = useState(product.sizes.includes('XL') ? 'XL' : product.sizes[0])

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const add = () => {
    addItem(product, size, product.colors[0] || DEFAULT_COLOR)
    toast.success(`${product.name} added to cart`)
    onClose()
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
      <motion.div role="dialog" aria-modal="true" aria-label={product.name} initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.97 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} onClick={e => e.stopPropagation()} className="relative grid max-h-[92vh] w-full max-w-[860px] overflow-hidden rounded-[28px] bg-white text-[#171717] shadow-2xl md:grid-cols-2">
        <img src={product.images[0]} alt={product.name} className="h-[300px] w-full object-cover object-top md:h-full md:min-h-[520px]" />
        <div className="flex flex-col p-6 md:p-8">
          <button type="button" aria-label="Close" onClick={onClose} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-xl leading-none shadow-sm hover:bg-[#111] hover:text-white">×</button>
          <h3 className="pr-10 text-[22px] font-bold leading-tight md:text-[28px]">{product.name}</h3>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3">
            <span className="text-[18px] font-bold">{formatPrice(product.price)}</span>
            {product.comparePrice && <span className="text-[#999] line-through">{formatPrice(product.comparePrice)}</span>}
            {product.discount && <span className="text-[13px] font-semibold text-[#477c4d]">-{product.discount}%</span>}
          </div>
          <p className="mt-6 text-[12px] font-semibold uppercase tracking-wide text-[#777]">Size</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.sizes.map(s => (
              <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s} className={`grid h-10 min-w-10 place-items-center rounded-xl border px-3 text-[12px] font-semibold ${size === s ? 'border-[#111] text-[#111]' : 'border-[#e7e7e7] text-[#777] hover:border-[#777]'}`}>{s}</button>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-3 pt-8">
            <button type="button" onClick={add} className="rounded-full bg-[#111] px-6 py-3.5 text-[14px] font-bold text-white transition-colors hover:bg-[#333]">Add to cart</button>
            <Link to={`/products/${product.slug}`} onClick={onClose} className="text-center text-[13px] font-semibold underline-offset-4 hover:underline">View full details →</Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function BadassPicks() {
  const [openIdx, setOpenIdx] = useState(-1)
  const products = useAdminStore(s => s.products)
  const cms = useAdminStore(s => s.storefrontCMS)

  // Admin > Storefront > New arrivals: hand-picked products, or the ones marked New.
  const active = products.filter(p => !p.lifecycleStatus || p.lifecycleStatus === 'Active')
  const spotlight = active.find(p => p.slug === DEFAULT_FEATURED_SLUG) || active[0]
  if (!spotlight) return null
  const picked = (cms?.newArrivalIds || []).map(id => active.find(p => p.id === id)).filter(Boolean)
  const newArrivals = (picked.length ? picked : [spotlight, ...active.filter(p => p.isNew && p.id !== spotlight.id)]).slice(0, 8)
  const items = newArrivals.map(p => ({ image: { src: p.images[0], alt: p.name }, title: p.name, subtitle: formatPrice(p.price) }))
  const opened = newArrivals[openIdx]

  return (
    <section className="px-4 py-10 md:px-8">
      <div className="mx-auto max-w-[1440px]">
        <h2 className="mb-6 text-[24px] font-semibold tracking-tight text-[#111] md:text-[32px]"><AccentLast text={cms?.sectionLabels?.newArrivalsTitle || 'Just landed'} /></h2>

        <div className="h-[480px] md:h-[640px]">
          <FlexCarousel items={items} preset="liquid" cardHeight={0.62} focusOnClick={false} autoplay intro="none" textColor={TEXT_COLOR} onSelect={setOpenIdx} style={{ width: '100%', height: '100%' }} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-4 text-[14px]">
          <span className="text-[#777]">Drag to explore · click a product to shop</span>
          <Link to="/collections/new-arrivals" className="font-semibold text-[#171717] underline-offset-4 hover:underline">View all new arrivals →</Link>
        </div>
      </div>

      <AnimatePresence>
        {opened && <QuickView key={opened.id} product={opened} onClose={() => setOpenIdx(-1)} />}
      </AnimatePresence>
    </section>
  )
}
