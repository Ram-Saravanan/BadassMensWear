import { Link, useLocation } from 'react-router-dom'
import { Heart, House, LayoutGrid, Search, User } from 'lucide-react' // same icon set as the Navbar
import useWishlistStore from '../../store/useWishlistStore'
import useSearchStore from '../../store/useSearchStore'

const TABS = [
  { icon: House, label: 'Home', href: '/' },
  { icon: Search, label: 'Search', href: null, action: 'search' },
  { icon: LayoutGrid, label: 'Shop', href: '/products' },
  { icon: Heart, label: 'Wishlist', href: '/wishlist' },
  { icon: User, label: 'Account', href: '/dashboard' },
]

export default function MobileNav() {
  const { pathname } = useLocation()
  const wishCount = useWishlistStore(s => s.getCount())

  return (
    <nav className="mobile-nav safe-area-bottom">
      {TABS.map(({ icon: Icon, ...tab }) => {
        if (tab.action === 'search') {
          return (
            <button
              key={tab.label}
              className="flex flex-col items-center gap-0.5 px-1.5 py-1 sm:px-3 text-[#999999]"
              onClick={() => useSearchStore?.getState?.()?.openSearch?.()}
            >
              <Icon size={20} />
              <span className="text-[9px] font-semibold uppercase tracking-wide">{tab.label}</span>
            </button>
          )
        }

        const isActive = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href)
        const count = tab.label === 'Wishlist' ? wishCount : null

        return (
          <Link
            key={tab.label}
            to={tab.href}
            className={`flex flex-col items-center gap-0.5 px-1.5 py-1 sm:px-3 relative transition-colors ${isActive ? 'text-[#111111]' : 'text-[#999999]'}`}
          >
            <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[9px] font-semibold uppercase tracking-wide">{tab.label}</span>
            {count > 0 && (
              <span className="absolute top-0 right-1 bg-[#111111] text-white text-[8px] w-3.5 h-3.5 flex items-center justify-center rounded-full font-bold">
                {count}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
