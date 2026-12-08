import ThemeToggle from '../ui/ThemeToggle'
import TargetCursor from '../ui/TargetCursor'
import Wordmark from '../ui/Wordmark'
import RollText from '../ui/RollText'
import useLiquidGlass from '../ui/useLiquidGlass'
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import useCartStore from "../../store/useCartStore";
import useWishlistStore from "../../store/useWishlistStore";
import useAuthStore from "../../store/useAuthStore";
import useSearchStore from "../../store/useSearchStore";
import { useAdminStore } from "../../store/useAdminStore";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const cms = useAdminStore((s) => s.storefrontCMS);

  const cartCount = useCartStore((s) => s.getItemCount());
  const wishCount = useWishlistStore((s) => s.getCount());
  const { isAuthenticated } = useAuthStore();
  const {
    openSearch: openSearch,
    openCart: openCart,
  } = {
    openSearch: useSearchStore((s) => s.openSearch),
    openCart: useCartStore((s) => s.openCart),
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { ref: glassRef, filter: glassFilter, style: glassStyle } = useLiquidGlass(scrolled);

  return (
    <>
      {/* ── Floating Pill Navbar Container ──────────────────────── */}
      <div
        className={`fixed z-50 w-full transition-all duration-300 px-4 md:px-8 
          ${scrolled ? 'top-3' : 'top-[22px]'}`}
      >
        {glassFilter}
        <motion.nav
          ref={glassRef}
          style={glassStyle}
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={`${scrolled ? 'max-w-[1080px]' : 'max-w-[1240px]'} mx-auto flex items-center justify-between gap-1 sm:gap-4
            liquid-glass backdrop-blur-xl backdrop-saturate-200 border rounded-[24px] px-2.5 sm:px-5 md:px-7 transition-all duration-300
            ${scrolled 
              ? 'py-2.5 bg-white/45 border-white/30'
              : 'py-3 bg-white/20 border-white/40'
            }`}
        >
          {/* Left: Hamburger (only where the category links are hidden) + Logo */}
          <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 hover:bg-white/90 rounded-[14px] transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transform-none motion-reduce:transition-none"
              aria-label="Menu"
            >
              <Menu size={18} className="text-[#111111]" />
            </button>

            <Link to="/" className="flex items-center gap-2">
              <img src="/images/logo-mark-dark.png" alt="" className={`w-auto transition-all duration-300 ${scrolled ? 'h-6 md:h-7' : 'h-7 md:h-8'}`} />
              <span className="block font-bold text-[13px] text-[#111111] tracking-wide">
                <Wordmark className="text-[18px] md:text-[23px]" />
              </span>
            </Link>
          </div>

          {/* Center: Category nav links (desktop) */}
          <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
            {(cms?.navigation || []).map((nav) => (
              <Link
                key={nav.id}
                to={nav.url}
                className="px-3.5 py-2.5 rounded-[14px] font-decal text-[17px] font-bold uppercase tracking-wide flex items-center gap-1 group relative isolate text-[#111111] hover:bg-black/[0.07] transition duration-300 motion-reduce:transition-none"
              >
                <RollText text={nav.label} />
              </Link>
            ))}
          </nav>

          {/* Right: Search + Icons */}
          <div className="flex items-center gap-0 sm:gap-2 flex-shrink-0">
            <ThemeToggle />
            <button
              onClick={openSearch}
              className="p-2 hover:bg-white/90 rounded-[14px] transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transform-none motion-reduce:transition-none"
              aria-label="Search"
            >
              <Search size={18} className="text-[#111111]" />
            </button>

            <Link
              to="/wishlist"
              className="relative p-2 hover:bg-white/90 rounded-[14px] transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transform-none motion-reduce:transition-none"
              aria-label="Wishlist"
            >
              <Heart size={18} className="text-[#111111]" />
              {wishCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-glass text-[9px] font-bold text-white">
                  {wishCount > 9 ? "9+" : wishCount}
                </span>
              )}
            </Link>

            <button
              onClick={openCart}
              className="relative p-2 hover:bg-white/90 rounded-[14px] transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transform-none motion-reduce:transition-none"
              aria-label="Cart"
            >
              <ShoppingBag size={18} className="text-[#111111]" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-glass text-[9px] font-bold text-white">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>

            <Link
              to={isAuthenticated ? "/dashboard" : "/auth/login"}
              className="p-2 hover:bg-white/90 rounded-[14px] transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transform-none motion-reduce:transition-none hidden md:flex"
              aria-label="Account"
            >
              <User size={18} className="text-[#111111]" />
            </Link>
          </div>
        </motion.nav>
      </div>

      <TargetCursor container={glassRef} targetSelector="a, button" />

      {/* Mobile Drawer */}
      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        cartCount={cartCount}
        wishCount={wishCount}
        openSearch={openSearch}
        openCart={openCart}
        isAuthenticated={isAuthenticated}
        navigation={cms?.navigation || []}
      />
    </>
  );
}

function MobileMenu({ open, onClose, cartCount, wishCount, openSearch, openCart, isAuthenticated, navigation }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "tween", duration: 0.28 }}
          className="fixed inset-0 z-[60] bg-white overflow-y-auto"
          style={{ borderRadius: "0" }}
        >
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <Link to="/" onClick={onClose} className="flex items-center gap-2">
                <img src="/images/logo-mark-dark.png" alt="" className="h-10 w-auto" />
                <Wordmark className="text-[28px] text-[#111111]" />
              </Link>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/90 rounded-[14px] transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transform-none motion-reduce:transition-none"
              >
                <X size={20} className="text-[#111111]" />
              </button>
            </div>

            {/* Quick action icons */}
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-[#EAEAEA]">
              <button
                onClick={() => { onClose(); openSearch(); }}
                className="flex-1 flex flex-col items-center gap-1.5 py-3 bg-[#F5F5F5] rounded-2xl"
              >
                <Search size={20} className="text-[#111111]" />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#666666]">Search</span>
              </button>
              <Link to="/wishlist" onClick={onClose} className="flex-1 flex flex-col items-center gap-1.5 py-3 bg-[#F5F5F5] rounded-2xl relative">
                <Heart size={20} className="text-[#111111]" />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#666666]">Wishlist</span>
                {wishCount > 0 && (
                  <span className="absolute top-2 right-6 bg-[#111111] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {wishCount}
                  </span>
                )}
              </Link>
              <button
                onClick={() => { onClose(); openCart(); }}
                className="flex-1 flex flex-col items-center gap-1.5 py-3 bg-[#F5F5F5] rounded-2xl relative"
              >
                <ShoppingBag size={20} className="text-[#111111]" />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#666666]">Cart</span>
                {cartCount > 0 && (
                  <span className="absolute top-2 right-6 bg-[#111111] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
              <Link to={isAuthenticated ? "/dashboard" : "/auth/login"} onClick={onClose} className="flex-1 flex flex-col items-center gap-1.5 py-3 bg-[#F5F5F5] rounded-2xl">
                <User size={20} className="text-[#111111]" />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#666666]">Account</span>
              </Link>
            </div>

            {/* Nav Links */}
            <div className="space-y-1">
              {navigation.map((nav) => (
                <Link
                  key={nav.id}
                  to={nav.url}
                  onClick={onClose}
                  className="flex items-center justify-between py-4 px-4 hover:bg-[#F5F5F5] rounded-2xl transition-colors group"
                >
                  <span className="text-[16px] font-medium text-[#111111]">{nav.label}</span>
                  <ChevronDown size={16} className="text-[#999999] -rotate-90 group-hover:text-[#111111] transition-colors" />
                </Link>
              ))}
            </div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
