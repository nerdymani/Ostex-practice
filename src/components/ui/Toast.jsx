import { useApp } from '../../context/AppContext'
import { CheckCircleIcon, XCircleIcon, AlertTriangleIcon, InfoIcon, XIcon } from './Icons'

const configs = {
  success: { icon: CheckCircleIcon, bg: 'bg-green-600', border: 'border-green-700' },
  error:   { icon: XCircleIcon,     bg: 'bg-red-600',   border: 'border-red-700' },
  warning: { icon: AlertTriangleIcon, bg: 'bg-amber-500', border: 'border-amber-600' },
  info:    { icon: InfoIcon,         bg: 'bg-navy',      border: 'border-navy-800' },
}

export default function ToastContainer() {
  const { toasts, removeToast } = useApp()

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => {
        const cfg = configs[toast.type] || configs.info
        const Icon = cfg.icon
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-white text-sm font-semibold shadow-xl border pointer-events-auto animate-fade-in min-w-[260px] max-w-sm ${cfg.bg} ${cfg.border}`}
          >
            <Icon size={18} className="flex-shrink-0" />
            <span className="flex-1">{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} className="flex-shrink-0 opacity-70 hover:opacity-100">
              <XIcon size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
