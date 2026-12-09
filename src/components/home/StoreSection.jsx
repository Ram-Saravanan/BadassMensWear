import { useEffect, useRef, useState } from 'react'
import { MapPin, RefreshCw, Truck, Wallet } from 'lucide-react'
import GoalFlag from '../ui/GoalFlag'
import AccentLast from '../ui/AccentLast'
import Doodle from '../ui/Doodle'
import SlingAction from '../ui/SlingAction'
import PixelTransition from '../ui/PixelTransition'
import usePhone from '../../hooks/usePhone'
import { useAdminStore } from '../../store/useAdminStore'
import { DEFAULT_STORE } from '../../store/heroDefaults'

// The admin types an address or place name; both map links are built from it.
const mapsLink = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
const mapEmbed = q => `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`

const PERK_ICONS = [Truck, RefreshCw, Wallet]

// Closing section: where the shop is, then what it promises.
// Opens Maps in a new tab. Browsers only allow that within ~5s of a click or key press, and the shot lands
// later than that when you take your time aiming, so this reports false when it was blocked (or would be) and
// SlingAction then shows a button to click instead of silently doing nothing.
function openMaps(MAPS_LINK) {
  if (navigator.userActivation && !navigator.userActivation.isActive) return false
  const tab = window.open(MAPS_LINK, '_blank')
  if (!tab) return false
  tab.opener = null
  return true
}

export default function StoreSection() {
  const phone = usePhone()
  const st = { ...DEFAULT_STORE, ...useAdminStore(s => s.storefrontCMS?.store) }
  const MAPS_LINK = mapsLink(st.mapQuery)
  const MAP_EMBED = mapEmbed(st.mapQuery)
  const flag = useRef(null) // where the arrow lands: the embed centres its pin in the frame
  const cueTimer = useRef(0)
  const [landed, setLanded] = useState(false)
  const [cue, setCue] = useState(false) // 'hover' | 'click' | false: the flag was hovered/clicked, so arrow and flag both light up
  const [overMap, setOverMap] = useState(false) // the pointer is anywhere on the map: only the arrow lights up
  useEffect(() => () => clearTimeout(cueTimer.current), [])
  // Touching the flag does not open Maps: it points you back at the arrow, which you shoot onto the flag.
  const pointAtArrow = () => {
    setCue('click')
    clearTimeout(cueTimer.current)
    cueTimer.current = setTimeout(() => setCue(false), 3500)
  }
  return (
    <section className="px-4 md:px-8" aria-label="Visit our store">
      {/* The storefront art is empty on the left, which is where the words go. */}
      {/* Same size as the sale banner. The art keeps its shape: sized by height, pinned right, left edge faded into the dark panel. */}
      {/* Only the art is clipped to the rounded corners, so the arrow can be pulled back past the banner's edge. */}
      <div className="store-banner relative isolate z-20 mx-auto flex min-h-[420px] max-w-[1440px] flex-col items-start justify-end rounded-[28px] px-8 py-8 md:min-h-[250px] md:flex-row md:items-center md:justify-start md:px-14">
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-[28px]">
          <img src={st.image} alt="" loading="lazy" className="store-art absolute right-0 top-0 h-full w-auto max-w-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#131416] via-[#131416]/40 to-transparent md:hidden" />
        </div>
        <div className="md:w-[52%]">
          <h2 className="text-[28px] font-semibold leading-tight md:text-[36px]"><AccentLast text={st.title} /></h2>
          <p className="mt-3 max-w-[38ch] text-[15px] leading-7 opacity-70">{st.text}</p>
          {phone ? (
            <a href={MAPS_LINK} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full bg-white px-7 py-3.5 text-[14px] font-semibold text-[#111]">{st.buttonText}</a>
          ) : (
            <SlingAction theme="store" label={st.buttonText} className="mt-6" goalRef={flag} onLand={setLanded} cue={cue || (overMap ? 'arrow' : false)} onSend={() => openMaps(MAPS_LINK)} />
          )}
        </div>
      </div>

      {/* A loop-the-loop doodle that draws itself once, when it first comes into view. */}
      <div aria-hidden="true" className="relative mx-auto h-[100px] max-w-[1440px] text-[#111111]">
        <Doodle className="absolute right-[calc(50%-30px)] top-0 h-full w-auto max-w-[55%]" />
        <p className="absolute left-1/2 top-1/2 ml-5 -translate-y-1/2 whitespace-nowrap text-[18px] font-semibold tracking-tight md:ml-16 md:text-[40px]"><AccentLast text="We’re right here" /></p>
      </div>

      {/* Pixels sweep out from the pointer to uncover the map; clicking it opens Google Maps. */}
      <div className="relative mx-auto mb-6 max-w-[1440px]" onPointerEnter={() => setOverMap(true)} onPointerLeave={() => setOverMap(false)}>
      <PixelTransition
        once
        pattern="ripple"
        pixelAnimation="grow"
        pixelShape="rounded"
        gridSize={36}
        pixelColor="#3A3B3E"
        aspectRatio="auto"
        className="store-map h-[220px] lg:h-[260px]"
        firstContent={
          // Top-left and one line, so the flag in the middle stays clear.
          <div className="flex h-full items-start gap-2 bg-[#131416] p-5 text-[13px] text-white">
            <MapPin size={16} aria-hidden="true" />
            <p><span className="font-semibold">Find us on the map</span> <span className="text-white/60">· hover or tap</span></p>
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
      {/* While the arrow is highlighted the map goes dark and soft, so the arrow (and the flag, which sits above this) stand out. */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[5] hidden rounded-[30px] md:block bg-black/50 backdrop-blur-[3px] transition-opacity duration-300 ${cue || overMap ? 'opacity-100' : 'opacity-0'}`} />
      {/* The flag sits on the pin (a little above the map's centre, where the pin's head is). The arrow lands on it. */}
      <button
        ref={flag}
        type="button"
        aria-label="Get directions: pull the bag back and shoot it onto this store"
        onPointerEnter={() => setCue(c => c || 'hover')}
        onPointerLeave={() => setCue(c => (c === 'hover' ? false : c))}
        onClick={pointAtArrow}
        className="absolute left-1/2 top-1/2 z-10 hidden h-[76px] md:block w-[76px] -translate-x-1/2 -translate-y-[calc(50%+18px)] cursor-pointer"
      >
        <GoalFlag theme="store" label="Get directions" landed={landed} />
      </button>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 border-y border-[#EAEAEA] py-6 md:flex-row md:items-center md:justify-between">
        {st.perks.map(({ title, copy }, i) => { const Icon = PERK_ICONS[i % 3]; return (
          <div key={i} className="flex items-start gap-3">
            <Icon size={20} className="mt-0.5 shrink-0 text-[#111111]" aria-hidden="true" />
            <div>
              <p className="text-[14px] font-semibold text-[#111111]">{title}</p>
              <p className="text-[13px] text-[#666666]">{copy}</p>
            </div>
          </div>
        )})}
      </div>
    </section>
  )
}
