import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import toast, { Toaster, useToasterStore } from 'react-hot-toast'
import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import { ReactLenis } from 'lenis/react'
import 'lenis/dist/lenis.css'
import { LENIS_OPTIONS } from './constants/lenis'

// Layout
import MainLayout from './layouts/MainLayout'
import PageTransition from './components/ui/PageTransition'

// ── Critical path (eager) ─────────────────────────────────────────────
import HomePage from './pages/Home'

// ── Lazy-loaded (code-split) ──────────────────────────────────────────
const ProductDetail     = lazy(() => import('./pages/ProductDetail'))
const CartPage          = lazy(() => import('./pages/Cart'))
const WishlistPage      = lazy(() => import('./pages/Wishlist'))
const CollectionPage    = lazy(() => import('./pages/CollectionPage'))
const ProductsPage      = lazy(() => import('./pages/Products'))
const Dashboard         = lazy(() => import('./pages/Dashboard'))
const AdminPage         = lazy(() => import('./pages/Admin'))
const AdminAccessGate   = lazy(() => import('./components/admin/AdminAccessGate'))
const AdminOverview     = lazy(() => import('./components/admin/AdminOverview'))
const AdminProducts     = lazy(() => import('./components/admin/AdminProducts'))
const AdminOrders       = lazy(() => import('./components/admin/AdminOrders'))
const AdminCustomers    = lazy(() => import('./components/admin/AdminCustomers'))
const AdminAnalytics    = lazy(() => import('./components/admin/AdminAnalytics'))
const AdminMarketing    = lazy(() => import('./components/admin/AdminMarketing'))
const AdminStorefront   = lazy(() => import('./components/admin/AdminStorefront'))
const AdminInventory    = lazy(() => import('./components/admin/AdminInventory'))
const AdminSupport      = lazy(() => import('./components/admin/AdminSupport'))
const AdminFinancials   = lazy(() => import('./components/admin/AdminFinancials'))
const AdminSettings     = lazy(() => import('./components/admin/AdminSettings'))
const LoginPage         = lazy(() => import('./pages/Auth').then(m => ({ default: m.LoginPage })))
const SignupPage        = lazy(() => import('./pages/Auth').then(m => ({ default: m.SignupPage })))
const ForgotPage        = lazy(() => import('./pages/Auth').then(m => ({ default: m.ForgotPasswordPage })))

// ── Page skeleton ─────────────────────────────────────────────────────
// Only the newest message stays, so quick repeat clicks do not stack up.
function OneToast() {
  const { toasts } = useToasterStore()
  useEffect(() => {
    toasts.filter(t => t.visible).slice(1).forEach(t => toast.remove(t.id))
  }, [toasts])
  return null
}

function PageLoader({ spacer = true }) {
  // Centred on the screen, like the first-load splash. The portal escapes the page transition's transform.
  return (
    <div className={spacer ? 'min-h-screen' : ''}>
      {createPortal(
        <div role="status" className="fixed inset-0 z-[900] flex flex-col items-center justify-center gap-[22px] bg-[#f5f5f5] dark:bg-[#202123]">
          <div className="scorpion" aria-hidden="true" />
          <div className="swap-dots text-primary" aria-hidden="true"><span /><span /></div>
          <span className="sr-only">Loading</span>
        </div>,
        document.body,
      )}
    </div>
  )
}
// ── Wrap a page with Suspense + PageTransition ────────────────────────
function P({ children }) {
  // Every page opens behind the loader for a moment, even when it is already downloaded.
  const [busy, setBusy] = useState(true)
  useEffect(() => {
    const done = setTimeout(() => setBusy(false), 700)
    return () => clearTimeout(done)
  }, [])

  return (
    <PageTransition>
      {busy && <PageLoader spacer={false} />}
      <Suspense fallback={<PageLoader />}>
        {children}
      </Suspense>
    </PageTransition>
  )
}

// ── Animated route container ─────────────────────────────────────────
function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Auth — no main layout */}
        <Route path="/auth/login"           element={<P><LoginPage /></P>} />
        <Route path="/auth/signup"          element={<P><SignupPage /></P>} />
        <Route path="/auth/forgot-password" element={<P><ForgotPage /></P>} />

        {/* Admin — full-screen, no main layout */}
        <Route path="/admin" element={<Suspense fallback={<PageLoader />}><AdminAccessGate /></Suspense>}>
          <Route element={<Suspense fallback={<PageLoader />}><AdminPage /></Suspense>}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<Suspense fallback={<PageLoader />}><AdminOverview /></Suspense>} />
            <Route path="products" element={<Suspense fallback={<PageLoader />}><AdminProducts /></Suspense>} />
            <Route path="orders" element={<Suspense fallback={<PageLoader />}><AdminOrders /></Suspense>} />
            <Route path="customers" element={<Suspense fallback={<PageLoader />}><AdminCustomers /></Suspense>} />
            <Route path="analytics" element={<Suspense fallback={<PageLoader />}><AdminAnalytics /></Suspense>} />
            <Route path="marketing" element={<Suspense fallback={<PageLoader />}><AdminMarketing /></Suspense>} />
            <Route path="storefront" element={<Suspense fallback={<PageLoader />}><AdminStorefront /></Suspense>} />
            <Route path="inventory" element={<Suspense fallback={<PageLoader />}><AdminInventory /></Suspense>} />
            <Route path="support" element={<Suspense fallback={<PageLoader />}><AdminSupport /></Suspense>} />
            <Route path="financials" element={<Suspense fallback={<PageLoader />}><AdminFinancials /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<PageLoader />}><AdminSettings /></Suspense>} />
          </Route>
        </Route>

        {/* Main store layout */}
        <Route element={<MainLayout />}>
          <Route index                      element={<P><HomePage /></P>} />
          <Route path="/products"           element={<P><ProductsPage /></P>} />
          <Route path="/products/:slug"     element={<P><ProductDetail /></P>} />
          <Route path="/collections/:slug"  element={<P><CollectionPage /></P>} />
          <Route path="/cart"               element={<P><CartPage /></P>} />
          <Route path="/checkout"           element={<P><CartPage /></P>} />
          <Route path="/wishlist"           element={<P><WishlistPage /></P>} />
          <Route path="/dashboard"          element={<P><Dashboard /></P>} />
          <Route path="/dashboard/:tab"     element={<P><Dashboard /></P>} />
          <Route path="*"                   element={<P><NotFound /></P>} />
        </Route>
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ReactLenis root options={LENIS_OPTIONS} />
      <Toaster
        position="bottom-center"
        containerStyle={{ bottom: 96 }}
        toastOptions={{
          duration: 2000,
          style: {
            background: '#111',
            color: '#fff',
            fontFamily: 'var(--font-body-family)',
            fontSize: '13px',
            borderRadius: '999px',
            padding: '10px 16px',
          },
          success: { iconTheme: { primary: '#fff', secondary: '#111' } },
        }}
      />
      <OneToast />
      <AnimatedRoutes />
    </BrowserRouter>
  )
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-8">
      <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-4">Page Not Found</p>
      <h1 className="text-8xl font-bold text-primary tracking-tighter mb-6">404</h1>
      <p className="text-on-surface-variant mb-8 max-w-xs">This page doesn't exist.</p>
      <a href="/" className="bg-primary text-on-primary px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-secondary transition-colors inline-block">
        Return Home
      </a>
    </div>
  )
}
