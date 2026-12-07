import { Link } from 'react-router-dom'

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

const VISIT = [
  ['Find our store', 'https://maps.app.goo.gl/7NpxNdMteYzb3ZBg9'],
  ['Instagram', 'https://www.instagram.com/badass_mens_wear/'],
]

const PHOTOS = [
  'jackets/black-faux-leather-2', 'shirts/red-stripe-linen-5', 'shirts/navy-check-6', 'jackets/beige-blazer-6', 'shirts/blue-check-overshirt-1',
].map(name => `/images/photos/${name}.jpg`)

const STORE = VISIT[0][1]
const ROW = 'block border-b border-black/15 py-3.5 text-[15px] transition-opacity hover:opacity-60'
const TITLE = 'mb-3 text-[12px] font-semibold uppercase !tracking-[0.15em] text-black/60'
const CELL = 'border-b border-black/15 px-6 py-10 md:px-12'

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#E9E5DF] pb-[90px] text-[#141210] md:pb-0">
      <div className="grid sm:grid-cols-2 lg:grid-cols-[1.9fr_1fr_1fr] lg:divide-x lg:divide-black/15">
        <div className={`${CELL} sm:col-span-2 lg:col-span-1`}>
          <p className="max-w-[18ch] text-[34px] leading-[1.1] tracking-tight md:text-[42px]">
            Everyday menswear for men who dress with <span className="font-accent italic">intent.</span>
          </p>
          <a href={STORE} target="_blank" rel="noreferrer" className="mt-9 inline-block rounded-full bg-white px-6 py-3.5 text-[14px] font-medium shadow-lg transition-transform hover:-translate-y-0.5">
            Find our store →
          </a>
        </div>

        <div className={CELL}>
          <h2 className={TITLE}>Shop</h2>
          <ul>{SHOP.map(([label, to]) => <li key={to}><Link to={to} className={ROW}>{label}</Link></li>)}</ul>
        </div>

        <div className={CELL}>
          <h2 className={TITLE}>Visit</h2>
          <ul>{VISIT.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer" className={ROW}>{label}</a></li>)}</ul>
        </div>
      </div>

      {/* The name is a clip path: hovering reveals drifting, dotted photos inside the letters. */}
      <Link to="/" aria-label="Badass Menswear" className="group block border-b border-black/15 px-6 py-8 md:px-12">
        <svg viewBox="0 0 1000 190" className="block w-full" aria-hidden="true">
          <defs>
            <clipPath id="footer-name">
              <text x="0" y="145" textLength="1000" lengthAdjust="spacingAndGlyphs">
                <tspan className="font-accent italic" fontSize="190">Badass</tspan>
                <tspan fontSize="150" fontWeight="700" letterSpacing="-6">menswear</tspan>
              </text>
            </clipPath>
            <pattern id="footer-dots" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.3" fill="#141210" />
            </pattern>
          </defs>
          <g clipPath="url(#footer-name)">
            <rect width="1000" height="190" fill="currentColor" />
            <g className="opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
              <g className="footer-drift">
                {/* Listed twice so the loop has no gap. */}
                {[...PHOTOS, ...PHOTOS].map((src, i) => (
                  <image key={i} href={src} x={i * 200} y="-20" width="200" height="250" preserveAspectRatio="xMidYMid slice" />
                ))}
              </g>
              <rect width="1000" height="190" fill="url(#footer-dots)" opacity="0.75" />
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
