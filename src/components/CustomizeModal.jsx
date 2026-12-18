import { useState } from 'react'
import { X, Minus, Plus, Sparkles, Droplets, Snowflake, MessageSquare } from 'lucide-react'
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
      fallbackGradient: product.fallbackGradient,
      qty,
      sugarLevel,
      iceLevel,
      note: note.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="animate-fade-scale bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top image header */}
        <div className="relative h-44 sm:h-48 shrink-0">
          <JuiceImage
            src={product.image}
            alt={product.name}
            fallbackGradient={product.fallbackGradient}
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#18181B] flex items-center justify-center shadow-md transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3.5 left-4 right-4 text-white">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F97316] text-white mb-1.5">
              {product.category === 'Best Seller' && <Sparkles className="w-3 h-3" />}
              {product.category}
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold leading-tight">{product.name}</h3>
            <p className="text-xs text-white/85 line-clamp-2 mt-0.5">{product.description}</p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Sugar level */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="inline-flex items-center gap-1.5 text-sm font-bold text-[#18181B]">
                <Droplets className="w-4 h-4 text-[#F97316]" />
                Level Gula
              </label>
              <span className="text-[11px] font-semibold text-[#16A34A] bg-[#F0FDF4] px-2 py-0.5 rounded-full">
                Wajib pilih 1
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SUGAR_OPTIONS.map((opt) => {
                const active = sugarLevel === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSugarLevel(opt)}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FFF7ED] border-[#F97316] text-[#EA580C] shadow-xs'
                        : 'bg-white border-slate-200 text-[#64748B] hover:border-slate-300'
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
            <div className="flex items-center justify-between mb-2.5">
              <label className="inline-flex items-center gap-1.5 text-sm font-bold text-[#18181B]">
                <Snowflake className="w-4 h-4 text-sky-500" />
                Level Es Batu
              </label>
              <span className="text-[11px] font-semibold text-[#16A34A] bg-[#F0FDF4] px-2 py-0.5 rounded-full">
                Wajib pilih 1
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {ICE_OPTIONS.map((opt) => {
                const active = iceLevel === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setIceLevel(opt)}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FFF7ED] border-[#F97316] text-[#EA580C] shadow-xs'
                        : 'bg-white border-slate-200 text-[#64748B] hover:border-slate-300'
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
              <MessageSquare className="w-4 h-4 text-[#64748B]" />
              Catatan Tambahan <span className="font-normal text-[#64748B] text-xs">(Opsional)</span>
            </label>
            <input
              id="custom-note"
              type="text"
              maxLength={100}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Pisahkan sedotan, ekstra susu cokelat..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none text-sm text-[#18181B] placeholder:text-slate-400"
            />
          </div>

          {/* Quantity & Add CTA */}
          <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-lg bg-white hover:bg-orange-50 text-[#18181B] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
                aria-label="Kurangi jumlah"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-bold text-sm tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-9 h-9 rounded-lg bg-white hover:bg-orange-50 text-[#18181B] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
                aria-label="Tambah jumlah"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-md shadow-orange-500/20 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span>Tambah ke Keranjang</span>
              <span className="tabular-nums">{formatRupiah(subtotal)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
