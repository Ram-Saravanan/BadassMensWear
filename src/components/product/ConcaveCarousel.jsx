import { useEffect, useRef } from 'react'

const ARROW = 'grid h-11 w-11 place-items-center rounded-full border border-[#111]/25 text-xl text-[#111] transition hover:border-[#111]'

// Native scrolling gives touch, trackpad and keyboard; this only bends the slides toward the viewer at the sides.
export default function ConcaveCarousel({ children }) {
  const track = useRef(null)

  const bend = () => {
    const el = track.current
    const flat = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const slot of el.children) {
      const d = (slot.offsetLeft + slot.offsetWidth / 2 - el.scrollLeft - el.clientWidth / 2) / el.clientWidth
      const t = Math.max(-0.5, Math.min(0.5, d))
      slot.firstChild.style.transform = flat ? '' : `perspective(1000px) translateZ(${Math.abs(t) * 220}px) rotateY(${t * -60}deg)`
    }
  }

  // Three copies of the list. Once scrolling stops, jump back to the same card in the middle copy.
  const count = children.length
  const idle = useRef(null)
  const recentre = () => {
    const el = track.current
    if (!el || !count) return
    const [first, mid, last] = [0, count, count * 2].map(i => el.children[i])
    const loop = mid.offsetLeft - first.offsetLeft
    const centre = el.scrollLeft + el.clientWidth / 2
    if (centre < mid.offsetLeft) el.scrollLeft += loop
    else if (centre >= last.offsetLeft) el.scrollLeft -= loop
    bend()
  }
  const onScroll = () => {
    bend()
    clearTimeout(idle.current)
    idle.current = setTimeout(recentre, 120)
  }

  const step = by => track.current.scrollBy({ left: by * track.current.firstChild.offsetWidth, behavior: 'smooth' })

  // Start on the first card of the middle copy.
  useEffect(() => {
    const el = track.current
    const start = el.children[count]
    if (start) el.scrollLeft = start.offsetLeft + start.offsetWidth / 2 - el.clientWidth / 2
    bend()
    window.addEventListener('resize', bend)
    return () => { window.removeEventListener('resize', bend); clearTimeout(idle.current) }
  }, [count])

  return (
    <div>
      <div ref={track} onScroll={onScroll} className="hide-scrollbar relative flex snap-x snap-mandatory overflow-x-auto py-12 [--slide:min(70vw,300px)]" style={{ paddingInline: 'calc(50% - var(--slide) / 2)' }}>
        {[0, 1, 2].flatMap(copy => children.map(child => (
          <div key={`${copy}-${child.key}`} className="shrink-0 snap-center px-2" style={{ width: 'var(--slide)' }}>
            <div>{child}</div>
          </div>
        )))}
      </div>
      <div className="flex justify-center gap-3">
        <button type="button" aria-label="Previous product" onClick={() => step(-1)} className={ARROW}>‹</button>
        <button type="button" aria-label="Next product" onClick={() => step(1)} className={ARROW}>›</button>
      </div>
    </div>
  )
}
