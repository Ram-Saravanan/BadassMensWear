import BadassLetters from './BadassLetters'

// The brand lockup. Set its size with a text-[..px] class; colour is inherited.
// Drawn as one SVG so spacing and alignment stay the same at every size.
export default function Wordmark({ className = '' }) {
  return (
    <span className={`block w-fit leading-none ${className}`}>
      <svg role="img" aria-label="Badass Menswear" viewBox="0 0 503 132" fill="currentColor" className="block w-[4em] overflow-visible">
        <BadassLetters />
        <text x="251.5" y="131" textAnchor="middle" textLength="430" fontSize="54" fontWeight="500" fontFamily="Inter, sans-serif">MENSWEAR</text>
      </svg>
    </span>
  )
}
