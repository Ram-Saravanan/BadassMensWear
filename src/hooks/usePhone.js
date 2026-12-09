import { useEffect, useState } from 'react'

const QUERY = '(max-width: 767px)'

// true below the md breakpoint (768px), updating as the window is resized
export default function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const on = () => setPhone(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return phone
}
