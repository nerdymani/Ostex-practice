import { SeverityBadge } from '../ui/Badge'

export default function HerbDrugPanel({ interactions = [], herbsEntered = false }) {
  return (
    <div className="rounded-xl overflow-hidden border border-amber-200">
      <div className="bg-amber-500 px-4 py-3 flex items-center gap-2">
        <span className="text-white font-bold text-sm">🌿 Mwingiliano wa Mitishamba / Herb-Drug Interactions</span>
      </div>
      <div className="p-4 bg-amber-50 space-y-3">
        {!herbsEntered ? (
          <p className="text-sm text-amber-800 text-center py-3">
            ℹ️ Always ask patients about traditional and herbal medicine use — it is common and under-reported in East Africa.
          </p>
        ) : interactions.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-4 py-3">
            ✓ No significant herb-drug interactions detected with the listed remedies.
          </div>
        ) : (
          interactions.map((h, i) => (
            <div key={i} className="bg-white rounded-xl border border-amber-200 p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="font-bold text-navy text-sm">{h.herb_swahili || h.herb} ↔ {h.drug}</div>
                  {h.herb_latin && <div className="text-xs text-gray-400 italic">{h.herb_latin}</div>}
                </div>
                <SeverityBadge severity={h.severity} />
              </div>
              {h.mechanism && <p className="text-xs text-gray-600 mb-1 leading-relaxed"><strong>Mechanism:</strong> {h.mechanism}</p>}
              {h.cyp450_pathway && <p className="text-xs text-gray-500 mb-2">CYP450: {h.cyp450_pathway}</p>}
              {h.clinical_effect && <p className="text-xs text-gray-700 mb-2 leading-relaxed">{h.clinical_effect}</p>}
              {h.recommendation && (
                <div className="bg-amber-100 rounded-lg px-3 py-2 text-xs text-amber-900 font-medium">
                  💡 {h.recommendation}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
