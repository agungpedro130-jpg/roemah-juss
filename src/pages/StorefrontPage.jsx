import { useMemo, useState } from 'react'
import {
  Search,
  Sparkles,
  Clock,
  ShoppingBag,
  Plus,
  CheckCircle2,
  Upload,
  CupSoda,
  Leaf,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react'
import { CATEGORIES } from '../data/seedData'
import { store, useStore } from '../services/store'
import { formatRupiah } from '../utils/format'
import { CustomerNavbar } from '../components/CustomerNavbar'
import { JuiceImage } from '../components/JuiceImage'
import { CustomizeModal } from '../components/CustomizeModal'
import { CartDrawer } from '../components/CartDrawer'
import { CheckoutModal } from '../components/CheckoutModal'
import { useToast } from '../components/ToastProvider'

export function StorefrontPage() {
  const { products, cart } = useStore()
  const { showToast } = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [activeProduct, setActiveProduct] = useState(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)

  const filterTabs = ['Semua', ...CATEGORIES]

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'Semua' || p.category === selectedCategory
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      return matchesCat && matchesSearch
    })
  }, [products, searchQuery, selectedCategory])

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  const handleAddToCart = (customizedItem) => {
    const cartKey = `${customizedItem.productId}__${customizedItem.sugarLevel}__${customizedItem.iceLevel}__${customizedItem.note}`
    const existingIdx = cart.findIndex((i) => i.cartKey === cartKey)
    let nextCart
    if (existingIdx >= 0) {
      nextCart = cart.map((item, idx) =>
        idx === existingIdx ? { ...item, qty: item.qty + customizedItem.qty } : item
      )
    } else {
      nextCart = [...cart, { ...customizedItem, cartKey }]
    }
    store.saveCart(nextCart)
    setActiveProduct(null)
    showToast({
      title: `${customizedItem.name} masuk keranjang`,
      description: `${customizedItem.qty} cup • ${customizedItem.sugarLevel}, ${customizedItem.iceLevel}`,
      type: 'success',
    })
  }

  const handleUpdateQty = (cartKey, nextQty) => {
    if (nextQty <= 0) {
      store.saveCart(cart.filter((i) => i.cartKey !== cartKey))
      return
    }
    store.saveCart(cart.map((i) => (i.cartKey === cartKey ? { ...i, qty: nextQty } : i)))
  }

  const handleRemoveItem = (cartKey) => {
    store.saveCart(cart.filter((i) => i.cartKey !== cartKey))
    showToast({ title: 'Item dihapus dari keranjang', type: 'info' })
  }

  const handleCompleteOrder = ({ customerName, customerPhone, pickupTime, paymentProofUrl }) => {
    const orderItems = cart.map(({ productId, name, price, qty, sugarLevel, iceLevel, note }) => ({
      productId,
      name,
      price,
      qty,
      sugarLevel,
      iceLevel,
      note,
    }))

    const newOrder = store.createOrder({
      channel: 'ONLINE',
      customerName,
      customerPhone,
      pickupTime,
      items: orderItems,
      paymentMethod: 'TRANSFER_QRIS',
      paymentProofUrl,
      status: 'Menunggu Pembayaran',
      handledBy: 'Self-Order',
    })

    store.clearCart()
    showToast({
      title: `Pesanan ${newOrder.id} diterima!`,
      description: 'Menunggu verifikasi pembayaran oleh kasir.',
      type: 'success',
    })
    return newOrder
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF7]">
      <CustomerNavbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      {/* Compact Artisanal Hero Banner */}
      <section className="relative overflow-hidden border-b border-orange-100/80 bg-gradient-to-br from-[#FFF7ED] via-[#FFFBF7] to-[#F0FDF4]">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-orange-200/35 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-200/30 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDF4] border border-emerald-200 text-[#15803D] text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
                  Buka Hari Ini • 09.00 - 21.00 WIB
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-orange-200/80 text-[#EA580C] text-xs font-bold">
                  <Leaf className="w-3.5 h-3.5" />
                  100% Buah Segar Pilihan
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#18181B] leading-[1.18]">
                Segar Alami Setiap Hari,{' '}
                <span className="text-[#F97316]">Pesan Online Ambil Tanpa Antre.</span>
              </h1>

              <p className="text-sm sm:text-base text-[#64748B] max-w-xl leading-relaxed">
                Nikmati jus buah murni racikan artisanal yang dibuat langsung saat dipesan. Atur takaran gula & es batu, bayar via QRIS, lalu tinggal ambil saat sampai di toko.
              </p>
            </div>

            {/* 3-Step Quick Flow Card */}
            <div className="lg:col-span-5">
              <div className="bg-white/90 backdrop-blur-xs rounded-2xl border border-orange-100 shadow-sm p-4 sm:p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3.5">
                  Alur Pesan Mandiri (Self-Order Pick-Up)
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-[#FFF7ED] p-3 text-center">
                    <div className="w-8 h-8 rounded-lg bg-[#F97316] text-white flex items-center justify-center mx-auto mb-2">
                      <CupSoda className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-bold text-[#18181B]">1. Pilih Menu</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">Atur gula & es</p>
                  </div>
                  <div className="rounded-xl bg-[#FFF7ED] p-3 text-center">
                    <div className="w-8 h-8 rounded-lg bg-[#F97316] text-white flex items-center justify-center mx-auto mb-2">
                      <Upload className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-bold text-[#18181B]">2. Upload Bukti</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">QRIS / Transfer</p>
                  </div>
                  <div className="rounded-xl bg-[#F0FDF4] p-3 text-center">
                    <div className="w-8 h-8 rounded-lg bg-[#16A34A] text-white flex items-center justify-center mx-auto mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-bold text-[#18181B]">3. Langsung Ambil</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">Siap tanpa antre</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 pb-28 md:pb-12">
        {/* Search & Pill Category Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari jus alpukat, mangga, detox..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none text-sm text-[#18181B] shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {filterTabs.map((tab) => {
              const active = selectedCategory === tab
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedCategory(tab)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F97316] text-white shadow-sm shadow-orange-500/25'
                      : 'bg-white text-[#64748B] border border-slate-200/80 hover:border-orange-300 hover:text-[#EA580C]'
                  }`}
                >
                  {tab === 'Best Seller' && <Sparkles className="w-3.5 h-3.5" />}
                  {tab}
                </button>
              )
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-100 p-12 text-center shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 text-[#F97316] flex items-center justify-center mx-auto mb-3">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-[#18181B]">Varian jus tidak ditemukan</h3>
            <p className="text-sm text-[#64748B] mt-1">
              Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo; untuk melihat seluruh menu segar kami.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('Semua')
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#FFF7ED] text-[#EA580C] font-semibold text-sm hover:bg-orange-100 transition-colors cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((product) => {
              const isBestSeller = product.category === 'Best Seller'
              const isSoldOut = !product.isAvailable

              return (
                <article
                  key={product.id}
                  onClick={() => {
                    if (!isSoldOut) setActiveProduct(product)
                  }}
                  className={`group bg-white rounded-2xl border border-[#F1F5F9] shadow-xs overflow-hidden flex flex-col transition-all duration-200 ${
                    isSoldOut
                      ? 'opacity-70 grayscale-[35%] cursor-not-allowed'
                      : 'hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-950/5 hover:border-orange-200/80 cursor-pointer'
                  }`}
                >
                  {/* 4:3 Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <JuiceImage
                      src={product.image}
                      alt={product.name}
                      fallbackGradient={product.fallbackGradient}
                      className="w-full h-full"
                      imgClassName={isSoldOut ? '' : 'group-hover:scale-105'}
                    />

                    {/* Top badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      {isSoldOut ? (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-900/85 text-white backdrop-blur-xs">
                          Habis
                        </span>
                      ) : isBestSeller ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F97316] text-white shadow-sm">
                          <Sparkles className="w-3 h-3" />
                          Terlaris
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-[#18181B] backdrop-blur-xs shadow-2xs">
                          {product.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col">
                    <h3 className="font-bold text-sm sm:text-base text-[#18181B] leading-snug line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#64748B] line-clamp-1 mt-1">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-3.5 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm sm:text-base text-[#18181B] tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (!isSoldOut) setActiveProduct(product)
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          isSoldOut
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-[#FFF7ED] text-[#EA580C] group-hover:bg-[#F97316] group-hover:text-white cursor-pointer'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Cart Bar */}
      {cartCount > 0 && (
        <div className="md:hidden fixed bottom-4 inset-x-4 z-30">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full rounded-2xl bg-[#18181B] text-white px-4 py-3.5 shadow-xl shadow-slate-900/25 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F97316] text-white flex items-center justify-center font-extrabold text-sm tabular-nums">
                {cartCount}
              </div>
              <div className="text-left">
                <p className="text-[11px] text-slate-300">Keranjang Anda</p>
                <p className="text-sm font-extrabold tabular-nums">{formatRupiah(cartSubtotal)}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F97316]">
              Lihat Keranjang
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-orange-100/80 bg-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <p className="font-extrabold text-sm text-[#18181B]">
              Roemah <span className="text-[#F97316]">Juss</span> — Modern Artisanal Fresh Juice Bar
            </p>
            <p className="text-xs text-[#64748B] mt-1 flex items-center justify-center md:justify-start gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#16A34A]" />
              Buka Setiap Hari 09.00 – 21.00 WIB • Self-Order & Pick-Up Tanpa Antre
            </p>
          </div>
          <p className="text-xs text-[#64748B] max-w-md leading-relaxed">
            Dikembangkan oleh <strong className="text-[#18181B]">Kelompok Sanak Luangan</strong> — Agung Pedro Zeboa, M Zidan Fadilah, Erik Prasetiyo.
          </p>
        </div>
      </footer>

      {/* Modals & Drawer */}
      <CustomizeModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAdd={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setIsCartOpen(false)
          setIsCheckoutOpen(true)
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        onCompleteOrder={handleCompleteOrder}
      />
    </div>
  )
}
