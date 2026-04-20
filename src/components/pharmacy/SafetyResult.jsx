import { useState } from 'react'
import { SafetyOverallBadge } from '../ui/Badge'
import Badge, { SeverityBadge } from '../ui/Badge'
import Button from '../ui/Button'
import InteractionCard from './InteractionCard'
import HerbDrugPanel from './HerbDrugPanel'
import DispensingNotes from './DispensingNotes'
import RiskGauge from '../ui/RiskGauge'
import ExportReport from '../shared/ExportReport'
import { useLanguage } from '../../hooks/useLanguage'
import { ChevronDownIcon, ChevronUpIcon, SaveIcon, RefreshIcon, AlertTriangleIcon } from '../ui/Icons'

function Accordion({ title, children, badge, defaultOpen = false, variant = 'default' }) {
  const [open, setOpen] = useState(defaultOpen)
  const headerBg = open ? 'bg-navy-50' : 'bg-white'
  return (
    <div className="border border-navy-100 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(v => !v)} className={`accordion-header ${headerBg}`}>
        <div className="flex items-center gap-2.5 font-bold text-navy text-sm">
          {title}
          {badge !== undefined && badge !== null && (
            <Badge variant={badge > 0 ? (variant === 'danger' ? 'red' : 'amber') : 'green'} size="xs">{badge}</Badge>
          )}
        </div>
        {open ? <ChevronUpIcon size={16} className="text-navy-400" /> : <ChevronDownIcon size={16} className="text-navy-400" />}
      </button>
      {open && <div className="p-4 bg-white space-y-3">{children}</div>}
    </div>
  )
}

export default function SafetyResult({ result, herbsEntered, onSave, onNewCheck, saving }) {
  const { t } = useLanguage()

  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20 text-center text-gray-400">
        <div className="text-6xl mb-4">💊</div>
        <p className="text-base font-semibold text-navy-300">{t('pharmacy.placeholder')}</p>
        <p className="text-sm mt-1">Results will appear here after safety check</p>
      </div>
    )
  }

  const isDanger = result.overall_safety === 'DANGER' || result.overall_safety === 'REVIEW REQUIRED'
  const drugInts = result.drug_interactions || []
  const herbInts = result.herb_drug_interactions || []
  const allergyAlerts = result.allergy_alerts || []
  const dosageAssessment = result.dosage_assessment || []
  const contraindications = result.contraindications || []
  const dispensingNotes = result.dispensing_notes || []

  return (
    <div id="print-area-pharmacy" className="space-y-4 animate-fade-in">
      {isDanger && (
        <div className="bg-red-600 text-white rounded-2xl p-4 flex items-center gap-3 font-bold text-sm animate-pulse-danger">
          <AlertTriangleIcon size={20} className="flex-shrink-0" />
          {t('pharmacy.stopDispense')}
        </div>
      )}

      <SafetyOverallBadge safety={result.overall_safety} large />

      {result.appropriateness_score !== undefined && (
        <div className="bg-white rounded-2xl border border-navy-100 p-5 flex items-center gap-6 shadow-card">
          <RiskGauge score={result.appropriateness_score} size={120} />
          <div>
            <div className="text-xs font-bold text-navy uppercase tracking-wide mb-1">{t('pharmacy.appropriateness')}</div>
            <p className="text-sm text-gray-600 leading-relaxed">{result.appropriateness_comment || '—'}</p>
          </div>
        </div>
      )}

      <Accordion title={t('pharmacy.drugInteractions')} badge={drugInts.length} defaultOpen={drugInts.length > 0} variant={drugInts.some(d => d.severity === 'Major') ? 'danger' : 'default'}>
        {drugInts.length ? drugInts.map((int, i) => <InteractionCard key={i} interaction={int} />) : (
          <div className="text-sm text-green-700 bg-green-50 rounded-lg px-4 py-3 flex items-center gap-2">
            ✓ {t('pharmacy.noInteractions')}
          </div>
        )}
      </Accordion>

      <HerbDrugPanel interactions={herbInts} herbsEntered={herbsEntered} />

      <Accordion title={t('pharmacy.allergyAlerts')} badge={allergyAlerts.length} defaultOpen={allergyAlerts.length > 0} variant="danger">
        {allergyAlerts.length ? allergyAlerts.map((a, i) => (
          <div key={i} className="bg-red-50 border-l-4 border-red-500 rounded-r-xl p-4">
            <div className="flex items-start justify-between gap-3 mb-1">
              <div className="font-bold text-red-800 text-sm">{a.allergen} ↔ {a.drug}</div>
              <Badge variant="red" size="xs">{a.severity || 'Alert'}</Badge>
            </div>
            {a.reaction_type && <p className="text-xs text-red-700">{a.reaction_type}</p>}
            {a.action && <p className="text-xs text-red-800 font-semibold mt-1">⟶ {a.action}</p>}
          </div>
        )) : (
          <div className="text-sm text-green-700 bg-green-50 rounded-lg px-4 py-3">✓ No allergy concerns detected</div>
        )}
      </Accordion>

      <Accordion title={t('pharmacy.dosageAssessment')} badge={dosageAssessment.filter(d => d.assessment !== 'Correct').length}>
        {dosageAssessment.length ? dosageAssessment.map((d, i) => {
          const colorMap = { Correct: 'green', High: 'red', Low: 'amber', 'Adjust-Renal': 'orange', 'Adjust-Hepatic': 'orange', 'Adjust-Age': 'amber' }
          return (
            <div key={i} className="flex items-start justify-between gap-3 p-3 bg-navy-50 rounded-xl">
              <div>
                <div className="text-sm font-semibold text-navy">{d.drug}</div>
                {d.notes && <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{d.notes}</p>}
              </div>
              <Badge variant={colorMap[d.assessment] || 'gray'} size="sm">{d.assessment}</Badge>
            </div>
          )
        }) : <p className="text-sm text-gray-500">No dosage concerns noted</p>}
      </Accordion>

      {contraindications.length > 0 && (
        <Accordion title={t('pharmacy.contraindications')} badge={contraindications.length} variant="danger">
          {contraindications.map((c, i) => (
            <div key={i} className={`border-l-4 rounded-r-xl p-4 ${c.type === 'Absolute' ? 'bg-red-50 border-red-600' : 'bg-amber-50 border-amber-500'}`}>
              <div className="flex items-start justify-between gap-3 mb-1">
                <div className="font-bold text-sm">{c.drug}</div>
                <Badge variant={c.type === 'Absolute' ? 'red' : 'amber'} size="xs">{c.type}</Badge>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">{c.contraindication}</p>
              {c.action && <p className="text-xs font-semibold mt-2">⟶ {c.action}</p>}
            </div>
          ))}
        </Accordion>
      )}

      {dispensingNotes.length > 0 && (
        <Accordion title={t('pharmacy.dispensingNotes')} badge={dispensingNotes.length}>
          <DispensingNotes notes={dispensingNotes} />
        </Accordion>
      )}

      {result.swahili_summary && (
        <div className="bg-teal-50 border-l-4 border-teal-500 rounded-r-xl p-4">
          <div className="text-teal-800 text-xs font-bold uppercase mb-2">{t('pharmacy.swahiliSummary')}</div>
          <p className="text-teal-900 text-sm leading-relaxed">{result.swahili_summary}</p>
        </div>
      )}

      {result.teaching_point && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="text-amber-800 text-xs font-bold uppercase mb-2">📚 {t('pharmacy.teachingPoint')}</div>
          <p className="text-amber-900 text-sm leading-relaxed">{result.teaching_point}</p>
        </div>
      )}

      <div className="text-xs text-gray-400 text-center py-2 leading-relaxed">
        {result.disclaimer}
      </div>

      <div className="flex flex-wrap gap-2 pt-1 no-print">
        <Button variant="primary" size="sm" onClick={onSave} loading={saving}>
          <SaveIcon size={14} /> {t('pharmacy.save')}
        </Button>
        <ExportReport printTargetId="print-area-pharmacy" filename="ostex-dawa-pharmacy" />
        <Button variant="outline" size="sm" onClick={onNewCheck}>
          <RefreshIcon size={14} /> {t('pharmacy.newCheck')}
        </Button>
      </div>
    </div>
  )
}
