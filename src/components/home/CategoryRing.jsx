import { useRef } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import AccentLast from '../ui/AccentLast'
import { Link } from 'react-router-dom'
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
// Each category appears twice: 24 cards make a wide, gentle curve. The copy is hidden from keyboard and screen readers.
const CARDS = [...CATEGORIES, ...CATEGORIES]
const STEP = 360 / CARDS.length

// The cards stand on a 3D cylinder. It turns slowly, pauses on hover or keyboard focus, and can be dragged.
export default function CategoryRing() {
  const products = useAdminStore(st => st.products)
  const angle = useMotionValue(0)
  const transform = useTransform(angle, a => `translateZ(calc(var(--radius) * -1)) rotateY(${a}deg)`)
  const reducedMotion = useReducedMotion()
  const hovered = useRef(false)
  const focused = useRef(false)
  const drag = useRef({ active: false, moved: false, x: 0, from: 0 })

  useAnimationFrame((_, ms) => {
    if (!reducedMotion && !hovered.current && !focused.current && !drag.current.active) angle.set(angle.get() - ms * 0.0045)
  })

  const startDrag = e => {
    drag.current = { active: true, moved: false, x: e.clientX, from: angle.get() }
  }
  const moveDrag = e => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 6) return // small wobble is still a click
    d.moved = true
    e.currentTarget.setPointerCapture(e.pointerId)
    angle.set(d.from + dx * 0.08)
  }
  const endDrag = () => { drag.current.active = false }

  return (
    <section className="overflow-hidden px-4 pb-8 md:px-8">
      <h2 className="mb-2 text-center text-[32px] font-semibold text-[#111] md:text-[48px]"><AccentLast text="Find your fit" /></h2>
      <div
        className="category-stage"
        onPointerLeave={endDrag}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        // A drag must not open the card under the pointer.
        onClickCapture={e => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false } }}
      >
        <motion.div className="category-ring" style={{ transform }}>
          {CARDS.map(([name, photo, tag], i) => {
            const copy = i >= CATEGORIES.length
            const count = products.filter(p => p.tags?.includes(tag)).length
            return (
              <Link
                key={i}
                tabIndex={copy ? -1 : undefined}
                aria-hidden={copy || undefined}
                to={`/collections/${tag}`}
                draggable={false}
                // Pause only over a card, not over the empty space beside the ring.
                onPointerEnter={() => { hovered.current = true }}
                onPointerLeave={() => { hovered.current = false }}
                // Keyboard users: turn the focused card to the front.
                onFocus={e => { if (e.target.matches(':focus-visible')) { focused.current = true; angle.set(-i * STEP) } }}
                onBlur={() => { focused.current = false }}
                style={{ '--angle': `${i * STEP}deg` }}
                className="category-card rounded-[20px] bg-white p-2 shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#111]"
              >
                <img src={`/images/photos/tiles/${photo}.jpg`} alt="" draggable={false} className="aspect-square w-full rounded-[14px] object-cover" />
                <span className="block px-1 pt-2 text-[16px] font-semibold leading-tight text-[#171717]">{name}</span>
                <span className="block px-1 text-[13px] text-[#777]">{count} {count === 1 ? 'style' : 'styles'}</span>
              </Link>
            )
          })}
        </motion.div>
      </div>
      <p className="text-center">
        <Link to="/products" className="inline-block rounded-full bg-white px-5 py-3 text-[13px] font-semibold text-[#171717] hover:bg-[#F5F5F5]">Browse all</Link>
      </p>
    </section>
  )
}
