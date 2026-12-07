import BadassLetters from './BadassLetters'

// The brand lockup. Set its size with a text-[..px] class; colour is inherited.
// Drawn as one SVG so spacing and alignment stay the same at every size.
export default function Wordmark({ className = '' }) {
  return (
    <span className={`block w-fit leading-none ${className}`}>
      <svg role="img" aria-label="Badass Menswear" viewBox="0 0 503 116" fill="currentColor" className="block w-[4em] overflow-visible">
        <BadassLetters />
        <text x="0" y="115" textLength="503" fontSize="46" fontWeight="500" className="font-brand">MENSWEAR</text>
      </svg>
    </span>
  )
}
