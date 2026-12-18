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
  { key: '7days', label: '7 Hari Terakhir' },
  { key: 'month', label: 'Bulan Ini' },
  { key: 'all', label: 'Semua Data' },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((sum, entry) => sum + (entry.value || 0), 0)
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-3 text-xs space-y-1.5">
      <p className="font-extrabold text-[#18181B] border-b border-slate-100 pb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#64748B] font-medium">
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
      <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-100 font-extrabold text-[#18181B]">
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

  // Period filtered orders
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

  // KPI metrics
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

  // Daily trend chart data (Online Orange vs Offline Green)
  const chartData = useMemo(() => {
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

  // Table filtered orders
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
    : PERIOD_OPTIONS.find((p) => p.key === period)?.label || 'Semua Data'

  const handleExportCsv = () => {
    if (tableOrders.length === 0) {
      showToast({ title: 'Tidak ada data untuk diekspor', type: 'warning' })
      return
    }
    const stamp = toLocalDateKey(new Date())
    exportOrdersToCSV(tableOrders, `laporan-roemah-juss-${stamp}.csv`)
    showToast({
      title: 'Laporan CSV berhasil diunduh',
      description: `${tableOrders.length} transaksi diekspor ke format CSV / Excel.`,
      type: 'success',
    })
  }

  const handlePrintPdf = () => {
    window.print()
  }

  return (
    <div className="space-y-6 print-area">
      {/* Print-Only Formal Header */}
      <div className="hidden print-only border-b-2 border-slate-900 pb-4 mb-4">
        <h1 className="text-2xl font-extrabold">LAPORAN PENJUALAN & KEUANGAN — ROEMAH JUSS</h1>
        <p className="text-sm text-slate-600 mt-1">
          Periode: {periodLabel} • Dicetak pada {formatDateTime(new Date().toISOString())}
        </p>
      </div>

      {/* Period Filters & Export Actions */}
      <div className="no-print bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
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
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#F97316] text-white shadow-xs'
                    : 'bg-slate-50 text-[#64748B] hover:bg-orange-50 hover:text-[#EA580C]'
                }`}
              >
                {opt.label}
              </button>
            )
          })}

          <div className="relative inline-flex items-center">
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={specificDate}
              onChange={(e) => setSpecificDate(e.target.value)}
              aria-label="Pilih tanggal spesifik"
              className={`pl-8 pr-3 py-1.5 rounded-xl border text-xs font-semibold outline-none transition-colors ${
                specificDate
                  ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C]'
                  : 'border-slate-200 bg-white text-[#64748B]'
              }`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV / Excel
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#18181B] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Laporan PDF
          </button>
        </div>
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#64748B]">Total Pendapatan</span>
            <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] text-[#F97316] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="font-mono text-2xl font-extrabold text-[#18181B] tabular-nums">
            {formatRupiah(kpi.totalRevenue)}
          </p>
          <p className="text-xs text-[#16A34A] font-semibold mt-1.5">
            Gabungan Online + Offline ({periodLabel})
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#64748B]">Total Transaksi</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ReceiptText className="w-5 h-5" />
            </div>
          </div>
          <p className="font-mono text-2xl font-extrabold text-[#18181B] tabular-nums">
            {kpi.totalTransactions} <span className="text-sm font-sans font-semibold text-[#64748B]">Order</span>
          </p>
          <div className="flex items-center gap-2 mt-1.5 text-xs font-semibold">
            <span className="text-[#EA580C] tabular-nums">{kpi.onlineCount} Online</span>
            <span className="text-slate-300">•</span>
            <span className="text-[#16A34A] tabular-nums">{kpi.offlineCount} Offline</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#64748B]">Total Cup Terjual</span>
            <div className="w-9 h-9 rounded-xl bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center">
              <CupSoda className="w-5 h-5" />
            </div>
          </div>
          <p className="font-mono text-2xl font-extrabold text-[#18181B] tabular-nums">
            {kpi.totalCups} <span className="text-sm font-sans font-semibold text-[#64748B]">Cup</span>
          </p>
          <p className="text-xs text-[#64748B] font-medium mt-1.5">
            Rata-rata {kpi.totalTransactions ? (kpi.totalCups / kpi.totalTransactions).toFixed(1) : 0} cup / transaksi
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#64748B]">Menu Paling Laris</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-base font-extrabold text-[#18181B] line-clamp-1">
            {kpi.bestSeller ? kpi.bestSeller.name : 'Belum ada data'}
          </p>
          <p className="text-xs text-[#EA580C] font-bold mt-2 tabular-nums">
            {kpi.bestSeller
              ? `${kpi.bestSeller.qty} cup terjual • ${formatRupiah(kpi.bestSeller.revenue)}`
              : '0 cup terjual'}
          </p>
        </div>
      </div>

      {/* Charts Row: Daily Revenue Trend + Top 5 Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 shadow-xs p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-extrabold text-base text-[#18181B]">Tren Pendapatan Harian</h2>
              <p className="text-xs text-[#64748B]">
                Perbandingan pendapatan Online (Orange) vs Offline POS (Hijau)
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-[#64748B]">
                Belum ada transaksi pada periode ini.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}rb` : v)}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#FFF7ED' }} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                  <Bar
                    dataKey="Online"
                    name="Online (Self-Order)"
                    fill="#F97316"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="Offline"
                    name="Offline (POS Kasir)"
                    fill="#16A34A"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top 5 Best Selling Juices */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-col">
          <div className="mb-5">
            <h2 className="font-extrabold text-base text-[#18181B]">Top 5 Menu Jus Terlaris</h2>
            <p className="text-xs text-[#64748B]">Peringkat berdasarkan jumlah cup terjual</p>
          </div>

          {kpi.topProducts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-[#64748B]">
              Belum ada data penjualan.
            </div>
          ) : (
            <div className="space-y-4 flex-1">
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
                              : idx === 1
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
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
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          idx === 0 ? 'bg-[#F97316]' : 'bg-[#16A34A]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-[#64748B]">
                      <span>Kontribusi omzet</span>
                      <span className="font-semibold tabular-nums">{formatRupiah(item.revenue)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Centralized Transaction History Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-base text-[#18181B]">
              Riwayat Transaksi Terpusat ({tableOrders.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Gabungan otomatis seluruh transaksi Online Self-Order & POS Kasir Offline
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode / pelanggan / jus..."
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-xs w-56"
              />
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1">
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
                      : 'text-[#64748B] hover:text-[#18181B]'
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
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4">Kode & Waktu</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4">Detail Item</th>
                <th className="py-3 px-4">Pembayaran</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Nominal</th>
                <th className="no-print py-3 px-4 text-center">Struk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {tableOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#64748B]">
                    Tidak ada transaksi yang sesuai filter.
                  </td>
                </tr>
              ) : (
                tableOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFFBF7] transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-mono font-bold text-[#18181B]">{order.id}</p>
                      <p className="text-[11px] text-[#64748B]">{formatDateTime(order.createdAt)}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <ChannelBadge channel={order.channel} />
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#18181B]">{order.customerName}</p>
                      <p className="text-[11px] text-[#64748B]">{order.handledBy}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-[#18181B] line-clamp-2">
                        {order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-[#64748B]">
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
                        className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#64748B] hover:text-[#EA580C] hover:bg-orange-50 transition-colors cursor-pointer"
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
