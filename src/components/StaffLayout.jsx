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

function SidebarContent({
  user,
  isAdmin,
  navItems,
  activeTab,
  onSelectTab,
  onCloseMobile,
  onLogout,
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-stone-200/80">
        <BrandLogo
          size={36}
          subtitle={isAdmin ? 'Panel Pemilik' : 'Terminal Kasir'}
        />
      </div>

      {/* Role profile */}
      <div className="px-4 pt-4">
        <div className="rounded-xl p-3 border border-stone-200/80 bg-[#FAFAF7] flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white ${
              isAdmin ? 'bg-[#14532D]' : 'bg-[#EA580C]'
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#18181B] truncate">{user?.name}</p>
            <p className="text-[11px] text-stone-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Navigasi Staff">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onSelectTab(item.key)
                onCloseMobile?.()
              }}
              className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#14532D] text-white'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-[#18181B]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span
                  className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                    active ? 'bg-white text-[#14532D]' : 'bg-[#F97316] text-white'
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
      <div className="p-4 border-t border-stone-200/80 space-y-2">
        <Link
          to="/"
          className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#18181B] bg-[#FAFAF7] hover:bg-stone-100 border border-stone-200 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#14532D]" />
          Lihat Storefront
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>
    </div>
  )
}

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

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-stone-200/80 z-30">
        <SidebarContent
          user={user}
          isAdmin={isAdmin}
          navItems={navItems}
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden flex bg-stone-900/45 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false)
          }}
        >
          <aside className="w-72 bg-white h-full shadow-2xl relative">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100 flex items-center justify-center"
              aria-label="Tutup menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent
              user={user}
              isAdmin={isAdmin}
              navItems={navItems}
              activeTab={activeTab}
              onSelectTab={onSelectTab}
              onCloseMobile={() => setMobileMenuOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] -ml-1.5 rounded-xl text-[#18181B] hover:bg-stone-100 flex items-center justify-center cursor-pointer"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-extrabold text-base sm:text-lg text-[#18181B] truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs text-stone-500 truncate hidden sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDF4] text-[#14532D] text-xs font-semibold border border-emerald-200/80 shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
            Sinkronisasi Aktif
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 min-w-0">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}
