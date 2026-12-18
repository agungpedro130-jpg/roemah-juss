import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { store } from '../services/store'
import { useToast } from './ToastProvider'

export function StaffLayout({ user, navItems, activeTab, onSelectTab, title, subtitle, children }) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    store.logout()
    showToast({
      title: 'Berhasil keluar',
      description: 'Sesi staff telah diakhiri dengan aman.',
      type: 'info',
    })
    navigate('/login')
  }

  const isAdmin = user?.role === 'admin'

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-100">
        <BrandLogo
          size={38}
          subtitle={isAdmin ? 'Panel Pemilik (Admin)' : 'Terminal Kasir (POS)'}
        />
      </div>

      {/* Role profile pill */}
      <div className="px-4 pt-4">
        <div
          className={`rounded-xl p-3 border flex items-center gap-2.5 ${
            isAdmin
              ? 'bg-[#FFF7ED] border-orange-200/80'
              : 'bg-[#F0FDF4] border-emerald-200/80'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white ${
              isAdmin ? 'bg-[#F97316]' : 'bg-[#16A34A]'
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#18181B] truncate">{user?.name}</p>
            <p className="text-[11px] font-medium text-[#64748B] truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onSelectTab(item.key)
                setMobileMenuOpen(false)
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#F97316] text-white shadow-sm shadow-orange-500/20'
                  : 'text-[#64748B] hover:bg-orange-50/80 hover:text-[#18181B]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span
                  className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                    active ? 'bg-white text-[#EA580C]' : 'bg-red-500 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom links */}
      <div className="p-4 border-t border-slate-100 space-y-2">
        <Link
          to="/"
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#18181B] bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#F97316]" />
          Lihat Storefront Pelanggan
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar (Logout)
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#FFFBF7] flex">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden flex bg-slate-900/45 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false)
          }}
        >
          <aside className="w-72 bg-white h-full shadow-2xl relative">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Tutup menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/70 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#18181B] hover:bg-slate-100 cursor-pointer"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-extrabold text-base sm:text-lg text-[#18181B] truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs text-[#64748B] truncate hidden sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDF4] text-[#15803D] text-xs font-bold border border-emerald-200/70">
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
              Sinkronisasi Live Aktif
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 min-w-0">{children}</main>
      </div>
    </div>
  )
}
