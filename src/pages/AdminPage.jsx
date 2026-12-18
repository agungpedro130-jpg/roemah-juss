import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { BarChart3, UtensilsCrossed, Calculator, BellRing } from 'lucide-react'
import { useStore } from '../services/store'
import { StaffLayout } from '../components/StaffLayout'
import { AdminAnalytics } from '../components/AdminAnalytics'
import { MenuManagement } from '../components/MenuManagement'
import { PosTerminal } from '../components/PosTerminal'
import { OnlineOrdersQueue } from '../components/OnlineOrdersQueue'

export function AdminPage() {
  const { user, orders } = useStore()
  const [activeTab, setActiveTab] = useState('analytics')

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'admin') {
    return <Navigate to="/kasir" replace />
  }

  const pendingOnlineCount = orders.filter(
    (o) => o.channel === 'ONLINE' && o.status === 'Menunggu Pembayaran'
  ).length

  const navItems = [
    {
      key: 'analytics',
      label: 'Dashboard & Laporan',
      icon: BarChart3,
      badge: 0,
    },
    {
      key: 'menu',
      label: 'Manajemen Menu Jus',
      icon: UtensilsCrossed,
      badge: 0,
    },
    {
      key: 'pos',
      label: 'Mesin Kasir (POS)',
      icon: Calculator,
      badge: 0,
    },
    {
      key: 'online',
      label: 'Pesanan Online',
      icon: BellRing,
      badge: pendingOnlineCount,
    },
  ]

  const metaMap = {
    analytics: {
      title: 'Dashboard & Laporan Penjualan',
      subtitle: 'Rekap otomatis transaksi Online + Offline, tren pendapatan, & ekspor CSV/PDF',
    },
    menu: {
      title: 'Manajemen Menu Jus (CRUD)',
      subtitle: 'Tambah, ubah, hapus varian jus dan atur ketersediaan stok secara real-time',
    },
    pos: {
      title: 'Mesin Kasir Digital (POS Offline)',
      subtitle: 'Akses penuh kasir untuk melayani pembelian langsung di toko',
    },
    online: {
      title: 'Manajemen Pesanan Online',
      subtitle: 'Verifikasi bukti transfer & pantau antrean pesanan pelanggan',
    },
  }

  const headerMeta = metaMap[activeTab] || metaMap.analytics

  return (
    <StaffLayout
      user={user}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      title={headerMeta.title}
      subtitle={headerMeta.subtitle}
    >
      {activeTab === 'analytics' && <AdminAnalytics />}
      {activeTab === 'menu' && <MenuManagement />}
      {activeTab === 'pos' && <PosTerminal staffName={user.shortName} />}
      {activeTab === 'online' && <OnlineOrdersQueue staffName={user.shortName} />}
    </StaffLayout>
  )
}
