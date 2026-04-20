import { useState } from 'react'
import { BookOpenIcon, ChevronDownIcon, ChevronUpIcon } from '../ui/Icons'

export default function TeachingPoint({ points = [], swahiliExplanation }) {
  const [open, setOpen] = useState(true)

  return (
    <div className="space-y-4">
      {swahiliExplanation && (
        <div className="bg-teal-50 border-l-4 border-teal-500 rounded-r-xl p-4">
          <div className="text-teal-800 text-xs font-bold uppercase tracking-wide mb-2">🗣 Maelezo kwa Mgonjwa / Patient Explanation</div>
          <p className="text-teal-900 text-sm leading-relaxed">{swahiliExplanation}</p>
        </div>
      )}

      {points.length > 0 && (
        <div className="border border-amber-200 rounded-2xl overflow-hidden">
          <button
            onClick={() => setOpen(v => !v)}
            className="flex items-center justify-between w-full px-5 py-4 bg-amber-50 hover:bg-amber-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <BookOpenIcon size={18} className="text-amber-600" />
              <span className="font-bold text-amber-900">Teaching Points — Pointi za Kujifunza ({points.length})</span>
            </div>
            {open ? <ChevronUpIcon size={16} className="text-amber-600" /> : <ChevronDownIcon size={16} className="text-amber-600" />}
          </button>

          {open && (
            <div className="bg-amber-50/50 px-5 py-4">
              <ol className="space-y-3">
                {points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-amber-900">
                    <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                    <span className="leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
