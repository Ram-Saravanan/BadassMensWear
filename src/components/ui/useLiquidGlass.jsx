import { useEffect, useRef, useState } from 'react'

// Only Chromium browsers can run an SVG filter on the backdrop; others keep the CSS blur.
const SUPPORTED = typeof navigator !== 'undefined' && Boolean(navigator.userAgentData)
const EDGE = 30 // width in px of the rim that bends

// Red says how far to shift sideways, blue how far up or down; 128 (the middle) means no shift.
// Each gradient stays neutral except near its two edges, so the centre is never distorted.
function displacementMap(w, h) {
  const ramp = (id, size, high, extra = '') => `<linearGradient id="${id}" ${extra}>
    <stop stop-color="#000"/><stop offset="${EDGE / size}" stop-color="${high[0]}"/>
    <stop offset="${1 - EDGE / size}" stop-color="${high[0]}"/><stop offset="1" stop-color="${high[1]}"/></linearGradient>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    ${ramp('r', w, ['rgb(128,0,0)', '#f00'])}
    ${ramp('b', h, ['rgb(0,0,128)', '#00f'], 'x2="0" y2="1"')}
    <rect width="${w}" height="${h}" fill="url(#r)"/>
    <rect width="${w}" height="${h}" fill="url(#b)" style="mix-blend-mode:screen"/>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export default function useLiquidGlass(calm) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)

  useEffect(() => {
    if (!SUPPORTED) return
    const element = ref.current
    const observer = new ResizeObserver(() => setSize({ w: element.offsetWidth, h: element.offsetHeight }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // One displacement pass, always on. Three passes (a prism fringe per colour) made the glass the slowest thing on the page
  // while scrolling, and swapping the glass off during scroll made it visibly pop.
  const filter = size && (
    <svg aria-hidden="true" className="absolute h-0 w-0">
      <filter id="liquid-glass" colorInterpolationFilters="sRGB">
        <feImage href={displacementMap(size.w, size.h)} x="0" y="0" width={size.w} height={size.h} result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={calm ? -55 : -95} xChannelSelector="R" yChannelSelector="B" />
      </filter>
    </svg>
  )

  return { ref, filter, style: size ? { backdropFilter: `url(#liquid-glass) blur(1.5px) saturate(1.6)` } : undefined }
}
