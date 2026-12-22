import { useMemo, useState } from 'react'
import {
  TrendingUp,
  ReceiptText,
  CupSoda,
  Award,
  Download,
  Printer,
  Search,
  Calendar,
  Eye,
  BarChart3,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { useStore } from '../services/store'
import {
  exportOrdersToCSV,
  formatDateTime,
  formatFullDate,
  formatRupiah,
  formatShortDate,
  toLocalDateKey,
} from '../utils/format'
import { ChannelBadge, StatusBadge } from './StatusBadge'
import { ReceiptModal } from './ReceiptModal'
import { useToast } from './ToastProvider'

const PERIOD_OPTIONS = [
  { key: 'today', label: 'Hari Ini' },
  { key: '7days', label: '7 Hari' },
  { key: 'month', label: 'Bulan Ini' },
  { key: 'all', label: 'Semua' },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((sum, entry) => sum + (entry.value || 0), 0)
  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-lg p-3 text-xs space-y-1.5">
      <p className="font-extrabold text-[#18181B] border-b border-stone-100 pb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-stone-600 font-medium">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-bold text-[#18181B] tabular-nums">
            {formatRupiah(entry.value)}
          </span>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 pt-1 border-t border-stone-100 font-extrabold text-[#18181B]">
        <span>Total</span>
        <span className="font-mono tabular-nums">{formatRupiah(total)}</span>
      </div>
    </div>
  )
}

export function AdminAnalytics() {
  const { orders } = useStore()
  const { showToast } = useToast()

  const [period, setPeriod] = useState('7days')
  const [specificDate, setSpecificDate] = useState('')
  const [channelFilter, setChannelFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [receiptOrder, setReceiptOrder] = useState(null)

  const periodOrders = useMemo(() => {
    const now = new Date()
    const todayKey = toLocalDateKey(now)
    const sevenDaysAgo = new Date(now)
    sevenDaysAgo.setDate(now.getDate() - 6)
    sevenDaysAgo.setHours(0, 0, 0, 0)

    return orders.filter((order) => {
      const orderDate = new Date(order.createdAt)
      if (specificDate) {
        return toLocalDateKey(orderDate) === specificDate
      }
      if (period === 'today') {
        return toLocalDateKey(orderDate) === todayKey
      }
      if (period === '7days') {
        return orderDate >= sevenDaysAgo
      }
      if (period === 'month') {
        return (
          orderDate.getMonth() === now.getMonth() &&
          orderDate.getFullYear() === now.getFullYear()
        )
      }
      return true
    })
  }, [orders, period, specificDate])

  const kpi = useMemo(() => {
    let totalRevenue = 0
    let onlineCount = 0
    let offlineCount = 0
    let totalCups = 0
    const productStats = {}

    for (const order of periodOrders) {
      totalRevenue += order.totalAmount
      if (order.channel === 'ONLINE') onlineCount += 1
      else offlineCount += 1

      for (const item of order.items) {
        totalCups += item.qty
        if (!productStats[item.name]) {
          productStats[item.name] = { name: item.name, qty: 0, revenue: 0 }
        }
        productStats[item.name].qty += item.qty
        productStats[item.name].revenue += item.price * item.qty
      }
    }

    const topProducts = Object.values(productStats)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5)

    return {
      totalRevenue,
      totalTransactions: periodOrders.length,
      onlineCount,
      offlineCount,
      totalCups,
      topProducts,
      bestSeller: topProducts[0] || null,
    }
  }, [periodOrders])

  const chartData = useMemo(() => {
    if (periodOrders.length === 0) return []

    const buckets = new Map()
    if (period === '7days' && !specificDate) {
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const key = toLocalDateKey(d)
        buckets.set(key, {
          dateKey: key,
          label: formatShortDate(d.toISOString()),
          Online: 0,
          Offline: 0,
        })
      }
    }

    for (const order of periodOrders) {
      const key = toLocalDateKey(order.createdAt)
      if (!buckets.has(key)) {
        buckets.set(key, {
          dateKey: key,
          label: formatShortDate(order.createdAt),
          Online: 0,
          Offline: 0,
        })
      }
      const row = buckets.get(key)
      if (order.channel === 'ONLINE') row.Online += order.totalAmount
      else row.Offline += order.totalAmount
    }

    return Array.from(buckets.values()).sort((a, b) => a.dateKey.localeCompare(b.dateKey))
  }, [periodOrders, period, specificDate])

  const tableOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return periodOrders.filter((order) => {
      const matchesChannel = channelFilter === 'ALL' || order.channel === channelFilter
      const matchesQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.items.some((i) => i.name.toLowerCase().includes(q))
      return matchesChannel && matchesQuery
    })
  }, [periodOrders, channelFilter, searchQuery])

  const periodLabel = specificDate
    ? `Tanggal ${formatFullDate(specificDate)}`
    : PERIOD_OPTIONS.find((p) => p.key === period)?.label || 'Semua'

  const handleExportCsv = () => {
    if (tableOrders.length === 0) {
      showToast({ title: 'Belum ada transaksi untuk diekspor', type: 'warning' })
      return
    }
    const stamp = toLocalDateKey(new Date())
    exportOrdersToCSV(tableOrders, `laporan-roemah-jus-${stamp}.csv`)
    showToast({
      title: 'Laporan CSV berhasil diunduh',
      description: `${tableOrders.length} transaksi diekspor.`,
      type: 'success',
    })
  }

  return (
    <div className="space-y-5 print-area">
      {/* Print-Only Formal Header */}
      <div className="hidden print-only border-b-2 border-stone-900 pb-4 mb-4">
        <h1 className="text-2xl font-extrabold">LAPORAN PENJUALAN — ROEMAH JUS</h1>
        <p className="text-sm text-stone-600 mt-1">
          Periode: {periodLabel} • Dicetak {formatDateTime(new Date().toISOString())}
        </p>
      </div>

      {/* Filter Periode & Ekspor */}
      <div className="no-print bg-white rounded-2xl border border-stone-200/80 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-stone-100 p-1">
            {PERIOD_OPTIONS.map((opt) => {
              const active = !specificDate && period === opt.key
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setSpecificDate('')
                    setPeriod(opt.key)
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'text-stone-600 hover:text-[#18181B]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <div className="relative inline-flex items-center">
            <Calendar className="w-3.5 h-3.5 text-stone-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={specificDate}
              onChange={(e) => setSpecificDate(e.target.value)}
              aria-label="Pilih tanggal spesifik"
              className={`pl-8 pr-3 py-1.5 rounded-xl border text-xs font-semibold outline-none transition-colors ${
                specificDate
                  ? 'border-[#14532D] bg-[#F0FDF4] text-[#14532D]'
                  : 'border-stone-200 bg-white text-stone-600'
              }`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-50 text-[#18181B] border border-stone-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak PDF
          </button>
        </div>
      </div>

      {/* 4 KPI Cards dengan hierarki seragam */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500">Total Pendapatan</span>
            <div className="w-8 h-8 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="font-mono text-2xl font-extrabold text-[#18181B] tabular-nums">
            {formatRupiah(kpi.totalRevenue)}
          </p>
          <p className="text-xs text-stone-500 mt-1.5">
            Periode {periodLabel}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500">Total Transaksi</span>
            <div className="w-8 h-8 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center">
              <ReceiptText className="w-4 h-4" />
            </div>
          </div>
          <p className="font-mono text-2xl font-extrabold text-[#18181B] tabular-nums">
            {kpi.totalTransactions}{' '}
            <span className="text-xs font-sans font-semibold text-stone-500">Order</span>
          </p>
          <div className="flex items-center gap-2 mt-1.5 text-xs font-medium text-stone-500 tabular-nums">
            <span>{kpi.onlineCount} Online</span>
            <span className="text-stone-300">•</span>
            <span>{kpi.offlineCount} Offline</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500">Total Cup Terjual</span>
            <div className="w-8 h-8 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center">
              <CupSoda className="w-4 h-4" />
            </div>
          </div>
          <p className="font-mono text-2xl font-extrabold text-[#18181B] tabular-nums">
            {kpi.totalCups}{' '}
            <span className="text-xs font-sans font-semibold text-stone-500">Cup</span>
          </p>
          <p className="text-xs text-stone-500 mt-1.5 tabular-nums">
            Rata-rata{' '}
            {kpi.totalTransactions ? (kpi.totalCups / kpi.totalTransactions).toFixed(1) : '0'} cup / order
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500">Menu Terlaris</span>
            <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base font-extrabold text-[#18181B] line-clamp-1">
            {kpi.bestSeller ? kpi.bestSeller.name : 'Belum ada transaksi'}
          </p>
          <p className="text-xs text-stone-500 mt-1.5 tabular-nums">
            {kpi.bestSeller
              ? `${kpi.bestSeller.qty} cup • ${formatRupiah(kpi.bestSeller.revenue)}`
              : 'Menunggu pesanan masuk'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 p-5">
          <div className="mb-4">
            <h2 className="font-extrabold text-sm sm:text-base text-[#18181B]">
              Tren Pendapatan Harian
            </h2>
            <p className="text-xs text-stone-500">
              Perbandingan transaksi Online (Oranye) vs Offline POS (Hijau)
            </p>
          </div>

          <div className="h-64 w-full">
            {chartData.length === 0 ? (
              <div className="h-full rounded-xl border border-dashed border-stone-200 bg-[#FAFAF7] flex flex-col items-center justify-center text-center px-6">
                <BarChart3 className="w-8 h-8 text-stone-300 mb-2" />
                <p className="text-sm font-semibold text-stone-600">
                  Belum ada data grafik untuk periode ini
                </p>
                <p className="text-xs text-stone-400 mt-1">
                  Grafik omzet harian akan muncul otomatis setelah ada transaksi di POS atau Online.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E5E4" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#78716C', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#78716C', fontSize: 11 }}
                    tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}rb` : v)}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F5F5F4' }} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                  <Bar
                    dataKey="Online"
                    name="Online"
                    fill="#F97316"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="Offline"
                    name="Offline POS"
                    fill="#14532D"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-5 flex flex-col">
          <div className="mb-4">
            <h2 className="font-extrabold text-sm sm:text-base text-[#18181B]">
              Top 5 Menu Terlaris
            </h2>
            <p className="text-xs text-stone-500">Berdasarkan jumlah cup terjual</p>
          </div>

          {kpi.topProducts.length === 0 ? (
            <div className="flex-1 min-h-[16rem] rounded-xl border border-dashed border-stone-200 bg-[#FAFAF7] flex flex-col items-center justify-center text-center px-6">
              <Award className="w-8 h-8 text-stone-300 mb-2" />
              <p className="text-sm font-semibold text-stone-600">Belum ada penjualan</p>
              <p className="text-xs text-stone-400 mt-1">
                Peringkat menu terlaris akan tampil setelah pesanan selesai diproses.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5 flex-1">
              {kpi.topProducts.map((item, idx) => {
                const maxQty = kpi.topProducts[0]?.qty || 1
                const pct = Math.round((item.qty / maxQty) * 100)
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-full text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                            idx === 0
                              ? 'bg-[#F97316] text-white'
                              : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-bold text-[#18181B] truncate">{item.name}</span>
                      </div>
                      <span className="font-extrabold text-[#18181B] tabular-nums shrink-0">
                        {item.qty} cup
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          idx === 0 ? 'bg-[#F97316]' : 'bg-[#14532D]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-stone-500">
                      <span>Omzet</span>
                      <span className="font-semibold tabular-nums">{formatRupiah(item.revenue)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-sm sm:text-base text-[#18181B]">
              Riwayat Transaksi ({tableOrders.length})
            </h2>
            <p className="text-xs text-stone-500">
              Gabungan transaksi Online dan POS Kasir
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode / pelanggan / menu..."
                className="pl-9 pr-3 py-2 rounded-xl border border-stone-200 focus:border-[#14532D] outline-none text-xs w-56"
              />
            </div>

            <div className="inline-flex rounded-xl bg-stone-100 p-1">
              {[
                { key: 'ALL', label: 'Semua' },
                { key: 'ONLINE', label: 'Online' },
                { key: 'OFFLINE', label: 'Offline' },
              ].map((ch) => (
                <button
                  key={ch.key}
                  type="button"
                  onClick={() => setChannelFilter(ch.key)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    channelFilter === ch.key
                      ? 'bg-white text-[#18181B] shadow-2xs'
                      : 'text-stone-500 hover:text-[#18181B]'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF7] border-b border-stone-200/70 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <th className="py-3 px-4">Kode &amp; Waktu</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Metode</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="no-print py-3 px-4 text-center">Struk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {tableOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-stone-500">
                    Belum ada transaksi pada filter ini.
                  </td>
                </tr>
              ) : (
                tableOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFAF7] transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-mono font-bold text-[#18181B]">{order.id}</p>
                      <p className="text-[11px] text-stone-500">{formatDateTime(order.createdAt)}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <ChannelBadge channel={order.channel} />
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#18181B]">{order.customerName}</p>
                      <p className="text-[11px] text-stone-500">{order.handledBy}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-[#18181B] line-clamp-2">
                        {order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-stone-600">
                      {order.paymentMethod === 'TRANSFER_QRIS' ? 'QRIS / Transfer' : 'Tunai'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right font-mono font-extrabold text-[#18181B] tabular-nums">
                      {formatRupiah(order.totalAmount)}
                    </td>
                    <td className="no-print py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setReceiptOrder(order)}
                        className="inline-flex items-center justify-center p-2 rounded-lg text-stone-500 hover:text-[#14532D] hover:bg-stone-100 transition-colors cursor-pointer"
                        title="Lihat Struk"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  )
}
