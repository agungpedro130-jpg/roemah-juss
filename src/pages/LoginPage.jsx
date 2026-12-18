import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Store,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { store } from '../services/store'
import { useToast } from '../components/ToastProvider'

export function LoginPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    const res = store.login(email, password)
    if (!res.ok) {
      setError(res.error)
      return
    }

    showToast({
      title: `Selamat datang, ${res.user.shortName}!`,
      description: `Anda masuk dengan hak akses ${res.user.role === 'admin' ? 'Pemilik (Admin)' : 'Kasir'}.`,
      type: 'success',
    })

    navigate(res.user.role === 'admin' ? '/admin' : '/kasir', { replace: true })
  }

  const quickFill = (role) => {
    setError('')
    if (role === 'kasir') {
      setEmail('kasir@roemahjuss.id')
      setPassword('kasir123')
    } else {
      setEmail('owner@roemahjuss.id')
      setPassword('admin123')
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FFFBF7]">
      {/* Left Branding Panel */}
      <div className="lg:col-span-6 relative overflow-hidden bg-gradient-to-br from-[#F97316] via-[#EA580C] to-amber-700 text-white p-8 sm:p-12 flex flex-col justify-between">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />

        <div className="relative flex items-center justify-between">
          <div className="inline-flex items-center gap-3 bg-white/95 px-4 py-2 rounded-2xl shadow-sm">
            <BrandLogo size={34} showWordmark={true} />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white bg-white/15 hover:bg-white/25 px-3.5 py-2 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ke Storefront
          </Link>
        </div>

        <div className="relative my-10 space-y-5 max-w-lg">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            Internal Operations Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            Satu Sistem Terpusat untuk POS Kasir, Pesanan Online & Analitik Keuangan.
          </h1>
          <p className="text-sm sm:text-base text-orange-100 leading-relaxed">
            Kelola transaksi pelanggan toko dengan kalkulator kembalian instan, verifikasi bukti transfer QRIS, dan pantau performa penjualan harian Roemah Juss secara real-time.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15 p-4">
              <Store className="w-5 h-5 mb-2 text-amber-200" />
              <p className="font-bold text-sm">Mode Kasir (POS)</p>
              <p className="text-xs text-orange-100 mt-0.5">
                Hitung kembalian &lt; 1 detik, cetak struk digital, & verifikasi antrean online.
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15 p-4">
              <ShieldCheck className="w-5 h-5 mb-2 text-emerald-200" />
              <p className="font-bold text-sm">Mode Pemilik (Admin)</p>
              <p className="text-xs text-orange-100 mt-0.5">
                Akses penuh POS, CRUD menu jus, grafik Recharts, & ekspor laporan CSV/PDF.
              </p>
            </div>
          </div>
        </div>

        <div className="relative text-xs text-orange-100/90 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>Roemah Juss Web App • Kelompok Sanak Luangan</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">Login Staff</h2>
            <p className="text-sm text-[#64748B] mt-1">
              Masuk menggunakan akun Kasir atau Pemilik Roemah Juss.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-6 sm:p-7 space-y-4"
          >
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold text-[#18181B] mb-1.5">
                Email Staff
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kasir@roemahjuss.id"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-[#18181B] mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-md shadow-orange-500/20 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Masuk ke Sistem</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Fill Demo Section */}
          <div className="rounded-2xl border border-orange-200/80 bg-[#FFF7ED] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-[#18181B]">
                Quick Fill Demo (Kasir / Pemilik)
              </p>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#EA580C] border border-orange-200">
                1-Klik Presentasi
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickFill('kasir')}
                className="p-3 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-[#16A34A] text-left transition-all cursor-pointer"
              >
                <p className="text-xs font-extrabold text-[#16A34A]">Akun Kasir</p>
                <p className="text-[11px] font-mono text-[#64748B] truncate mt-0.5">
                  kasir@roemahjuss.id
                </p>
                <p className="text-[10px] font-mono text-slate-400">Pass: kasir123</p>
              </button>

              <button
                type="button"
                onClick={() => quickFill('admin')}
                className="p-3 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#F97316] text-left transition-all cursor-pointer"
              >
                <p className="text-xs font-extrabold text-[#F97316]">Akun Pemilik</p>
                <p className="text-[11px] font-mono text-[#64748B] truncate mt-0.5">
                  owner@roemahjuss.id
                </p>
                <p className="text-[10px] font-mono text-slate-400">Pass: admin123</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
