import { MapPin, RefreshCw, Truck, Wallet } from 'lucide-react'

function InstagramMark({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
    </svg>
  )
}

const POSTS = [
  { image: '/images/men-outerwear-moto.jpg', alt: 'Men’s black leather moto jacket, styled for the street', caption: 'The jacket that does the talking.' },
  { image: '/images/men-knitwear-merino.jpg', alt: 'Men’s merino knitwear in a warm neutral look', caption: 'Soft layers. Strong lines.' },
  { image: '/images/men-bottoms-cargo.jpg', alt: 'Men’s olive cargo trousers in a relaxed fit', caption: 'Built for everyday movement.' },
  { image: '/images/men-footwear-derby.jpg', alt: 'Black leather derby shoes with a clean silhouette', caption: 'Finish every fit well.' },
  { image: '/images/men-sneakers-dark.jpg', alt: 'Charcoal technical running sneakers', caption: 'Comfort meets the commute.' },
  { image: '/images/men-tops-plaid.jpg', alt: 'Men’s green plaid shirt, styled casually', caption: 'A classic, worn your way.' },
]

const INSTAGRAM_HOME = 'https://www.instagram.com/'
const MAPS_SEARCH = 'https://www.google.com/maps/search/?api=1&query=13.0315246%2C80.1914503'

export default function InstagramSection({ community = {} }) {
  const instagramUrl = community.instagramUrl?.trim() || INSTAGRAM_HOME

  return (
    <section className="px-4 pb-12 md:px-8 md:pb-16" aria-labelledby="instagram-heading">
      <div className="mx-auto max-w-[1440px] overflow-hidden rounded-[30px] bg-[#11110f] text-white shadow-[0_20px_55px_rgba(0,0,0,0.12)]">
        <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col justify-between p-6 sm:p-9 md:p-12">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
                <InstagramMark size={14} aria-hidden="true" /> BADASS MENS WEAR
              </div>
              <div className="mb-4 flex items-center gap-3">
                <img src="/images/badass-mens-wear-logo.png" alt="BADASS MENS WEAR scorpion logo" className="h-14 w-10 rounded-md bg-black object-contain" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">Local menswear · Chennai</p>
              </div>
              <h2 id="instagram-heading" className="max-w-[440px] text-[36px] font-semibold leading-[0.98] tracking-[-0.055em] sm:text-[48px] md:text-[58px]">
                Fresh fits. Everyday inspiration.
              </h2>
              <p className="mt-5 max-w-[390px] text-[14px] leading-6 text-white/60">
                New drops, outfit ideas and in-store updates from BADASS MENS WEAR.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[12px] font-semibold text-[#111] transition hover:bg-[#e8e5df]">
                <InstagramMark size={16} aria-hidden="true" /> Follow us on Instagram
              </a>
              <a href={MAPS_SEARCH} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[12px] font-semibold text-white transition hover:bg-white/10">
                <MapPin size={15} aria-hidden="true" /> Open on Google Maps
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 sm:p-4 lg:gap-3 lg:p-5">
            {POSTS.map((post, index) => (
              <a key={post.image} href={instagramUrl} target="_blank" rel="noreferrer" aria-label={`Open Instagram: ${post.caption}`} className={`group relative aspect-[0.9] overflow-hidden rounded-[18px] bg-[#242421] ${index === 1 || index === 4 ? 'sm:translate-y-4' : ''}`}>
                <img src={post.image} alt={post.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105 group-hover:opacity-80" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent px-3 pb-3 pt-10 text-[10px] font-medium leading-snug text-white sm:px-4 sm:pb-4 sm:text-[11px]">{post.caption}</span>
                <span className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm"><InstagramMark size={15} aria-hidden="true" /></span>
              </a>
            ))}
          </div>
        </div>

        <div className="grid border-t border-white/10 sm:grid-cols-3">
          {[
            { icon: Truck, title: 'Fast delivery', copy: 'Check your pincode at checkout.' },
            { icon: RefreshCw, title: 'Easy returns', copy: 'Return unused items within 3 days.' },
            { icon: Wallet, title: 'Cash on delivery', copy: 'Pay when your order reaches you.' },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-start gap-3 border-b border-white/10 px-6 py-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 md:px-9">
              <Icon size={18} className="mt-0.5 shrink-0 text-white/65" aria-hidden="true" />
              <div><h3 className="text-[12px] font-semibold text-white">{title}</h3><p className="mt-1 text-[11px] leading-5 text-white/50">{copy}</p></div>
            </div>
          ))}
        </div>

        <a href={MAPS_SEARCH} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-5 transition hover:bg-white/[0.04] md:px-9">
          <span className="flex items-center gap-3"><MapPin size={18} className="text-white/65" aria-hidden="true" /><span><span className="block text-[12px] font-semibold">Visit BADASS MENS WEAR</span><span className="mt-1 block text-[11px] text-white/50">Open the store location and get directions</span></span></span>
          <span className="shrink-0 text-[12px] font-semibold">Find store <span aria-hidden="true">↗</span></span>
        </a>
      </div>
    </section>
  )
}
