import { useAdminStore } from '../../store/useAdminStore'

const SPEED = { slow: 50, normal: 30, fast: 18 } // seconds per loop

// Each panel is a window onto the same full-width strip, so the text runs on across the folds.
const PANELS = [
  { left: 0, width: 30, transform: 'rotateY(35deg)', origin: 'right' },
  { left: 30, width: 40 },
  { left: 70, width: 30, transform: 'rotateY(-35deg)', origin: 'left' },
]

// Words and speed come from Admin > Storefront > Marquee Ticker.
export default function BendingMarquee() {
  const cms = useAdminStore(s => s.storefrontCMS)
  const ITEMS = (cms?.tickerItems || []).filter(t => t.active && t.text.trim()).map(t => t.text.trim())
  const seconds = SPEED[cms?.tickerSpeed] || SPEED.normal
  if (!ITEMS.length) return null

  // Two identical halves: animate-marquee slides by -50% and loops without a jump.
  const TRACK = [0, 1].map(half => (
    <div key={half} className="flex shrink-0">
      {[...ITEMS, ...ITEMS, ...ITEMS].map((text, i) => (
        <span key={i} className="flex items-center gap-7 pr-7">{text}<span className="text-white/40">✳</span></span>
      ))}
    </div>
  ))

  return (
    <div className="overflow-hidden pt-[106px]">
      <p className="sr-only">{ITEMS.join(', ')}</p>
      <div aria-hidden="true" className="group py-4" style={{ containerType: 'inline-size' }}>
        {/* perspective in cqw keeps the folded wings reaching the edges at every width */}
        <div className="flex" style={{ perspective: '80cqw' }}>
          {PANELS.map(p => (
            <div key={p.left} className="h-16 overflow-hidden bg-[#111] text-white" style={{ width: `${p.width}%`, transform: p.transform, transformOrigin: p.origin }}>
              <div className="h-full w-[100cqw]" style={{ marginLeft: `-${p.left}cqw` }}>
                <div style={{ animationDuration: `${seconds}s` }} className="animate-marquee h-full text-2xl font-semibold uppercase group-hover:[animation-play-state:paused] motion-reduce:[animation:none]">{TRACK}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
