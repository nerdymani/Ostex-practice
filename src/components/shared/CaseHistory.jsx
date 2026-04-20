import { useState } from 'react'
import Badge from '../ui/Badge'
import Modal from '../ui/Modal'
import { formatDateTime, timeAgo, truncate } from '../../utils/formatters'
import { ClockIcon, StethoscopeIcon, PillIcon } from '../ui/Icons'

export default function CaseHistory({ cases, onView, compact = false }) {
  const [selected, setSelected] = useState(null)

  if (!cases.length) return (
    <div className="text-center py-8 text-gray-400">
      <div className="text-3xl mb-2">📋</div>
      <p className="text-sm">No cases saved yet</p>
    </div>
  )

  return (
    <>
      <div className="space-y-2">
        {cases.slice(0, compact ? 5 : cases.length).map(c => {
          const isClinical = c.type === 'clinical'
          const label = isClinical ? c.result?.primary_diagnosis : c.result?.overall_safety
          const score = isClinical ? c.result?.confidence : c.result?.safety_score
          const hasFlags = isClinical && (c.result?.red_flags?.length > 0)

          return (
            <div key={c.id} className="flex items-center justify-between p-3 bg-navy-50 rounded-xl border border-navy-100 hover:border-primary/30 transition-all">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isClinical ? 'bg-navy-100 text-navy' : 'bg-primary-light text-primary'}`}>
                  {isClinical ? <StethoscopeIcon size={15} /> : <PillIcon size={15} />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy truncate">{truncate(label, 40)}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <ClockIcon size={10} className="text-gray-400" />
                    <span className="text-xs text-gray-400">{timeAgo(c.timestamp)}</span>
                    {score !== undefined && <Badge variant="gray" size="xs">{score}%</Badge>}
                    {hasFlags && <Badge variant="red" size="xs" dot>Flags</Badge>}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelected(c)}
                className="ml-3 px-3 py-1.5 text-xs font-bold text-primary border border-primary/30 rounded-lg hover:bg-primary-light transition-colors flex-shrink-0"
              >
                View
              </button>
            </div>
          )
        })}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Case — ${formatDateTime(selected?.timestamp || '')}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <pre className="text-xs bg-navy-50 rounded-xl p-4 overflow-auto max-h-[60vh] text-navy whitespace-pre-wrap">
              {JSON.stringify(selected.result, null, 2)}
            </pre>
          </div>
        )}
      </Modal>
    </>
  )
}
