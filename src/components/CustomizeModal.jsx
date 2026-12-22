import { useState } from 'react'
import { X, Minus, Plus, Droplets, Snowflake, MessageSquare } from 'lucide-react'
import { SUGAR_OPTIONS, ICE_OPTIONS } from '../data/seedData'
import { formatRupiah } from '../utils/format'
import { JuiceImage } from './JuiceImage'

export function CustomizeModal({ product, onClose, onAdd }) {
  const [sugarLevel, setSugarLevel] = useState('Normal')
  const [iceLevel, setIceLevel] = useState('Normal')
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')

  if (!product) return null

  const subtotal = product.price * qty

  const handleSubmit = (e) => {
    e.preventDefault()
    onAdd({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty,
      sugarLevel,
      iceLevel,
      note: note.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-900/50 backdrop-blur-[2px] sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-modal-title"
        className="animate-slide-up-sheet sm:animate-fade-scale bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-stone-200/80 overflow-hidden max-h-[92dvh] flex flex-col"
      >
        {/* Mobile bottom-sheet handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-stone-300" aria-hidden="true" />
        </div>

        {/* Header with uncropped 1:1 product photo */}
        <div className="px-4 sm:px-5 pt-2 sm:pt-5 pb-4 border-b border-stone-100 flex items-start gap-3.5 shrink-0">
          <JuiceImage
            src={product.image}
            alt={product.name}
            fit="contain"
            showPlaceholderLabel={false}
            className="w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-2xl shrink-0 border border-stone-200/70"
          />
          <div className="flex-1 min-w-0 pt-0.5">
            <span className="inline-block text-[11px] font-semibold text-[#14532D] bg-[#F0FDF4] border border-emerald-200/70 px-2 py-0.5 rounded-md mb-1">
              {product.category}
            </span>
            <h3
              id="customize-modal-title"
              className="text-base sm:text-lg font-extrabold text-[#18181B] leading-snug line-clamp-2"
            >
              {product.name}
            </h3>
            <p className="text-sm font-extrabold text-[#EA580C] tabular-nums mt-0.5">
              {formatRupiah(product.price)}
            </p>
            <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
              {product.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mt-1 -mr-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable options */}
        <form
          id="customize-form"
          onSubmit={handleSubmit}
          className="px-4 sm:px-5 py-4 overflow-y-auto space-y-5 flex-1"
        >
          {/* Sugar level */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-bold text-[#18181B]">
                <Droplets className="w-4 h-4 text-[#F97316]" />
                Level Gula
              </label>
              <span className="text-[11px] font-semibold text-stone-500">Pilih 1</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SUGAR_OPTIONS.map((opt) => {
                const active = sugarLevel === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSugarLevel(opt)}
                    className={`min-h-[44px] px-2.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer active:scale-[0.98] ${
                      active
                        ? 'bg-[#FFF7ED] border-[#F97316] text-[#C2410C]'
                        : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Ice level */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-bold text-[#18181B]">
                <Snowflake className="w-4 h-4 text-sky-600" />
                Level Es Batu
              </label>
              <span className="text-[11px] font-semibold text-stone-500">Pilih 1</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {ICE_OPTIONS.map((opt) => {
                const active = iceLevel === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setIceLevel(opt)}
                    className={`min-h-[44px] px-2.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer active:scale-[0.98] ${
                      active
                        ? 'bg-[#FFF7ED] border-[#F97316] text-[#C2410C]'
                        : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Optional note */}
          <div>
            <label
              htmlFor="custom-note"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#18181B] mb-2"
            >
              <MessageSquare className="w-4 h-4 text-stone-500" />
              Catatan <span className="font-normal text-stone-500 text-xs">(Opsional)</span>
            </label>
            <input
              id="custom-note"
              type="text"
              maxLength={100}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Pisahkan sedotan, jangan terlalu manis..."
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-100 outline-none text-sm text-[#18181B] placeholder:text-stone-400"
            />
          </div>
        </form>

        {/* Sticky Footer CTA */}
        <div
          className="shrink-0 border-t border-stone-200/80 bg-white px-4 sm:px-5 pt-3 flex items-center gap-2.5"
          style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
        >
          <div className="inline-flex items-center rounded-xl border border-stone-200 bg-[#FAFAF7] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-[44px] h-[44px] rounded-lg bg-white hover:bg-stone-100 text-[#18181B] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
              aria-label="Kurangi jumlah"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-sm tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="w-[44px] h-[44px] rounded-lg bg-white hover:bg-stone-100 text-[#18181B] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
              aria-label="Tambah jumlah"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="submit"
            form="customize-form"
            className="flex-1 min-h-[48px] py-3 px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm flex items-center justify-between gap-2 transition-colors active:scale-[0.98] cursor-pointer"
          >
            <span className="truncate">Tambah</span>
            <span className="tabular-nums shrink-0">{formatRupiah(subtotal)}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
