import { MapPin, RefreshCw, Truck, Wallet } from 'lucide-react'
import AccentLast from '../ui/AccentLast'

function InstagramMark({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
    </svg>
  )
}

const INSTAGRAM_HOME = 'https://www.instagram.com/badass_mens_wear/'

const MAPS_LINK = 'https://maps.app.goo.gl/7NpxNdMteYzb3ZBg9'
const MAP_EMBED = 'https://www.google.com/maps?q=13.0315246,80.1914503&z=16&output=embed'

const PERKS = [
  { icon: Truck, title: 'Fast delivery', copy: 'Ask us about delivery to your pincode.' },
  { icon: RefreshCw, title: 'Easy returns', copy: 'Return unused items within 3 days.' },
  { icon: Wallet, title: 'Cash on delivery', copy: 'Pay when your order reaches you.' },
]

// Closing section: where the shop is, then what it promises.
export default function InstagramSection({ community = {} }) {
  const instagramUrl = community.instagramUrl?.trim() || INSTAGRAM_HOME

  return (
    <section className="px-4 md:px-8" aria-label="Visit our store">
      <div className="mx-auto mb-10 grid max-w-[1440px] overflow-hidden rounded-[30px] bg-[#111111] text-white lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col justify-center p-8 md:p-12">
          <h2 className="text-[34px] font-semibold leading-tight md:text-[48px]"><AccentLast text="Try it on in store" /></h2>
          <p className="mt-4 max-w-[40ch] text-[15px] leading-7 text-white/70">Feel the fabric, check the fit and walk out wearing it. Find us in Chennai.</p>
          <a href={MAPS_LINK} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 self-start rounded-full bg-white px-6 py-3.5 text-[13px] font-semibold text-[#111111] transition-opacity hover:opacity-80">
            <MapPin size={16} aria-hidden="true" /> Get directions
          </a>
        </div>
        <div className="map-reveal relative h-[320px] overflow-hidden lg:h-[420px]">
          <iframe title="Map to Badass Menswear" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" />
          <div aria-hidden="true" className="map-veil" />
          <div aria-hidden="true" className="map-ring" />
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 border-y border-[#EAEAEA] py-8 md:flex-row md:items-center md:justify-between">
        {PERKS.map(({ icon: Icon, title, copy }) => (
          <div key={title} className="flex items-start gap-3">
            <Icon size={20} className="mt-0.5 shrink-0 text-[#111111]" aria-hidden="true" />
            <div>
              <p className="text-[14px] font-semibold text-[#111111]">{title}</p>
              <p className="text-[13px] text-[#666666]">{copy}</p>
            </div>
          </div>
        ))}
        <a href={instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 self-start rounded-full bg-[#111111] px-5 py-3 text-[13px] font-semibold text-white transition-opacity hover:opacity-80 md:self-auto">
          <InstagramMark size={16} aria-hidden="true" /> Follow us on Instagram
        </a>
      </div>
    </section>
  )
}
