import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  Clock,
  Phone,
  User,
  Trash2,
} from 'lucide-react'
import { PICKUP_TIME_OPTIONS } from '../data/seedData'
import { formatRupiah, generateSampleTransferProof } from '../utils/format'
import { QrisCard } from './QrisCard'
import { StatusBadge } from './StatusBadge'

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const maxDim = 900
        let { width, height } = img
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => resolve(ev.target.result)
      img.src = ev.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function CheckoutModal({ isOpen, onClose, cart, onCompleteOrder }) {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [pickupTime, setPickupTime] = useState(PICKUP_TIME_OPTIONS[0])
  const [proofUrl, setProofUrl] = useState('')
  const [proofName, setProofName] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [copiedCode, setCopiedCode] = useState(false)

  if (!isOpen) return null

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const totalCups = cart.reduce((sum, item) => sum + item.qty, 0)

  const handleFileSelected = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Mohon unggah file gambar (JPG, PNG, atau WebP).')
      return
    }
    setError('')
    try {
      const dataUrl = await compressImageFile(file)
      setProofUrl(dataUrl)
      setProofName(file.name)
    } catch {
      setError('Gagal membaca file gambar. Silakan coba lagi.')
    }
  }

  const handleUseDemoProof = () => {
    const sampleUrl = generateSampleTransferProof({
      bank: 'QRIS Mobile Banking',
      amount: totalAmount,
      sender: customerName.trim() || 'Pelanggan Roemah Jus',
      refCode: `DEMO-${Date.now().toString().slice(-6)}`,
      timeStr: 'Baru saja • Hari ini',
    })
    setProofUrl(sampleUrl)
    setProofName('bukti-transfer-demo.png')
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!customerName.trim()) {
      setError('Mohon isi nama pemesan terlebih dahulu.')
      return
    }
    if (!customerPhone.trim()) {
      setError('Mohon isi nomor WhatsApp aktif untuk konfirmasi pengambilan.')
      return
    }
    if (!proofUrl) {
      setError('Mohon unggah bukti pembayaran (QRIS / Transfer) sebelum mengirim pesanan.')
      return
    }

    const order = onCompleteOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      pickupTime,
      paymentProofUrl: proofUrl,
    })
    setConfirmedOrder(order)
  }

  const handleCopyOrderCode = () => {
    if (!confirmedOrder) return
    navigator.clipboard?.writeText(confirmedOrder.id)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 1800)
  }

  const handleCloseAll = () => {
    setConfirmedOrder(null)
    setCustomerName('')
    setCustomerPhone('')
    setPickupTime(PICKUP_TIME_OPTIONS[0])
    setProofUrl('')
    setProofName('')
    setError('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-900/55 backdrop-blur-[2px] sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !confirmedOrder) handleCloseAll()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-slide-up-sheet sm:animate-fade-scale bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl shadow-2xl border border-stone-200/80 overflow-hidden max-h-[92dvh] flex flex-col"
      >
        {/* Mobile bottom-sheet handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-stone-300" aria-hidden="true" />
        </div>

        {confirmedOrder ? (
          /* Order Confirmation Card */
          <div
            className="px-4 sm:px-8 pt-3 sm:pt-8 overflow-y-auto space-y-5"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
          >
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#18181B]">
                Pesanan Berhasil Dikirim
              </h3>
              <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                Bukti pembayaranmu sudah masuk ke kasir Roemah Jus. Simpan kode pesanan ini untuk memantau statusnya.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                  Kode Pesanan
                </p>
                <p className="font-mono text-2xl sm:text-3xl font-extrabold text-[#EA580C] tracking-wide mt-1">
                  {confirmedOrder.id}
                </p>
                <div className="mt-2">
                  <StatusBadge status={confirmedOrder.status} size="md" />
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyOrderCode}
                className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
                  copiedCode
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-white hover:bg-orange-100 text-[#EA580C] border border-orange-200'
                }`}
              >
                {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedCode ? 'Kode Tersalin' : 'Salin Kode'}
              </button>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-[#FAFAF7] p-4 space-y-3">
              <div className="flex flex-wrap justify-between gap-2 text-xs text-stone-500 pb-2 border-b border-stone-200/70">
                <span>
                  Pemesan: <strong className="text-[#18181B]">{confirmedOrder.customerName}</strong>
                </span>
                <span>
                  Ambil: <strong className="text-[#18181B]">{confirmedOrder.pickupTime}</strong>
                </span>
              </div>
              <div className="space-y-2">
                {confirmedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <span className="font-bold text-[#18181B]">
                        {item.qty}x {item.name}
                      </span>
                      <p className="text-xs text-stone-500">
                        {item.sugarLevel} • {item.iceLevel}
                      </p>
                    </div>
                    <span className="font-bold text-[#18181B] tabular-nums shrink-0">
                      {formatRupiah(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-stone-200/70">
                <span className="font-bold text-sm text-[#18181B]">Total Dibayar</span>
                <span className="font-extrabold text-lg text-[#14532D] tabular-nums">
                  {formatRupiah(confirmedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const code = confirmedOrder.id
                  handleCloseAll()
                  navigate(`/lacak?kode=${encodeURIComponent(code)}`)
                }}
                className="flex-1 min-h-[48px] py-3 px-5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Lacak Status Pesanan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCloseAll}
                className="min-h-[48px] py-3 px-5 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#18181B] font-bold text-sm transition-colors cursor-pointer"
              >
                Kembali ke Menu
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form with sticky header & footer */
          <>
            <div className="px-4 sm:px-5 pt-2 sm:pt-4 pb-3.5 border-b border-stone-100 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <h2 className="font-extrabold text-base sm:text-lg text-[#18181B] truncate">
                  Checkout Pick-Up
                </h2>
                <p className="text-xs text-stone-500">
                  Isi data dan unggah bukti pembayaran QRIS / Transfer
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseAll}
                className="min-w-[44px] min-h-[44px] -mr-1.5 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Tutup checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="checkout-form"
              onSubmit={handleSubmit}
              className="px-4 sm:px-5 py-4 overflow-y-auto space-y-5 flex-1"
            >
              {/* Customer info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                    Nama Pemesan <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-100 outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                    Nomor WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-100 outline-none text-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Pickup time */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#18181B] mb-2">
                  <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                  Estimasi Jam Pengambilan
                </label>
                <div className="flex flex-wrap gap-2">
                  {PICKUP_TIME_OPTIONS.map((slot) => {
                    const active = pickupTime === slot
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setPickupTime(slot)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'bg-white border-stone-200 text-stone-600 hover:border-[#16A34A]/50'
                        }`}
                      >
                        {slot}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* QRIS & Transfer Instructions */}
              <QrisCard totalAmount={totalAmount} />

              {/* Payment Proof Upload */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-bold text-[#18181B]">
                    Upload Bukti Pembayaran <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleUseDemoProof}
                    className="min-h-[36px] inline-flex items-center gap-1 text-[11px] font-semibold text-[#C2410C] hover:text-orange-800 bg-orange-50 hover:bg-orange-100 px-3 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    Pakai Contoh Bukti (Demo)
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelected(e.target.files?.[0])}
                />

                {!proofUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragging(true)
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDragging(false)
                      handleFileSelected(e.dataTransfer.files?.[0])
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer ${
                      isDragging
                        ? 'border-[#16A34A] bg-[#F0FDF4]'
                        : 'border-stone-200 hover:border-[#16A34A]/70 bg-[#FAFAF7]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-white border border-stone-200 text-[#14532D] flex items-center justify-center mx-auto mb-2.5">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-[#18181B]">
                      Pilih foto bukti transfer / QRIS
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Format JPG, PNG, atau screenshot m-Banking / e-Wallet
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-200 bg-[#F0FDF4] p-4 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={proofUrl}
                      alt="Preview bukti pembayaran"
                      className="w-24 h-32 object-cover rounded-xl border border-white shadow-sm bg-white shrink-0"
                    />
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D]">
                        <ImageIcon className="w-4 h-4" />
                        Bukti siap dikirim
                      </div>
                      <p className="text-xs text-stone-600 truncate mt-1">{proofName}</p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-[#18181B] cursor-pointer"
                        >
                          Ganti Foto
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProofUrl('')
                            setProofName('')
                          }}
                          className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}
            </form>

            {/* Sticky Submit Footer */}
            <div
              className="shrink-0 border-t border-stone-200/80 bg-white px-4 sm:px-5 pt-3 flex items-center justify-between gap-3"
              style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
            >
              <div className="min-w-0">
                <p className="text-[11px] text-stone-500 tabular-nums">
                  Total ({totalCups} cup)
                </p>
                <p className="text-base sm:text-xl font-extrabold text-[#18181B] tabular-nums truncate">
                  {formatRupiah(totalAmount)}
                </p>
              </div>
              <button
                type="submit"
                form="checkout-form"
                className="min-h-[48px] py-3 px-4 sm:px-6 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98] shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Konfirmasi Pesanan</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
