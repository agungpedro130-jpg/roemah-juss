export function formatRupiah(amount) {
  const num = Number(amount) || 0
  const isNegative = num < 0
  const formatted = Math.abs(Math.round(num))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${isNegative ? '-' : ''}Rp ${formatted}`
}

export function formatDateTime(isoString) {
  if (!isoString) return '-'
  const date = new Date(isoString)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date) + ' WIB'
}

export function formatShortDate(isoString) {
  if (!isoString) return '-'
  const date = new Date(isoString)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function formatFullDate(isoString) {
  if (!isoString) return '-'
  const date = new Date(isoString)
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function toLocalDateKey(dateInput) {
  const d = new Date(dateInput)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function exportOrdersToCSV(orders, filename = 'laporan-penjualan-roemah-juss.csv') {
  const headers = [
    'Kode Pesanan',
    'Tanggal & Waktu',
    'Channel',
    'Nama Pelanggan',
    'No. WhatsApp',
    'Jam Ambil',
    'Daftar Item',
    'Total Cup',
    'Metode Bayar',
    'Status',
    'Total (Rp)',
    'Ditangani Oleh',
  ]

  const escapeCsv = (val) => {
    const str = String(val ?? '')
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const rows = orders.map((order) => {
    const itemSummary = order.items
      .map((i) => `${i.qty}x ${i.name} (${i.sugarLevel}, ${i.iceLevel})`)
      .join(' | ')
    const totalCups = order.items.reduce((sum, i) => sum + i.qty, 0)
    return [
      order.id,
      formatDateTime(order.createdAt),
      order.channel,
      order.customerName,
      order.customerPhone || '-',
      order.pickupTime || '-',
      itemSummary,
      totalCups,
      order.paymentMethod === 'TRANSFER_QRIS' ? 'Transfer / QRIS' : 'Tunai',
      order.status,
      order.totalAmount,
      order.handledBy,
    ].map(escapeCsv)
  })

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Generates a realistic transfer receipt data URL (SVG) for seeded online demo orders
 * so the cashier's payment proof lightbox always displays a sharp, realistic receipt.
 */
export function generateSampleTransferProof({ bank = 'QRIS / BCA Mobile', amount, sender, refCode, timeStr }) {
  const formattedAmt = formatRupiah(amount)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="700" viewBox="0 0 520 700">
    <defs>
      <linearGradient id="hdr" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#16A34A"/>
        <stop offset="100%" stop-color="#15803D"/>
      </linearGradient>
    </defs>
    <rect width="520" height="700" rx="24" fill="#F8FAFC"/>
    <rect x="24" y="24" width="472" height="652" rx="20" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <rect x="24" y="24" width="472" height="170" rx="20" fill="url(#hdr)"/>
    <circle cx="260" cy="84" r="30" fill="#FFFFFF" fill-opacity="0.2"/>
    <path d="M246 84 l10 10 l18 -20" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="260" y="142" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#FFFFFF">Pembayaran Berhasil</text>
    <text x="260" y="168" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#DCFCE7">${bank}</text>

    <text x="260" y="240" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#64748B">Total Nominal Transfer</text>
    <text x="260" y="284" text-anchor="middle" font-family="Courier New, monospace" font-size="36" font-weight="bold" fill="#18181B">${formattedAmt}</text>

    <line x1="56" y1="316" x2="464" y2="316" stroke="#E2E8F0" stroke-width="1.5" stroke-dasharray="6 6"/>

    <text x="56" y="360" font-family="Arial, sans-serif" font-size="14" fill="#64748B">Penerima</text>
    <text x="464" y="360" text-anchor="end" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#18181B">ROEMAH JUSS OFFICIAL</text>

    <text x="56" y="402" font-family="Arial, sans-serif" font-size="14" fill="#64748B">Rekening / Merchant</text>
    <text x="464" y="402" text-anchor="end" font-family="Courier New, monospace" font-size="14" font-weight="bold" fill="#18181B">BCA 8820-4591-02</text>

    <text x="56" y="444" font-family="Arial, sans-serif" font-size="14" fill="#64748B">Pengirim</text>
    <text x="464" y="444" text-anchor="end" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#18181B">${sender}</text>

    <text x="56" y="486" font-family="Arial, sans-serif" font-size="14" fill="#64748B">Waktu Transaksi</text>
    <text x="464" y="486" text-anchor="end" font-family="Arial, sans-serif" font-size="14" fill="#18181B">${timeStr}</text>

    <text x="56" y="528" font-family="Arial, sans-serif" font-size="14" fill="#64748B">No. Referensi</text>
    <text x="464" y="528" text-anchor="end" font-family="Courier New, monospace" font-size="14" fill="#18181B">${refCode}</text>

    <rect x="56" y="566" width="408" height="72" rx="12" fill="#F0FDF4" stroke="#BBF7D0"/>
    <text x="260" y="598" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#15803D">TERVERIFIKASI SISTEM BANK / QRIS</text>
    <text x="260" y="620" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#166534">Simpan bukti transaksi ini sebagai tanda pembayaran sah</text>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
