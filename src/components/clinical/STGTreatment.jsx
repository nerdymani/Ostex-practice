import { CheckIcon } from '../ui/Icons'

export default function STGTreatment({ treatment = {} }) {
  return (
    <div>
      <div className="bg-navy rounded-2xl p-5 mb-4">
        <div className="text-primary text-xs font-black uppercase tracking-widest mb-4">⚕ Mwongozo wa STG Tanzania</div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
          {[
            { label: 'First Line', value: treatment.first_line },
            { label: 'Dose', value: treatment.dose },
            { label: 'Frequency', value: treatment.frequency },
            { label: 'Duration', value: treatment.duration },
          ].map(({ label, value }) => value ? (
            <div key={label}>
              <div className="text-white/50 text-xs uppercase tracking-wide mb-1">{label}</div>
              <div className="text-white font-bold text-sm leading-tight">{value}</div>
            </div>
          ) : null)}
        </div>

        {treatment.route && (
          <div className="border-t border-white/10 pt-3">
            <span className="text-white/50 text-xs">Route: </span>
            <span className="text-white text-sm font-semibold">{treatment.route}</span>
          </div>
        )}
      </div>

      {treatment.second_line && (
        <div className="bg-navy-100 rounded-xl p-4 mb-4 border border-navy-200">
          <div className="text-navy text-xs font-bold uppercase tracking-wide mb-2">Second Line / Alternative</div>
          <div className="text-navy text-sm">{treatment.second_line}</div>
        </div>
      )}

      {treatment.supportive_care?.length > 0 && (
        <div className="mb-4">
          <div className="text-navy text-xs font-bold uppercase tracking-wide mb-2">Supportive Care</div>
          <div className="space-y-1.5">
            {treatment.supportive_care.map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <CheckIcon size={14} className="text-green-500 mt-0.5 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {treatment.counselling_points?.length > 0 && (
        <div>
          <div className="text-navy text-xs font-bold uppercase tracking-wide mb-2">Counselling Points</div>
          <ol className="space-y-2">
            {treatment.counselling_points.map((pt, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                <span className="w-5 h-5 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                {pt}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
