import { useEffect, useRef, useState } from 'react'
import ReflectiveCard from '../ReflectiveCard'
import ProductCard from './ProductCard'

// Setting up a card (WebGL context + shader compile) blocks the page for a moment, so cards are set up one at a time.
let queue = Promise.resolve()
// Also waits for the page to stop scrolling (MainLayout sets data-page-scrolling), so a shader compile never lands mid-scroll.
const scrollIdle = () => new Promise(r => { const check = () => ('pageScrolling' in document.documentElement.dataset ? setTimeout(check, 100) : r()); check() })
const turn = () => (queue = queue.then(scrollIdle).then(() => new Promise(r => setTimeout(r, 150))))

// Browsers allow only about 16 WebGL contexts, so only cards near the screen get the metal frame.
export default function ReflectiveProductCard({ product, index }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let near = false
    // The margin sets a card up before it scrolls into view, so the pause happens off screen.
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting
      if (!near) setVisible(false)
      else turn().then(() => near && setVisible(true))
    }, { rootMargin: '400px 150px' })
    observer.observe(ref.current)
    return () => { near = false; observer.disconnect() }
  }, [])

  const card = <ProductCard product={product} index={index} />

  return (
    // Off screen, the same padding keeps the card the same size.
    <div ref={ref} className={visible ? '' : 'p-3'}>
      {visible ? (
        <ReflectiveCard theme="light" width="100%" height="auto" radius={24} intro={false} tiltStrength={8} className="reflective-product">
          {card}
        </ReflectiveCard>
      ) : card}
    </div>
  )
}
