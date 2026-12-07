import AccentLast from '../components/ui/AccentLast'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import BadassPicks from '../components/product/BadassPicks'
import Hero from '../components/home/Hero'
import CategoryRing from '../components/home/CategoryRing'
import InstagramSection from '../components/home/InstagramSection'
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

  // The advertised discount is the biggest one actually on a product.
  const [discount, setDiscount] = useState(0)
  useEffect(() => {
    api.getProducts().then(all => setDiscount(Math.max(0, ...all.map(p => p.comparePrice ? Math.round((1 - p.price / p.comparePrice) * 100) : 0))))
  }, [])

  useEffect(() => {
    api.getBestSellers().then(res => setBestSellers(res.slice(0, 4)))
  }, [])

  const sectionVisible = id => cms.sections?.find(s => s.id === id)?.visible !== false
  const sale = cms.flashSale || {}
  const endsAt = sale.useDeadlineDate && !isNaN(new Date(sale.deadlineDate).getTime()) ? sale.deadlineDate : null

  return (
    <div className="home-sections min-h-screen bg-[#F5F5F5]">
      {sectionVisible('hero') && <Hero />}

      <CategoryRing />

      {sectionVisible('bestSellers') && (
        <section className="px-4 pb-10 md:px-8">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className={HEADING}><AccentLast text={cms.sectionLabels?.bestSellersTitle || 'Best sellers'} /></h2>
              <Link to="/collections/best-sellers" className="border-b border-[#111] pb-0.5 text-[13px] font-semibold text-[#111] hover:opacity-60">View all</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {bestSellers.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      <Suspense fallback={null}><CompleteTheLook /></Suspense>

      {sectionVisible('flashSale') && (
        <section className="px-4 pb-10 md:px-8">
          <div className="relative isolate mx-auto flex min-h-[420px] max-w-[1440px] flex-col items-start justify-end gap-5 overflow-hidden rounded-[28px] bg-black px-8 py-8 md:min-h-[250px] md:flex-row md:items-center md:justify-between md:px-14">
            {/* On wide screens the photo is narrower than the banner and shifted so the collar sits in the middle. */}
            <img src="/images/sale-banner.jpg" alt="" loading="lazy" className="sale-art absolute inset-0 -z-10 h-full w-full object-cover object-[72%_50%] md:left-[-3%] md:w-[76%] md:object-[50%_22%]" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/50 to-transparent md:bg-gradient-to-r md:from-black/90 md:via-transparent md:via-40% md:to-transparent" />
            <div className="text-white">
              <p className="flex items-center gap-4 text-[11px] uppercase !tracking-[0.35em] text-white/70">Limited time <span aria-hidden="true" className="h-px w-16 bg-white/60" /></p>
              <h2 className="mt-1 text-[clamp(64px,7vw,100px)] font-semibold leading-none"><AccentLast text={sale.title || 'Sale'} /></h2>
              {discount > 0 && <p className="mt-2 text-[18px] text-white/85">Up to <strong className="font-bold text-white">{discount}% Off</strong> on selected styles</p>}
            </div>
            {endsAt && <Countdown endsAt={endsAt} />}
            <Link to={sale.ctaLink || '/collections/sale'} className="inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-[#FAFAF9] px-8 py-4 text-[14px] font-semibold text-[#101010] transition-opacity hover:opacity-90">
              {sale.ctaText || 'Shop the sale'} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      )}

      <BadassPicks />

      {sectionVisible('community') && <InstagramSection />}
    </div>
  )
}
