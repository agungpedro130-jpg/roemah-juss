import { useMemo, useState } from 'react'
import {
  Phone,
  Clock,
  CheckCircle2,
  ChefHat,
  Eye,
  X,
  Receipt,
  Inbox,
  ZoomIn,
} from 'lucide-react'
import { store, useStore } from '../services/store'
import { formatDateTime, formatRupiah } from '../utils/format'
import { StatusBadge } from './StatusBadge'
import { ReceiptModal } from './ReceiptModal'
import { useToast } from './ToastProvider'

const STATUS_TABS = ['Semua', 'Menunggu Pembayaran', 'Sedang Dibuat', 'Selesai']

export function OnlineOrdersQueue({ staffName }) {
  const { orders } = useStore()
  const { showToast } = useToast()

  const [statusFilter, setStatusFilter] = useState('Semua')
  const [lightboxOrder, setLightboxOrder] = useState(null)
  const [receiptOrder, setReceiptOrder] = useState(null)

  const onlineOrders = useMemo(
    () => orders.filter((o) => o.channel === 'ONLINE'),
    [orders]
  )

  const counts = useMemo(() => {
    const map = {
      Semua: onlineOrders.length,
      'Menunggu Pembayaran': 0,
      'Sedang Dibuat': 0,
      Selesai: 0,
    }
    onlineOrders.forEach((o) => {
      if (map[o.status] !== undefined) map[o.status] += 1
    })
    return map
  }, [onlineOrders])

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'Semua') return onlineOrders
    return onlineOrders.filter((o) => o.status === statusFilter)
  }, [onlineOrders, statusFilter])

  const handleAdvanceStatus = (order, nextStatus) => {
    store.updateOrderStatus(order.id, nextStatus, staffName || 'Kasir')
    showToast({
      title:
        nextStatus === 'Sedang Dibuat'
          ? `Pembayaran ${order.id} terverifikasi!`
          : `Pesanan ${order.id} siap diambil!`,
      description:
        nextStatus === 'Sedang Dibuat'
          ? `Pesanan atas nama ${order.customerName} kini berstatus Sedang Dibuat.`
          : `Pelanggan ${order.customerName} dapat mengambil pesanannya sekarang.`,
      type: 'success',
    })
  }

  return (
    <div className="space-y-5">
      {/* Status filter tabs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-3 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab
          const count = counts[tab] || 0
          const isPendingTab = tab === 'Menunggu Pembayaran'

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#F97316] text-white shadow-xs'
                  : 'bg-slate-50 text-[#64748B] hover:bg-orange-50 hover:text-[#EA580C]'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums ${
                  active
                    ? 'bg-white text-[#EA580C]'
                    : isPendingTab && count > 0
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-orange-50 text-[#F97316] flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-base text-[#18181B]">Belum ada pesanan di kategori ini</h3>
          <p className="text-sm text-[#64748B] mt-1">
            Pesanan online baru dari pelanggan akan langsung muncul di sini secara otomatis.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className={`bg-white rounded-2xl border shadow-xs overflow-hidden flex flex-col ${
                order.status === 'Menunggu Pembayaran'
                  ? 'border-amber-300 ring-1 ring-amber-100'
                  : 'border-slate-100'
              }`}
            >
              {/* Card Header */}
              <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-extrabold text-sm text-[#18181B]">{order.id}</span>
                  <p className="text-[11px] text-[#64748B]">{formatDateTime(order.createdAt)}</p>
                </div>
                <StatusBadge status={order.status} size="md" />
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col gap-4">
                {/* Customer & Pickup info */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-[#FFFBF7] rounded-xl p-3 border border-orange-100/70">
                  <div>
                    <p className="font-bold text-sm text-[#18181B]">{order.customerName}</p>
                    <p className="text-[#64748B] inline-flex items-center gap-1 mt-0.5 tabular-nums">
                      <Phone className="w-3 h-3 text-[#16A34A]" />
                      {order.customerPhone || '-'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#64748B]">Estimasi Ambil</p>
                    <p className="font-bold text-[#EA580C] inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {order.pickupTime}
                    </p>
                  </div>
                </div>

                {/* Items + Proof Thumbnail */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-8 space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="text-xs border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                        <div className="flex justify-between gap-2">
                          <span className="font-bold text-[#18181B]">
                            {item.qty}x {item.name}
                          </span>
                          <span className="font-bold text-[#18181B] tabular-nums shrink-0">
                            {formatRupiah(item.price * item.qty)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#64748B]">
                          {item.sugarLevel} • {item.iceLevel}
                          {item.note ? ` • "${item.note}"` : ''}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Payment Proof Thumbnail */}
                  <div className="sm:col-span-4">
                    {order.paymentProofUrl ? (
                      <button
                        type="button"
                        onClick={() => setLightboxOrder(order)}
                        className="group relative w-full h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 block cursor-pointer"
                        title="Klik untuk memperbesar bukti pembayaran"
                      >
                        <img
                          src={order.paymentProofUrl}
                          alt={`Bukti bayar ${order.id}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-slate-900/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#18181B] text-[11px] font-bold shadow">
                            <ZoomIn className="w-3 h-3" />
                            Perbesar
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div className="w-full h-28 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-[11px] text-slate-400 text-center p-2">
                        Tidak ada lampiran bukti
                      </div>
                    )}
                    <p className="text-[10px] text-center text-[#64748B] mt-1 font-medium">
                      Bukti Bayar (Klik zoom)
                    </p>
                  </div>
                </div>

                {/* Footer Total & Actions */}
                <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#64748B]">Total Transfer</p>
                    <p className="font-mono text-lg font-extrabold text-[#18181B] tabular-nums">
                      {formatRupiah(order.totalAmount)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.paymentProofUrl && (
                      <button
                        type="button"
                        onClick={() => setLightboxOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18181B] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Cek Bukti
                      </button>
                    )}

                    {order.status === 'Menunggu Pembayaran' && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order, 'Sedang Dibuat')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition-colors cursor-pointer"
                      >
                        <ChefHat className="w-4 h-4" />
                        Verifikasi & Mulai Buat
                      </button>
                    )}

                    {order.status === 'Sedang Dibuat' && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order, 'Selesai')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-bold shadow-sm shadow-emerald-600/20 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Selesai / Siap Diambil
                      </button>
                    )}

                    {order.status === 'Selesai' && (
                      <button
                        type="button"
                        onClick={() => setReceiptOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0FDF4] hover:bg-emerald-100 text-[#15803D] border border-emerald-200 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Lihat Struk
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* High-Resolution Payment Proof Lightbox Modal */}
      {lightboxOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOrder(null)
          }}
        >
          <div className="animate-fade-scale bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-[#18181B]">
                  Verifikasi Bukti Pembayaran • {lightboxOrder.id}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {lightboxOrder.customerName} • Nominal:{' '}
                  <strong className="text-[#16A34A] tabular-nums">
                    {formatRupiah(lightboxOrder.totalAmount)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOrder(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-100/80 flex-1 overflow-y-auto flex items-center justify-center">
              <img
                src={lightboxOrder.paymentProofUrl}
                alt={`Bukti pembayaran ${lightboxOrder.id}`}
                className="max-h-[62vh] w-auto rounded-xl shadow-md bg-white object-contain"
              />
            </div>

            <div className="px-5 py-4 border-t border-slate-100 bg-white flex flex-wrap items-center justify-end gap-2.5">
              {lightboxOrder.status === 'Menunggu Pembayaran' && (
                <button
                  type="button"
                  onClick={() => {
                    handleAdvanceStatus(lightboxOrder, 'Sedang Dibuat')
                    setLightboxOrder(null)
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Bukti Valid — Verifikasi & Mulai Buat
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxOrder(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18181B] text-sm font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  )
}
