import { useState } from 'react'
import ConfidenceBar from '../ui/ConfidenceBar'
import Badge from '../ui/Badge'
import { ChevronDownIcon, ChevronUpIcon } from '../ui/Icons'

export default function DifferentialTable({ differentials = [] }) {
  const [expanded, setExpanded] = useState(null)

  if (!differentials.length) return (
    <p className="text-sm text-gray-400 py-4 text-center">No differential diagnoses provided.</p>
  )

  return (
    <div className="overflow-hidden rounded-xl border border-navy-100">
      <table className="w-full">
        <thead>
          <tr className="bg-navy text-white text-xs uppercase tracking-wide">
            <th className="text-left px-4 py-3">Condition</th>
            <th className="text-left px-4 py-3 hidden sm:table-cell">ICD-10</th>
            <th className="text-left px-4 py-3 w-36">Confidence</th>
            <th className="px-4 py-3 w-8" />
          </tr>
        </thead>
        <tbody>
          {differentials.map((dx, i) => (
            <>
              <tr
                key={i}
                className={`border-t border-navy-100 cursor-pointer hover:bg-navy-50 transition-colors ${expanded === i ? 'bg-navy-50' : ''}`}
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <td className="px-4 py-3 text-sm font-semibold text-navy">{dx.condition}</td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  {dx.icd10 && <Badge variant="navy" size="xs">{dx.icd10}</Badge>}
                </td>
                <td className="px-4 py-3">
                  <ConfidenceBar value={dx.confidence || 0} showValue height="h-1.5" />
                </td>
                <td className="px-4 py-3 text-navy-400">
                  {expanded === i ? <ChevronUpIcon size={14} /> : <ChevronDownIcon size={14} />}
                </td>
              </tr>
              {expanded === i && (
                <tr key={`exp-${i}`} className="bg-navy-50 border-t border-navy-100">
                  <td colSpan={4} className="px-4 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FeatureList label="✓ Supporting Features" items={dx.supporting_features || []} variant="green" />
                      <FeatureList label="✗ Against Features" items={dx.against_features || []} variant="red" />
                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function FeatureList({ label, items, variant }) {
  return (
    <div>
      <div className={`text-xs font-bold mb-2 ${variant === 'green' ? 'text-green-700' : 'text-red-600'}`}>{label}</div>
      {items.length ? (
        <ul className="space-y-1">
          {items.map((f, i) => <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5"><span className={variant === 'green' ? 'text-green-500' : 'text-red-400'}>•</span>{f}</li>)}
        </ul>
      ) : <p className="text-xs text-gray-400">None listed</p>}
    </div>
  )
}
