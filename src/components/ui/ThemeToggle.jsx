import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark)
    localStorage.theme = dark ? 'light' : 'dark'
    setDark(!dark)
  }

  const Icon = dark ? Sun : Moon
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'} className="p-2 hover:bg-white/90 rounded-[14px] transition">
      <Icon size={18} className="text-[#111111]" />
    </button>
  )
}
