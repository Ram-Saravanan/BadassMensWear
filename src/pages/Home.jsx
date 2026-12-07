import AccentLast from '../components/ui/AccentLast'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import BadassPicks from '../components/product/BadassPicks'
import CompleteTheLook from '../components/home/CompleteTheLook'
import Hero from '../components/home/Hero'
import CategoryRing from '../components/home/CategoryRing'
import InstagramSection from '../components/home/InstagramSection'
import { api } from '../services/api'
import { useAdminStore } from '../store/useAdminStore'

const HEADING = 'text-[28px] font-semibold tracking-tight text-[#111] md:text-[40px]'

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

      <CompleteTheLook />

      {sectionVisible('flashSale') && (
        <section className="px-4 pb-10 md:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-8 rounded-[32px] bg-[#111] px-8 py-10 md:flex-row md:py-14">
            <div className="text-center md:text-left">
              <h2 className="mb-2 text-[clamp(24px,3.5vw,44px)] font-semibold leading-tight text-white"><AccentLast text={sale.title || 'Sale'} /></h2>
              <p className="max-w-sm text-[14px] text-white/60">{sale.description}</p>
            </div>
            {endsAt && <Countdown endsAt={endsAt} />}
            <Link to={sale.ctaLink || '/collections/sale'} className="whitespace-nowrap rounded-full bg-white px-7 py-3.5 text-[13px] font-semibold text-[#111] transition-opacity hover:opacity-90">
              {sale.ctaText || 'Shop the sale'}
            </Link>
          </div>
        </section>
      )}

      <BadassPicks />

      {sectionVisible('community') && <InstagramSection community={cms.community || {}} />}
    </div>
  )
}
