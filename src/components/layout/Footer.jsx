import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import TargetCursor from '../ui/TargetCursor'
import '../../styles/ticker.css'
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

const FIELD = 'w-full border border-black/20 bg-white px-4 py-3 text-[14px] focus:border-black focus:outline-none'

function SupportForm() {
  const addTicket = useAdminStore(s => s.addTicket)
  const [sent, setSent] = useState(false)

  const submit = e => {
    e.preventDefault()
    const { email, message } = Object.fromEntries(new FormData(e.target))
    if (!message.trim()) return
    addTicket(email.trim(), message.trim())
    e.target.reset()
    setSent(true)
  }

  return (
    <form data-native-cursor onSubmit={submit} onChange={() => setSent(false)} className="mt-10 max-w-md space-y-3">
      <h2 className={TITLE}>Need help?</h2>
      <input name="email" type="email" required maxLength={120} aria-label="Your email" placeholder="you@example.com" className={`${FIELD} rounded-full`} />
      <textarea name="message" required maxLength={1000} rows={3} aria-label="Your message" placeholder="How can we help?" className={`${FIELD} resize-none rounded-[18px]`} />
      <button type="submit" className="rounded-full bg-[#111] px-6 py-3 text-[14px] font-medium text-white">Send message</button>
      <p role="status" className="text-[13px]">{sent && 'Thanks, we have your message.'}</p>
    </form>
  )
}

const SPEED = { slow: 36, normal: 24, fast: 14 } // seconds per loop

// Moving bands of the messages set in Admin > Storefront > Marquee Ticker. Hover effects are in ticker.css.
function Ticker() {
  const items = useAdminStore(s => s.storefrontCMS?.tickerItems)?.filter(t => t.active && t.text.trim()) || []
  const seconds = SPEED[useAdminStore(s => s.storefrontCMS?.tickerSpeed)] || SPEED.normal
  if (!items.length) return null

  return (
    <div data-native-cursor className="ticker mt-8 flex min-h-[280px] flex-1 flex-col justify-center gap-3 overflow-hidden rounded-[22px] bg-[#141210] py-6 text-[#E9E5DF]">
      <ul className="sr-only">{items.map(t => <li key={t.id}>{t.text}</li>)}</ul>
      {[0, 1, 2].map(row => (
        <div key={row} aria-hidden="true" className="ticker-row flex w-max whitespace-nowrap" style={{ animationDuration: `${seconds + row * 6}s`, animationDirection: row % 2 ? 'reverse' : 'normal' }}>
          {/* Two equal halves, so the loop has no gap. */}
          {[0, 1].map(half => (
            <span key={half} className="flex">
              {[...items.slice(row), ...items.slice(0, row)].map(t => (
                <span key={t.id} className={`ticker-word px-5 text-[38px] uppercase leading-tight ${row % 2 ? 'font-accent italic' : 'font-decal font-bold'}`}>{t.text} ✦</span>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

const ROW = 'block border-b border-black/15 py-3.5 text-[15px] transition-opacity hover:opacity-60'
const TITLE = 'mb-3 text-[12px] font-semibold uppercase !tracking-[0.15em] text-black/60'
const CELL = 'min-w-0 border-b border-black/15 px-6 py-10 md:px-12'

export default function Footer() {
  const targets = useRef(null)
  const instagramUrl = useAdminStore(s => s.storefrontCMS?.instagramUrl)?.trim() || INSTAGRAM_HOME

  return (
    <footer className="relative mt-16 bg-[#E9E5DF] pb-[90px] text-[#141210] md:pb-0">
      <div ref={targets} className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-black/15">
        <div className={CELL}>
          <p className="max-w-[18ch] text-[34px] leading-[1.1] tracking-tight md:text-[42px]">
            Everyday menswear for men who dress with <span className="font-accent italic">intent.</span>
          </p>
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="mt-9 inline-flex items-center gap-2 cursor-target rounded-full bg-[#111] px-6 py-3.5 text-[14px] font-medium text-white transition-transform hover:-translate-y-0.5">
            <InstagramMark size={16} aria-hidden="true" /> Follow us on Instagram
          </a>
          <SupportForm />
        </div>

        <div className={`${CELL} flex flex-col`}>
          <h2 className={TITLE}>Shop</h2>
          <ul className="grid grid-cols-2 gap-x-8 md:gap-x-16">{SHOP.map(([label, to]) => <li key={to}><Link to={to} className={`cursor-target ${ROW}`}>{label}</Link></li>)}</ul>
          <Ticker />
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
