import { useMemo, useState } from 'react'
import {
  Search,
  Minus,
  Plus,
  Trash2,
  Banknote,
  CheckCircle2,
  AlertTriangle,
  ShoppingCart,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { CATEGORIES } from '../data/seedData'
import { store, useStore } from '../services/store'
import { formatRupiah } from '../utils/format'
import { JuiceImage } from './JuiceImage'
import { ReceiptModal } from './ReceiptModal'
import { useToast } from './ToastProvider'

const QUICK_CASH_VALUES = [15000, 20000, 50000, 100000]

export function PosTerminal({ staffName }) {
  const { products } = useStore()
  const { showToast } = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [posItems, setPosItems] = useState([])
  const [customerName, setCustomerName] = useState('')
  const [cashInput, setCashInput] = useState('')
  const [receiptOrder, setReceiptOrder] = useState(null)

  const filterTabs = ['Semua', ...CATEGORIES]

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'Semua' || p.category === selectedCategory
      const matchesSearch = !q || p.name.toLowerCase().includes(q)
      return matchesCat && matchesSearch
    })
  }, [products, searchQuery, selectedCategory])

  const totalAmount = posItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  const totalCups = posItems.reduce((sum, item) => sum + item.qty, 0)
  const cashReceived = Number(String(cashInput).replace(/[^0-9]/g, '')) || 0
  const changeAmount = cashReceived - totalAmount
  const hasEnteredCash = cashInput !== '' && cashReceived > 0
  const isCashSufficient = totalAmount > 0 && cashReceived >= totalAmount

  const handleAddProduct = (product) => {
    if (!product.isAvailable) return
    setPosItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id)
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, qty: i.qty + 1 } : i
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          qty: 1,
          sugarLevel: 'Normal',
          iceLevel: 'Normal',
          note: '',
        },
      ]
    })
  }

  const handleQtyChange = (productId, delta) => {
    setPosItems((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    )
  }

  const handleRemoveItem = (productId) => {
    setPosItems((prev) => prev.filter((i) => i.productId !== productId))
  }

  const handleResetPos = () => {
    setPosItems([])
    setCashInput('')
    setCustomerName('')
  }

  const handleProcessTransaction = () => {
    if (posItems.length === 0) {
      showToast({ title: 'Belum ada menu dipilih', type: 'warning' })
      return
    }
    if (cashReceived < totalAmount) {
      showToast({
        title: 'Uang tunai kurang',
        description: `Kekurangan ${formatRupiah(totalAmount - cashReceived)}`,
        type: 'error',
      })
      return
    }

    const savedOrder = store.createOrder({
      channel: 'OFFLINE',
      customerName: customerName.trim() || 'Pelanggan Toko',
      customerPhone: '',
      pickupTime: 'Langsung di Toko',
      items: posItems,
      paymentMethod: 'TUNAI',
      paymentProofUrl: null,
      cashReceived,
      changeAmount,
      status: 'Selesai',
      handledBy: staffName || 'Kasir',
    })

    showToast({
      title: `Transaksi ${savedOrder.id} Selesai!`,
      description: `Kembalian: ${formatRupiah(changeAmount)}`,
      type: 'success',
    })

    setReceiptOrder(savedOrder)
    handleResetPos()
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* LEFT PANEL (65% -> 8/12 cols): Product Selector Grid */}
      <section className="xl:col-span-8 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 space-y-3.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari cepat varian jus (mis. Alpukat, Mangga, Jeruk)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none text-sm"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {filterTabs.map((tab) => {
              const active = selectedCategory === tab
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedCategory(tab)}
                  className={`shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F97316] text-white shadow-xs'
                      : 'bg-slate-100 text-[#64748B] hover:bg-orange-50 hover:text-[#EA580C]'
                  }`}
                >
                  {tab === 'Best Seller' && <Sparkles className="w-3 h-3" />}
                  {tab}
                </button>
              )
            })}
          </div>
        </div>

        {/* Visual Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5">
          {filteredProducts.map((product) => {
            const inCart = posItems.find((i) => i.productId === product.id)
            const disabled = !product.isAvailable

            return (
              <button
                key={product.id}
                type="button"
                disabled={disabled}
                onClick={() => handleAddProduct(product)}
                className={`group text-left bg-white rounded-2xl border overflow-hidden transition-all flex flex-col ${
                  disabled
                    ? 'opacity-50 grayscale cursor-not-allowed border-slate-100'
                    : inCart
                    ? 'border-[#F97316] ring-2 ring-orange-100 shadow-sm cursor-pointer'
                    : 'border-slate-100 hover:border-orange-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <JuiceImage
                    src={product.image}
                    alt={product.name}
                    fallbackGradient={product.fallbackGradient}
                    className="w-full h-full"
                    imgClassName={disabled ? '' : 'group-hover:scale-105'}
                  />
                  {disabled && (
                    <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                      <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-extrabold">
                        Stok Habis
                      </span>
                    </div>
                  )}
                  {inCart && (
                    <span className="absolute top-2 right-2 min-w-[26px] h-6 px-2 rounded-full bg-[#F97316] text-white text-xs font-extrabold flex items-center justify-center shadow-md tabular-nums">
                      {inCart.qty}x
                    </span>
                  )}
                </div>

                <div className="p-3 flex-1 flex flex-col">
                  <h3 className="font-bold text-xs sm:text-sm text-[#18181B] leading-snug line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="mt-auto pt-2 font-extrabold text-sm text-[#F97316] tabular-nums">
                    {formatRupiah(product.price)}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* RIGHT PANEL (35% -> 4/12 cols): POS Cart & Instant Cash Calculator */}
      <aside className="xl:col-span-4 xl:sticky xl:top-20 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#F97316]" />
            <h2 className="font-extrabold text-sm text-[#18181B]">
              Pesanan Kasir ({totalCups} cup)
            </h2>
          </div>
          {posItems.length > 0 && (
            <button
              type="button"
              onClick={handleResetPos}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Bersihkan
            </button>
          )}
        </div>

        {/* Optional Customer Name */}
        <div className="px-4 pt-3">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama pelanggan (default: Pelanggan Toko)"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-xs"
          />
        </div>

        {/* Items list */}
        <div className="p-4 max-h-64 overflow-y-auto space-y-2.5">
          {posItems.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-semibold">Klik kartu jus di kiri untuk menambahkan</p>
            </div>
          ) : (
            posItems.map((item) => (
              <div
                key={item.productId}
                className="rounded-xl bg-[#FFFBF7] border border-slate-100 p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-xs text-[#18181B] truncate">{item.name}</p>
                  <p className="text-[11px] text-[#64748B] tabular-nums">
                    {formatRupiah(item.price)} × {item.qty} ={' '}
                    <strong className="text-[#18181B]">{formatRupiah(item.price * item.qty)}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(item.productId, -1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-orange-50 flex items-center justify-center cursor-pointer"
                    aria-label="Kurangi"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-extrabold tabular-nums">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQtyChange(item.productId, 1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-orange-50 flex items-center justify-center cursor-pointer"
                    aria-label="Tambah"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.productId)}
                    className="w-7 h-7 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    aria-label="Hapus item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Total & Smart Cash Calculator */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-4">
          <div className="rounded-xl bg-[#18181B] text-white p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Total Tagihan
              </p>
              <p className="text-xs text-slate-300 mt-0.5">{totalCups} cup jus segar</p>
            </div>
            <p className="font-mono text-2xl font-extrabold text-[#F97316] tabular-nums">
              {formatRupiah(totalAmount)}
            </p>
          </div>

          {/* Cash input */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#18181B]">
              <Banknote className="w-4 h-4 text-[#16A34A]" />
              Uang Tunai Diterima (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={cashInput}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^0-9]/g, '')
                setCashInput(digits)
              }}
              placeholder="Masukkan nominal tunai..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-100 outline-none font-mono font-bold text-base tabular-nums"
            />

            {/* Quick denomination buttons */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                disabled={totalAmount === 0}
                onClick={() => setCashInput(String(totalAmount))}
                className="py-1.5 px-2 rounded-lg text-[11px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-orange-200 hover:bg-orange-100 disabled:opacity-40 transition-colors cursor-pointer"
              >
                Uang Pas
              </button>
              {QUICK_CASH_VALUES.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCashInput(String(val))}
                  className="py-1.5 px-2 rounded-lg text-[11px] font-bold bg-white text-[#18181B] border border-slate-200 hover:border-[#F97316] hover:text-[#EA580C] transition-colors tabular-nums cursor-pointer"
                >
                  {formatRupiah(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Instant Change Box */}
          <div
            className={`rounded-xl p-3.5 border transition-colors ${
              totalAmount === 0
                ? 'bg-white border-slate-200 text-[#64748B]'
                : isCashSufficient
                ? 'bg-[#F0FDF4] border-emerald-300 text-[#15803D]'
                : hasEnteredCash
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-white border-slate-200 text-[#64748B]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold flex items-center gap-1.5">
                {totalAmount > 0 && hasEnteredCash && !isCashSufficient ? (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    Uang Kurang
                  </>
                ) : (
                  'Kembalian Otomatis'
                )}
              </span>
              <span className="font-mono text-lg font-extrabold tabular-nums">
                {totalAmount === 0
                  ? 'Rp 0'
                  : isCashSufficient
                  ? formatRupiah(changeAmount)
                  : hasEnteredCash
                  ? formatRupiah(Math.abs(changeAmount))
                  : 'Rp 0'}
              </span>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="button"
            disabled={!isCashSufficient}
            onClick={handleProcessTransaction}
            className="w-full py-3.5 px-4 rounded-xl bg-[#16A34A] hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-md shadow-emerald-600/20 disabled:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Proses & Simpan Transaksi</span>
          </button>
        </div>
      </aside>

      {/* Digital Receipt Modal */}
      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  )
}
