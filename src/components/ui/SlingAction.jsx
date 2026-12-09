import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, Flag } from 'lucide-react'
import SlingButton from '../SlingButton'
import TechText from '../TechText'

const SIZE = 52
const GOAL_R = 56

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

// The slingshot pulls left and launches right, so the goal sits up and to the right of the arrow.
function measure(el) {
  const r = el.getBoundingClientRect()
  const home = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  const vw = window.innerWidth
  const vh = window.innerHeight
  // Same height as the arrow: pull left, fly right, along a straight line.
  const goal = { x: clamp(home.x + 460, 150, vw - 150), y: home.y }
  return { home, goal }
}

// Band release: speeds up over the first 12% of the trip, then coasts at constant speed (no gravity), then hits the goal.
const RAMP = 0.12
const launchEase = t => (t < RAMP ? (t * t) / (2 * RAMP) : RAMP / 2 + (t - RAMP)) / (1 - RAMP / 2)

// A large label (hover it for the outline effect) with a pull-back-and-release button.
// Hovering the arrow blurs the page and draws a dotted path to a goal ring; pulling the arrow back
// and letting go flies it to the ring, then onSend fires. A tap or Enter does the same.
export default function SlingAction({ label, onSend, className = '' }) {
  const reduce = useReducedMotion()
  const wrapRef = useRef(null)
  const flyRef = useRef(false)
  const fx = useMotionValue(0)
  const fy = useMotionValue(0)
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [flying, setFlying] = useState(false)
  const [landed, setLanded] = useState(false)
  const [geo, setGeo] = useState(null)

  const show = () => wrapRef.current && setGeo(measure(wrapRef.current))
  const open = (hover || pressed || flying) && geo

  useEffect(() => {
    if (!pressed) return
    const up = () => setPressed(false)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [pressed])

  // Smooth scrolling moves the page under a still pointer, so keep the overlay glued to the arrow.
  useEffect(() => {
    if (!open) return
    window.addEventListener('scroll', show, { passive: true })
    return () => window.removeEventListener('scroll', show)
  }, [open])

  const fly = () => {
    if (flyRef.current || !wrapRef.current) return
    flyRef.current = true
    const g = measure(wrapRef.current)
    setGeo(g)
    setFlying(true)
    // onSend runs the instant the band is let go, so the pad is still at its pulled-back spot: launch from there.
    const pad = wrapRef.current.querySelector('.sling-button__move')?.getBoundingClientRect()
    const startX = pad ? pad.left + pad.width / 2 : g.home.x
    const pull = Math.max(0, g.home.x - startX)
    // A harder pull stores more energy, so it leaves faster (px/s); a tap gets the slowest launch.
    const speed = 900 + 1300 * Math.min(pull / 48, 1.5)
    const dist = g.goal.x - startX
    fx.set(startX - g.home.x)
    animate(0, 1, {
      duration: reduce ? 0.01 : clamp(dist / speed, 0.25, 1),
      ease: launchEase,
      onUpdate: t => fx.set(startX - g.home.x + t * dist),
      onComplete: () => {
        setLanded(true)
        setTimeout(() => {
          onSend?.()
          setTimeout(() => { setFlying(false); setLanded(false); flyRef.current = false; fx.set(0); fy.set(0) }, 700)
        }, 250)
      },
    })
  }

  const path = open && `M${geo.home.x} ${geo.home.y} L${geo.goal.x} ${geo.goal.y}`
  // A soft hole in the blur around the arrow and its pull-back range, so the arrow stays sharp while you drag.
  const hole = open && `radial-gradient(circle at ${geo.home.x - 60}px ${geo.home.y}px, transparent 105px, #000 130px)`

  return (
    <div className={`inline-flex items-center gap-4 ${className}`}>
      <span
        ref={wrapRef}
        style={{ opacity: flying ? 0 : 1 }}
        onPointerEnter={() => { setHover(true); show() }}
        onPointerLeave={() => setHover(false)}
        onPointerDownCapture={() => { setPressed(true); show() }}
      >
        <SlingButton onSend={fly} ariaLabel={label} pointing="right" axis="horizontal" size={SIZE} padColor="#FAFAF9" iconColor="#101010" accentColor="#FAFAF9" wellColor="#2a2a2e" />
      </span>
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

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div key="veil" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ maskImage: hole, WebkitMaskImage: hole }} className="pointer-events-none fixed inset-0 z-[200] bg-black/30 backdrop-blur-md">
              <svg className="h-full w-full">
                <defs>
                  <mask id="sling-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                    <motion.path d={path} fill="none" stroke="#fff" strokeWidth="8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: 'easeOut' }} />
                  </mask>
                </defs>
                <g mask="url(#sling-reveal)">
                  <motion.path
                    d={path} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 14"
                    animate={reduce ? undefined : { strokeDashoffset: [0, -14.1] }}
                    transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
                  />
                </g>
              </svg>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {/* The goal, the pull-back hint and the flying arrow sit above the blur, outside the veil's hole. */}
      {open && createPortal(
        <>
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: landed ? 1.12 : 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            style={{ left: geo.goal.x - GOAL_R, top: geo.goal.y - GOAL_R, width: GOAL_R * 2, height: GOAL_R * 2 }}
            className="pointer-events-none fixed z-[205]"
          >
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-dashed border-white/70"
              animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            />
            <span className={`absolute inset-3 grid place-items-center rounded-full border border-white/60 transition-colors ${landed ? 'bg-white text-[#101010]' : 'bg-white/10 text-white'}`}>
              {landed ? <Check size={28} aria-hidden="true" /> : <Flag size={26} aria-hidden="true" />}
            </span>
            <span className="absolute left-1/2 top-full mt-3 -translate-x-1/2 text-center text-white">
              <span className="block whitespace-nowrap text-[14px] font-semibold">{label}</span>
              <span className="block whitespace-nowrap text-[12px] text-white/70">{flying ? 'On its way…' : '← Drag the arrow left, then let go'}</span>
            </span>
          </motion.div>

          {flying && (
            <motion.span
              aria-hidden="true"
              style={{ x: fx, y: fy, left: geo.home.x - SIZE / 2, top: geo.home.y - SIZE / 2, width: SIZE, height: SIZE }}
              className="pointer-events-none fixed z-[210] grid place-items-center rounded-full bg-[#FAFAF9] text-[#101010] shadow-xl"
            >
              <ArrowRight size={Math.round(SIZE * 0.4)} />
            </motion.span>
          )}
        </>,
        document.body,
      )}
    </div>
  )
}
