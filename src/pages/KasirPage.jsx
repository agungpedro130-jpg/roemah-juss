import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Calculator, BellRing } from 'lucide-react'
import { useStore } from '../services/store'
import { StaffLayout } from '../components/StaffLayout'
import { PosTerminal } from '../components/PosTerminal'
import { OnlineOrdersQueue } from '../components/OnlineOrdersQueue'

export function KasirPage() {
  const { user, orders } = useStore()
  const [activeTab, setActiveTab] = useState('pos')

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const pendingOnlineCount = orders.filter(
    (o) => o.channel === 'ONLINE' && o.status === 'Menunggu Pembayaran'
  ).length

  const navItems = [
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

  const headerMeta =
    activeTab === 'pos'
      ? {
          title: 'Mesin Kasir Digital (POS Offline)',
          subtitle: 'Klik menu jus untuk masuk daftar pesanan & hitung kembalian tunai instan',
        }
      : {
          title: 'Manajemen Pesanan Online',
          subtitle: 'Verifikasi bukti transfer pelanggan & perbarui status pembuatan jus secara real-time',
        }

  return (
    <StaffLayout
      user={user}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      title={headerMeta.title}
      subtitle={headerMeta.subtitle}
    >
      {activeTab === 'pos' ? (
        <PosTerminal staffName={user.shortName} />
      ) : (
        <OnlineOrdersQueue staffName={user.shortName} />
      )}
    </StaffLayout>
  )
}
