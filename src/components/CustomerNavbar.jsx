import { Link, useLocation } from 'react-router-dom'
import { ShoppingBag, Search, LogIn, LayoutDashboard } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { useStore } from '../services/store'

export function CustomerNavbar({ cartCount = 0, onOpenCart }) {
  const { user } = useStore()
  const location = useLocation()
  const isTrackPage = location.pathname === '/lacak'

  return (
    <header className="no-print sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="shrink-0 focus:outline-none">
          <BrandLogo size={38} subtitle="Fresh Artisanal Juice Bar" />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/lacak"
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              isTrackPage
                ? 'bg-[#FFF7ED] text-[#EA580C] border border-orange-200'
                : 'text-[#18181B] hover:bg-orange-50/80 hover:text-[#EA580C] border border-transparent'
            }`}
          >
            <Search className="w-4 h-4" />
            <span className="hidden xs:inline sm:inline">Lacak Pesanan</span>
          </Link>

          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Keranjang</span>
              {cartCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white text-[#EA580C] text-[11px] font-extrabold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin' : '/kasir'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#16A34A] bg-[#F0FDF4] hover:bg-emerald-100 border border-emerald-200/70 transition-colors"
              title={`Masuk sebagai ${user.name}`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {user.role === 'admin' ? 'Admin Panel' : 'Mode Kasir'}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:text-[#18181B] hover:bg-slate-100 border border-slate-200/80 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Login Staff</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
