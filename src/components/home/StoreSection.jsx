import { MapPin, RefreshCw, Truck, Wallet } from 'lucide-react'
import AccentLast from '../ui/AccentLast'
import Doodle from '../ui/Doodle'
import SlingAction from '../ui/SlingAction'
import PixelTransition from '../ui/PixelTransition'

const MAPS_LINK = 'https://maps.app.goo.gl/7NpxNdMteYzb3ZBg9'
const MAP_EMBED = 'https://www.google.com/maps?q=13.0315246,80.1914503&z=16&output=embed'

const PERKS = [
  { icon: Truck, title: 'Fast delivery', copy: 'Ask us about delivery to your pincode.' },
  { icon: RefreshCw, title: 'Easy returns', copy: 'Return unused items within 3 days.' },
  { icon: Wallet, title: 'Cash on delivery', copy: 'Pay when your order reaches you.' },
]

// Closing section: where the shop is, then what it promises.
export default function StoreSection() {
  return (
    <section className="px-4 md:px-8" aria-label="Visit our store">
      {/* The storefront art is empty on the left, which is where the words go. */}
      {/* Same size as the sale banner. The art keeps its shape: sized by height, pinned right, left edge faded into the dark panel. */}
      <div className="store-banner relative isolate mx-auto flex min-h-[420px] max-w-[1440px] flex-col items-start justify-end overflow-hidden rounded-[28px] px-8 py-8 md:min-h-[250px] md:flex-row md:items-center md:justify-start md:px-14">
        <img src="/images/store-dark.jpg?v=3" alt="" loading="lazy" className="store-art absolute right-0 top-0 -z-10 h-full w-auto max-w-none" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#131416] via-[#131416]/40 to-transparent md:hidden" />
        <div className="md:w-[52%]">
          <h2 className="text-[28px] font-semibold leading-tight md:text-[36px]"><AccentLast text="Try it on in store" /></h2>
          <p className="mt-3 max-w-[38ch] text-[15px] leading-7 opacity-70">Feel the fabric, check the fit and walk out wearing it. Find us in Chennai.</p>
          <SlingAction label="Get directions" className="mt-6" onSend={() => window.open(MAPS_LINK, '_blank', 'noopener,noreferrer')} />
        </div>
      </div>

      {/* A loop-the-loop doodle that draws itself once, when it first comes into view. */}
      <div aria-hidden="true" className="relative mx-auto h-[100px] max-w-[1440px] text-[#111111]">
        <Doodle className="absolute right-[calc(50%-30px)] top-0 h-full w-auto max-w-[55%]" />
        <p className="absolute left-1/2 top-1/2 ml-5 -translate-y-1/2 whitespace-nowrap text-[18px] font-semibold tracking-tight md:ml-16 md:text-[40px]"><AccentLast text="We’re right here" /></p>
      </div>

      {/* Pixels sweep out from the pointer to uncover the map; clicking it opens Google Maps. */}
      <PixelTransition
        once
        pattern="ripple"
        pixelAnimation="grow"
        pixelShape="rounded"
        gridSize={36}
        pixelColor="#3A3B3E"
        aspectRatio="auto"
        className="store-map mx-auto mb-6 h-[220px] max-w-[1440px] lg:h-[260px]"
        firstContent={
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#131416] text-white">
            <MapPin size={30} aria-hidden="true" />
            <p className="text-[18px] font-semibold">Find us on the map</p>
            <p className="text-[13px] text-white/60">Hover or tap to open</p>
          </div>
        }
        secondContent={
          <div className="relative h-full w-full">
            <iframe title="Map to Badass Menswear" src={MAP_EMBED} tabIndex={-1} referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" />
            {/* Covers the embed: its pin popup fails to load, so any click opens the real Google Maps. */}
            <a href={MAPS_LINK} target="_blank" rel="noreferrer" aria-label="Open our store in Google Maps" className="group absolute inset-0">
              <span className="absolute right-4 top-4 rounded-full bg-[#111] px-4 py-2.5 text-[12px] font-semibold text-white shadow-lg group-hover:opacity-85">Open in Google Maps ↗</span>
            </a>
          </div>
        }
      />

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 border-y border-[#EAEAEA] py-6 md:flex-row md:items-center md:justify-between">
        {PERKS.map(({ icon: Icon, title, copy }) => (
          <div key={title} className="flex items-start gap-3">
            <Icon size={20} className="mt-0.5 shrink-0 text-[#111111]" aria-hidden="true" />
            <div>
              <p className="text-[14px] font-semibold text-[#111111]">{title}</p>
              <p className="text-[13px] text-[#666666]">{copy}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
