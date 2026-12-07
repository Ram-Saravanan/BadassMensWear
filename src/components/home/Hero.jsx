import Wordmark from '../ui/Wordmark'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useAdminStore } from '../../store/useAdminStore'
import RollText from '../ui/RollText'
import { DEFAULT_STOREFRONT, HERO_PAIRS, HERO_ACCENTS, HERO_FRAMED } from '../../store/heroDefaults'

const ARROW = 'grid h-11 w-11 select-none place-items-center rounded-full border border-white/25 text-xl text-white transition hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white'

const EASE = [0.77, 0, 0.18, 1]

// A film-strip glide: the new photo rises from below and pushes the old one up and out.
function Glide({ src, alt, delay = 0 }) {
  return (
    <AnimatePresence initial={false}>
      <motion.img
        key={src}
        src={src}
        alt={alt}
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        exit={{ y: '-100%', transition: { duration: 1.4, delay, ease: EASE } }}
        transition={{ duration: 1.4, delay, ease: EASE }}
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
    </AnimatePresence>
  )
}

// Text lines drift up one after another.
const rise = order => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay: 0.25 + order * 0.2, ease: EASE },
})

export default function Hero() {
  const storefront = useAdminStore(s => s.storefront)
  const cms = useAdminStore(s => s.storefrontCMS)
  const [slide, setSlide] = useState(0)

  // A mood picked in the admin panel replaces the main banner as the first slide.
  const activeMood = cms.heroMoods?.find(m => m.id === cms.activeHeroMood)
  const slides = [activeMood || storefront, ...(cms.heroMoods || []).filter(m => m !== activeMood)]
  const index = slide % slides.length
  const campaign = slides[index]
  const second = HERO_PAIRS[campaign.image || DEFAULT_STOREFRONT.image]
  // Last two words go in the serif italic; the sans before them alternates between slides.
  const words = campaign.title.split(' ')
  const accent = words.splice(-2).join(' ')
  const sans = index % 2 ? 'font-poppins' : 'font-sans'
  // Advance every 4.5s. Restarts after a manual change; waits over the controls or on keyboard focus.
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setTimeout(() => setSlide((index + 1) % slides.length), 4500)
    return () => clearTimeout(id)
  }, [index, paused, slides.length])
  const step = by => setSlide((index + by + slides.length) % slides.length)

  return (
    <MotionConfig reducedMotion="user">
    <section onFocus={e => e.target.matches(':focus-visible') && setPaused(true)} onBlur={() => setPaused(false)} style={{ '--accent': HERO_ACCENTS[campaign.image || DEFAULT_STOREFRONT.image] }} className="px-4 pb-7 pt-[106px] md:px-8 lg:flex lg:min-h-svh lg:flex-col lg:justify-center">
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="grid overflow-hidden rounded-[26px] text-white lg:grid-cols-[1fr_auto] min-[1500px]:grid-cols-[1fr_auto_auto]">
          {second && (
            <div className="relative hidden aspect-[4/5] h-[540px] overflow-hidden min-[1500px]:order-2 min-[1500px]:block">
              <Glide src={HERO_FRAMED[second] || second} alt="" />
            </div>
          )}
          <div className="relative h-[240px] overflow-hidden sm:h-[420px] lg:order-2 lg:aspect-[4/5] lg:h-[540px] min-[1500px]:order-3">
            <Glide src={HERO_FRAMED[campaign.image] || campaign.image || DEFAULT_STOREFRONT.image} alt={campaign.title} delay={0.15} />
          </div>

          <div className="flex flex-col justify-between gap-5 bg-glass p-6 md:p-8">
            <div className="hidden items-center gap-3 lg:flex">
              {/* lighten blends the logo's black background into the panel. */}
              <img src="/images/badass-mens-wear-logo.png" alt="" className="h-10 w-10 mix-blend-lighten grayscale brightness-150" />
              <Wordmark className="text-[26px] text-white" />
            </div>

            <div key={index}>
              <motion.h1 {...rise(0)} className={`hero-title max-w-[12ch] text-[36px] font-semibold leading-[1.05] md:text-[48px] ${sans}`}>
                {words.length > 0 && <span className="block">{words.join(' ')}</span>}
                <span className="block font-accent text-[1.15em] font-normal italic text-decal">{accent}</span>
              </motion.h1>
              <motion.p {...rise(1)} className="mt-4 max-w-[40ch] text-sm text-white/60">{campaign.subtitle}</motion.p>
              <motion.div {...rise(2)}>
              <Link to={campaign.buttonLink || '/products'} className="group relative mt-7 inline-block overflow-hidden rounded-full bg-decal px-6 py-3 text-[13px] font-semibold text-glass focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-decal">
                {/* White fill rises from the bottom on hover. */}
                <span aria-hidden="true" className="absolute inset-0 translate-y-full rounded-[50%_50%_0_0] bg-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:rounded-none group-focus-visible:translate-y-0 motion-reduce:transition-none" />
                <span className="relative"><RollText text={campaign.buttonText || 'Shop all'} /></span>
              </Link>
              </motion.div>
            </div>

            <div className="flex items-center gap-3 self-start" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              <button type="button" aria-label="Previous campaign" onClick={() => step(-1)} className={ARROW}>‹</button>
              <button type="button" aria-label="Next campaign" onClick={() => step(1)} className={ARROW}>›</button>
              <div className="ml-2 flex">
                {slides.map((s, i) => (
                  <button key={s.id || 'main'} type="button" aria-label={`Show campaign ${i + 1}`} aria-current={i === index} onClick={() => setSlide(i)} className="grid h-11 place-items-center px-1">
                    <span className={`h-1.5 rounded-full transition-all ${i === index ? 'w-8 bg-decal' : 'w-1.5 bg-white/40'}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </MotionConfig>
  )
}
