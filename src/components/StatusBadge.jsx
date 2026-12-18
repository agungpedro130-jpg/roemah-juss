import { Clock, ChefHat, CheckCircle2, Smartphone, Store } from 'lucide-react'

export function StatusBadge({ status, size = 'sm' }) {
  const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]'

  if (status === 'Menunggu Pembayaran') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-[#FEF3C7] text-[#B45309] ${sizeClass}`}
      >
        <Clock className="w-3.5 h-3.5" />
        Menunggu Pembayaran
      </span>
    )
  }

  if (status === 'Sedang Dibuat') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-[#DBEAFE] text-[#1D4ED8] ${sizeClass}`}
      >
        <ChefHat className="w-3.5 h-3.5" />
        Sedang Dibuat
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-[#DCFCE7] text-[#15803D] ${sizeClass}`}
    >
      <CheckCircle2 className="w-3.5 h-3.5" />
      Selesai
    </span>
  )
}

export function ChannelBadge({ channel }) {
  if (channel === 'ONLINE') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-[#EA580C] border border-orange-200/70">
        <Smartphone className="w-3 h-3" />
        Online
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#15803D] border border-emerald-200/70">
      <Store className="w-3 h-3" />
      Offline POS
    </span>
  )
}
