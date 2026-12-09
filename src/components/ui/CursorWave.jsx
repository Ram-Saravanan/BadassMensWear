import { useEffect, useRef } from 'react'

// A dot grid with ripples that spread out from the cursor while it moves, then settle.
// color: an 'r,g,b' string, or 'auto' to follow the CSS text color (so dark mode works).
export default function CursorWave({ color = 'auto', spacing = 16, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: -999, y: -999, energy: 0 }
    let w = 0, h = 0, raf = 0, last = 0, rgb = color

    const readColor = () => { if (color === 'auto') rgb = (getComputedStyle(canvas).color.match(/\d+/g) || [17, 17, 17]).slice(0, 3).join(',') }

    const draw = ms => {
      const t = ms / 1000
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = `rgb(${rgb})`
      for (let y = spacing / 2; y < h; y += spacing) {
        for (let x = spacing / 2; x < w; x += spacing) {
          const dx = x - mouse.x, dy = y - mouse.y
          const d = Math.hypot(dx, dy)
          // Rings travel outward and fade with distance and as the cursor rests.
          const ring = Math.sin(d * 0.05 - t * 7) * Math.exp(-d / 220) * mouse.energy
          const push = d > 0 ? ring * 5 / d : 0
          ctx.globalAlpha = Math.min(1, 0.1 + Math.abs(ring) * 0.6)
          ctx.beginPath()
          ctx.arc(x + dx * push, y + dy * push, Math.max(0.4, 1 + ring * spacing * 0.22), 0, 6.283)
          ctx.fill()
        }
      }
    }

    // Only runs while ripples are alive: an idle page costs nothing.
    const loop = ms => {
      raf = 0
      if (ms - last >= 16) {
        last = ms
        mouse.energy *= 0.965
        if (mouse.energy < 0.02) mouse.energy = 0
        draw(ms)
      }
      if (mouse.energy > 0 && !document.hidden) raf = requestAnimationFrame(loop)
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop) }

    const onMove = e => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.energy = Math.min(1, mouse.energy + 0.12)
      if (!still) wake()
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      readColor()
      draw(last)
    }
    const resizer = new ResizeObserver(resize)
    resizer.observe(canvas)
    const theme = new MutationObserver(() => { readColor(); draw(last) })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      resizer.disconnect()
      theme.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [color, spacing])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none h-full w-full ${className}`} />
}
