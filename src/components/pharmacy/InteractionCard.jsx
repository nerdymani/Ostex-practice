import Badge, { SeverityBadge } from '../ui/Badge'

export default function InteractionCard({ interaction }) {
  const { drugs, severity, mechanism, clinical_effect, recommendation, management } = interaction
  const borderColor = severity === 'Major' ? 'border-l-red-500' : severity === 'Moderate' ? 'border-l-amber-500' : 'border-l-blue-400'

  return (
    <div className={`bg-white rounded-xl border border-navy-100 border-l-4 ${borderColor} p-4 shadow-sm`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="font-bold text-navy text-sm">{Array.isArray(drugs) ? drugs.join(' ↔ ') : drugs}</div>
        <SeverityBadge severity={severity} />
      </div>
      {mechanism && <p className="text-xs text-gray-500 mb-2 leading-relaxed"><strong>Mechanism:</strong> {mechanism}</p>}
      {clinical_effect && <p className="text-xs text-gray-700 mb-3 leading-relaxed">{clinical_effect}</p>}
      {(recommendation || management) && (
        <div className="bg-green-50 rounded-lg px-3 py-2 text-xs text-green-800 font-medium leading-relaxed">
          💡 {recommendation || management}
        </div>
      )}
    </div>
  )
}
