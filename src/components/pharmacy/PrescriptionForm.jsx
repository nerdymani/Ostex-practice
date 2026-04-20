import { useState } from 'react'
import Button from '../ui/Button'
import { useLanguage } from '../../hooks/useLanguage'
import { PlusIcon, XIcon, TagIcon } from '../ui/Icons'

const FREQS = ['OD', 'BD', 'TDS', 'QDS', 'PRN', 'STAT', 'Weekly', 'Monthly']
const ROUTES = ['PO', 'IV', 'IM', 'SC', 'TOP', 'INH', 'SL', 'PR']
const HERBAL_SUGGESTIONS = ['Mlonge / Moringa', 'Mwarobaini / Neem', 'Aloe Vera', 'Tangawizi / Ginger', 'Mvuje / Asafoetida', 'Msimbo / African Pepper', 'Uvumba / Frankincense', 'Neem Oil']
const MAX_DRUGS = 6

const newDrug = (id) => ({ id, name: '', dose: '', frequency: 'BD', route: 'PO', duration: '' })

function TagInput({ tags, onAdd, onRemove, suggestions, placeholder }) {
  const [input, setInput] = useState('')
  const [showSugg, setShowSugg] = useState(false)
  const filtered = suggestions?.filter(s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)) || []

  const add = (val) => {
    const v = val.trim()
    if (v && !tags.includes(v)) onAdd(v)
    setInput('')
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {tags.map(tag => (
          <span key={tag} className="tag bg-amber-100 text-amber-800 border border-amber-200">
            <TagIcon size={10} /> {tag}
            <button onClick={() => onRemove(tag)} className="ml-0.5 hover:text-red-600"><XIcon size={10} /></button>
          </span>
        ))}
      </div>
      <div className="relative">
        <input className="form-input" placeholder={placeholder} value={input}
          onChange={e => { setInput(e.target.value); setShowSugg(true) }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(input) } }}
          onFocus={() => setShowSugg(true)}
          onBlur={() => setTimeout(() => setShowSugg(false), 150)} />
        {showSugg && filtered.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white rounded-xl border border-navy-200 shadow-xl max-h-44 overflow-y-auto">
            {filtered.map(s => (
              <button key={s} onMouseDown={() => add(s)} className="w-full text-left px-4 py-2 text-sm hover:bg-amber-50 text-navy">🌿 {s}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function PrescriptionForm({ onSubmit, loading }) {
  const { t } = useLanguage()
  const [patient, setPatient] = useState({ age: '', sex: '', weight: '', pregnancy: '', kidneyDisease: false, liverDisease: false, indication: '' })
  const [allergies, setAllergies] = useState([])
  const [herbs, setHerbs] = useState([])
  const [drugs, setDrugs] = useState([newDrug(1)])

  const setP = (field, val) => setPatient(prev => ({ ...prev, [field]: val }))

  const addDrug = () => {
    if (drugs.length < MAX_DRUGS) setDrugs(prev => [...prev, newDrug(Date.now())])
  }
  const removeDrug = (id) => setDrugs(prev => prev.filter(d => d.id !== id))
  const updateDrug = (id, field, val) => setDrugs(prev => prev.map(d => d.id === id ? { ...d, [field]: val } : d))

  const canSubmit = drugs[0]?.name.trim().length > 0

  const handleSubmit = () => {
    const activeDrugs = drugs.filter(d => d.name.trim())
    const userMsg = [
      `PATIENT: ${patient.age || 'Age unknown'}y ${patient.sex || ''}${patient.weight ? ` ${patient.weight}kg` : ''}`,
      allergies.length ? `Allergies: ${allergies.join(', ')}` : 'Allergies: None stated',
      `Kidney disease: ${patient.kidneyDisease ? 'YES' : 'No'} | Liver disease: ${patient.liverDisease ? 'YES' : 'No'}`,
      patient.sex === 'Female' && patient.pregnancy ? `Pregnancy: ${patient.pregnancy}` : null,
      herbs.length ? `Herbal/traditional medicines: ${herbs.join(', ')}` : 'Herbal medicines: None',
      patient.indication ? `Indication/diagnosis: ${patient.indication}` : null,
      '',
      'PRESCRIPTION:',
      ...activeDrugs.map((d, i) => `${i + 1}. ${d.name}${d.dose ? ` ${d.dose}` : ''} ${d.frequency} ${d.route}${d.duration ? ` × ${d.duration}` : ''}`),
    ].filter(v => v !== null).join('\n')
    onSubmit(userMsg, { patient, allergies, herbs, drugs: activeDrugs })
  }

  return (
    <div className="space-y-4">
      {/* Patient Details */}
      <div className="bg-white rounded-2xl border border-navy-100 p-5 shadow-card">
        <h3 className="text-sm font-bold text-navy mb-4 uppercase tracking-wide">{t('pharmacy.patientDetails')}</h3>

        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="form-label">{t('pharmacy.age')}</label>
            <input type="number" className="form-input" placeholder="Age"
              value={patient.age} onChange={e => setP('age', e.target.value)} />
          </div>
          <div>
            <label className="form-label">{t('pharmacy.sex')}</label>
            <select className="form-select" value={patient.sex} onChange={e => setP('sex', e.target.value)}>
              <option value="">—</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div>
            <label className="form-label">{t('pharmacy.weight')}</label>
            <input type="number" className="form-input" placeholder="kg"
              value={patient.weight} onChange={e => setP('weight', e.target.value)} />
          </div>
        </div>

        {patient.sex === 'Female' && (
          <div className="mb-3 animate-fade-in">
            <label className="form-label">Pregnancy Status</label>
            <select className="form-select" value={patient.pregnancy} onChange={e => setP('pregnancy', e.target.value)}>
              <option value="">— Select —</option>
              <option value="Pregnant">Pregnant</option>
              <option value="Not pregnant">Not pregnant</option>
              <option value="Breastfeeding">Breastfeeding</option>
              <option value="Unknown">Unknown</option>
            </select>
          </div>
        )}

        <div className="flex gap-4 mb-3">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input type="checkbox" className="w-4 h-4 accent-primary" checked={patient.kidneyDisease} onChange={e => setP('kidneyDisease', e.target.checked)} />
            <span className="text-navy font-medium">{t('pharmacy.kidneyDisease')}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input type="checkbox" className="w-4 h-4 accent-primary" checked={patient.liverDisease} onChange={e => setP('liverDisease', e.target.checked)} />
            <span className="text-navy font-medium">{t('pharmacy.liverDisease')}</span>
          </label>
        </div>

        <div className="mb-3">
          <label className="form-label">{t('pharmacy.allergies')}</label>
          <TagInput tags={allergies} onAdd={v => setAllergies(p => [...p, v])} onRemove={v => setAllergies(p => p.filter(a => a !== v))} placeholder="e.g. Penicillin — press Enter" />
        </div>

        <div>
          <label className="form-label">{t('pharmacy.herbs')} 🌿</label>
          <TagInput tags={herbs} onAdd={v => setHerbs(p => [...p, v])} onRemove={v => setHerbs(p => p.filter(h => h !== v))} suggestions={HERBAL_SUGGESTIONS} placeholder="Type or select herbal medicines" />
        </div>
      </div>

      {/* Prescription Drugs */}
      <div className="bg-white rounded-2xl border border-navy-100 p-5 shadow-card">
        <h3 className="text-sm font-bold text-navy mb-4 uppercase tracking-wide">{t('pharmacy.drugs')}</h3>

        <div className="space-y-3">
          {drugs.map((drug, idx) => (
            <div key={drug.id} className="bg-navy-50 rounded-xl p-3 border border-navy-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-navy-500 uppercase">{t('pharmacy.drug')} {idx + 1} {idx === 0 && <span className="text-red-500">*</span>}</span>
                {idx > 0 && (
                  <button onClick={() => removeDrug(drug.id)} className="text-gray-400 hover:text-red-600 transition-colors">
                    <XIcon size={14} />
                  </button>
                )}
              </div>
              <input className="form-input mb-2" placeholder="Drug name (e.g. Amoxicillin 500mg)"
                value={drug.name} onChange={e => updateDrug(drug.id, 'name', e.target.value)} />
              <div className="grid grid-cols-4 gap-2">
                <input className="form-input text-xs" placeholder="Dose"
                  value={drug.dose} onChange={e => updateDrug(drug.id, 'dose', e.target.value)} />
                <select className="form-select text-xs" value={drug.frequency} onChange={e => updateDrug(drug.id, 'frequency', e.target.value)}>
                  {FREQS.map(f => <option key={f}>{f}</option>)}
                </select>
                <select className="form-select text-xs" value={drug.route} onChange={e => updateDrug(drug.id, 'route', e.target.value)}>
                  {ROUTES.map(r => <option key={r}>{r}</option>)}
                </select>
                <input className="form-input text-xs" placeholder="Duration"
                  value={drug.duration} onChange={e => updateDrug(drug.id, 'duration', e.target.value)} />
              </div>
            </div>
          ))}
        </div>

        {drugs.length < MAX_DRUGS && (
          <button onClick={addDrug} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors">
            <PlusIcon size={15} /> {t('pharmacy.addDrug')}
          </button>
        )}

        <div className="mt-4">
          <label className="form-label">{t('pharmacy.indication')}</label>
          <input className="form-input" placeholder="e.g. Community-acquired pneumonia, UTI, Malaria"
            value={patient.indication} onChange={e => setP('indication', e.target.value)} />
        </div>
      </div>

      <Button variant="primary" size="xl" className="w-full" onClick={handleSubmit} loading={loading} disabled={!canSubmit}>
        {loading ? t('pharmacy.checking') : t('pharmacy.checkSafety')}
      </Button>
    </div>
  )
}
