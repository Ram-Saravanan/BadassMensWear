import { useRef } from 'react'
import { Link } from 'react-router-dom'
import TargetCursor from '../ui/TargetCursor'
import BadassLetters from '../ui/BadassLetters'
import { useAdminStore } from '../../store/useAdminStore'

function InstagramMark({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
    </svg>
  )
}

const SHOP = [
  ['New', '/collections/new-arrivals'],
  ['Shirts', '/collections/shirts'],
  ['T-shirts', '/collections/t-shirts'],
  ['Trousers', '/collections/trousers'],
  ['Jackets', '/collections/jackets'],
  ['Shoes', '/collections/shoes'],
  ['Accessories', '/collections/accessories'],
  ['Sale', '/collections/sale'],
]

const PHOTOS = [
  'jackets/black-faux-leather-2', 'shirts/red-stripe-linen-5', 'shirts/navy-check-6', 'jackets/beige-blazer-6', 'shirts/blue-check-overshirt-1',
].map(name => `/images/photos/${name}.jpg`)

const INSTAGRAM_HOME = 'https://www.instagram.com/badass_mens_wear/'

const ROW = 'block border-b border-black/15 py-3.5 text-[15px] transition-opacity hover:opacity-60'
const TITLE = 'mb-3 text-[12px] font-semibold uppercase !tracking-[0.15em] text-black/60'
const CELL = 'border-b border-black/15 px-6 py-10 md:px-12'

export default function Footer() {
  const targets = useRef(null)
  const instagramUrl = useAdminStore(s => s.storefrontCMS?.community?.instagramUrl)?.trim() || INSTAGRAM_HOME

  return (
    <footer className="mt-16 bg-[#E9E5DF] pb-[90px] text-[#141210] md:pb-0">
      <div ref={targets} className="grid lg:grid-cols-2 lg:divide-x lg:divide-black/15">
        <div className={CELL}>
          <p className="max-w-[18ch] text-[34px] leading-[1.1] tracking-tight md:text-[42px]">
            Everyday menswear for men who dress with <span className="font-accent italic">intent.</span>
          </p>
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="mt-9 inline-flex items-center gap-2 cursor-target rounded-full bg-[#111] px-6 py-3.5 text-[14px] font-medium text-white transition-transform hover:-translate-y-0.5">
            <InstagramMark size={16} aria-hidden="true" /> Follow us on Instagram
          </a>
        </div>

        <div className={CELL}>
          <h2 className={TITLE}>Shop</h2>
          <ul className="grid grid-cols-2 gap-x-8 md:gap-x-16">{SHOP.map(([label, to]) => <li key={to}><Link to={to} className={`cursor-target ${ROW}`}>{label}</Link></li>)}</ul>
        </div>
      </div>

      {/* Corner brackets that lock on to links, only over the area above. Mouse users only. */}
      <TargetCursor container={targets} />

      {/* The name is a clip path: hovering reveals drifting, dotted photos inside the letters. */}
      <Link to="/" aria-label="Badass Menswear" className="group block border-b border-black/15">
        <svg viewBox="0 0 1000 252" className="block w-full" aria-hidden="true">
          <defs>
            <clipPath id="footer-name">
              {/* Two lines, each the full width, so the name fills the band edge to edge. */}
              <BadassLetters transform="translate(0 -1.9) scale(1.988)" />
              <text x="0" y="252" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="145" fontWeight="500" className="font-brand">MENSWEAR</text>
            </clipPath>
            <pattern id="footer-dots" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.3" fill="#141210" />
            </pattern>
          </defs>
          <g clipPath="url(#footer-name)">
            <rect width="1000" height="252" fill="currentColor" />
            <g className="opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
              <g className="footer-drift">
                {/* Listed twice so the loop has no gap. */}
                {[...PHOTOS, ...PHOTOS].map((src, i) => (
                  <image key={i} href={src} x={i * 200} y="0" width="200" height="252" preserveAspectRatio="xMidYMid slice" />
                ))}
              </g>
              <rect width="1000" height="252" fill="url(#footer-dots)" opacity="0.75" />
            </g>
          </g>
        </svg>
      </Link>

      <div className="flex flex-wrap justify-between gap-2 px-6 py-6 text-[13px] text-black/70 md:px-12">
        <p>© 2026 Badass Menswear</p>
        <p>Dress like you mean it.</p>
      </div>
    </footer>
  )
}
