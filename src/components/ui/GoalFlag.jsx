import { Check, Flag, Store } from 'lucide-react'
import { RailGoal } from './Hanger'

// The target both sling buttons shoot at: a slowly turning dashed ring, a flag, and a label underneath.
// Its centre is the goal, so the box stays 76px and the label hangs outside it. It never glows: when the
// arrow is pointed out, the page behind the flag is dimmed instead, so the flag simply stays bright.
export default function GoalFlag({ label, landed = false, theme, className = '', style }) {
  return (
    <span aria-hidden="true" style={style} className={`relative block h-[76px] w-[76px] ${className}`}>
      <span className="absolute inset-0 animate-[spin_14s_linear_infinite] rounded-full border-2 border-dashed border-[#8a8a8a]" />
      <span className={`absolute inset-3 grid place-items-center rounded-full shadow-[0_0_0_3px_#111,0_8px_24px_rgba(0,0,0,0.35)] transition-colors ${landed ? 'bg-[#111] text-white' : 'bg-white text-[#111]'}`}>
        {theme === 'hanger' ? <RailGoal landed={landed} /> : landed ? <Check size={24} /> : (theme === 'store' ? <Store size={24} /> : <Flag size={22} />)}
      </span>
      <span className="absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-[#111] px-3 py-1 text-[12px] font-semibold text-white">{label}</span>
    </span>
  )
}
