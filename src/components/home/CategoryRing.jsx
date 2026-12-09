import { useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AccentLast from '../ui/AccentLast'
import CircularCarousel from '../ui/CircularCarousel'
import Doodle from '../ui/Doodle'
import { useAdminStore } from '../../store/useAdminStore'

const CATEGORIES = [
  ['Solid', 'solid', 'solid'],
  ['Printed', 'printed', 'printed'],
  ['Stripes', 'stripes', 'stripes'],
  ['Linen', 'linen', 'linen'],
  ['Check shirts', 'check', 'check'],
  ['T-shirts', 'tshirts', 't-shirts'],
  ['Jackets', 'jackets', 'jackets'],
  ['Formal', 'formal', 'formal'],
  ['Denim', 'denim', 'denim'],
  ['Shoes', 'shoes', 'shoes'],
  ['Accessories', 'accessories', 'accessories'],
  ['Perfumes', 'perfume', 'perfume'],
]

// Category photos on a turning 3D ring. Clicking a card opens that collection.
export default function CategoryRing() {
  const products = useAdminStore(st => st.products)
  const cms = useAdminStore(st => st.storefrontCMS)
  const navigate = useNavigate()

  // Memoised: the carousel replays its swap animation whenever it gets a new list.
  const items = useMemo(() => CATEGORIES.map(([name, photo, tag]) => {
    const count = products.filter(p => p.tags?.includes(tag)).length
    return { src: `/images/photos/tiles/${photo}.jpg`, title: name, subtitle: `${count} ${count === 1 ? 'style' : 'styles'}`, tag }
  }), [products])

  // The "Drag" pill trails the mouse. Moved through a ref, so the ring is not re-rendered on every move.
  const pill = useRef(null)
  const follow = e => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    pill.current.style.transform = `translate(${e.clientX - box.left}px, ${e.clientY - box.top}px)`
    // Only on or within 24px of a card, not the empty space around the ring.
    const near = [...e.currentTarget.querySelectorAll('.circular-carousel__tile')].some(tile => {
      const r = tile.getBoundingClientRect()
      return e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24
    })
    pill.current.style.opacity = near ? 1 : 0
  }
  const hide = () => { pill.current.style.opacity = 0 }

  return (
    <section className="overflow-hidden px-4 pb-8 md:px-8">
      <h2 className="mb-2 text-center text-[26px] font-semibold text-[#111] md:text-[36px]"><AccentLast text={cms?.sectionLabels?.categoriesTitle || 'Find your fit'} /></h2>
      <div className="relative" onPointerMove={follow} onPointerLeave={hide}>
      <span ref={pill} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-30 ml-4 mt-4 flex h-10 items-center gap-1.5 rounded-full bg-[#1a1a1a] px-3.5 text-[13px] font-medium text-white opacity-0 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none">
        <span className="opacity-60">←</span> Drag <span className="opacity-60">→</span>
      </span>
      {/* Keeps the same side space as the other sections and fades the cards out at both edges. */}
      <div className="mx-auto max-w-[1440px] overflow-hidden">
      {/* The carousel shrinks the whole ring to fit its box, so the box is wider than the screen to keep cards large. */}
      <div className="relative left-1/2 h-[340px] w-[240%] -translate-x-1/2 text-[#111] md:h-[480px] md:w-[150%]">
        <CircularCarousel
          className="ring-metal"
          items={items}
          captions
          cardWidth={280}
          gap={22}
          // Drifts on its own; with the mouse over a card, a drag settles on a card.
          speed={14}
          snap
          momentum={0.65}
          stretch={0.15}
          focusOnClick={false}
          fadeColor="var(--ring-fade)"
          cornerRadius={20}
          onItemClick={item => navigate(`/collections/${item.tag}`)}
        />
      </div>
      </div>
        <p className="pointer-events-none absolute -top-4 right-4 flex items-start gap-1 font-accent text-[20px] italic text-[#777] md:-top-10 md:right-[max(0px,calc(50%-455px))] md:text-[30px]">
          (drag to spin)
          {/* Small curve from the words down to the cards. */}
          <Doodle viewBox="0 0 60 50" line="M6 8C30 4 46 18 48 42" head="M38 31L48 44L57 32" strokeWidth={3} className="mt-3 h-7 w-auto md:h-9" />
        </p>
        {/* Edge fades, painted on top: much cheaper than masking a moving 3D scene. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px] bg-[linear-gradient(to_right,var(--ring-fade),transparent_8%,transparent_92%,var(--ring-fade))]" />
      </div>
      <p className="text-center">
        <Link to="/products" className="inline-block rounded-full bg-white px-5 py-3 text-[13px] font-semibold text-[#171717] hover:bg-[#F5F5F5]">Browse all</Link>
      </p>
    </section>
  )
}
