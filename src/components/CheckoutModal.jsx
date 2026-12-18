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
  Sparkles,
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
      sender: customerName.trim() || 'Pelanggan Roemah Juss',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !confirmedOrder) handleCloseAll()
      }}
    >
      <div className="animate-fade-scale bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[94vh] flex flex-col">
        {confirmedOrder ? (
          /* Order Confirmation Card */
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-extrabold text-[#18181B]">Pesanan Berhasil Dikirim!</h3>
              <p className="text-sm text-[#64748B] max-w-md mx-auto">
                Bukti pembayaranmu telah diteruskan ke kasir Roemah Juss. Simpan kode pesanan di bawah ini untuk memantau status pembuatan jus.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Kode Pesanan Anda</p>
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
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
                  copiedCode
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-white hover:bg-orange-100 text-[#EA580C] border border-orange-200'
                }`}
              >
                {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedCode ? 'Kode Tersalin' : 'Salin Kode'}
              </button>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-[#FFFBF7] p-4 space-y-3">
              <div className="flex flex-wrap justify-between gap-2 text-xs text-[#64748B] pb-2 border-b border-slate-200/70">
                <span>Pemesan: <strong className="text-[#18181B]">{confirmedOrder.customerName}</strong></span>
                <span>Estimasi Ambil: <strong className="text-[#18181B]">{confirmedOrder.pickupTime}</strong></span>
              </div>
              <div className="space-y-2">
                {confirmedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <div>
                      <span className="font-bold text-[#18181B]">{item.qty}x {item.name}</span>
                      <p className="text-xs text-[#64748B]">{item.sugarLevel} • {item.iceLevel}</p>
                    </div>
                    <span className="font-bold text-[#18181B] tabular-nums">
                      {formatRupiah(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200/70">
                <span className="font-bold text-sm text-[#18181B]">Total Dibayar</span>
                <span className="font-extrabold text-lg text-[#16A34A] tabular-nums">
                  {formatRupiah(confirmedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  const code = confirmedOrder.id
                  handleCloseAll()
                  navigate(`/lacak?kode=${encodeURIComponent(code)}`)
                }}
                className="flex-1 py-3.5 px-5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-md shadow-orange-500/20 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Lacak Status Pesanan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCloseAll}
                className="py-3.5 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18181B] font-bold text-sm transition-colors cursor-pointer"
              >
                Kembali ke Menu
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <>
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-lg text-[#18181B]">Checkout Self-Order Pick-Up</h2>
                <p className="text-xs text-[#64748B]">Lengkapi data & unggah bukti pembayaran agar langsung diproses</p>
              </div>
              <button
                type="button"
                onClick={handleCloseAll}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Tutup checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5">
              {/* Customer info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                    Nama Pemesan <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                    Nomor WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none text-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Pickup time */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#18181B] mb-2">
                  <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                  Estimasi Jam Pengambilan (Pick-Up)
                </label>
                <div className="flex flex-wrap gap-2">
                  {PICKUP_TIME_OPTIONS.map((slot) => {
                    const active = pickupTime === slot
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setPickupTime(slot)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#F97316] text-white border-[#F97316] shadow-xs'
                            : 'bg-white border-slate-200 text-[#64748B] hover:border-orange-300'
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
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#EA580C] hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Pakai Contoh Bukti Transfer (Demo)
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
                    className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                      isDragging
                        ? 'border-[#F97316] bg-[#FFF7ED]'
                        : 'border-slate-200 hover:border-[#F97316]/70 bg-slate-50/70'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-slate-100 text-[#F97316] flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-[#18181B]">
                      Klik untuk pilih foto atau seret bukti transfer ke sini
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      Format JPG, PNG, atau Screenshot m-Banking / e-Wallet
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-200 bg-[#F0FDF4] p-4 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={proofUrl}
                      alt="Preview bukti pembayaran"
                      className="w-28 h-36 object-cover rounded-xl border border-white shadow-sm bg-white shrink-0"
                    />
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
                        <ImageIcon className="w-4 h-4" />
                        Bukti Pembayaran Siap Dikirim
                      </div>
                      <p className="text-xs text-[#64748B] truncate mt-1">{proofName}</p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#18181B] cursor-pointer"
                        >
                          Ganti Foto
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProofUrl('')
                            setProofName('')
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-600 cursor-pointer"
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

              {/* Submit footer */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#64748B]">Total Pembayaran ({cart.reduce((s, i) => s + i.qty, 0)} cup)</p>
                  <p className="text-xl font-extrabold text-[#18181B] tabular-nums">
                    {formatRupiah(totalAmount)}
                  </p>
                </div>
                <button
                  type="submit"
                  className="py-3.5 px-6 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Konfirmasi & Kirim Pesanan</span>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
