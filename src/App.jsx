import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/ToastProvider'
import { StorefrontPage } from './pages/StorefrontPage'
import { TrackOrderPage } from './pages/TrackOrderPage'
import { LoginPage } from './pages/LoginPage'
import { KasirPage } from './pages/KasirPage'
import { AdminPage } from './pages/AdminPage'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<StorefrontPage />} />
          <Route path="/lacak" element={<TrackOrderPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/kasir" element={<KasirPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
