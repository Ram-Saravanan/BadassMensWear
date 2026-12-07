// "BADASS" with crossbar-less A's, for use inside an SVG. 503 wide, baseline at y=71.
// Each letter is placed by its measured width in Archivo 900 (wide), so the gaps look even (a straight side needs more room than a round one).
const A_SHAPE = 'M0 70 30 1.25H54L84 70H63L42 24 21 70Z'

// The transform goes on each element because a clipPath cannot hold a <g>.
export default function BadassLetters({ transform = '' }) {
  return (
    <>
      {[['B', -7], ['D', 162], ['S', 332], ['S', 418]].map(([letter, x]) => (
        <text key={x} x={x} y="70" fontSize="100" fontWeight="900" className="font-brand" transform={transform}>{letter}</text>
      ))}
      {[82, 251].map(x => <path key={x} d={A_SHAPE} transform={`${transform} translate(${x} 0)`} />)}
    </>
  )
}
