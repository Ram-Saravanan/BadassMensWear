import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect } from 'react'
import { useLenis } from 'lenis/react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import CartDrawer from '../components/cart/CartDrawer'
import SearchOverlay from '../components/search/SearchOverlay'
import MobileNav from '../components/layout/MobileNav'
import ClickSpark from '../components/ui/ClickSpark'
import { useAdminStore } from '../store/useAdminStore'

export default function MainLayout() {
  const { pathname } = useLocation()
  const lenis = useLenis()
  const accent = useAdminStore(s => s.storefrontCMS?.accent)

  // Scroll to top on route change, before the new page is painted (otherwise the footer flashes)
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    lenis?.scrollTo(0, { immediate: true, force: true }) // drops any glide still in progress
  }, [pathname, lenis])

  // <html data-page-scrolling> while the page moves (and 150ms after). Heavy effects read it and rest.
  useEffect(() => {
    const root = document.documentElement
    let timer
    const onScroll = () => {
      root.dataset.pageScrolling = ''
      clearTimeout(timer)
      timer = setTimeout(() => delete root.dataset.pageScrolling, 150)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(timer)
      delete root.dataset.pageScrolling
    }
  }, [])

  return (
    <ClickSpark className="storefront min-h-screen flex flex-col bg-[var(--ring-fade)]" style={{ height: 'auto', '--accent': accent }} sparkColor="#9CA3AF" sparkSize={10} sparkRadius={22}>
      <div className="bg-ambient" aria-hidden="true" />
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
