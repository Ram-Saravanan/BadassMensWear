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

// Shrinks the 1000 x 252 lettering to the 0-1 space that a clip path on an HTML element uses.
const UNIT = 'scale(0.001 0.0039683)'

const INSTAGRAM_HOME = 'https://www.instagram.com/badass_mens_wear/'

const ROW = 'block border-b border-black/15 py-3.5 text-[15px] transition-opacity hover:opacity-60'
const TITLE = 'mb-3 text-[12px] font-semibold uppercase !tracking-[0.15em] text-black/60'
const CELL = 'border-b border-black/15 px-6 py-10 md:px-12'

export default function Footer() {
  const targets = useRef(null)
  const video = useRef(null)

  // The video is downloaded and played only on hover or keyboard focus; never if motion is turned off.
  const play = () => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.current.play().catch(() => {})
  }
  const pause = () => video.current.pause()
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

      {/* The name is solid until hovered; then a video cut to the shape of the letters fades in. */}
      <Link to="/" aria-label="Badass Menswear" onMouseEnter={play} onMouseLeave={pause} onFocus={play} onBlur={pause} className="group block border-b border-black/15">
        <svg aria-hidden="true" className="absolute h-0 w-0">
          <clipPath id="footer-name" clipPathUnits="objectBoundingBox">
            <BadassLetters transform={`${UNIT} translate(0 -1.9) scale(1.988)`} />
            <text transform={UNIT} x="-3" y="249" textLength="1005" lengthAdjust="spacingAndGlyphs" fontSize="128" className="font-brand">MENSWEAR</text>
          </clipPath>
        </svg>
        <div aria-hidden="true" className="aspect-[1000/252] w-full bg-current [clip-path:url(#footer-name)]">
          <video ref={video} src="/video/footer.mp4" muted loop playsInline preload="none" className="h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:hidden" />
        </div>
      </Link>

      <div className="flex flex-wrap justify-between gap-2 px-6 py-6 text-[13px] text-black/70 md:px-12">
        <p>© 2026 Badass Menswear</p>
        <p>Dress like you mean it.</p>
      </div>
    </footer>
  )
}
