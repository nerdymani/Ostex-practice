import { useState } from 'react'
import ConfidenceBar from '../ui/ConfidenceBar'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import DifferentialTable from './DifferentialTable'
import STGTreatment from './STGTreatment'
import RedFlagAlert from './RedFlagAlert'
import TeachingPoint from './TeachingPoint'
import ExportReport from '../shared/ExportReport'
import { PriorityBadge, AvailabilityBadge } from '../ui/Badge'
import { useLanguage } from '../../hooks/useLanguage'
import { SaveIcon, RefreshIcon, InfoIcon, AlertTriangleIcon } from '../ui/Icons'

const TABS = ['diagnosis', 'treatment', 'investigations', 'actions']

export default function DiagnosisResult({ result, onSave, onNewCase, saving }) {
  const [activeTab, setActiveTab] = useState('diagnosis')
  const [expanded, setExpanded] = useState(false)
  const { t } = useLanguage()

  if (!result) return null

  const tabLabels = {
    diagnosis:      t('clinical.diagnosis'),
    treatment:      t('clinical.treatment'),
    investigations: t('clinical.investigations'),
    actions:        t('clinical.actions'),
  }

  const immediateFlags = (result.red_flags || []).filter(f => f.urgency === 'Immediate')

  return (
    <div id="print-area" className="animate-fade-in">
      {immediateFlags.length > 0 && <RedFlagAlert redFlags={immediateFlags} />}

      {/* Primary diagnosis header */}
      <div className="bg-navy rounded-2xl p-6 mb-4 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="text-white/60 text-xs uppercase tracking-widest mb-1">{t('clinical.primaryDiagnosis')}</div>
            <div className="text-white font-black text-2xl leading-tight">{result.primary_diagnosis}</div>
            {result.icd10_code && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-white/50 text-xs">ICD-10:</span>
                <Badge variant="orange" size="sm">{result.icd10_code}</Badge>
              </div>
            )}
          </div>
          <div className="text-center sm:text-right flex-shrink-0">
            <div className="text-white/60 text-xs uppercase tracking-wide mb-2">{t('clinical.confidence')}</div>
            <div className={`text-5xl font-black ${result.confidence >= 80 ? 'text-green-400' : result.confidence >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
              {result.confidence}<span className="text-2xl">%</span>
            </div>
          </div>
        </div>

        {result.confidence_reasoning && (
          <div className="mt-4">
            <ConfidenceBar value={result.confidence} showValue={false} colorOverride="bg-primary" />
            <button onClick={() => setExpanded(v => !v)} className="text-white/50 text-xs mt-2 flex items-center gap-1 hover:text-white">
              <InfoIcon size={12} /> {expanded ? 'Hide' : 'Show'} confidence reasoning
            </button>
            {expanded && <p className="text-white/70 text-xs mt-2 leading-relaxed">{result.confidence_reasoning}</p>}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-px mb-4 border-b border-navy-100 no-print">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`result-tab whitespace-nowrap ${activeTab === tab ? 'result-tab-active' : 'result-tab-inactive'}`}
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>

      <div className="animate-fade-in">
        {activeTab === 'diagnosis' && (
          <div className="space-y-4">
            {/* Primary highlight */}
            <div className="border-2 border-primary rounded-2xl p-5 bg-primary-50">
              <div className="text-primary text-xs font-bold uppercase tracking-wide mb-1">Most Likely Diagnosis</div>
              <div className="text-navy font-bold text-lg">{result.primary_diagnosis}</div>
              {result.icd10_code && <div className="text-gray-500 text-sm mt-1">ICD-10: {result.icd10_code}</div>}
            </div>
            <div>
              <h3 className="text-xs font-bold text-navy uppercase tracking-wide mb-3">{t('clinical.differential')}</h3>
              <DifferentialTable differentials={result.differential_diagnoses || []} />
            </div>
          </div>
        )}

        {activeTab === 'treatment' && (
          <STGTreatment treatment={result.stg_treatment || {}} />
        )}

        {activeTab === 'investigations' && (
          <InvestigationsTab investigations={result.recommended_investigations || []} />
        )}

        {activeTab === 'actions' && (
          <ActionsTab result={result} />
        )}
      </div>

      {/* Teaching points + swahili */}
      <div className="mt-6">
        <TeachingPoint points={result.teaching_points || []} swahiliExplanation={result.swahili_patient_explanation} />
      </div>

      {result.swahili_summary && (
        <div className="mt-4 bg-teal-50 border-l-4 border-teal-500 rounded-r-xl p-4">
          <div className="text-teal-800 text-xs font-bold uppercase mb-2">Muhtasari / Summary (Kiswahili)</div>
          <p className="text-teal-900 text-sm leading-relaxed">{result.swahili_summary}</p>
        </div>
      )}

      <div className="mt-4 p-4 bg-navy-50 rounded-xl border border-navy-100 text-xs text-gray-500 text-center leading-relaxed">
        {result.disclaimer || t('common.disclaimer')}
      </div>

      {/* Action buttons */}
      <div className="mt-6 flex flex-wrap gap-3 no-print">
        <Button variant="primary" size="md" onClick={onSave} loading={saving}>
          <SaveIcon size={15} /> {t('clinical.saveCase')}
        </Button>
        <ExportReport printTargetId="print-area" filename="ostex-dawa-clinical" />
        <Button variant="outline" size="md" onClick={onNewCase}>
          <RefreshIcon size={15} /> {t('clinical.newCase')}
        </Button>
      </div>
    </div>
  )
}

function InvestigationsTab({ investigations }) {
  const groups = { Urgent: [], Routine: [], Optional: [] }
  investigations.forEach(inv => { (groups[inv.priority] || groups.Routine).push(inv) })

  const headerColors = {
    Urgent:   'bg-red-600 text-white',
    Routine:  'bg-amber-500 text-white',
    Optional: 'bg-blue-500 text-white',
  }

  return (
    <div className="space-y-5">
      {Object.entries(groups).filter(([, items]) => items.length).map(([priority, items]) => (
        <div key={priority} className="rounded-xl overflow-hidden border border-navy-100">
          <div className={`px-4 py-2.5 font-bold text-sm flex items-center gap-2 ${headerColors[priority]}`}>
            <AlertTriangleIcon size={14} />
            {priority} ({items.length})
          </div>
          <div className="divide-y divide-navy-100">
            {items.map((inv, i) => (
              <div key={i} className="px-4 py-3 bg-white flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-navy">{inv.test}</div>
                  {inv.rationale && <div className="text-xs text-gray-500 mt-0.5 leading-relaxed">{inv.rationale}</div>}
                </div>
                <AvailabilityBadge avail={inv.availability} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ActionsTab({ result }) {
  const allFlags = result.red_flags || []
  const nonImmediate = allFlags.filter(f => f.urgency !== 'Immediate')

  return (
    <div className="space-y-4">
      {nonImmediate.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-navy uppercase tracking-wide mb-3">Red Flags — Monitor</h3>
          <RedFlagAlert redFlags={nonImmediate} />
        </div>
      )}

      {result.referral_criteria && (
        <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r-xl p-4">
          <div className="text-amber-800 font-bold text-xs uppercase mb-2">Referral Criteria</div>
          <p className="text-amber-900 text-sm leading-relaxed">{result.referral_criteria}</p>
        </div>
      )}

      {result.follow_up && (
        <div className="bg-blue-50 border-l-4 border-blue-400 rounded-r-xl p-4">
          <div className="text-blue-800 font-bold text-xs uppercase mb-2">Follow-Up</div>
          <p className="text-blue-900 text-sm leading-relaxed">{result.follow_up}</p>
        </div>
      )}

      {result.special_considerations && (
        <div className="bg-navy-50 border-l-4 border-navy rounded-r-xl p-4">
          <div className="text-navy font-bold text-xs uppercase mb-2">Special Considerations</div>
          <p className="text-navy text-sm leading-relaxed">{result.special_considerations}</p>
        </div>
      )}

      {result.drug_interactions_with_current_meds?.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-red-800 font-bold text-xs uppercase mb-3">Drug Interactions with Current Medications</div>
          <ul className="space-y-1">
            {result.drug_interactions_with_current_meds.map((d, i) => (
              <li key={i} className="text-sm text-red-800 flex items-start gap-2">
                <span className="text-red-400 mt-0.5">•</span>{d}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
