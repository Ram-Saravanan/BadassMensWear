// "BADASS" in Azonix, for use inside an SVG. 503 wide, baseline at y=70.
// The transform goes on the element because a clipPath cannot hold a <g>.
export default function BadassLetters({ transform = '' }) {
  // x and textLength trim the font's side spacing, so the ink reaches both edges.
  return <text x="-2" y="70" textLength="507" lengthAdjust="spacingAndGlyphs" fontSize="96" className="font-brand" transform={transform}>BADASS</text>
}
