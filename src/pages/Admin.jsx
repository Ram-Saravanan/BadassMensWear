import { useState } from 'react'
import { ReactLenis } from 'lenis/react'
import { LENIS_OPTIONS } from '../constants/lenis'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdminStore } from '../store/useAdminStore'
import { ADMIN_SIDEBAR_ITEMS } from '../constants'

import ThemeToggle from '../components/ui/ThemeToggle'
import Wordmark from '../components/ui/Wordmark'
import '../styles/admin.css'



export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768)
  const { products, orders } = useAdminStore()
  
  const location = useLocation()
  const activeSection = location.pathname.split('/').pop() || 'overview'
  const active = ADMIN_SIDEBAR_ITEMS.find(s => s.id === activeSection) || ADMIN_SIDEBAR_ITEMS[0]

  return (
    <div className="admin storefront h-screen bg-[#F5F5F5] flex overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 80 }}
        className="bg-white text-primary border border-outline-variant m-4 rounded-[28px] flex flex-col h-[calc(100vh-2rem)] overflow-hidden flex-shrink-0 z-20"
      >
        {/* Logo */}
        <div className={`flex items-center gap-2 py-6 border-b border-outline-variant ${sidebarOpen ? 'px-5' : 'flex-col px-2'}`}>
          <Link to="/admin" aria-label="Admin home" className="flex items-center gap-2">
            <img src="/images/logo-mark-dark.png" alt="" className="h-9 w-auto" />
            {sidebarOpen && <Wordmark className="text-[24px]" />}
          </Link>
          <button
            onClick={() => setSidebarOpen(o => !o)}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            className={`${sidebarOpen ? 'ml-auto' : ''} material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors text-lg flex-shrink-0`}
          >
            {sidebarOpen ? 'chevron_left' : 'chevron_right'}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-1.5 overflow-y-auto hide-scrollbar">
          {ADMIN_SIDEBAR_ITEMS.map(item => (
            <Link
              key={item.id}
              to={`/admin/${item.id}`}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full transition-all group relative ${
                activeSection === item.id
                  ? 'admin-cream'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-xl flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">{item.icon}</span>
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[14px] font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-outline-variant p-4">
          <Link 
            to="/" 
            className={`flex items-center justify-center gap-2 admin-cream px-4 py-3 rounded-full text-xs font-semibold hover:opacity-90 transition-colors w-full ${sidebarOpen ? '' : 'px-0'}`}
          >
            <span className="material-symbols-outlined text-lg flex-shrink-0">arrow_back</span>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="whitespace-nowrap">
                  Storefront
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        {/* Topbar */}
        <header className="liquid-glass bg-white/80 backdrop-blur-md shadow-sm mx-4 mt-4 mb-2 rounded-[22px] px-7 py-3 flex items-center justify-between sticky top-0 z-10 border border-white/40">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-primary">{active.label}</h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {activeSection === 'products' && `${products.length} total products`}
              {activeSection === 'orders' && `${orders.length} total orders`}
              {activeSection === 'overview' && 'Welcome back, Admin'}
              {activeSection === 'analytics' && 'Performance insights'}
              {activeSection === 'customers' && 'Customer management'}
              {activeSection === 'settings' && 'Store configuration'}
            </p>
          </div>
          <ThemeToggle />
        </header>

        {/* Content */}
        <main className="flex-1 flex flex-col min-h-0">
        <ReactLenis className="flex-1 px-4 pb-4 overflow-y-auto" options={LENIS_OPTIONS}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </ReactLenis>
        </main>
      </div>
    </div>
  )
}
