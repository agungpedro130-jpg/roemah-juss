import { Link, useLocation } from 'react-router-dom'
import { ShoppingBag, Search, LogIn, LayoutDashboard } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { useStore } from '../services/store'

export function CustomerNavbar({ cartCount = 0, onOpenCart }) {
  const { user } = useStore()
  const location = useLocation()
  const isTrackPage = location.pathname === '/lacak'

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <Link to="/" className="shrink-0 focus:outline-none min-w-0">
          <BrandLogo size={36} subtitle="Bandar Lampung" />
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            to="/lacak"
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              isTrackPage
                ? 'bg-[#FFF7ED] text-[#C2410C] border border-orange-200'
                : 'text-[#18181B] hover:bg-stone-100 border border-transparent'
            }`}
            aria-label="Lacak Pesanan"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Lacak Pesanan</span>
          </Link>

          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 px-3 sm:px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-bold transition-colors active:scale-[0.98] cursor-pointer"
              aria-label={`Buka keranjang (${cartCount} item)`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Keranjang</span>
              {cartCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white text-[#C2410C] text-[11px] font-extrabold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin' : '/kasir'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-semibold text-[#14532D] bg-[#F0FDF4] hover:bg-emerald-100 border border-emerald-200/80 transition-colors"
              title={`Masuk sebagai ${user.name}`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">
                {user.role === 'admin' ? 'Admin Panel' : 'Mode Kasir'}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-semibold text-stone-600 hover:text-[#18181B] hover:bg-stone-100 border border-stone-200 transition-colors"
              aria-label="Login Staff"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Staff</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
