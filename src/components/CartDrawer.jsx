import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { formatRupiah } from '../utils/format'
import { JuiceImage } from './JuiceImage'

export function CartDrawer({ isOpen, onClose, cart, onUpdateQty, onRemoveItem, onCheckout }) {
  if (!isOpen) return null

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside className="animate-slide-in-right w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] text-[#F97316] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-[#18181B]">Keranjang Belanja</h2>
              <p className="text-xs text-[#64748B]">{totalItems} cup dipilih</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup keranjang"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6">
              <div className="w-16 h-16 rounded-2xl bg-[#FFF7ED] text-[#F97316] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-base text-[#18181B]">Keranjang masih kosong</h3>
              <p className="text-sm text-[#64748B] mt-1 max-w-xs">
                Pilih varian jus buah segar favoritmu di katalog dan atur level gula serta es sesuai selera.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Jelajahi Menu Jus
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.cartKey}
                className="rounded-2xl border border-slate-100 bg-[#FFFBF7] p-3.5 flex gap-3.5"
              >
                <JuiceImage
                  src={item.image}
                  alt={item.name}
                  fallbackGradient={item.fallbackGradient}
                  className="w-18 h-18 rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-[#18181B] leading-snug line-clamp-2">
                      {item.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartKey)}
                      className="text-slate-400 hover:text-red-500 p-1 rounded-lg transition-colors shrink-0 cursor-pointer"
                      aria-label={`Hapus ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white border border-slate-200 text-[#64748B]">
                      {item.sugarLevel}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white border border-slate-200 text-[#64748B]">
                      {item.iceLevel}
                    </span>
                  </div>

                  {item.note && (
                    <p className="text-[11px] text-[#64748B] italic mt-1 line-clamp-1">
                      &ldquo;{item.note}&rdquo;
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <span className="font-extrabold text-sm text-[#18181B] tabular-nums">
                      {formatRupiah(item.price * item.qty)}
                    </span>
                    <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, item.qty - 1)}
                        className="w-7 h-7 rounded-lg hover:bg-orange-50 text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Kurangi"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, item.qty + 1)}
                        className="w-7 h-7 rounded-lg hover:bg-orange-50 text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Tambah"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout CTA */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-100 bg-white space-y-3.5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#64748B]">
                <span>Total Cup</span>
                <span className="font-semibold text-[#18181B] tabular-nums">{totalItems} cup</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-[#18181B]">Subtotal</span>
                <span className="text-xl font-extrabold text-[#F97316] tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 px-5 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Lanjut ke Pembayaran</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
