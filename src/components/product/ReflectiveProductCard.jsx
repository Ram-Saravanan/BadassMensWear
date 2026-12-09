import { useEffect, useRef, useState } from 'react'
import ReflectiveCard from '../ReflectiveCard'
import ProductCard from './ProductCard'

// Browsers allow only about 16 WebGL contexts, so only cards on screen get the metal frame.
export default function ReflectiveProductCard({ product, index }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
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
