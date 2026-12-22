import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, ArrowRight, ArrowLeft, MapPin, Clock } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { store } from '../services/store'
import { OUTLET_INFO } from '../utils/outletInfo'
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
      title: `Selamat datang, ${res.user.shortName}`,
      description: `Anda masuk sebagai ${res.user.role === 'admin' ? 'Pemilik (Admin)' : 'Kasir'}.`,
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
    <div className="min-h-[100dvh] bg-[#FAFAF7] overflow-x-clip flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Desktop Info Panel (tersembunyi di HP agar form login langsung terlihat penuh) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#14532D] text-white p-10 xl:p-12">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center bg-white px-3.5 py-2 rounded-xl shadow-xs">
            <BrandLogo size={32} showWordmark={true} />
          </div>
          <Link
            to="/"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100 hover:text-white px-3 rounded-xl hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Storefront
          </Link>
        </div>

        <div className="my-12 space-y-5 max-w-md">
          <h1 className="text-3xl font-extrabold tracking-tight leading-snug">
            Masuk untuk mengelola kasir, pesanan online, dan laporan harian.
          </h1>
          <p className="text-sm text-emerald-100/90 leading-relaxed">
            Satu halaman akses untuk tim Kasir dan Pemilik outlet {OUTLET_INFO.name}.
          </p>

          <ul className="space-y-2.5 pt-2 text-sm text-emerald-50/95">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-orange-400 shrink-0" />
              <span>Kasir (POS): input pesanan toko, hitung kembalian, dan verifikasi antrean online.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-orange-400 shrink-0" />
              <span>Admin (Pemilik): kelola menu, pantau rekap penjualan, dan ekspor laporan.</span>
            </li>
          </ul>
        </div>

        <div className="space-y-1.5 text-xs text-emerald-100/85 border-t border-white/15 pt-5">
          <p className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-orange-300 shrink-0" />
            <span>{OUTLET_INFO.name} — {OUTLET_INFO.fullAddress}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>Buka setiap hari 09.00 – 21.00 WIB</span>
          </p>
        </div>
      </aside>

      {/* Right Form Area (Mobile-First: ringkas, langsung ke form dalam satu layar) */}
      <main className="flex-1 lg:col-span-7 flex flex-col justify-center px-4 py-6 sm:px-8 sm:py-10">
        <div className="w-full max-w-md mx-auto space-y-5">
          {/* Header ringkas khusus mobile & tablet */}
          <div className="lg:hidden space-y-4">
            <Link
              to="/"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-[#14532D] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Kembali ke Storefront</span>
            </Link>

            <div className="flex items-center">
              <BrandLogo size={38} subtitle={OUTLET_INFO.branch} />
            </div>
          </div>

          {/* Kartu Form Login */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-8 space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#18181B]">
                Login Staff
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                Masuk dengan akun Kasir atau Pemilik Roemah Jus.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold text-[#18181B] mb-1.5"
                >
                  Email Staff
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kasir@roemahjuss.id"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-100 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-[#18181B] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-100 outline-none transition-colors"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
              >
                <span>Masuk</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Fill Demo ringkas */}
            <div className="pt-4 border-t border-stone-100 space-y-2.5">
              <p className="text-xs font-semibold text-stone-500">
                Isi cepat akun demo:
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => quickFill('kasir')}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#FAFAF7] hover:bg-[#F0FDF4] border border-stone-200 hover:border-[#16A34A] text-left transition-colors cursor-pointer active:scale-[0.98]"
                >
                  <p className="text-xs font-bold text-[#14532D]">Akun Kasir</p>
                  <p className="text-[11px] font-mono text-stone-500 truncate mt-0.5">
                    kasir123
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => quickFill('admin')}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#FAFAF7] hover:bg-[#FFF7ED] border border-stone-200 hover:border-[#EA580C] text-left transition-colors cursor-pointer active:scale-[0.98]"
                >
                  <p className="text-xs font-bold text-[#C2410C]">Akun Pemilik</p>
                  <p className="text-[11px] font-mono text-stone-500 truncate mt-0.5">
                    admin123
                  </p>
                </button>
              </div>
            </div>
          </div>

          <p className="lg:hidden text-center text-xs text-stone-500">
            {OUTLET_INFO.name} — {OUTLET_INFO.fullAddress}
          </p>
        </div>
      </main>
    </div>
  )
}
