import { useMemo } from 'react'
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
  const navigate = useNavigate()

  // Memoised: the carousel replays its swap animation whenever it gets a new list.
  const items = useMemo(() => CATEGORIES.map(([name, photo, tag]) => {
    const count = products.filter(p => p.tags?.includes(tag)).length
    return { src: `/images/photos/tiles/${photo}.jpg`, title: name, subtitle: `${count} ${count === 1 ? 'style' : 'styles'}`, tag }
  }), [products])

  return (
    <section className="overflow-hidden px-4 pb-8 md:px-8">
      <h2 className="mb-2 text-center text-[26px] font-semibold text-[#111] md:text-[36px]"><AccentLast text="Find your fit" /></h2>
      <div className="relative">
      {/* Keeps the same side space as the other sections and fades the cards out at both edges. */}
      <div className="mx-auto max-w-[1440px] overflow-hidden">
      {/* The carousel shrinks the whole ring to fit its box, so the box is wider than the screen to keep cards large. */}
      <div className="relative left-1/2 h-[340px] w-[240%] -translate-x-1/2 text-[#111] md:h-[480px] md:w-[150%]">
        <CircularCarousel
          items={items}
          captions
          cardWidth={280}
          gap={22}
          speed={8}
          // Free glide after a drag instead of jumping to the nearest card.
          snap={false}
          momentum={0.9}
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
