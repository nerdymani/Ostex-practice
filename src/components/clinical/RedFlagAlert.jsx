import Badge from '../ui/Badge'
import { AlertTriangleIcon } from '../ui/Icons'

export default function RedFlagAlert({ redFlags = [] }) {
  if (!redFlags.length) return null

  const immediateFlags = redFlags.filter(f => f.urgency === 'Immediate')
  const urgentFlags = redFlags.filter(f => f.urgency === 'Urgent')
  const monitorFlags = redFlags.filter(f => f.urgency === 'Monitor')

  return (
    <div className="rounded-2xl overflow-hidden border-2 border-red-300 shadow-lg animate-pulse-danger mb-6">
      <div className="bg-red-600 px-5 py-3 flex items-center gap-3">
        <AlertTriangleIcon size={20} className="text-white" />
        <span className="text-white font-black text-base tracking-wide">ISHARA ZA HATARI / RED FLAGS — ACTION REQUIRED</span>
      </div>
      <div className="bg-red-50 p-4 space-y-3">
        {immediateFlags.map((f, i) => <FlagCard key={i} flag={f} />)}
        {urgentFlags.map((f, i) => <FlagCard key={i} flag={f} />)}
        {monitorFlags.map((f, i) => <FlagCard key={i} flag={f} />)}
      </div>
    </div>
  )
}

function FlagCard({ flag }) {
  const urgencyVariant = { Immediate: 'red', Urgent: 'orange', Monitor: 'amber' }[flag.urgency] || 'amber'
  return (
    <div className={`bg-white rounded-xl p-4 border-l-4 ${flag.urgency === 'Immediate' ? 'border-red-600' : flag.urgency === 'Urgent' ? 'border-orange-500' : 'border-amber-500'}`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="text-sm font-bold text-gray-900">{flag.flag}</p>
        <Badge variant={urgencyVariant} size="xs">{flag.urgency}</Badge>
      </div>
      {flag.action && <p className="text-xs text-gray-600 leading-relaxed">⟶ {flag.action}</p>}
    </div>
  )
}
