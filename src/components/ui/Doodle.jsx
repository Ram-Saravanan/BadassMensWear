import { motion, useReducedMotion } from 'framer-motion'

// Hand-drawn loop-the-loop arrow that draws itself once, when it first comes into view.
export default function Doodle({
  className = '',
  strokeWidth = 7,
  viewBox = '0 0 440 150',
  line = 'M20 8C20 80 90 100 160 82C240 60 250 12 212 14C176 18 190 100 270 108C340 114 404 96 408 134',
  head = 'M386 120L408 142L428 116',
}) {
  const reduced = useReducedMotion()
  const once = { once: true, amount: 0.8 }

  return (
    <svg aria-hidden="true" viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <motion.path d={line} initial={{ pathLength: reduced ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={once} transition={{ duration: 1.5, ease: 'easeInOut' }} />
      <motion.path d={head} initial={{ opacity: reduced ? 1 : 0 }} whileInView={{ opacity: 1 }} viewport={once} transition={{ delay: reduced ? 0 : 1.4, duration: 0.25 }} />
    </svg>
  )
}
