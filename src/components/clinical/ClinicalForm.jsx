import { useState } from 'react'
import Button from '../ui/Button'
import { useLanguage } from '../../hooks/useLanguage'
import { XIcon, PlusIcon, CheckIcon } from '../ui/Icons'

const CHRONIC = ['Diabetes', 'Hypertension', 'HIV/AIDS', 'Tuberculosis', 'Malaria', 'Asthma', 'CKD', 'Other']
const SYMPTOM_SUGGESTIONS = ['Fever', 'Cough', 'Headache', 'Diarrhoea', 'Vomiting', 'Chest pain', 'Shortness of breath', 'Rash', 'Joint pain', 'Dysuria', 'Abdominal pain', 'Fatigue', 'Weight loss', 'Night sweats', 'Jaundice']
const DURATION_UNITS = ['Hours', 'Days', 'Weeks', 'Months']

const defaultData = {
  age: '', sex: '', weight: '', allergies: '', chronicConditions: [],
  currentMedications: '', pregnancyStatus: '',
  chiefComplaint: '', durationValue: '', durationUnit: 'Days',
  bp_sys: '', bp_dia: '', temperature: '', pulse: '', rr: '', spo2: '',
  symptoms: [], additionalHistory: '', physicalExam: '',
}

function StepIndicator({ current, total, labels }) {
  return (
    <div className="flex items-center mb-8">
      {Array.from({ length: total }).map((_, i) => {
        const step = i + 1
        const done = current > step
        const active = current === step
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all
                ${done   ? 'bg-green-500 border-green-500 text-white'
                : active ? 'bg-primary border-primary text-white shadow-md'
                :          'bg-white border-navy-200 text-navy-400'}`}>
                {done ? <CheckIcon size={16} /> : step}
              </div>
              <span className={`text-xs mt-1 font-medium hidden sm:block ${active ? 'text-primary' : 'text-gray-400'}`}>
                {labels[i]}
              </span>
            </div>
            {i < total - 1 && (
              <div className={`flex-1 h-0.5 mx-3 mb-5 ${current > step ? 'bg-green-400' : 'bg-navy-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function TagInput({ tags, onChange, suggestions, placeholder }) {
  const [input, setInput] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)

  const add = (val) => {
    const v = val.trim()
    if (v && !tags.includes(v)) onChange([...tags, v])
    setInput('')
  }

  const filtered = suggestions?.filter(s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)) || []

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {tags.map(tag => (
          <span key={tag} className="tag bg-navy-100 text-navy">
            {tag}
            <button onClick={() => onChange(tags.filter(t => t !== tag))} className="ml-0.5 hover:text-red-600">
              <XIcon size={11} />
            </button>
          </span>
        ))}
      </div>
      <div className="relative">
        <input
          className="form-input"
          placeholder={placeholder || 'Type and press Enter'}
          value={input}
          onChange={e => { setInput(e.target.value); setShowSuggestions(true) }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(input) } }}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          onFocus={() => setShowSuggestions(true)}
        />
        {showSuggestions && filtered.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white rounded-xl border border-navy-200 shadow-xl max-h-48 overflow-y-auto">
            {filtered.map(s => (
              <button key={s} onMouseDown={() => add(s)} className="w-full text-left px-4 py-2 text-sm hover:bg-navy-50 text-navy">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ClinicalForm({ onSubmit, loading }) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState(defaultData)
  const { t } = useLanguage()

  const set = (field, value) => setData(prev => ({ ...prev, [field]: value }))

  const toggleChronic = (cond) => {
    set('chronicConditions', data.chronicConditions.includes(cond)
      ? data.chronicConditions.filter(c => c !== cond)
      : [...data.chronicConditions, cond])
  }

  const canProceed1 = data.age && data.sex
  const canProceed2 = data.chiefComplaint.length >= 5

  const handleSubmit = () => {
    const userMsg = buildUserMessage(data)
    onSubmit(userMsg, data)
  }

  const charLeft = 2000 - data.chiefComplaint.length

  return (
    <div>
      <StepIndicator
        current={step} total={3}
        labels={[t('clinical.step1'), t('clinical.step2'), t('clinical.step3')]}
      />

      {step === 1 && (
        <div className="bg-white rounded-2xl border border-navy-100 p-6 shadow-card animate-fade-in">
          <h2 className="text-base font-bold text-navy mb-5 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center">1</span>
            {t('clinical.patientInfo')}
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label">{t('clinical.age')} *</label>
              <input type="number" min="0" max="120" className="form-input" placeholder="e.g. 35"
                value={data.age} onChange={e => set('age', e.target.value)} />
            </div>
            <div>
              <label className="form-label">{t('clinical.weight')}</label>
              <input type="number" className="form-input" placeholder="kg"
                value={data.weight} onChange={e => set('weight', e.target.value)} />
            </div>
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.sex')} *</label>
            <div className="flex gap-3">
              {[['Male', t('clinical.male')], ['Female', t('clinical.female')], ['Other', t('clinical.other')]].map(([val, label]) => (
                <label key={val} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 cursor-pointer transition-all text-sm font-semibold
                  ${data.sex === val ? 'border-primary bg-primary-light text-primary' : 'border-navy-200 text-navy-400 hover:border-primary/40'}`}>
                  <input type="radio" name="sex" value={val} checked={data.sex === val} onChange={() => set('sex', val)} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.allergies')}</label>
            <input className="form-input" placeholder="e.g. Penicillin, Sulfa drugs, NKDA"
              value={data.allergies} onChange={e => set('allergies', e.target.value)} />
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.chronicConditions')}</label>
            <div className="flex flex-wrap gap-2">
              {CHRONIC.map(c => (
                <label key={c} className={`tag cursor-pointer border transition-all
                  ${data.chronicConditions.includes(c) ? 'bg-navy text-white border-navy' : 'bg-white text-navy-500 border-navy-200 hover:border-navy'}`}>
                  <input type="checkbox" checked={data.chronicConditions.includes(c)} onChange={() => toggleChronic(c)} className="sr-only" />
                  {c}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.currentMedications')}</label>
            <textarea className="form-textarea" rows={2} placeholder="List any medications currently being taken..."
              value={data.currentMedications} onChange={e => set('currentMedications', e.target.value)} />
          </div>

          {data.sex === 'Female' && (
            <div className="mt-4 animate-fade-in">
              <label className="form-label">{t('clinical.pregnancyStatus')}</label>
              <div className="flex gap-3">
                {[['Yes', t('clinical.yes')], ['No', t('clinical.no')], ['Unknown', t('clinical.unknown')]].map(([val, label]) => (
                  <label key={val} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 cursor-pointer transition-all text-sm font-semibold
                    ${data.pregnancyStatus === val ? 'border-primary bg-primary-light text-primary' : 'border-navy-200 text-navy-400 hover:border-primary/40'}`}>
                    <input type="radio" name="preg" value={val} checked={data.pregnancyStatus === val} onChange={() => set('pregnancyStatus', val)} className="sr-only" />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end mt-6">
            <Button variant="primary" size="lg" onClick={() => setStep(2)} disabled={!canProceed1}>
              {t('clinical.continue')}
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-2xl border border-navy-100 p-6 shadow-card animate-fade-in">
          <h2 className="text-base font-bold text-navy mb-5 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center">2</span>
            Hali ya Kliniki / Clinical Presentation
          </h2>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="form-label mb-0">{t('clinical.chiefComplaint')} *</label>
              <span className={`text-xs ${charLeft < 100 ? 'text-red-500' : 'text-gray-400'}`}>{data.chiefComplaint.length}/2000</span>
            </div>
            <textarea className="form-textarea" rows={3} maxLength={2000}
              placeholder="Describe the main reason for the patient's visit in detail..."
              value={data.chiefComplaint} onChange={e => set('chiefComplaint', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label className="form-label">{t('clinical.duration')}</label>
              <div className="flex gap-2">
                <input type="number" min="1" className="form-input w-24 flex-shrink-0" placeholder="0"
                  value={data.durationValue} onChange={e => set('durationValue', e.target.value)} />
                <select className="form-select flex-1"
                  value={data.durationUnit} onChange={e => set('durationUnit', e.target.value)}>
                  {DURATION_UNITS.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.vitalSigns')} <span className="text-gray-400 font-normal normal-case text-xs">(optional)</span></label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { id: 'bp_sys',      label: 'SBP (mmHg)',  placeholder: '120' },
                { id: 'bp_dia',      label: 'DBP (mmHg)',  placeholder: '80' },
                { id: 'temperature', label: 'Temp (°C)',   placeholder: '37.0' },
                { id: 'pulse',       label: 'Pulse (bpm)', placeholder: '80' },
                { id: 'rr',          label: 'RR (/min)',   placeholder: '16' },
                { id: 'spo2',        label: 'SpO₂ (%)',    placeholder: '98' },
              ].map(({ id, label, placeholder }) => (
                <div key={id}>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{label}</label>
                  <input type="number" className="form-input" placeholder={placeholder}
                    value={data[id]} onChange={e => set(id, e.target.value)} />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.symptoms')}</label>
            <TagInput tags={data.symptoms} onChange={v => set('symptoms', v)} suggestions={SYMPTOM_SUGGESTIONS} placeholder="Type symptom + Enter or choose from suggestions" />
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.additionalHistory')}</label>
            <textarea className="form-textarea" rows={2}
              placeholder="Travel history, family history, social history, relevant PMH..."
              value={data.additionalHistory} onChange={e => set('additionalHistory', e.target.value)} />
          </div>

          <div className="mt-4">
            <label className="form-label">{t('clinical.physicalExam')} <span className="text-gray-400 font-normal normal-case text-xs">(optional)</span></label>
            <textarea className="form-textarea" rows={2}
              placeholder="General, cardiovascular, respiratory, abdominal, neuro examination findings..."
              value={data.physicalExam} onChange={e => set('physicalExam', e.target.value)} />
          </div>

          <div className="flex justify-between mt-6">
            <Button variant="outline" size="lg" onClick={() => setStep(1)}>{t('clinical.back')}</Button>
            <Button variant="primary" size="lg" onClick={() => setStep(3)} disabled={!canProceed2}>{t('clinical.continue')}</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white rounded-2xl border border-navy-100 p-6 shadow-card animate-fade-in">
          <h2 className="text-base font-bold text-navy mb-5 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center">3</span>
            {t('clinical.review')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-6">
            <ReviewRow label={t('clinical.age')} value={`${data.age} years`} />
            <ReviewRow label={t('clinical.sex')} value={data.sex} />
            {data.weight && <ReviewRow label={t('clinical.weight')} value={`${data.weight} kg`} />}
            {data.allergies && <ReviewRow label={t('clinical.allergies')} value={data.allergies} />}
            {data.chronicConditions.length > 0 && <ReviewRow label={t('clinical.chronicConditions')} value={data.chronicConditions.join(', ')} />}
            {data.pregnancyStatus && <ReviewRow label={t('clinical.pregnancyStatus')} value={data.pregnancyStatus} />}
            <ReviewRow label={t('clinical.chiefComplaint')} value={data.chiefComplaint} wide />
            {data.durationValue && <ReviewRow label={t('clinical.duration')} value={`${data.durationValue} ${data.durationUnit}`} />}
            {data.symptoms.length > 0 && <ReviewRow label={t('clinical.symptoms')} value={data.symptoms.join(', ')} />}
            {(data.bp_sys || data.temperature || data.pulse) && (
              <ReviewRow label={t('clinical.vitalSigns')} value={[
                data.bp_sys && `BP ${data.bp_sys}/${data.bp_dia}`,
                data.temperature && `T ${data.temperature}°C`,
                data.pulse && `P ${data.pulse}`,
                data.rr && `RR ${data.rr}`,
                data.spo2 && `SpO₂ ${data.spo2}%`,
              ].filter(Boolean).join(' · ')} />
            )}
            {data.additionalHistory && <ReviewRow label={t('clinical.additionalHistory')} value={data.additionalHistory} wide />}
            {data.physicalExam && <ReviewRow label={t('clinical.physicalExam')} value={data.physicalExam} wide />}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-xs text-amber-800">
            <strong>⚠ {t('common.disclaimer')}</strong>
          </div>

          <Button variant="primary" size="xl" className="w-full" onClick={handleSubmit} loading={loading}>
            {loading ? t('clinical.analysing') : t('clinical.analyseCase')}
          </Button>

          <div className="flex justify-start mt-4">
            <Button variant="ghost" size="sm" onClick={() => setStep(2)}>{t('clinical.back')}</Button>
          </div>
        </div>
      )}
    </div>
  )
}

function ReviewRow({ label, value, wide = false }) {
  return (
    <div className={`bg-navy-50 rounded-xl p-3 ${wide ? 'sm:col-span-2' : ''}`}>
      <div className="text-xs font-bold text-navy-400 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-sm text-navy font-medium">{value || '—'}</div>
    </div>
  )
}

function buildUserMessage(d) {
  const vitals = [
    d.bp_sys && `BP ${d.bp_sys}/${d.bp_dia} mmHg`,
    d.temperature && `Temp ${d.temperature}°C`,
    d.pulse && `Pulse ${d.pulse} bpm`,
    d.rr && `RR ${d.rr}/min`,
    d.spo2 && `SpO₂ ${d.spo2}%`,
  ].filter(Boolean)

  return [
    `PATIENT: ${d.age}y ${d.sex}${d.weight ? `, ${d.weight}kg` : ''}`,
    d.allergies ? `Allergies: ${d.allergies}` : null,
    d.chronicConditions.length ? `Chronic conditions: ${d.chronicConditions.join(', ')}` : null,
    d.currentMedications ? `Current medications: ${d.currentMedications}` : null,
    d.pregnancyStatus ? `Pregnancy status: ${d.pregnancyStatus}` : null,
    '',
    `CHIEF COMPLAINT: ${d.chiefComplaint}`,
    d.durationValue ? `Duration: ${d.durationValue} ${d.durationUnit}` : null,
    d.symptoms.length ? `Key symptoms: ${d.symptoms.join(', ')}` : null,
    vitals.length ? `Vitals: ${vitals.join(', ')}` : null,
    d.additionalHistory ? `Additional history: ${d.additionalHistory}` : null,
    d.physicalExam ? `Physical examination: ${d.physicalExam}` : null,
  ].filter(v => v !== null).join('\n')
}
