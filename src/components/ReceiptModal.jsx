import { Printer, X, CheckCircle2 } from 'lucide-react'
import { formatDateTime, formatRupiah } from '../utils/format'
import { BrandLogo } from './BrandLogo'

export function ReceiptModal({ order, onClose }) {
  if (!order) return null

  const totalCups = order.items.reduce((sum, item) => sum + item.qty, 0)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="animate-fade-scale bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header (no print) */}
        <div className="no-print px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-[#F0FDF4]">
          <div className="flex items-center gap-2 text-[#16A34A]">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-bold text-sm">Transaksi Berhasil Disimpan</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white/70 transition-colors"
            aria-label="Tutup struk"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Body */}
        <div className="print-area p-6 overflow-y-auto font-mono text-xs text-[#18181B] space-y-4">
          <div className="flex flex-col items-center text-center border-b border-dashed border-slate-300 pb-4">
            <BrandLogo size={36} showWordmark={true} />
            <p className="text-[11px] text-[#64748B] font-sans mt-1.5">
              Fresh Artisanal Juice Bar • 100% Buah Asli
            </p>
            <p className="text-[10px] text-[#64748B] font-sans">
              Buka Setiap Hari 09.00 - 21.00 WIB
            </p>
          </div>

          <div className="space-y-1.5 text-[11px] border-b border-dashed border-slate-300 pb-3">
            <div className="flex justify-between">
              <span className="text-[#64748B]">No. Struk</span>
              <span className="font-bold">{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Waktu</span>
              <span>{formatDateTime(order.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Pelanggan</span>
              <span>{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Kasir</span>
              <span>{order.handledBy}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Channel</span>
              <span>{order.channel === 'OFFLINE' ? 'POS Toko' : 'Online Pick-Up'}</span>
            </div>
          </div>

          <div className="space-y-2.5 border-b border-dashed border-slate-300 pb-3">
            {order.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="space-y-0.5">
                <div className="flex justify-between gap-2 font-semibold">
                  <span className="font-sans text-xs">{item.name}</span>
                  <span className="tabular-nums shrink-0">{formatRupiah(item.price * item.qty)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-[#64748B]">
                  <span>
                    {item.qty} x {formatRupiah(item.price)} • {item.sugarLevel}, {item.iceLevel}
                  </span>
                </div>
                {item.note && (
                  <p className="text-[10px] italic text-slate-500 font-sans">Catatan: {item.note}</p>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[#64748B]">
              <span>Total Item</span>
              <span>{totalCups} Cup</span>
            </div>
            <div className="flex justify-between text-base font-bold pt-1 text-[#18181B]">
              <span>TOTAL</span>
              <span className="tabular-nums">{formatRupiah(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-[#64748B] pt-1">
              <span>Pembayaran</span>
              <span>{order.paymentMethod === 'TUNAI' ? 'Tunai' : 'Transfer / QRIS'}</span>
            </div>
            {order.paymentMethod === 'TUNAI' && order.cashReceived != null && (
              <>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Tunai Diterima</span>
                  <span className="tabular-nums">{formatRupiah(order.cashReceived)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#16A34A]">
                  <span>Kembalian</span>
                  <span className="tabular-nums">{formatRupiah(order.changeAmount || 0)}</span>
                </div>
              </>
            )}
          </div>

          <div className="text-center pt-3 border-t border-dashed border-slate-300 font-sans">
            <p className="text-xs font-semibold text-[#18181B]">Terima kasih telah memesan di Roemah Juss!</p>
            <p className="text-[11px] text-[#64748B] mt-0.5">Nikmati kesegaran buah alami setiap hari.</p>
          </div>
        </div>

        {/* Actions */}
        <div className="no-print px-5 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Struk
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-[#18181B] font-semibold text-sm transition-colors cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  )
}
