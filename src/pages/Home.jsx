import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import ProductCard from '../components/product/ProductCard'
import ShoppableCarousel from '../components/product/ShoppableCarousel'
import SnipesPicks from '../components/product/SnipesPicks'
import { api } from '../services/api'
import { useAdminStore } from '../store/useAdminStore'

// ── Countdown Timer ───────────────────────────────────────────────────────────
function useCountdown(deadlineDate) {
  const [time, setTime] = useState({ h: '00', m: '00', s: '00' })
  useEffect(() => {
    const update = () => {
      let distance
      if (deadlineDate && !isNaN(new Date(deadlineDate).getTime())) {
        distance = new Date(deadlineDate).getTime() - Date.now()
        if (distance < 0) distance = 0
      } else {
        distance = (24 * 60 * 60 * 1000) - (Date.now() % (24 * 60 * 60 * 1000))
      }
      const h = Math.floor(distance / 3600000)
      const m = Math.floor((distance % 3600000) / 60000)
      const s = Math.floor((distance % 60000) / 1000)
      setTime({ h: String(h).padStart(2, '0'), m: String(m).padStart(2, '0'), s: String(s).padStart(2, '0') })
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [deadlineDate])
  return time
}

// ── Dynamic Marquee ───────────────────────────────────────────────────────────
function Marquee({ items, speed }) {
  const activeItems = items?.filter(i => i.active) || []
  if (activeItems.length === 0) return null
  const doubled = [...activeItems, ...activeItems]
  const durationMap = { slow: '60s', normal: '35s', fast: '18s' }
  const dur = durationMap[speed] || '35s'
  return (
    <div className="overflow-hidden py-3 bg-white border-y border-[#EAEAEA]">
      <div className="animate-marquee" style={{ animationDuration: dur }}>
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-8 px-8">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#111111]">{item.text}</span>
            <span className="text-[#CCCCCC]">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

// ── Product filter tabs ───────────────────────────────────────────────────────
const PRODUCT_FILTERS = ['All', 'Shorts', 'Jackets', 'Shoes', 'T-Shirt']
const CATEGORY_FILTERS = ['All', 'Woman', 'Children']
const VIBE_CATEGORIES = [
  { name: 'Solid', styles: 34, image: '/images/vibe-solid-tee.jpg', href: '/collections/women' },
  { name: 'Printed', styles: 93, image: '/images/vibe-printed-tee.jpg', href: '/collections/streetwear' },
  { name: 'Stripes', styles: 24, image: '/images/vibe-striped-knit.jpg', href: '/collections/men' },
  { name: 'Linen Shirts', styles: 65, image: '/images/vibe-linen-shirt.jpg', href: '/collections/men' },
  { name: 'Check Shirts', styles: 35, image: '/images/vibe-check-shirt.jpg', href: '/collections/men' },
  { name: 'Old Money Polo', styles: 12, image: '/images/vibe-striped-knit.jpg', href: '/collections/premium' },
  { name: 'Back Printed T shirt', styles: 23, image: '/images/vibe-printed-tee.jpg', href: '/collections/streetwear' },
  { name: 'Cord Sets', styles: 7, image: '/images/vibe-formal-pants.jpg', href: '/collections/men' },
  { name: 'Formal Pants', styles: 13, image: '/images/vibe-formal-pants.jpg', href: '/collections/men' },
  { name: 'Denim Pants', styles: 19, image: '/images/vibe-denim.jpg', href: '/collections/men' },
  { name: 'Linen Pants', styles: 11, image: '/images/vibe-formal-pants.jpg', href: '/collections/men' },
  { name: 'Perfumes', styles: 6, image: '/images/vibe-perfume.jpg', href: '/collections/accessories' },
]

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState([])
  const [bestSellers, setBestSellers] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [activeProductFilter, setActiveProductFilter] = useState('All')
  const [activeCatFilter, setActiveCatFilter] = useState('All')
  const [activeHeroSlide, setActiveHeroSlide] = useState(0)
  const sliderRef = useRef(null)

  const storefront = useAdminStore(st => st.storefront)
  const cms = useAdminStore(st => st.storefrontCMS)
  const products = useAdminStore(st => st.products)

  // Resolve hero — active mood overrides main storefront
  const activeMood = cms.activeHeroMood ? cms.heroMoods?.find(m => m.id === cms.activeHeroMood) : null
  const hero = activeMood || storefront
  const campaignSlides = [hero, ...(cms.heroMoods || []).filter(mood => mood.id !== cms.activeHeroMood)]
  const campaign = campaignSlides[activeHeroSlide % Math.max(campaignSlides.length, 1)] || hero
  const heroCategories = [
    ['New arrivals', '/collections/new-arrivals'],
    ['Streetwear', '/collections/streetwear'],
    ['Outerwear', '/collections/men'],
    ['Tops', '/collections/women'],
    ['Footwear', '/collections/footwear'],
    ['Accessories', '/collections/accessories'],
    ['Sale', '/collections/sale'],
  ]

  // Flash sale deadline
  const deadline = cms.flashSale?.useDeadlineDate ? cms.flashSale?.deadlineDate : null
  const { h, m, s } = useCountdown(deadline)

  useEffect(() => {
    api.getNewArrivals().then(setNewArrivals)
    api.getBestSellers().then(res => setBestSellers(res.slice(0, 4)))
    api.getProducts().then(setAllProducts)
  }, [])

  const scrollLeft = () => sliderRef.current?.scrollBy({ left: -320, behavior: 'smooth' })
  const scrollRight = () => sliderRef.current?.scrollBy({ left: 320, behavior: 'smooth' })

  const filteredProducts = activeProductFilter === 'All'
    ? allProducts.slice(0, 6)
    : allProducts.filter(p =>
        p.category?.toLowerCase().includes(activeProductFilter.toLowerCase()) ||
        p.tags?.some(t => t.toLowerCase().includes(activeProductFilter.toLowerCase()))
      ).slice(0, 6)

  // Section visibility helper
  const sectionVisible = (id) => cms.sections?.find(s => s.id === id)?.visible !== false

  // Spotlight product
  const spotlightProduct = cms.spotlightProductId
    ? (products.find(p => p.id == cms.spotlightProductId) || allProducts.find(p => p.id == cms.spotlightProductId))
    : null

  // "The Edit" products
  const theEditProducts = (cms.theEdit?.productIds || [])
    .map(id => products.find(p => p.id === id) || allProducts.find(p => p.id === id))
    .filter(Boolean)

  const sl = cms.sectionLabels || {}
  const cat = cms.community || {}
  const flashSale = cms.flashSale || {}

  return (
    <div className="bg-[#F5F5F5] min-h-screen">

      {/* ── Campaign Hero ───────────────────────────────────────────────── */}
      {sectionVisible('hero') && (
        <section className="pt-[126px] pb-7 px-4 md:px-8">
          <div className="max-w-[1440px] mx-auto">
            <div className="overflow-x-auto hide-scrollbar pb-5">
              <nav aria-label="Shop categories" className="mx-auto flex w-max gap-2.5 px-1">
                {heroCategories.map(([label, href]) => (
                  <Link key={label} to={href} className="shrink-0 rounded-full border border-white bg-white/90 px-5 py-3 text-[12px] md:text-[13px] font-medium text-[#222] shadow-[0_4px_15px_rgba(0,0,0,0.06)] transition-all hover:-translate-y-0.5 hover:border-[#c8b59d] hover:shadow-md">
                    {label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="group relative isolate min-h-[540px] overflow-hidden rounded-[26px] bg-[#18191b] shadow-[0_20px_55px_rgba(0,0,0,0.15)] md:min-h-[610px]">
              <motion.img
                key={campaign.image}
                initial={{ opacity: 0.65, scale: 1.025 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7 }}
                src={campaign.image || hero.image || '/hero-bg.jpg'}
                alt={`${campaign.title || 'BadAss'} campaign`}
                className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
              />
              <button type="button" aria-label="Previous campaign" onClick={() => setActiveHeroSlide(i => (i - 1 + campaignSlides.length) % campaignSlides.length)} className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/50 bg-white/80 text-xl text-[#171513] shadow-lg backdrop-blur transition hover:bg-white md:grid">‹</button>
              <button type="button" aria-label="Next campaign" onClick={() => setActiveHeroSlide(i => (i + 1) % campaignSlides.length)} className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/50 bg-white/80 text-xl text-[#171513] shadow-lg backdrop-blur transition hover:bg-white md:grid">›</button>

              <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/60 bg-white/75 px-2.5 py-2 backdrop-blur-md">
                {campaignSlides.map((slide, index) => (
                  <button key={slide.id || slide.title || index} type="button" aria-label={`Show campaign ${index + 1}`} aria-current={activeHeroSlide === index ? 'true' : undefined} onClick={() => setActiveHeroSlide(index)} className={`h-1.5 rounded-full transition-all ${activeHeroSlide === index ? 'w-8 bg-[#171513]' : 'w-1.5 bg-[#b6aea5] hover:bg-[#70685f]'}`} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Pick Your Vibe ──────────────────────────────────────────────── */}
      <section className="px-4 pb-10 pt-5 md:px-8 md:pb-14">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-6 flex items-center justify-between gap-4 md:mb-8">
            <h2 className="text-[38px] leading-none tracking-[-0.055em] text-[#111] md:text-[64px]">
              <span className="mr-2 font-medium">Pick</span>
              <span className="font-semibold">your vibe</span>
            </h2>
            <Link to="/products" className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-5 py-3 text-[11px] font-semibold text-[#171717] shadow-[0_5px_18px_rgba(0,0,0,0.08)] transition hover:-translate-y-0.5 hover:shadow-md md:px-7 md:py-4 md:text-[13px]">
              Browse all <span aria-hidden="true" className="text-base">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
            {VIBE_CATEGORIES.map(category => (
              <Link key={category.name} to={category.href} className="group relative overflow-hidden rounded-[24px] border border-white/80 bg-white p-2.5 shadow-[0_8px_24px_rgba(24,24,27,0.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(24,24,27,0.1)] md:rounded-[30px] md:p-3">
                <div className="aspect-[1/0.92] overflow-hidden rounded-[18px] bg-[#f8f8f8] md:rounded-[23px]">
                  <img src={category.image} alt={category.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                </div>
                <div className="flex min-h-[66px] items-center justify-between gap-2 px-1 pt-3 md:min-h-[76px] md:px-1.5">
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold leading-tight text-[#171717] md:text-[15px]">{category.name}</span>
                    <span className="mt-1 block text-[11px] text-[#858585] md:text-[13px]">{category.styles} styles</span>
                  </span>
                  <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#111] text-sm text-white transition duration-300 group-hover:rotate-[-35deg] group-hover:bg-[#3e2c20] md:h-11 md:w-11 md:text-base">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Snipes Picks ─────────────────────────────────────────────────── */}
      <SnipesPicks />

      {/* ── Promo Cards Row ──────────────────────────────────────────────── */}
      {sectionVisible('promoCards') && (cms.promoCards || []).length > 0 && (
        <section className="px-4 md:px-8 pb-6">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
            {cms.promoCards.map((card, i) => (
              <Link
                key={i}
                to={card.href}
                className="group relative overflow-hidden flex items-center justify-between p-6 md:p-8 transition-all duration-300 hover:-translate-y-1"
                style={{ borderRadius: 24, background: card.bg, minHeight: 160, boxShadow: '0 2px 16px rgba(0,0,0,0.05)' }}
              >
                <div className="flex-1 pr-4">
                  <h3 className="font-semibold text-[#111111] leading-snug mb-4" style={{ fontSize: 'clamp(16px, 2.2vw, 22px)' }}>
                    {card.label}
                  </h3>
                  <span
                    className="inline-flex items-center gap-1.5 bg-white text-[#111111] text-[11px] font-semibold px-4 py-2 transition-all duration-200 group-hover:shadow-md"
                    style={{ borderRadius: 9999 }}
                  >
                    Shop Now
                  </span>
                </div>
                <div className="flex-shrink-0 w-[120px] h-[130px] md:w-[140px] md:h-[150px] overflow-hidden" style={{ borderRadius: 16 }}>
                  <img src={card.img} alt={card.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Marquee / Social Proof Ticker ─────────────────────────────────── */}
      {sectionVisible('ticker') && (
        <div className="px-4 md:px-8 pb-6">
          <div className="max-w-[1440px] mx-auto bg-white overflow-hidden" style={{ borderRadius: 24 }}>
            {cms.socialProof?.active
              ? <Marquee items={cms.socialProof.items} speed={cms.tickerSpeed} />
              : <Marquee items={cms.tickerItems} speed={cms.tickerSpeed} />
            }
          </div>
        </div>
      )}

      {/* ── Spotlight Product ────────────────────────────────────────────── */}
      {sectionVisible('spotlight') && spotlightProduct && (
        <section className="px-4 md:px-8 pb-8">
          <div className="max-w-[1440px] mx-auto">
            <Link
              to={`/products/${spotlightProduct.id}`}
              className="group flex flex-col md:flex-row overflow-hidden hover:-translate-y-1 transition-transform duration-300"
              style={{ borderRadius: 28, background: '#111111', minHeight: 200 }}
            >
              <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
                <p className="text-white/40 text-[10px] uppercase tracking-[0.25em] font-bold mb-3">{cms.spotlightTagline || 'Featured Product'}</p>
                <h2 className="text-white font-semibold text-[clamp(22px,3vw,40px)] leading-tight mb-3">{spotlightProduct.name}</h2>
                <p className="text-white/60 text-[13px] mb-6">{spotlightProduct.description || ''}</p>
                <div className="flex items-center gap-4">
                  <span className="text-white font-bold text-[18px]">${spotlightProduct.price}</span>
                  <span className="flex items-center gap-2 bg-white text-[#111111] text-[11px] font-bold px-5 py-2.5 rounded-full group-hover:bg-[#f0f0f0] transition-colors">
                    Shop Now →
                  </span>
                </div>
              </div>
              <div className="w-full md:w-[320px] h-[220px] md:h-auto flex-shrink-0 overflow-hidden">
                <img
                  src={spotlightProduct.images?.[0] || spotlightProduct.image || '/images/outerwear.png'}
                  alt={spotlightProduct.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </Link>
          </div>
        </section>
      )}

      {/* ── Shoppable Product Carousel ──────────────────────────────────── */}
      {allProducts.length > 0 && (
        <ShoppableCarousel products={allProducts.slice(0, 3)} />
      )}

      {/* ── Browse by Categories ─────────────────────────────────────────── */}
      {sectionVisible('categories') && (
        <section className="px-4 md:px-8 pb-8">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-[22px] md:text-[26px] font-semibold text-[#111111] tracking-tight">
                {sl.categoriesTitle || 'Browse by categories'}
              </h2>
              <div className="flex items-center gap-2">
                {CATEGORY_FILTERS.map(filter => (
                  <button
                    key={filter}
                    onClick={() => setActiveCatFilter(filter)}
                    className={`px-5 py-2 rounded-full text-[12px] font-semibold border transition-all duration-200
                      ${activeCatFilter === filter
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#666666] border-[#EAEAEA] hover:border-[#111111] hover:text-[#111111]'
                      }`}
                  >
                    {filter.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {(cms.categoryCards || []).map((cat) => (
                <Link key={cat.id || cat.label} to={cat.href} className="group relative overflow-hidden aspect-square block" style={{ borderRadius: 24 }}>
                  <img src={cat.img} alt={cat.label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute bottom-3 left-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/95 text-[#111111] px-3 py-1.5" style={{ borderRadius: 9999 }}>
                      {cat.label}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" style={{ borderRadius: 24 }} />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Popular Products ──────────────────────────────────────────────── */}
      {sectionVisible('popular') && (
        <section className="px-4 md:px-8 pb-10">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-[22px] md:text-[26px] font-semibold text-[#111111] tracking-tight">
                {sl.popularTitle || 'Popular products'}
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                {PRODUCT_FILTERS.map(filter => (
                  <button
                    key={filter}
                    onClick={() => setActiveProductFilter(filter)}
                    className={`px-5 py-2 rounded-full text-[12px] font-semibold border transition-all duration-200
                      ${activeProductFilter === filter
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#666666] border-[#EAEAEA] hover:border-[#111111] hover:text-[#111111]'
                      }`}
                  >
                    {filter.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {(filteredProducts.length > 0 ? filteredProducts : allProducts.slice(0, 6)).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
            <div className="text-center mt-8">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 border border-[#EAEAEA] bg-white text-[#111111] text-[12px] font-semibold px-8 py-3 hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-all duration-300"
                style={{ borderRadius: 9999 }}
              >
                View All Products
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── The Edit — Curated Collection ─────────────────────────────────── */}
      {sectionVisible('theEdit') && theEditProducts.length > 0 && (
        <section className="px-4 md:px-8 pb-10">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#999999] mb-1">Styled for You</p>
                <h2 className="text-[22px] md:text-[26px] font-semibold text-[#111111] tracking-tight">
                  {cms.theEdit?.name || 'The Edit'}
                </h2>
                {cms.theEdit?.tagline && (
                  <p className="text-[13px] text-[#666666] mt-1">{cms.theEdit.tagline}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
              {theEditProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── New Arrivals Slider ───────────────────────────────────────────── */}
      {sectionVisible('newArrivals') && (
        <section className="pb-10 bg-white py-10" style={{ borderRadius: '32px 32px 0 0' }}>
          <div className="max-w-[1440px] mx-auto px-4 md:px-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#999999] mb-1">
                  {sl.newArrivalsSuper || 'Just Landed'}
                </p>
                <h2 className="text-[22px] md:text-[26px] font-semibold text-[#111111] tracking-tight">
                  {sl.newArrivalsTitle || 'New Arrivals'}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2">
                  <button onClick={scrollLeft} className="w-9 h-9 rounded-full border border-[#EAEAEA] flex items-center justify-center hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-all">
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
                  </button>
                  <button onClick={scrollRight} className="w-9 h-9 rounded-full border border-[#EAEAEA] flex items-center justify-center hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-all">
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
                  </button>
                </div>
                <Link to="/collections/new-arrivals" className="text-[12px] font-semibold text-[#111111] border-b border-[#111111] pb-0.5 hover:opacity-60 transition-opacity hidden md:block">
                  View All
                </Link>
              </div>
            </div>
            <div ref={sliderRef} className="flex gap-4 overflow-x-auto hide-scrollbar snap-x snap-mandatory scroll-smooth pb-2">
              {newArrivals.map((p, i) => (
                <div key={p.id} className="flex-shrink-0 w-[200px] md:w-[260px] snap-start">
                  <ProductCard product={p} index={i} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Flash Sale Banner ─────────────────────────────────────────────── */}
      {sectionVisible('flashSale') && (
        <section className="px-4 md:px-8 py-8">
          <div className="max-w-[1440px] mx-auto">
            <div
              className="bg-[#111111] px-8 py-10 md:py-14 flex flex-col md:flex-row items-center justify-between gap-8"
              style={{ borderRadius: 32 }}
            >
              <div className="text-center md:text-left">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-2">Limited Time</p>
                <h2 className="font-semibold text-white leading-tight mb-2" style={{ fontSize: 'clamp(24px, 3.5vw, 44px)' }}>
                  {flashSale.title || 'Archive Sale'}
                </h2>
                <p className="text-[13px] text-white/50 max-w-sm">{flashSale.description || 'Up to 40% off selected seasonal staples.'} Ends in:</p>
              </div>
              <div className="flex gap-8 text-center">
                {[{ v: h, l: 'Hours' }, { v: m, l: 'Mins' }, { v: s, l: 'Secs' }].map(({ v, l }) => (
                  <div key={l} className="flex flex-col items-center">
                    <span className="font-bold text-white leading-none mb-1" style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>{v}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/30">{l}</span>
                  </div>
                ))}
              </div>
              <Link
                to={flashSale.ctaLink || '/collections/sale'}
                className="flex items-center gap-2 bg-white text-[#111111] text-[12px] font-semibold px-7 py-3.5 hover:opacity-90 transition-opacity whitespace-nowrap"
                style={{ borderRadius: 9999 }}
              >
                {flashSale.ctaText || 'Access Sale'} →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Best Sellers ─────────────────────────────────────────────────── */}
      {sectionVisible('bestSellers') && (
        <section className="px-4 md:px-8 pb-10">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#999999] mb-1">
                  {sl.bestSellersSuper || 'Most Loved'}
                </p>
                <h2 className="text-[22px] md:text-[26px] font-semibold text-[#111111] tracking-tight">
                  {sl.bestSellersTitle || 'Best Sellers'}
                </h2>
              </div>
              <Link to="/collections/best-sellers" className="text-[12px] font-semibold text-[#111111] border-b border-[#111111] pb-0.5 hover:opacity-60 transition-opacity hidden md:block">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
              {bestSellers.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Brand Story Strip ─────────────────────────────────────────────── */}
      {sectionVisible('brandStory') && (
        <section className="px-4 md:px-8 pb-10">
          <div className="max-w-[1440px] mx-auto">
            <div
              className="flex flex-col md:flex-row items-center justify-between gap-6 px-10 py-12"
              style={{ borderRadius: 28, background: '#111111' }}
            >
              <p className="text-white font-semibold leading-relaxed max-w-xl" style={{ fontSize: 'clamp(18px, 2.5vw, 28px)' }}>
                &ldquo;{cms.brandStory?.text}&rdquo;
              </p>
              <Link
                to={cms.brandStory?.ctaLink || '/about'}
                className="flex-shrink-0 flex items-center gap-2 bg-white text-[#111111] text-[12px] font-bold px-7 py-3.5 hover:opacity-90 transition-opacity whitespace-nowrap"
                style={{ borderRadius: 9999 }}
              >
                {cms.brandStory?.ctaText || 'Discover Our Story'} →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Community UGC ────────────────────────────────────────────────── */}
      {sectionVisible('community') && (
        <section className="px-4 md:px-8 pb-16">
          <div className="max-w-[1440px] mx-auto">
            <div className="text-center mb-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#999999] mb-2">
                {cat.superLabel || 'Community'}
              </p>
              <h2 className="text-[22px] md:text-[26px] font-semibold text-[#111111] tracking-tight mb-2">
                {cat.title || 'Community Voices'}
              </h2>
              <p className="text-[13px] text-[#666666]">
                {cat.description || 'Styled by you, curated by us.'}{' '}
                {cat.ctaStyle === 'instagram'
                  ? <span className="font-semibold text-[#111111]">Follow {cat.instagramHandle} on Instagram</span>
                  : <span>Tag <span className="font-semibold text-[#111111]">{cat.hashtag || '#ATELIERArchive'}</span> to be featured.</span>
                }
              </p>
            </div>
            <div className="columns-2 md:columns-4 gap-3 md:gap-4 space-y-3 md:space-y-4">
              {(cat.images || []).map((src, i) => (
                <div key={i} className="relative group break-inside-avoid overflow-hidden" style={{ borderRadius: 20 }}>
                  <img src={src} alt={`Community look ${i + 1}`} className="w-full h-auto block" loading="lazy" style={{ borderRadius: 20 }} />
                  <div
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center"
                    style={{ borderRadius: 20 }}
                  >
                    <span className="text-white text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                      Shop the Look
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  )
}
