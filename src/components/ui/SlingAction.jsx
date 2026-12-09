import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import SlingButton from '../SlingButton'
import TechText from '../TechText'
import GoalFlag from './GoalFlag'
import { Hanger } from './Hanger'

// Ball and wording per theme; no theme keeps the arrow and flag.
const THEMES = {
  hanger: { Ball: Hanger, noun: 'hanger', target: 'rail' },
  store: { Ball: ShoppingBag, noun: 'bag', target: 'store' },
}
function ThemeBall({ theme, size }) {
  const Ball = THEMES[theme].Ball
  return <Ball size={size} />
}

const SIZE = 52
const ARM = 16 // px of pull before a release fires: any deliberate pull shoots, so the dotted preview is always what you get

// Physics, in page pixels and seconds. The pad is pulled back, the band throws the ball the other way,
// and from then on only gravity acts on it. Pull length sets the speed, pull direction sets the angle.
const G = 3200 // gravity, px/s²: a heavy ball that drops fast
const K = 36 // launch speed (px/s) per px of pull-back (K²/G is kept near the old value so the reach stays the same)
const HIT_R = 60 // in the flag when the ball passes this close to its centre
const MAX_T = 2.6 // seconds in the air before it counts as a miss
const DT = 1 / 120 // small enough that a fast ball cannot skip over the flag between steps
const BAND = 0.05 // seconds the band takes to throw the ball from the pulled-back spot to the rest spot

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const at = (p, v, t) => ({ x: p.x + v.x * t, y: p.y + v.y * t + 0.5 * G * t * t })

// Everything is in page coordinates, so the page can scroll while the ball is in the air.
const centre = el => {
  const r = el?.getBoundingClientRect()
  return r && { x: r.left + window.scrollX + r.width / 2, y: r.top + window.scrollY + r.height / 2 }
}
const padCentre = wrap => centre(wrap?.querySelector('.sling-button__move'))

// home: the arrow at rest. goal: the flag you passed in, or a spot on the same line toward the middle of
// the screen (the label sits on the arrow's right, so a flag out there would cover it).
function measure(wrap, goalEl) {
  const home = centre(wrap)
  const side = home.x - window.scrollX > window.innerWidth / 2 ? -1 : 1
  const goal = centre(goalEl) ?? { x: clamp(home.x + side * 460, 150 + window.scrollX, window.scrollX + window.innerWidth - 150), y: home.y }
  // The page size is read once here: reading it inside the per-frame aim preview forced a layout every frame.
  return { home, goal, w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }
}

// Step the flight until it reaches the flag, leaves the page or runs out of time. Pure maths, no DOM reads.
function shoot(from, v, goal, { w, h }) {
  const pts = [from]
  let t = 0
  let hit = false
  while (t < MAX_T) {
    t += DT
    const p = at(from, v, t)
    pts.push(p)
    if (Math.hypot(p.x - goal.x, p.y - goal.y) <= HIT_R) { hit = true; break }
    if (p.y > h || p.x < -40 || p.x > w + 40) break
  }
  return { pts, t, hit }
}

// A shot that lands dead centre, with a little more speed than the bare minimum (flat arc). A tap or
// Enter has no pull to read, so it takes this shot; the hover hint draws it as an example.
function idealVelocity(from, goal) {
  const dir = goal.x >= from.x ? 1 : -1
  const x = Math.max(1, Math.abs(goal.x - from.x))
  const y = from.y - goal.y // up is positive here
  const slowest = Math.sqrt(G * (y + Math.hypot(x, y)))
  const s2 = Math.max(slowest * 1.25, K * ARM * 1.05) ** 2
  const root = Math.sqrt(Math.max(0, s2 * s2 - G * (G * x * x + 2 * y * s2)))
  const angle = Math.atan((s2 - root) / (G * x))
  const s = Math.sqrt(s2)
  return { x: dir * s * Math.cos(angle), y: -s * Math.sin(angle) }
}

const pull = (home, pad) => ({ x: (home.x - pad.x) * K, y: (home.y - pad.y) * K })
// Every other step is plenty for a smooth dotted line, and halves the string the browser has to parse.
const line = pts => pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1).map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(0)} ${p.y.toFixed(0)}`).join('')

// The dotted flight path. While you pull it shows exactly where the ball will go (green when it will
// reach the flag); before that, an example shot. The live line is written straight onto the two SVG paths
// from a rAF loop, so dragging never goes through React: no state, no re-render, no layout reads per frame.
function Aim({ pressed, ghost, geo, wrapRef }) {
  const under = useRef(null) // white dots beneath, so the line reads on both the dark banner and the light page
  const over = useRef(null)

  const paint = (shot, armed) => {
    const d = shot ? line(shot.pts) : ''
    const dim = armed ? 1 : 0.5
    under.current?.setAttribute('d', d)
    over.current?.setAttribute('d', d)
    over.current?.setAttribute('stroke', shot?.hit && armed ? '#22c55e' : '#111')
    under.current?.setAttribute('opacity', dim)
    over.current?.setAttribute('opacity', dim)
  }

  // The example, while nothing is pulled.
  useEffect(() => {
    if (pressed || !geo) return
    paint(ghost ? shoot(geo.home, idealVelocity(geo.home, geo.goal), geo.goal, geo) : null, true)
  }, [pressed, ghost, geo])

  // The live aim, only redrawn when the pad actually moved.
  useEffect(() => {
    if (!pressed || !geo) return undefined
    let raf = 0
    let lx = NaN
    let ly = NaN
    const tick = () => {
      const pad = padCentre(wrapRef.current)
      if (pad && (pad.x !== lx || pad.y !== ly)) {
        lx = pad.x
        ly = pad.y
        const d = Math.hypot(geo.home.x - pad.x, geo.home.y - pad.y)
        paint(d < 6 ? null : shoot(geo.home, pull(geo.home, pad), geo.goal, geo), d >= ARM)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [pressed, geo, wrapRef])

  // Thin dots (the example marches along the path so the eye follows it from the arrow to the flag).
  const dots = (ref, stroke, width) => (
    <path ref={ref} d="" fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeDasharray="0.1 16">
      {!pressed && <animate attributeName="stroke-dashoffset" from="0" to="-16.1" dur="0.8s" repeatCount="indefinite" />}
    </path>
  )
  return (
    <svg aria-hidden="true" width="1" height="1" className="pointer-events-none absolute left-0 top-0 z-[205] overflow-visible">
      {dots(under, '#fff', 9)}
      {dots(over, '#111', 5)}
    </svg>
  )
}

// A ghost arrow that acts out the gesture on a loop: it slides back away from the flag, holds, then snaps
// forward. It is drawn over the real arrow (which stays put), so it reads as "do this".
function PullDemo({ geo, reduce, theme }) {
  const v = idealVelocity(geo.home, geo.goal)
  const m = Math.hypot(v.x, v.y)
  const bx = (-v.x / m) * 42
  const by = (-v.y / m) * 42
  return (
    <motion.span
      aria-hidden="true"
      style={{ left: geo.home.x - SIZE / 2, top: geo.home.y - SIZE / 2, width: SIZE, height: SIZE }}
      initial={false}
      animate={reduce ? { x: bx, y: by } : { x: [0, bx, bx, 0, 0], y: [0, by, by, 0, 0], opacity: [0.9, 0.9, 0.9, 0.9, 0.9] }}
      transition={{ duration: 2.2, times: [0, 0.5, 0.64, 0.72, 1], ease: 'easeInOut', repeat: Infinity }}
      className="pointer-events-none absolute z-[206] grid place-items-center rounded-full border-2 border-dashed border-white bg-white/25 text-white shadow-[0_0_10px_2px_rgba(255,255,255,0.45)]"
    >
      {theme ? <ThemeBall theme={theme} size={Math.round(SIZE * 0.5)} /> : <ArrowRight size={Math.round(SIZE * 0.45)} style={{ transform: `rotate(${(Math.atan2(v.y, v.x) * 180) / Math.PI}deg)` }} />}
    </motion.span>
  )
}

// A large label with a pull-back-and-release button. Pull the arrow back like a slingshot, in any
// direction, and let go: the ball flies on a real arc and, if it reaches the flag, onSend fires.
// A tap or Enter takes the ideal shot. Without goalRef the flag is drawn to the right of the button
// while it is hovered or pulled; with goalRef it is an element already on the page (see StoreSection).
// cue ('hover' | 'click' | false) lights the button up so you know to drag it, click also scrolls it into view.
// zoneRef: an element (the banner) that lights up just the arrow while the pointer is over it. Listening here
// keeps that hover local, so the page around the button does not re-render.
export default function SlingAction({ label, onSend, goalRef, onLand, cue = false, zoneRef, theme, className = '' }) {
  const reduce = useReducedMotion()
  const wrapRef = useRef(null)
  const slotRef = useRef(null) // where the arrow rests when nothing is pulled; with no goalRef the flag takes this spot
  const flagRef = useRef(null)
  const flyRef = useRef(false)
  const noteTimer = useRef(0)
  const fx = useMotionValue(0)
  const fy = useMotionValue(0)
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [flying, setFlying] = useState(false)
  const [landed, setLanded] = useState(false)
  const [missed, setMissed] = useState(false)
  const [note, setNote] = useState('')
  const [geo, setGeo] = useState(null)
  const [span, setSpan] = useState(0)
  const [flagCue, setFlagCue] = useState(false) // the flag drawn here (no goalRef) was hovered or clicked
  const flagTimer = useRef(0)
  const blockedTimer = useRef(0)
  const [blocked, setBlocked] = useState(false) // the shot landed but the browser blocked the new tab
  // lit: something is pointing at the arrow (the pointer is over the map, the banner or the flag), so the
  // arrow glows and the banner behind it dims. The flag itself never glows.
  const [inZone, setInZone] = useState(false)
  const lit = flagCue || cue || (inZone ? 'arrow' : false)

  // No goalRef: the flag sits where the arrow normally is and the arrow moves left of it, so you pull left
  // and aim right. If there is no room to the left (a phone), the old layout is kept: flag drawn on hover.
  const swapped = !goalRef && span >= 160
  const flagEl = () => (goalRef ?? flagRef).current
  useEffect(() => {
    const room = () => {
      const r = slotRef.current?.getBoundingClientRect()
      if (r) setSpan(clamp(r.left + r.width / 2 - 100, 0, 460))
    }
    room()
    window.addEventListener('resize', room)
    return () => window.removeEventListener('resize', room)
  }, [])

  useEffect(() => {
    const zone = zoneRef?.current
    if (!zone) return undefined
    const on = () => setInZone(true)
    const off = () => setInZone(false)
    zone.addEventListener('pointerenter', on)
    zone.addEventListener('pointerleave', off)
    return () => { zone.removeEventListener('pointerenter', on); zone.removeEventListener('pointerleave', off) }
  }, [zoneRef])

  // Tell the banner when the arrow is lit, so it can dim its photo with plain CSS (a [data-lit] rule on the banner).
  useEffect(() => {
    const zone = zoneRef?.current
    if (!zone) return undefined
    zone.toggleAttribute('data-lit', !!lit)
    return () => zone.removeAttribute('data-lit')
  }, [lit, zoneRef])

  const show = () => wrapRef.current && setGeo(measure(wrapRef.current, flagEl()))
  const open = (hover || pressed || flying || lit || note) && geo

  useEffect(() => {
    if (!pressed) return undefined
    const up = () => setPressed(false)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [pressed])

  // Smooth scrolling moves the page under a still pointer, so keep the overlay glued to the arrow.
  useEffect(() => {
    if (!open) return undefined
    window.addEventListener('scroll', show, { passive: true })
    return () => window.removeEventListener('scroll', show)
  }, [open])

  useEffect(() => {
    if (!lit) return
    show()
    const r = wrapRef.current?.getBoundingClientRect()
    if (lit === 'click' && r && (r.top < 100 || r.bottom > window.innerHeight - 100)) {
      wrapRef.current.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    }
  }, [lit])

  useEffect(() => () => { clearTimeout(noteTimer.current); clearTimeout(flagTimer.current); clearTimeout(blockedTimer.current) }, [])

  // The flag drawn inside this component: hovering lights up the arrow, clicking also brings it into view.
  const flagIn = () => setFlagCue(c => c || 'hover')
  const flagOut = () => setFlagCue(c => (c === 'hover' ? false : c))
  const flagClick = () => {
    setFlagCue('click')
    clearTimeout(flagTimer.current)
    flagTimer.current = setTimeout(() => setFlagCue(false), 3500)
  }

  const fly = () => {
    if (flyRef.current || !wrapRef.current) return
    flyRef.current = true
    const g = measure(wrapRef.current, flagEl())
    setGeo(g)
    // onSend runs the instant the band is let go, so the pad is still at its pulled-back spot.
    const pad = padCentre(wrapRef.current) ?? g.home
    const tap = Math.hypot(g.home.x - pad.x, g.home.y - pad.y) < 8
    const v = tap ? idealVelocity(g.home, g.goal) : pull(g.home, pad)
    const from = tap ? g.home : pad
    const shot = shoot(g.home, v, g.goal, g)

    setMissed(false)
    setFlying(true)
    fx.set(from.x - g.home.x)
    fy.set(from.y - g.home.y)
    // The flag can be below the fold: bring it into view while the ball is in the air.
    const gy = g.goal.y - window.scrollY
    if (gy < 90 || gy > window.innerHeight - 90) window.scrollTo({ top: g.goal.y - window.innerHeight * 0.55, behavior: reduce ? 'auto' : 'smooth' })

    // Each frame the ball also tells the page where it is (client px, velocity in px/ms) so FallingText can knock its tiles about.
    let prev = null
    const place = p => {
      fx.set(p.x - g.home.x); fy.set(p.y - g.home.y)
      const now = performance.now()
      const dt = prev ? now - prev.t : 0
      if (dt > 0) window.dispatchEvent(new CustomEvent('sling-ball', { detail: { x: p.x - window.scrollX, y: p.y - window.scrollY, vx: (p.x - prev.x) / dt, vy: (p.y - prev.y) / dt, r: SIZE / 2 } }))
      prev = { x: p.x, y: p.y, t: now }
    }
    const rest = () => { flyRef.current = false; fx.set(0); fy.set(0); setFlying(false) }

    animate(0, BAND + shot.t, {
      duration: reduce ? 0.01 : BAND + shot.t,
      ease: 'linear',
      // First the band throws the ball (speeding up) to the rest spot, then it is a projectile.
      onUpdate: t => {
        if (t < BAND) {
          const u = (t / BAND) ** 2
          place({ x: from.x + (g.home.x - from.x) * u, y: from.y + (g.home.y - from.y) * u })
        } else place(at(g.home, v, t - BAND))
      },
      onComplete: () => {
        if (!shot.hit) {
          setMissed(true)
          setNote('Missed. Pull back again to adjust the aim.')
          clearTimeout(noteTimer.current)
          noteTimer.current = setTimeout(() => setNote(''), 2200)
          setTimeout(rest, 350)
          return
        }
        // Drop into the middle of the flag, then it counts.
        const last = at(g.home, v, shot.t)
        animate(0, 1, {
          duration: reduce ? 0.01 : 0.15,
          ease: 'easeOut',
          onUpdate: u => place({ x: last.x + (g.goal.x - last.x) * u, y: last.y + (g.goal.y - last.y) * u }),
          onComplete: () => {
            setLanded(true)
            onLand?.(true)
            setTimeout(() => {
              // onSend returns false when the browser refused (a new tab needs a recent click): offer a button.
              if (onSend?.() === false) {
                setBlocked(true)
                clearTimeout(blockedTimer.current)
                blockedTimer.current = setTimeout(() => setBlocked(false), 15000)
              }
              setTimeout(() => { rest(); setLanded(false); onLand?.(false) }, 700)
            }, 250)
          },
        })
      },
    })
  }

  // Built once per label: hover, press and glow changes re-render this component many times a second
  // while you drag, and the label's canvas should not be redrawn each time.
  const text = useMemo(() => (
    <TechText
      text={label}
      className="h-[72px] text-white"
      // Sized to the words so the canvas never has to shrink the type; capped so a phone can still fit it.
      style={{ width: Math.ceil(label.length * 28 + 24), maxWidth: 'calc(100vw - 170px)' }}
      fontFamily="Poppins, Inter, sans-serif"
      fontWeight={700}
      fontSize={48}
      letterSpacing={-0.03}
      align="left"
      specks={6}
      labels={false}
      sweep={false}
      draggable={false}
      clickKick={false}
    />
  ), [label])

  return (
    <div className={`relative z-20 inline-flex items-center gap-4 ${className}`}>
      <span ref={slotRef} className="relative">
        <span
          ref={wrapRef}
          style={{ display: 'block', opacity: flying ? 0 : 1, transform: swapped ? `translateX(${-span}px)` : undefined }}
          onPointerEnter={() => { setHover(true); show() }}
          onPointerLeave={() => setHover(false)}
          onPointerDownCapture={() => { setPressed(true); show() }}
        >
          <SlingButton onSend={fly} ariaLabel={label} pointing="right" axis="any" armAt={ARM} size={SIZE} padColor="#FAFAF9" iconColor="#101010" accentColor="#FAFAF9" wellColor="#2a2a2e">{theme ? <ThemeBall theme={theme} size={Math.round(SIZE * 0.5)} /> : undefined}</SlingButton>
        </span>
        {swapped && (
          <button
            ref={flagRef}
            type="button"
            aria-label={`${label}: pull the ${THEMES[theme]?.noun || 'arrow'} back and shoot it onto this ${THEMES[theme]?.target || 'flag'}`}
            onPointerEnter={flagIn}
            onPointerLeave={flagOut}
            onFocus={flagIn}
            onBlur={flagOut}
            onClick={flagClick}
            className="absolute left-1/2 top-1/2 h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
          >
            <GoalFlag label={label} landed={landed} theme={theme} />
          </button>
        )}
      </span>
      {text}

      {/* The shot landed but the browser blocked the new tab. A real click is allowed to open it. */}
      {blocked && geo && createPortal(
        <button
          type="button"
          onClick={() => { if (onSend?.() !== false) setBlocked(false) }}
          style={{ left: geo.goal.x, top: geo.goal.y + 100, transform: 'translateX(-50%)' }}
          className="absolute z-[215] whitespace-nowrap rounded-full bg-[#fff] px-5 py-2.5 text-[15px] font-bold text-[#101010] shadow-[0_8px_30px_rgba(0,0,0,0.4)] ring-2 ring-black/10"
        >
          Your browser blocked the tab. Click to open ↗
        </button>,
        document.body,
      )}

      {open && createPortal(
        <>
          <Aim pressed={pressed} ghost={hover || !!lit || !!note} geo={geo} wrapRef={wrapRef} />

          {/* No blur anywhere: a big ring (pulsing and glowing when the flag points at the arrow), a looping
              ghost arrow that shows the pull-back, and a large white 1-2-3 pill that reads on any background. */}
          {!flying && (
            <>
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={lit && !reduce ? { opacity: [1, 0.4, 1], scale: [1, 1.25, 1] } : { opacity: 1, scale: 1 }}
                transition={lit && !reduce ? { duration: 1, repeat: Infinity } : { duration: 0.2 }}
                style={{ left: geo.home.x - (lit ? 62 : 50), top: geo.home.y - (lit ? 62 : 50), width: lit ? 124 : 100, height: lit ? 124 : 100 }}
                className={`pointer-events-none absolute z-[205] rounded-full border-2 ${lit ? 'border-white shadow-[0_0_22px_6px_rgba(255,255,255,0.55)]' : 'border-white/60 shadow-[0_0_12px_3px_rgba(255,255,255,0.25)]'}`}
              />
              {!pressed && <PullDemo geo={geo} reduce={reduce} theme={theme} />}
              <span
                aria-hidden="true"
                style={{ left: Math.min(Math.max(geo.home.x, 170), document.documentElement.scrollWidth - 170), top: geo.home.y + (lit ? 76 : 64), transform: 'translateX(-50%)' }}
                className="pointer-events-none absolute z-[205] inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-[#fff] px-5 py-2.5 text-[15px] font-bold text-[#101010] shadow-[0_8px_30px_rgba(0,0,0,0.4)] ring-2 ring-black/10"
              >
                {note || ['Pull back', 'Aim', 'Let go'].map((t, i) => (
                  <span key={t} className="inline-flex items-center gap-1.5">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#111] text-[11px] text-white">{i + 1}</span>
                    {t}
                  </span>
                ))}
              </span>
            </>
          )}

          {!goalRef && !swapped && <GoalFlag label={label} landed={landed} theme={theme} style={{ position: 'absolute', left: geo.goal.x - 38, top: geo.goal.y - 38, zIndex: 205, pointerEvents: 'none' }} />}

          {flying && (
            <motion.span
              aria-hidden="true"
              style={{ x: fx, y: fy, left: geo.home.x - SIZE / 2, top: geo.home.y - SIZE / 2, width: SIZE, height: SIZE }}
              animate={{ opacity: missed ? 0 : 1 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute z-[210] grid place-items-center rounded-full bg-[#FAFAF9] text-[#101010] shadow-xl"
            >
              {theme ? <ThemeBall theme={theme} size={Math.round(SIZE * 0.5)} /> : <ArrowRight size={Math.round(SIZE * 0.4)} />}
            </motion.span>
          )}
        </>,
        document.body,
      )}
    </div>
  )
}
