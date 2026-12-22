import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { formatRupiah } from '../utils/format'
import { JuiceImage } from './JuiceImage'

export function CartDrawer({ isOpen, onClose, cart, onUpdateQty, onRemoveItem, onCheckout }) {
  if (!isOpen) return null

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-stone-900/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Keranjang Belanja"
        className="animate-slide-up-sheet sm:animate-slide-in-right w-full sm:max-w-md bg-white max-h-[88dvh] sm:max-h-none sm:h-full rounded-t-3xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Mobile bottom-sheet handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-stone-300" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="px-4 sm:px-5 pt-2 sm:pt-4 pb-3.5 border-b border-stone-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F0FDF4] text-[#14532D] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-[#18181B]">Keranjang Belanja</h2>
              <p className="text-xs text-stone-500 tabular-nums">{totalItems} cup dipilih</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-1.5 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup keranjang"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Cart List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EEF3EE] text-[#14532D] flex items-center justify-center mb-3.5">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-base text-[#18181B]">Keranjang masih kosong</h3>
              <p className="text-sm text-stone-500 mt-1 max-w-xs leading-relaxed">
                Pilih menu favoritmu di katalog dan atur level gula serta es sesuai selera.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Lihat Menu
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.cartKey}
                className="rounded-2xl border border-stone-200/80 bg-[#FAFAF7] p-3 flex gap-3"
              >
                <JuiceImage
                  src={item.image}
                  alt={item.name}
                  fit="contain"
                  className="w-18 h-18 aspect-square rounded-xl shrink-0 border border-stone-200/60"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-[#18181B] leading-snug line-clamp-2 pt-0.5">
                      {item.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartKey)}
                      className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 text-stone-400 hover:text-red-600 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      aria-label={`Hapus ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white border border-stone-200 text-stone-600">
                      {item.sugarLevel}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white border border-stone-200 text-stone-600">
                      {item.iceLevel}
                    </span>
                  </div>

                  {item.note && (
                    <p className="text-[11px] text-stone-500 italic mt-1 line-clamp-1">
                      &ldquo;{item.note}&rdquo;
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 mt-2.5">
                    <span className="font-extrabold text-sm text-[#18181B] tabular-nums">
                      {formatRupiah(item.price * item.qty)}
                    </span>
                    <div className="inline-flex items-center bg-white border border-stone-200 rounded-xl p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, item.qty - 1)}
                        className="w-[44px] h-[44px] rounded-lg hover:bg-stone-100 text-[#18181B] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                        aria-label="Kurangi"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-6 text-center text-xs font-extrabold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, item.qty + 1)}
                        className="w-[44px] h-[44px] rounded-lg hover:bg-stone-100 text-[#18181B] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                        aria-label="Tambah"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sticky Footer Checkout CTA */}
        {cart.length > 0 && (
          <div
            className="shrink-0 px-4 sm:px-5 pt-3.5 border-t border-stone-200/80 bg-white space-y-3"
            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          >
            <div className="flex justify-between items-baseline">
              <div>
                <span className="font-bold text-sm text-[#18181B]">Total</span>
                <span className="ml-2 text-xs text-stone-500 tabular-nums">({totalItems} cup)</span>
              </div>
              <span className="text-xl font-extrabold text-[#18181B] tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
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
