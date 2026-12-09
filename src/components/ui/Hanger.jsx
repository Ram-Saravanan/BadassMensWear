// Clothes hanger glyph, 24x24 like a lucide icon. Not in lucide, so drawn here.
const HOOK = 'M12 8V7a2 2 0 1 1 2-2'
const BODY = 'M12 8 3.5 15.2A1.4 1.4 0 0 0 4.4 18h15.2a1.4 1.4 0 0 0 .9-2.8z'
const HANGER = `${HOOK}${BODY}` // outline only, for the empty slot
const SHIRT = 'M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z'

export function Hanger({ size = 24, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d={HOOK} />
      <path d={BODY} fill="currentColor" />
    </svg>
  )
}

// The sale target: a garment rail with two shirts and a gap between them. Your hanger fills the gap and swings.
export function RailGoal({ landed }) {
  return (
    <svg width="50" height="38" viewBox="0 0 48 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 4h46M1 1v6M47 1v6" strokeWidth="2" />
      <path d="M5 4v3M43 4v3" />
      <path d={SHIRT} transform="translate(-1 6) scale(.74)" />
      <path d={SHIRT} transform="translate(31 6) scale(.74)" />
      {landed ? (
        <g style={{ transformOrigin: '24px 4px', animation: 'hanger-swing 1.2s ease-out 1' }}>
          <path d="M24 4v3" />
          <g transform="translate(16.5 3.5) scale(.62)">
            <path d={HOOK} />
            <path d={BODY} fill="currentColor" />
          </g>
        </g>
      ) : (
        <g opacity=".55" strokeDasharray="2 2.5">
          <path d={HANGER} transform="translate(16.5 3.5) scale(.62)" />
        </g>
      )}
    </svg>
  )
}

