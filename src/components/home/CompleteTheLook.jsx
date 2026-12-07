import AccentLast from '../ui/AccentLast'
import { forwardRef, useEffect, useRef, useState } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import useCartStore from '../../store/useCartStore'
import { LOOKS, PRODUCTS } from '../../mock/products'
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

const itemsOf = look => look.slugs.map(slug => PRODUCTS.find(p => p.slug === slug))

// Left-hand page: the four pieces as a photo spread.
function Photos({ look }) {
  return (
    <div className="paper grid h-full grid-cols-2 grid-rows-2 gap-4 p-5 md:p-8">
      {itemsOf(look).map(p => (
        <Link key={p.id} to={`/products/${p.slug}`} draggable={false} className="book-photo relative min-h-[180px]">
          <img src={p.images[0]} alt={p.name} loading="lazy" draggable={false} className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] object-cover object-top" />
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
    <div className="paper flex h-full flex-col p-6 md:p-10">
      <p className="font-accent text-[44px] italic leading-none text-[#1c1c1c]">{look.name}</p>
      <p className="mt-3 max-w-[52ch] font-accent text-[19px] leading-7 text-[#4a4a4a]">{look.text}</p>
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
      <p className="mt-3 text-center font-accent text-[16px] italic text-[#6a6a6a]">— {number} of {LOOKS.length} —</p>
    </div>
  )
}

// The two-page book needs this much width; narrower screens stack the pages instead.
const WIDE = '(min-width: 1220px)'

export default function CompleteTheLook() {
  const [look, setLook] = useState(0)
  const [sizes, setSizes] = useState({}) // product id -> chosen size
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)
  const book = useRef(null)

  useEffect(() => {
    const query = window.matchMedia(WIDE)
    const update = () => setWide(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const turn = by => {
    if (!wide) setLook(look + by)
    else if (by > 0) book.current.pageFlip().flipNext()
    else book.current.pageFlip().flipPrev()
  }
  const details = (l, i) => <Details look={l} number={i + 1} sizes={sizes} setSizes={setSizes} />
  const ARROW = 'grid h-11 w-11 place-items-center rounded-full bg-white text-xl text-[#171717] disabled:opacity-30'

  return (
    <section className="px-4 pb-10 md:px-8">
      <div className="mx-auto max-w-[1156px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <h2 className="text-[28px] font-semibold tracking-tight text-[#111] md:text-[40px]"><AccentLast text="Complete the look" /></h2>
          <p className="text-[13px] tracking-wide text-[#666666] sm:border-l sm:border-[#EAEAEA] sm:pl-6">
              {wide ? 'A lookbook: drag a page corner to turn →' : 'A lookbook: use the arrows to turn →'}
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous page" onClick={() => turn(-1)} disabled={look === 0} className={ARROW}>‹</button>
            <button type="button" aria-label="Next page" onClick={() => turn(1)} disabled={look === LOOKS.length - 1} className={ARROW}>›</button>
          </div>
        </div>

        <svg aria-hidden="true" className="absolute h-0 w-0">
          <filter id="torn-paper">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" />
            <feDisplacementMap in="SourceGraphic" scale="9" />
          </filter>
        </svg>
        <div className="book-cover">
          {wide ? (
            // StPageFlip draws the bending paper; two pages make one spread (one outfit).
            <HTMLFlipBook
              ref={book}
              width={560}
              height={640}
              size="fixed"
              startPage={look * 2}
              flippingTime={window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1100}
              maxShadowOpacity={0.5}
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
            <div className="grid md:grid-cols-2">
              <Photos look={LOOKS[look]} />
              {details(LOOKS[look], look)}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
