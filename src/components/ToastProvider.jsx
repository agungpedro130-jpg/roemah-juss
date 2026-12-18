import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react'

const ToastContext = createContext(null)

const STYLES = {
  success: {
    icon: CheckCircle2,
    wrap: 'bg-white border-emerald-200 text-[#18181B]',
    iconColor: 'text-[#16A34A]',
    accent: 'bg-[#16A34A]',
  },
  info: {
    icon: Info,
    wrap: 'bg-white border-orange-200 text-[#18181B]',
    iconColor: 'text-[#F97316]',
    accent: 'bg-[#F97316]',
  },
  warning: {
    icon: AlertTriangle,
    wrap: 'bg-white border-amber-200 text-[#18181B]',
    iconColor: 'text-amber-600',
    accent: 'bg-amber-500',
  },
  error: {
    icon: XCircle,
    wrap: 'bg-white border-red-200 text-[#18181B]',
    iconColor: 'text-red-600',
    accent: 'bg-red-500',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    ({ title, description = '', type = 'success', duration = 3400 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }])
      setTimeout(() => {
        dismiss(id)
      }, duration)
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="no-print fixed top-[74px] right-4 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => {
          const cfg = STYLES[toast.type] || STYLES.success
          const Icon = cfg.icon
          return (
            <div
              key={toast.id}
              className={`animate-toast-in pointer-events-auto relative overflow-hidden rounded-2xl border shadow-lg shadow-slate-900/5 px-4 py-3.5 flex items-start gap-3 ${cfg.wrap}`}
            >
              <span className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.accent}`} />
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold leading-snug text-[#18181B]">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg transition-colors"
                aria-label="Tutup notifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return ctx
}
