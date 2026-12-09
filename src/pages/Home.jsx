import AccentLast from '../components/ui/AccentLast'
import FallingText from '../components/FallingText'
import { Fragment, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SlingAction from '../components/ui/SlingAction'
import usePhone from '../hooks/usePhone'
import ConcaveCarousel from '../components/product/ConcaveCarousel'
import ProductCard from '../components/product/ProductCard'
import BadassPicks from '../components/product/BadassPicks'
import Hero from '../components/home/Hero'
import CategoryRing from '../components/home/CategoryRing'
import BendingMarquee from '../components/home/BendingMarquee'
import StoreSection from '../components/home/StoreSection'
import { api } from '../services/api'
import { useAdminStore } from '../store/useAdminStore'

const CompleteTheLook = lazy(() => import('../components/home/CompleteTheLook'))

const HEADING = 'text-[24px] font-semibold tracking-tight text-[#111] md:text-[32px]'

// Shown only when the admin sets a real end date for the sale
function Countdown({ endsAt }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const left = Math.max(0, new Date(endsAt).getTime() - now)
  const parts = [
    ['Hours', Math.floor(left / 3600000)],
    ['Mins', Math.floor((left % 3600000) / 60000)],
    ['Secs', Math.floor((left % 60000) / 1000)],
  ]

  return (
    <div className="flex gap-8 text-center tabular-nums text-white">
      {parts.map(([label, value]) => (
        <div key={label}>
          <span className="block text-[44px] font-bold leading-none">{String(value).padStart(2, '0')}</span>
          <span className="text-[12px] text-white/50">{label}</span>
        </div>
      ))}
    </div>
  )
}

export default function HomePage() {
  const [bestSellers, setBestSellers] = useState([])
  const cms = useAdminStore(st => st.storefrontCMS)
  const products = useAdminStore(st => st.products)
  const navigate = useNavigate()
  const phone = usePhone()
  const saleBox = useRef(null) // the sale banner: hovering it lights up the sling arrow

  // The advertised discount is the biggest one actually on a product.
  const [discount, setDiscount] = useState(0)
  useEffect(() => {
    api.getProducts().then(all => setDiscount(Math.max(0, ...all.map(p => p.comparePrice ? Math.round((1 - p.price / p.comparePrice) * 100) : 0))))
  }, [])

  useEffect(() => {
    api.getBestSellers().then(res => setBestSellers(res))
  }, [])

  const sectionVisible = id => cms.sections?.find(s => s.id === id)?.visible !== false
  // Admin > Storefront sets the order; a section the saved list lacks goes last.
  const IDS = ['hero', 'categories', 'bestSellers', 'look', 'flashSale', 'newArrivals', 'store']
  const saved = (cms.sections || []).map(s => s.id).filter(id => IDS.includes(id))
  const order = [...saved, ...IDS.filter(id => !saved.includes(id))]
  const picked = (cms.bestSellerIds || []).map(id => products.find(p => p.id === id)).filter(Boolean)
  const shown = picked.length ? picked : bestSellers
  const sale = cms.flashSale || {}
  const endsAt = sale.useDeadlineDate && !isNaN(new Date(sale.deadlineDate).getTime()) ? sale.deadlineDate : null

  const parts = {
    hero: <Hero />,
    categories: <CategoryRing />,
    bestSellers: (
      <section className="px-4 pb-10 md:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className={HEADING}><AccentLast text={cms.sectionLabels?.bestSellersTitle || 'Best sellers'} /></h2>
            <Link to="/collections/best-sellers" className="border-b border-[#111] pb-0.5 text-[13px] font-semibold text-[#111] hover:opacity-60">View all</Link>
          </div>
          <ConcaveCarousel>
            {/* Plain cards: the WebGL metal frame flashed bare metal before the image and cost frames. p-3 keeps the old card size. */}
            {shown.map((p, i) => <div key={p.id} className="p-3"><ProductCard product={p} index={i} /></div>)}
          </ConcaveCarousel>
        </div>
      </section>
    ),
    look: <Suspense fallback={null}><CompleteTheLook /></Suspense>,
    flashSale: (
      <section className="px-4 pb-10 md:px-8">
        <div ref={saleBox} className="relative isolate z-20 mx-auto flex min-h-[420px] max-w-[1440px] flex-col items-start justify-end gap-5 rounded-[28px] bg-black px-8 py-8 md:min-h-[250px] md:flex-row md:items-center md:justify-between md:px-14">
          {/* Only the art is clipped to the rounded corners, so the arrow can be pulled back past the banner's edge. */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-[28px]">
            {/* On wide screens the photo is narrower than the banner and shifted so the collar sits in the middle. */}
            <img src={sale.image || '/images/sale-banner.jpg'} alt="" loading="lazy" className="sale-art absolute inset-0 h-full w-full object-cover object-[72%_50%] md:left-[-3%] md:w-[76%] md:object-[50%_22%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent md:bg-gradient-to-r md:from-black/90 md:via-transparent md:via-40% md:to-transparent" />
            {/* Dims and softens the photo while the arrow is highlighted (SlingAction sets [data-lit] on the banner). */}
            <div className="absolute inset-0 bg-black/55 opacity-0 backdrop-blur-[3px] transition-opacity duration-300 [[data-lit]_&]:opacity-100" />
          </div>
          <div className="w-full text-white md:w-[420px]">
            <p className="flex items-center gap-4 text-[11px] uppercase !tracking-[0.35em] text-white/70">{sale.eyebrow ?? 'Limited time'} <span aria-hidden="true" className="h-px w-16 bg-white/60" /></p>
            <h2 className="sr-only">{sale.title || 'Sale'}</h2>
            {discount > 0 && <p className="sr-only">Up to {discount}% Off on selected styles</p>}
            {/* The visible copy is decoration for screen readers: the same words are read out above. */}
            <div aria-hidden="true" className="h-[240px]">
              <FallingText
                text={`${sale.title || 'Sale'}${discount > 0 ? ` Up to ${discount}% Off on selected styles` : ''}`}
                highlightWords={(sale.title || 'Sale').split(' ')}
                highlightClass="sale-word"
                accentColor="#ffffff"
                trigger="hover"
                fontSize="18px"
                restoreDelay={2}
                className="sale-falling"
              />
            </div>
          </div>
          {endsAt && <Countdown endsAt={endsAt} />}
          {phone ? (
            <Link to={sale.ctaLink || '/collections/sale'} className="rounded-full bg-white px-7 py-3.5 text-[14px] font-semibold text-[#111]">{sale.ctaText || 'Shop the sale'}</Link>
          ) : (
            <SlingAction theme="hanger" label={sale.ctaText || 'Shop the sale'} zoneRef={saleBox} onSend={() => navigate(sale.ctaLink || '/collections/sale')} />
          )}
        </div>
      </section>
    ),
    newArrivals: <BadassPicks />,
    store: <StoreSection />,
  }

  return (
    <div className="home-sections min-h-screen">
      <BendingMarquee />
      {order.filter(sectionVisible).map(id => <Fragment key={id}>{parts[id]}</Fragment>)}
    </div>
  )
}
