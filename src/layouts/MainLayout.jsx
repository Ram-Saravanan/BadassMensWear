import { Outlet, useLocation } from 'react-router-dom'
import { useLayoutEffect } from 'react'
import { useLenis } from 'lenis/react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import CartDrawer from '../components/cart/CartDrawer'
import SearchOverlay from '../components/search/SearchOverlay'
import MobileNav from '../components/layout/MobileNav'
import CursorWave from '../components/ui/CursorWave'
import ClickSpark from '../components/ui/ClickSpark'

export default function MainLayout() {
  const { pathname } = useLocation()
  const lenis = useLenis()

  // Scroll to top on route change, before the new page is painted (otherwise the footer flashes)
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    lenis?.scrollTo(0, { immediate: true, force: true }) // drops any glide still in progress
  }, [pathname, lenis])

  return (
    <ClickSpark className="storefront relative isolate min-h-screen flex flex-col bg-[var(--ring-fade)]" style={{ height: 'auto' }} sparkColor="#9CA3AF" sparkSize={10} sparkRadius={22}>
      {/* Fixed behind every page; pages keep their own cards and sections on top. */}
      <CursorWave className="fixed inset-0 -z-10 text-[#111] opacity-40 [.dark_&]:text-white" />
      <Navbar />
      {/* At least a screen tall, so the footer cannot jump into view while a page is still loading. */}
      <main className="flex-1 relative min-h-svh pb-[60px] md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
      <CartDrawer />
      <SearchOverlay />
    </ClickSpark>
  )
}
