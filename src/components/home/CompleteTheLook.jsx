import AccentLast from '../ui/AccentLast'
import Wordmark from '../ui/Wordmark'
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import Doodle from '../ui/Doodle'
import { forwardRef, useEffect, useRef, useState } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import useCartStore from '../../store/useCartStore'
import { LOOKS as DEFAULT_LOOKS } from '../../mock/products'
import { useAdminStore } from '../../store/useAdminStore'
import { formatPrice } from '../../utils'

const defaultSize = sizes => ['L', '42'].find(s => sizes.includes(s)) || sizes[0]

// The flip library listens for presses on the whole page; keep menus and buttons out of its reach.
const noFlip = el => {
  if (!el) return
  const stop = e => e.stopPropagation()
  el.addEventListener('mousedown', stop)
  el.addEventListener('touchstart', stop, { passive: true })
  return () => {
    el.removeEventListener('mousedown', stop)
    el.removeEventListener('touchstart', stop)
  }
}

// The library needs each page to be a plain element it can position and bend.
const Sheet = forwardRef(function Sheet({ children }, ref) {
  return <div ref={ref} className="h-full">{children}</div>
})

// Looks and their products come from Admin > Storefront > Steal the look.
const itemsOf = look => look.slugs.map(slug => useAdminStore.getState().products.find(p => p.slug === slug)).filter(Boolean)
const allLooks = () => useAdminStore.getState().storefrontCMS?.looks?.length ? useAdminStore.getState().storefrontCMS.looks : DEFAULT_LOOKS

// Left-hand page: the four pieces as a photo spread.
function Photos({ look }) {
  return (
    <div className="paper paper-left grid h-full grid-cols-2 grid-rows-2 gap-3 p-4 md:gap-4 md:p-8">
      {itemsOf(look).map(p => (
        <Link key={p.id} to={`/products/${p.slug}`} draggable={false} className="book-photo relative min-h-[150px] md:min-h-[180px]">
          <img src={p.images[0]} alt={p.name} fetchPriority="low" decoding="async" draggable={false} className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] object-cover object-top" />
        </Link>
      ))}
    </div>
  )
}

// Right-hand page: the story of the outfit, its pieces and the buy button.
function Details({ look, number, sizes, setSizes }) {
  const addItem = useCartStore(state => state.addItem)
  const items = itemsOf(look)
  const sizeOf = p => sizes[p.id] || defaultSize(p.sizes)
  const total = items.reduce((sum, p) => sum + p.price, 0)

  const addAll = () => {
    items.forEach(p => addItem(p, sizeOf(p), p.colors[0]))
    toast.success(`${items.length} items added to cart`)
  }

  return (
    <div className="paper paper-right flex h-full flex-col p-5 md:p-10">
      <div className="flex items-start justify-between gap-4">
        <p className="font-accent text-[36px] italic leading-none text-[#1c1c1c] md:text-[44px]">{look.name}</p>
        <p className="font-accent text-[30px] italic leading-none text-[#1c1c1c]">{number}/{allLooks().length}</p>
      </div>
      <p className="mt-3 max-w-[52ch] text-[15px] leading-7 text-[#4a4a4a]">{look.text}</p>
      <ul className="mt-3 flex-1 divide-y divide-dashed divide-[#8a8a8a]/50">
        {items.map(p => (
          <li key={p.id} className="flex items-center gap-4 py-3">
            <div className="min-w-0 flex-1">
              <Link ref={noFlip} to={`/products/${p.slug}`} className="block text-[14px] font-medium text-[#1c1c1c] hover:underline">{p.name}</Link>
              <span className="text-[14px] font-bold text-[#1c1c1c]">{formatPrice(p.price)}</span>
            </div>
            {p.sizes.length > 1 && (
              <select ref={noFlip} aria-label={`Size for ${p.name}`} value={sizeOf(p)} onChange={e => setSizes({ ...sizes, [p.id]: e.target.value })} className="rounded-md border border-[#8a8a8a]/60 bg-transparent py-2 text-[13px] font-semibold text-[#1c1c1c]">
                {p.sizes.map(size => <option key={size}>{size}</option>)}
              </select>
            )}
          </li>
        ))}
      </ul>
      <button ref={noFlip} type="button" onClick={addAll} className="mt-4 rounded-md bg-[#1c1c1c] px-6 py-4 text-[14px] font-bold text-[#f7f6f3] transition-colors hover:bg-[#4a4a4a]">
        Add all {items.length} to cart · {formatPrice(total)}
      </button>
    </div>
  )
}

// The two-page book needs this much width; narrower screens stack the pages instead.
const WIDE = '(min-width: 1220px)'

export default function CompleteTheLook() {
  const cms = useAdminStore(s => s.storefrontCMS)
  useAdminStore(s => s.products) // re-render when products change
  const LOOKS = (cms?.looks?.length ? cms.looks : DEFAULT_LOOKS).filter(l => itemsOf(l).length)
  const [look, setLook] = useState(0)
  const [sizes, setSizes] = useState({}) // product id -> chosen size
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)

  useEffect(() => {
    const query = window.matchMedia(WIDE)
    const update = () => setWide(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const track = useRef(null)
  const book = useRef(null)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  // Scroll drives the entrance on wide screens, unless motion is turned off.
  const scrolled = wide && !still
  const [open, setOpen] = useState(false)
  const [hint, setHint] = useState(false) // shown as soon as the book lands
  const shut = scrolled && !open

  const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.6', 'end end'] })
  const progress = useMotionValue(0)
  // Follows the scroll both ways, so scrolling up plays the entrance backwards.
  useMotionValueEvent(scrollYProgress, 'change', v => {
    if (!scrolled) return
    // On the way up, leaf back to the first spread before the cover shuts.
    const flip = book.current?.pageFlip()
    if (v < progress.get() && v < 0.95 && flip?.getCurrentPageIndex() > 0 && flip.getState() === 'read') flip.flip(0)
    progress.set(v)
    setHint(v >= 0.42)
    setOpen(v >= 0.7)
  })

  // Huge from the left, slam down into place, then the cover swings open.
  const full = () => Math.max(window.innerWidth / 560, window.innerHeight / 600) * 1.05
  const scale = useTransform(progress, p => {
    if (p < 0.25) return full()
    if (p < 0.42) return full() + (0.93 - full()) * ((p - 0.25) / 0.17) ** 2
    return Math.min(0.93 + 0.07 * ((p - 0.42) / 0.08), 1)
  })
  const part = (p, from, to) => Math.min(Math.max((p - from) / (to - from), 0), 1)
  // While shut, only the right half shows, so it is slid to the middle of the page.
  const x = useTransform(progress, p => -(1 - part(p, 0, 0.25)) * (window.innerWidth / 2 + 280 * full()) - 280 * (1 - part(p, 0.45, 0.7)))
  // Parked off-screen its edge and shadow still peek in, so hide it until the entrance starts.
  const visibility = useTransform(progress, p => (p > 0 ? 'visible' : 'hidden'))
  const rotateY = useTransform(progress, p => -180 * part(p, 0.45, 0.7))
  const clipPath = useTransform(progress, p => `inset(-60px -60px -60px ${50 * (1 - part(p, 0.575, 0.7))}%)`)

  // Turn one page by itself to show that the pages move.
  useEffect(() => {
    if (!open) return
    const flip = setTimeout(() => book.current?.pageFlip()?.flipNext(), 150)
    return () => { clearTimeout(flip) }
  }, [open])

  const openNow = () => window.scrollTo({ top: track.current.getBoundingClientRect().bottom + window.scrollY - window.innerHeight, behavior: 'smooth' })

  // Pulling the right page of the last spread does nothing, so point at the corner that works.
  const [stuck, setStuck] = useState(null) // screen position of the corner to drag
  useEffect(() => {
    if (!stuck) return
    const clear = () => setStuck(null)
    const hide = setTimeout(clear, 6000)
    window.addEventListener('scroll', clear, { passive: true }) // the spotlight would be left behind
    return () => { clearTimeout(hide); window.removeEventListener('scroll', clear) }
  }, [stuck])
  const grab = e => {
    const box = e.currentTarget.getBoundingClientRect()
    setStuck(wide && look === LOOKS.length - 1 && e.clientX > box.left + box.width / 2 ? { x: box.left, y: box.top } : null)
  }

  // Below the wide layout the book is a swipe strip: a page per screen on phones, a two-page spread per look on tablets.
  const strip = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const onStrip = () => {
    const el = strip.current
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }
  const turn = by => strip.current?.scrollBy({ left: by * strip.current.clientWidth, behavior: 'smooth' })
  const details = (l, i) => <Details look={l} number={i + 1} sizes={sizes} setSizes={setSizes} />
  const ARROW = 'grid h-11 w-11 place-items-center rounded-full bg-white text-xl text-[#171717] disabled:opacity-30'

  if (!LOOKS.length) return null

  return (
    <section className="overflow-x-clip px-4 pb-10 md:px-8">
      {/* The tall track is the scroll distance; the book stays pinned inside it. */}
      <div ref={track} className={scrolled ? 'h-[280vh]' : ''}>
      <div className={scrolled ? `sticky top-0 flex min-h-svh flex-col justify-center pt-[88px] ${shut ? 'pointer-events-none z-[100]' : ''}` : ''}>
      <div className="mx-auto w-full max-w-[1156px]">
        <div className={`flex flex-wrap items-center justify-between gap-4 ${scrolled ? 'mb-3' : 'mb-6'}`}>
          <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2">
          <h2 className="text-[24px] font-semibold tracking-tight text-[#111] md:text-[32px]"><AccentLast text={cms?.sectionLabels?.lookTitle || 'Steal the look'} /></h2>
          </div>
          {wide ? (
            <p className={`-mb-4 flex items-start gap-1 self-end pr-8 font-accent text-[30px] italic text-[#777] transition-opacity duration-700 ${still || hint ? 'opacity-100' : 'opacity-0'}`}>
              {/* Same hint as the category carousel, curving down to the page corner. */}
              (drag or click here)
              <Doodle key={String(hint)} viewBox="0 0 60 50" line="M8 6C30 4 46 16 48 42" head="M38 32L48 44L57 31" strokeWidth={3} className="mt-3 h-9 w-auto" />
            </p>
          ) : (
            // Small screens swipe the strip; the buttons do the same.
            <div className="flex gap-2">
              <button type="button" aria-label="Previous page" onClick={() => turn(-1)} disabled={edge.start} className={ARROW}>‹</button>
              <button type="button" aria-label="Next page" onClick={() => turn(1)} disabled={edge.end} className={ARROW}>›</button>
            </div>
          )}
        </div>

        <svg aria-hidden="true" className="absolute h-0 w-0">
          <filter id="torn-paper">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" />
            <feDisplacementMap in="SourceGraphic" scale="9" />
          </filter>
        </svg>
        <motion.div className={wide ? 'relative mx-auto w-fit [perspective:2400px]' : ''} style={shut ? { x, scale, visibility, originX: 0.75 } : { x: 0, scale: 1, visibility: 'visible' }} onPointerDownCapture={grab}>
        {stuck && look === LOOKS.length - 1 && createPortal(
          // Clicks pass through, so the corner can be dragged while the rest is blurred.
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" style={{ maskImage: `radial-gradient(circle at ${stuck.x}px ${stuck.y}px, transparent 90px, black 130px)` }} />
            <div className="absolute text-[#777]" style={{ left: stuck.x - 40, top: stuck.y - 28 }}>
              <Doodle viewBox="0 0 60 50" line="M8 6C30 4 46 16 48 42" head="M38 32L48 44L57 31" strokeWidth={3} className="h-9 w-auto" />
            </div>
          </div>,
          document.body,
        )}
        <motion.div
          className={`book-cover ${wide ? 'open-book' : ''}`}
          style={{ clipPath: shut ? clipPath : 'none' }}
        >
          {wide ? (
            // StPageFlip draws the bending paper; two pages make one spread (one outfit).
            <HTMLFlipBook
              ref={book}
              width={560}
              height={600}
              size="fixed"
              startPage={look * 2}
              flippingTime={still ? 1 : 650}
              maxShadowOpacity={1}
              drawShadow
              usePortrait={false}
              mobileScrollSupport
              onFlip={e => setLook(Math.floor(e.data / 2))}
              className="mx-auto"
            >
              {LOOKS.flatMap((l, i) => [
                <Sheet key={`${l.name}-photos`}><Photos look={l} /></Sheet>,
                <Sheet key={`${l.name}-details`}>{details(l, i)}</Sheet>,
              ])}
            </HTMLFlipBook>
          ) : (
            <div ref={strip} onScroll={onStrip} className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
              {LOOKS.map((l, i) => (
                <div key={l.name} className="contents md:grid md:w-full md:shrink-0 md:snap-start md:grid-cols-2">
                  <div className="w-full shrink-0 snap-start md:w-auto"><Photos look={l} /></div>
                  <div className="w-full shrink-0 snap-start md:w-auto">{details(l, i)}</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
        {shut && (
          <motion.div className="front-cover" style={{ rotateY }}>
            <button type="button" aria-label="Open the lookbook" onClick={openNow} className="front book-cover pointer-events-auto flex flex-col items-center justify-center gap-6 text-[#f1efe9]">
              <Wordmark className="text-[72px]" />
              <span className="font-accent text-[44px] italic">The Lookbook</span>
              <span className="text-[12px] font-semibold uppercase !tracking-[0.3em] opacity-70">{LOOKS.length} outfits inside</span>
            </button>
            {/* The back of the cover is the left page itself, so nothing is blank while it swings. */}
            <div className="inside" inert><Photos look={LOOKS[look]} /></div>
          </motion.div>
        )}
        </motion.div>
      </div>
      </div>
      </div>
    </section>
  )
}
