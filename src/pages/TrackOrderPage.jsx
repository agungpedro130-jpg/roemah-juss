import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search,
  Clock,
  ChefHat,
  CheckCircle2,
  ArrowLeft,
  Receipt,
  Phone,
  Sparkles,
  AlertCircle,
} from 'lucide-react'
import { useStore } from '../services/store'
import { formatDateTime, formatRupiah } from '../utils/format'
import { CustomerNavbar } from '../components/CustomerNavbar'
import { StatusBadge } from '../components/StatusBadge'

const STEPS = [
  {
    key: 'Menunggu Pembayaran',
    label: 'Menunggu Pembayaran',
    desc: 'Kasir sedang memeriksa bukti transfer / QRIS Anda.',
    icon: Clock,
  },
  {
    key: 'Sedang Dibuat',
    label: 'Sedang Dibuat',
    desc: 'Buah segar sedang diblender sesuai takaran gula & es pilihan Anda.',
    icon: ChefHat,
  },
  {
    key: 'Selesai',
    label: 'Selesai / Siap Diambil',
    desc: 'Jus sudah siap! Tunjukkan kode pesanan ini di meja kasir Roemah Juss.',
    icon: CheckCircle2,
  },
]

export function TrackOrderPage() {
  const { orders, cart } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialKode = searchParams.get('kode') || ''

  const [query, setQuery] = useState(initialKode)
  const [activeCode, setActiveCode] = useState(initialKode)

  useEffect(() => {
    const paramCode = searchParams.get('kode') || ''
    if (paramCode) {
      setQuery(paramCode)
      setActiveCode(paramCode)
    }
  }, [searchParams])

  const onlineOrders = orders.filter((o) => o.channel === 'ONLINE').slice(0, 4)
  const foundOrder = activeCode
    ? orders.find((o) => o.id.toUpperCase() === activeCode.trim().toUpperCase())
    : null

  const currentStepIdx = foundOrder
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.key === foundOrder.status)
      )
    : -1

  const handleSearch = (e) => {
    e.preventDefault()
    const clean = query.trim().toUpperCase()
    setActiveCode(clean)
    if (clean) {
      setSearchParams({ kode: clean })
    }
  }

  const handleSelectQuickCode = (code) => {
    setQuery(code)
    setActiveCode(code)
    setSearchParams({ kode: code })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF7]">
      <CustomerNavbar cartCount={cart.reduce((s, i) => s + i.qty, 0)} />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#EA580C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Katalog Menu
        </Link>

        {/* Search Card */}
        <div className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-6 sm:p-8 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF7ED] text-[#EA580C] text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Real-Time Status Tracker
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">Lacak Pesanan Anda</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Masukkan kode pesanan (contoh: <span className="font-mono font-bold text-[#18181B]">RJ-2026-012</span>) untuk melihat progres pembuatan jus secara langsung.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Masukkan kode pesanan, mis. RJ-2026-012"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm font-semibold uppercase"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-sm shadow-orange-500/20 transition-colors cursor-pointer"
            >
              Cek Status
            </button>
          </form>

          {/* Quick recent online codes */}
          {onlineOrders.length > 0 && (
            <div className="pt-1">
              <p className="text-xs font-semibold text-[#64748B] mb-2">Pesanan Online Terbaru:</p>
              <div className="flex flex-wrap gap-2">
                {onlineOrders.map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => handleSelectQuickCode(ord.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      activeCode.toUpperCase() === ord.id.toUpperCase()
                        ? 'bg-[#FFF7ED] border-[#F97316] text-[#EA580C]'
                        : 'bg-slate-50 border-slate-200 text-[#64748B] hover:border-orange-300'
                    }`}
                  >
                    <span className="font-mono font-bold">{ord.id}</span>
                    <span>•</span>
                    <span>{ord.customerName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Result */}
        {activeCode && !foundOrder && (
          <div className="bg-white rounded-2xl border border-red-100 p-8 text-center space-y-2 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-[#18181B]">Kode pesanan tidak ditemukan</h3>
            <p className="text-sm text-[#64748B]">
              Pastikan kode <span className="font-mono font-bold text-[#18181B]">{activeCode}</span> sudah benar sesuai kartu konfirmasi Anda.
            </p>
          </div>
        )}

        {foundOrder && (
          <div className="animate-fade-scale bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
            {/* Order Top Summary */}
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-[#FFF7ED] to-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">Kode Pesanan</p>
                <h2 className="font-mono text-2xl font-extrabold text-[#18181B]">{foundOrder.id}</h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Dipesan pada {formatDateTime(foundOrder.createdAt)}
                </p>
              </div>
              <StatusBadge status={foundOrder.status} size="md" />
            </div>

            {/* Visual Stepper */}
            <div className="p-6 border-b border-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {STEPS.map((step, index) => {
                  const Icon = step.icon
                  const isCompleted = index < currentStepIdx
                  const isCurrent = index === currentStepIdx
                  const isActiveOrDone = index <= currentStepIdx

                  return (
                    <div
                      key={step.key}
                      className={`relative rounded-2xl p-4 border transition-all ${
                        isCurrent
                          ? step.key === 'Selesai'
                            ? 'bg-[#F0FDF4] border-[#16A34A] shadow-xs'
                            : 'bg-[#FFF7ED] border-[#F97316] shadow-xs'
                          : isCompleted
                          ? 'bg-[#F0FDF4]/60 border-emerald-200'
                          : 'bg-slate-50/70 border-slate-100 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isCompleted || (isCurrent && step.key === 'Selesai')
                              ? 'bg-[#16A34A] text-white'
                              : isCurrent
                              ? 'bg-[#F97316] text-white'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span
                          className={`text-xs font-extrabold uppercase tracking-wider ${
                            isActiveOrDone ? 'text-[#18181B]' : 'text-slate-400'
                          }`}
                        >
                          Tahap {index + 1}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#18181B]">{step.label}</h3>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{step.desc}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Order Items & Customer Info */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-3">
                <h3 className="font-bold text-sm text-[#18181B] flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#F97316]" />
                  Rincian Pesanan
                </h3>
                <div className="space-y-2.5">
                  {foundOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#FFFBF7] border border-slate-100 p-3 flex justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#18181B]">
                          {item.qty}x {item.name}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Gula: {item.sugarLevel} • Es: {item.iceLevel}
                        </p>
                        {item.note && (
                          <p className="text-xs italic text-slate-500 mt-0.5">Catatan: {item.note}</p>
                        )}
                      </div>
                      <span className="font-bold text-sm text-[#18181B] tabular-nums shrink-0">
                        {formatRupiah(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                  <span className="font-bold text-sm text-[#64748B]">Total Pembayaran</span>
                  <span className="text-xl font-extrabold text-[#18181B] tabular-nums">
                    {formatRupiah(foundOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="md:col-span-5 space-y-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 space-y-2.5 text-sm">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#64748B]">
                    Informasi Pengambilan
                  </h4>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Pemesan</span>
                    <span className="font-bold text-[#18181B]">{foundOrder.customerName}</span>
                  </div>
                  {foundOrder.customerPhone && (
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">WhatsApp</span>
                      <span className="font-semibold text-[#18181B] inline-flex items-center gap-1 tabular-nums">
                        <Phone className="w-3 h-3 text-[#16A34A]" />
                        {foundOrder.customerPhone}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Jam Ambil</span>
                    <span className="font-bold text-[#EA580C]">{foundOrder.pickupTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Metode</span>
                    <span className="font-semibold text-[#18181B]">
                      {foundOrder.paymentMethod === 'TRANSFER_QRIS' ? 'QRIS / Transfer' : 'Tunai'}
                    </span>
                  </div>
                </div>

                {foundOrder.paymentProofUrl && (
                  <div className="rounded-2xl border border-slate-100 p-3 bg-white">
                    <p className="text-xs font-bold text-[#64748B] mb-2">Bukti Pembayaran Terlampir</p>
                    <img
                      src={foundOrder.paymentProofUrl}
                      alt="Bukti pembayaran"
                      className="w-full h-36 object-cover rounded-xl border border-slate-100"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
