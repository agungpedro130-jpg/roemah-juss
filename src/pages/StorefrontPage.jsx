import { useEffect, useMemo, useState } from 'react'
import { Search, Clock, Plus, ArrowRight, SlidersHorizontal, MapPin, X } from 'lucide-react'
import { CATEGORIES } from '../data/seedData'
import { store, useStore } from '../services/store'
import { formatRupiah } from '../utils/format'
import { OUTLET_INFO, getOutletStatusWIB } from '../utils/outletInfo'
import { CustomerNavbar } from '../components/CustomerNavbar'
import { JuiceImage } from '../components/JuiceImage'
import { CustomizeModal } from '../components/CustomizeModal'
import { CartDrawer } from '../components/CartDrawer'
import OutletLocationSection from '../components/OutletLocationSection'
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
  const [outletStatus, setOutletStatus] = useState(() => getOutletStatusWIB())

  useEffect(() => {
    const timer = setInterval(() => {
      setOutletStatus(getOutletStatusWIB())
    }, 60_000)
    return () => clearInterval(timer)
  }, [])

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
      title: `Pesanan ${newOrder.id} diterima`,
      description: 'Menunggu verifikasi pembayaran oleh kasir.',
      type: 'success',
    })
    return newOrder
  }

  const scrollToLocation = (e) => {
    e.preventDefault()
    document.getElementById('lokasi-outlet')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] overflow-x-clip">
      <CustomerNavbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      {/* Ringkas Hero Section — fokus pada status buka real-time & alur pesan mandiri */}
      <section className="border-b border-stone-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    outletStatus.isOpen
                      ? 'bg-[#F0FDF4] text-[#14532D] ring-1 ring-inset ring-emerald-200'
                      : 'bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-200'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      outletStatus.isOpen ? 'bg-[#16A34A]' : 'bg-stone-400'
                    }`}
                  />
                  {outletStatus.label} • {outletStatus.scheduleText}
                </span>
                <span className="text-xs font-medium text-stone-500 tabular-nums">
                  {OUTLET_INFO.priceRange}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#18181B] leading-[1.2]">
                Jus buah segar <span className="text-[#14532D]">{OUTLET_INFO.name}</span>
              </h1>

              <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">
                Pesan dulu dari HP, atur takaran gula dan es sesuai selera, lalu ambil langsung di outlet{' '}
                <a
                  href="#lokasi-outlet"
                  onClick={scrollToLocation}
                  className="inline-flex items-center gap-1 font-semibold text-stone-800 underline decoration-stone-300 underline-offset-4 hover:text-[#14532D] hover:decoration-[#16A34A] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                  {OUTLET_INFO.branch}, Bandar Lampung
                </a>
                .
              </p>
            </div>

            {/* Alur Pesan Mandiri 3 Langkah */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:w-[400px] shrink-0">
              <div className="rounded-xl border border-stone-200/80 bg-[#FAFAF7] px-2.5 py-3 sm:p-3.5">
                <span className="text-[11px] font-bold text-[#F97316] tabular-nums">01</span>
                <p className="mt-1 text-xs font-bold text-[#18181B]">Pilih Menu</p>
                <p className="text-[11px] text-stone-500 leading-tight mt-0.5">Atur gula &amp; es</p>
              </div>
              <div className="rounded-xl border border-stone-200/80 bg-[#FAFAF7] px-2.5 py-3 sm:p-3.5">
                <span className="text-[11px] font-bold text-[#F97316] tabular-nums">02</span>
                <p className="mt-1 text-xs font-bold text-[#18181B]">Bayar QRIS</p>
                <p className="text-[11px] text-stone-500 leading-tight mt-0.5">Upload bukti</p>
              </div>
              <div className="rounded-xl border border-stone-200/80 bg-[#FAFAF7] px-2.5 py-3 sm:p-3.5">
                <span className="text-[11px] font-bold text-[#16A34A] tabular-nums">03</span>
                <p className="mt-1 text-xs font-bold text-[#18181B]">Ambil Cepat</p>
                <p className="text-[11px] text-stone-500 leading-tight mt-0.5">Siap di kasir</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-6 sm:pb-10">
        {/* Sticky Search & Category Filter Pills */}
        <div className="sticky top-16 z-20 -mx-4 px-4 sm:mx-0 sm:px-0 bg-[#FAFAF7]/95 backdrop-blur-sm border-b border-stone-200/60 sm:border-b-0 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 mb-4 sm:mb-6">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari jus mangga, sunkis, buah naga..."
              className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-white border border-stone-200 focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-100 outline-none text-sm text-[#18181B] placeholder:text-stone-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-0 top-0 h-[44px] w-[44px] flex items-center justify-center text-stone-400 hover:text-stone-700 cursor-pointer"
                aria-label="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            className="no-scrollbar flex items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5 min-w-0 snap-x"
            role="tablist"
            aria-label="Filter kategori menu"
          >
            {filterTabs.map((tab) => {
              const active = selectedCategory === tab
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(tab)}
                  className={`shrink-0 snap-start min-h-[44px] inline-flex items-center px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer active:scale-[0.98] ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'bg-white text-stone-600 border border-stone-200 hover:border-[#16A34A]/50 hover:text-[#14532D]'
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>
        </div>

        {/* Ringkasan jumlah menu */}
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <h2 className="text-sm sm:text-base font-bold text-[#18181B]">
            {selectedCategory === 'Semua' ? 'Daftar Menu' : selectedCategory}
            <span className="ml-1.5 text-xs font-medium text-stone-500 tabular-nums">
              ({filteredProducts.length})
            </span>
          </h2>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer"
            >
              Reset cari
            </button>
          )}
        </div>

        {/* Product Grid — 2 kolom proporsional di HP (360px–430px) */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-stone-200/80 p-10 sm:p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center mx-auto mb-3">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#18181B]">Menu tidak ditemukan</h3>
            <p className="text-sm text-stone-500 mt-1 max-w-sm mx-auto">
              Coba kata kunci lain atau pilih kategori “Semua” untuk melihat seluruh pilihan menu.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('Semua')
              }}
              className="mt-4 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Lihat Semua Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((product) => {
              const isBestSeller = product.category === 'Best Seller'
              const isSoldOut = !product.isAvailable

              return (
                <article
                  key={product.id}
                  onClick={() => {
                    if (!isSoldOut) setActiveProduct(product)
                  }}
                  className={`group bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col transition-all duration-200 ${
                    isSoldOut
                      ? 'opacity-70 grayscale-[45%] cursor-not-allowed'
                      : 'active:scale-[0.98] sm:active:scale-100 sm:hover:-translate-y-0.5 sm:hover:shadow-md sm:hover:border-stone-300 cursor-pointer'
                  }`}
                >
                  {/* 1:1 Square Partner Photo Frame — tanpa badge yang menutupi teks foto */}
                  <div className="relative aspect-square w-full overflow-hidden border-b border-stone-100">
                    <JuiceImage
                      src={product.image}
                      alt={product.name}
                      fit="contain"
                      showPlaceholderLabel={true}
                      className="w-full h-full"
                      imgClassName={isSoldOut ? '' : 'sm:group-hover:scale-[1.03]'}
                    />
                  </div>

                  {/* Card Details */}
                  <div className="p-3 sm:p-4 flex-1 flex flex-col min-w-0">
                    <div className="mb-1.5 flex items-center gap-1.5">
                      {isSoldOut ? (
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-stone-200 text-stone-700">
                          Habis
                        </span>
                      ) : isBestSeller ? (
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-50 text-[#C2410C] border border-orange-200/70">
                          Terlaris
                        </span>
                      ) : (
                        <span className="inline-block text-[10px] sm:text-[11px] font-semibold text-[#14532D]/80 truncate">
                          {product.category}
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-[13px] sm:text-[15px] text-[#18181B] leading-snug line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="hidden sm:block text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <span className="font-extrabold text-sm sm:text-[15px] text-[#18181B] tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (!isSoldOut) setActiveProduct(product)
                        }}
                        className={`w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1 px-3 rounded-xl text-xs font-bold transition-colors ${
                          isSoldOut
                            ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                            : 'bg-[#F97316] text-white hover:bg-[#EA580C] active:scale-[0.98] cursor-pointer'
                        }`}
                      >
                        <Plus className="w-4 h-4 shrink-0" />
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

      {/* Lokasi Outlet & Google Maps */}
      <OutletLocationSection />

      {/* Mobile Floating Cart Bar */}
      {cartCount > 0 && (
        <div
          className="md:hidden fixed bottom-0 inset-x-0 z-30 px-3 pt-2 pointer-events-none"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="pointer-events-auto w-full min-h-[56px] rounded-2xl bg-[#18181B] text-white px-4 py-3 shadow-lg shadow-stone-900/25 flex items-center justify-between gap-3 active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="min-w-[36px] h-9 px-2 rounded-xl bg-[#F97316] text-white flex items-center justify-center font-extrabold text-sm tabular-nums shrink-0">
                {cartCount}
              </div>
              <div className="text-left min-w-0">
                <p className="text-[11px] text-stone-300 leading-tight">
                  {cartCount} cup di keranjang
                </p>
                <p className="text-sm font-extrabold tabular-nums leading-tight mt-0.5 truncate">
                  {formatRupiah(cartSubtotal)}
                </p>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-orange-300">
              Keranjang
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Footer — padding bawah cukup agar tidak tertutup floating cart bar di HP */}
      <footer
        className={`border-t border-stone-200/80 bg-white pt-8 px-4 sm:px-6 lg:px-8 ${
          cartCount > 0 ? 'pb-28 md:pb-8' : 'pb-10 md:pb-8'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <p className="font-extrabold text-sm text-[#18181B]">
              Roemah <span className="text-[#14532D]">Jus</span> — {OUTLET_INFO.fullAddress}
            </p>
            <p className="text-xs text-stone-500 mt-1 flex items-center justify-center md:justify-start gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
              <span>Buka Setiap Hari {outletStatus.scheduleText} • Self-Order &amp; Pick-Up</span>
            </p>
          </div>
          <p className="text-xs text-stone-500 max-w-md leading-relaxed">
            Dikembangkan oleh <strong className="text-[#18181B]">Kelompok Sanak Luangan</strong> — Agung Pedro Zeboa, M Zidan Fadilah, Erik Prasetiyo.
          </p>
        </div>
      </footer>

      {/* Modals & Drawer */}
      <CustomizeModal
        key={activeProduct?.id || 'closed'}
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
