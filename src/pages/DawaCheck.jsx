import { useState } from 'react'
import PrescriptionForm from '../components/pharmacy/PrescriptionForm'
import SafetyResult from '../components/pharmacy/SafetyResult'
import { SkeletonResults } from '../components/ui/LoadingSpinner'
import { useGroq } from '../hooks/useGroq'
import { useCaseHistory } from '../hooks/useCaseHistory'
import { useLanguage } from '../hooks/useLanguage'
import { useApp } from '../context/AppContext'
import { getApiKey } from '../config/groq'
import { InfoCard } from '../components/ui/Card'
import { KeyIcon } from '../components/ui/Icons'
import { useNavigate } from 'react-router-dom'

const DAWA_SYSTEM = `You are PharmD Dawa, a senior clinical pharmacist at Muhimbili National Hospital in Dar es Salaam, Tanzania. You have expert knowledge of: drug-drug interactions, herb-drug interactions (especially East African traditional medicines including Mlonge/Moringa, Mvuje/Asafoetida, Mwarobaini/Neem, African Ginger/Tangawizi, Aloe Vera), dosage adjustments for renal and hepatic impairment, the Tanzania Standard Treatment Guidelines, WHO Essential Medicines List, and common drugs used in Tanzania. You are a DECISION SUPPORT TOOL ONLY. Analyze this prescription and return ONLY valid JSON, no markdown, no code fences, starting with { ending with }:
{
  "overall_safety": "SAFE|CAUTION|REVIEW REQUIRED|DANGER",
  "safety_score": 85,
  "drug_interactions": [{"drugs":["DrugA","DrugB"],"severity":"Major|Moderate|Minor","mechanism":"string","clinical_effect":"string","recommendation":"string","management":"string"}],
  "herb_drug_interactions": [{"herb_swahili":"string","herb_latin":"string","drug":"string","severity":"Major|Moderate|Minor","mechanism":"string","cyp450_pathway":"string","clinical_effect":"string","recommendation":"string"}],
  "allergy_alerts": [{"allergen":"string","drug":"string","reaction_type":"string","severity":"string","action":"string"}],
  "dosage_assessment": [{"drug":"string","assessment":"Correct|High|Low|Adjust-Renal|Adjust-Hepatic|Adjust-Age","notes":"string"}],
  "contraindications": [{"drug":"string","contraindication":"string","type":"Absolute|Relative","action":"string"}],
  "dispensing_notes": [{"drug":"string","note":"string","counselling":"string"}],
  "appropriateness_score": 90,
  "appropriateness_comment": "string",
  "swahili_summary": "string",
  "teaching_point": "string",
  "disclaimer": "This is a decision support tool. Final dispensing responsibility rests with a qualified pharmacist."
}`

export default function DawaCheck() {
  const [result, setResult] = useState(null)
  const [herbsEntered, setHerbsEntered] = useState(false)
  const [formInput, setFormInput] = useState(null)
  const { loading, error, query } = useGroq()
  const { saveCase } = useCaseHistory()
  const { addToast } = useApp()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)

  const hasKey = !!getApiKey()

  const handleSubmit = async (userMsg, data) => {
    setResult(null)
    setFormInput(data)
    setHerbsEntered(data.herbs?.length > 0)
    try {
      const res = await query(DAWA_SYSTEM, userMsg)
      setResult(res)
      if (res.drug_interactions?.some(d => d.severity === 'Major')) {
        const prev = parseInt(sessionStorage.getItem('ostex_session_flags') || '0')
        sessionStorage.setItem('ostex_session_flags', prev + 1)
      }
    } catch (err) {
      if (err.message === 'NO_API_KEY' || err.message === 'INVALID_API_KEY') {
        addToast('API key not configured. Go to Settings.', 'error')
        navigate('/settings')
      } else {
        addToast(`Check failed: ${err.message === 'PARSE_ERROR' ? 'Could not parse AI response' : err.message}`, 'error')
      }
    }
  }

  const handleSave = async () => {
    if (!result) return
    setSaving(true)
    try {
      saveCase({
        type: 'pharmacy',
        input: formInput,
        result,
        interactionsCount: (result.drug_interactions?.length || 0) + (result.herb_drug_interactions?.length || 0),
        redFlagsCount: result.allergy_alerts?.length || 0,
        summary: result.overall_safety,
      })
      addToast(t('pharmacy.save') + ' — case saved', 'success')
    } finally {
      setSaving(false)
    }
  }

  const handleNewCheck = () => {
    setResult(null)
    setFormInput(null)
    setHerbsEntered(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-navy">{t('pharmacy.title')}</h1>
        <p className="text-gray-500 text-sm mt-1">{t('pharmacy.subtitle')}</p>
      </div>

      {!hasKey && (
        <div className="mb-6">
          <InfoCard variant="orange">
            <div className="flex items-start gap-2">
              <KeyIcon size={16} className="flex-shrink-0 mt-0.5 text-primary" />
              <div>
                <strong>{t('common.noApiKey')}</strong>
                <button onClick={() => navigate('/settings')} className="ml-2 text-primary font-bold hover:underline">
                  {t('common.goToSettings')} →
                </button>
              </div>
            </div>
          </InfoCard>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Form */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-1">
            <div className="w-2 h-6 bg-primary rounded-full" />
            <h2 className="font-bold text-navy">{t('pharmacy.enterPrescription')}</h2>
          </div>
          <PrescriptionForm onSubmit={handleSubmit} loading={loading} />
        </div>

        {/* Right: Results */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-1">
            <div className="w-2 h-6 bg-navy rounded-full" />
            <h2 className="font-bold text-navy">Matokeo ya Ukaguzi / Safety Results</h2>
          </div>

          <div className="bg-white rounded-2xl border border-navy-100 p-5 shadow-card min-h-[400px]">
            {loading && <SkeletonResults />}

            {error && !loading && (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">⚠️</div>
                <div className="text-red-600 font-bold mb-2">{t('common.apiError')}</div>
                <p className="text-red-500 text-sm">{error === 'PARSE_ERROR' ? t('common.parseError') : error}</p>
              </div>
            )}

            {!loading && !error && (
              <SafetyResult
                result={result}
                herbsEntered={herbsEntered}
                onSave={handleSave}
                onNewCheck={handleNewCheck}
                saving={saving}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
