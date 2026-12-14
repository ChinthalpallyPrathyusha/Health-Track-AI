import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

export function Toast({ toast, onDismiss }) {
  if (!toast) return null

  const styles = {
    success: {
      bg: 'bg-[#DDF5EA] border-emerald-300 text-emerald-950',
      Icon: CheckCircle2,
      iconColor: 'text-emerald-700',
    },
    error: {
      bg: 'bg-red-50 border-red-200 text-red-900',
      Icon: AlertCircle,
      iconColor: 'text-red-600',
    },
    info: {
      bg: 'bg-[#FFF1DB] border-amber-300 text-[#172B4D]',
      Icon: Info,
      iconColor: 'text-amber-700',
    },
  }

  const current = styles[toast.type] || styles.info
  const Icon = current.Icon

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg transition-all ${current.bg}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${current.iconColor}`} />
      <p className="text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-2 rounded-lg p-0.5 opacity-60 hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
