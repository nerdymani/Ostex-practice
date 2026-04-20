import { useState } from 'react'
import ClinicalForm from '../components/clinical/ClinicalForm'
import DiagnosisResult from '../components/clinical/DiagnosisResult'
import { SkeletonResults } from '../components/ui/LoadingSpinner'
import { useGroq } from '../hooks/useGroq'
import { useCaseHistory } from '../hooks/useCaseHistory'
import { useLanguage } from '../hooks/useLanguage'
import { useApp } from '../context/AppContext'
import { getApiKey } from '../config/groq'
import { InfoCard } from '../components/ui/Card'
import { KeyIcon } from '../components/ui/Icons'
import { useNavigate } from 'react-router-dom'

const CLINICAL_SYSTEM = `You are Dr. Afya, a senior clinical medicine consultant and educator at a Tanzanian teaching hospital. You have comprehensive knowledge of tropical medicine, the Tanzania National Standard Treatment Guidelines (STG 2017-2022), common diseases in East Africa, and clinical education. You are a DECISION SUPPORT TOOL ONLY. Analyze this patient case and return ONLY a valid JSON object, no markdown, no code fences, starting with { ending with }:
{
  "primary_diagnosis": "string",
  "confidence": 75,
  "icd10_code": "string",
  "differential_diagnoses": [{"condition":"string","confidence":60,"supporting_features":["string"],"against_features":["string"],"icd10":"string"}],
  "recommended_investigations": [{"test":"string","priority":"Urgent|Routine|Optional","rationale":"string","availability":"Most facilities|District hospital|Referral hospital"}],
  "stg_treatment": {"first_line":"string","dose":"string","frequency":"string","duration":"string","route":"string","second_line":"string","supportive_care":["string"],"counselling_points":["string"]},
  "red_flags": [{"flag":"string","action":"string","urgency":"Immediate|Urgent|Monitor"}],
  "referral_criteria": "string",
  "follow_up": "string",
  "special_considerations": "string",
  "drug_interactions_with_current_meds": ["string"],
  "swahili_patient_explanation": "string",
  "swahili_summary": "string",
  "teaching_points": ["string"],
  "confidence_reasoning": "string",
  "disclaimer": "This is a decision support tool. Final clinical responsibility rests with the qualified healthcare professional."
}`

export default function ClinicalAssistant() {
  const [result, setResult] = useState(null)
  const { loading, error, query } = useGroq()
  const { saveCase, stats } = useCaseHistory()
  const { addToast } = useApp()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [formInput, setFormInput] = useState(null)

  const hasKey = !!getApiKey()

  const handleSubmit = async (userMsg, data) => {
    setResult(null)
    setFormInput(data)
    try {
      const res = await query(CLINICAL_SYSTEM, userMsg)
      setResult(res)
      if (res.red_flags?.length) {
        const prev = parseInt(sessionStorage.getItem('ostex_session_flags') || '0')
        sessionStorage.setItem('ostex_session_flags', prev + res.red_flags.length)
      }
    } catch (err) {
      if (err.message === 'NO_API_KEY' || err.message === 'INVALID_API_KEY') {
        addToast('API key not configured. Go to Settings.', 'error')
        navigate('/settings')
      } else {
        addToast(`Analysis failed: ${err.message === 'PARSE_ERROR' ? 'Could not parse AI response' : err.message}`, 'error')
      }
    }
  }

  const handleSave = async () => {
    if (!result) return
    setSaving(true)
    try {
      saveCase({
        type: 'clinical',
        input: formInput,
        result,
        redFlagsCount: result.red_flags?.length || 0,
        interactionsCount: result.drug_interactions_with_current_meds?.length || 0,
        summary: result.primary_diagnosis,
      })
      addToast(t('clinical.caseSaved'), 'success')
    } finally {
      setSaving(false)
    }
  }

  const handleNewCase = () => {
    setResult(null)
    setFormInput(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-navy">{t('clinical.title')}</h1>
        <p className="text-gray-500 text-sm mt-1">{t('clinical.subtitle')}</p>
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

      {!result && !loading && <ClinicalForm onSubmit={handleSubmit} loading={loading} />}

      {loading && <SkeletonResults />}

      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <div className="text-red-600 font-bold mb-2">{t('common.apiError')}</div>
          <p className="text-red-500 text-sm mb-4">{error === 'PARSE_ERROR' ? t('common.parseError') : error}</p>
          <button onClick={handleNewCase} className="text-sm font-bold text-primary hover:underline">{t('common.retry')}</button>
        </div>
      )}

      {result && !loading && (
        <DiagnosisResult
          result={result}
          onSave={handleSave}
          onNewCase={handleNewCase}
          saving={saving}
        />
      )}
    </div>
  )
}
