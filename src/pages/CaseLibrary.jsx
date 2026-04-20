import { useState, useMemo } from 'react'
import { useCaseHistory } from '../hooks/useCaseHistory'
import { useLanguage } from '../hooks/useLanguage'
import { useApp } from '../context/AppContext'
import Modal from '../components/ui/Modal'
import { ConfirmModal } from '../components/ui/Modal'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { formatDate, formatTime, timeAgo, truncate } from '../utils/formatters'
import { SearchIcon, FilterIcon, TrashIcon, FolderIcon, DownloadIcon, StethoscopeIcon, PillIcon, AlertTriangleIcon } from '../components/ui/Icons'

const FILTERS = ['all', 'clinical', 'pharmacy', 'flagged', 'thisWeek']
const SORTS = ['newest', 'oldest', 'byRisk']

function CaseCard({ c, onOpen, onDelete }) {
  const isClinical = c.type === 'clinical'
  const label = isClinical ? c.result?.primary_diagnosis : c.result?.overall_safety
  const score = isClinical ? c.result?.confidence : c.result?.safety_score
  const hasFlags = isClinical ? (c.result?.red_flags?.length > 0) : ['DANGER', 'REVIEW REQUIRED'].includes(c.result?.overall_safety)
  const keyFinding = isClinical
    ? (c.result?.differential_diagnoses?.[0]?.condition ? `DDx: ${c.result.differential_diagnoses[0].condition}` : '')
    : (c.result?.drug_interactions?.length ? `${c.result.drug_interactions.length} interaction(s) found` : 'No interactions')

  return (
    <div className={`bg-white rounded-2xl border shadow-card transition-all hover:shadow-card-hover p-5 ${hasFlags ? 'border-red-200' : 'border-navy-100'}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isClinical ? 'bg-navy-100 text-navy' : 'bg-primary-light text-primary'}`}>
          {isClinical ? <StethoscopeIcon size={18} /> : <PillIcon size={18} />}
        </div>
        <div className="flex gap-1.5 flex-wrap justify-end">
          {hasFlags && <Badge variant="red" size="xs" dot>Flagged</Badge>}
          {score !== undefined && <Badge variant="gray" size="xs">{score}%</Badge>}
          <Badge variant={isClinical ? 'navy' : 'orange'} size="xs">{isClinical ? 'Clinical' : 'Pharmacy'}</Badge>
        </div>
      </div>

      <h3 className="font-bold text-navy text-sm mb-1 leading-tight">{truncate(label, 50)}</h3>
      {keyFinding && <p className="text-xs text-gray-500 mb-3">{keyFinding}</p>}

      <div className="text-xs text-gray-400 mb-4">
        {formatDate(c.timestamp)} · {formatTime(c.timestamp)} · {timeAgo(c.timestamp)}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onOpen(c)}
          className="flex-1 py-2 text-xs font-bold text-primary border border-primary/30 rounded-lg hover:bg-primary-light transition-colors"
        >
          Fungua / Open
        </button>
        <button
          onClick={() => onDelete(c.id)}
          className="px-3 py-2 text-xs font-bold text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
        >
          <TrashIcon size={13} />
        </button>
      </div>
    </div>
  )
}

export default function CaseLibrary() {
  const { cases, deleteCase, clearAll, exportCSV } = useCaseHistory()
  const { t } = useLanguage()
  const { addToast } = useApp()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [selected, setSelected] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const filtered = useMemo(() => {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    let result = cases.filter(c => {
      const label = c.type === 'clinical' ? c.result?.primary_diagnosis : c.result?.overall_safety
      if (search && !label?.toLowerCase().includes(search.toLowerCase())) return false
      if (filter === 'clinical' && c.type !== 'clinical') return false
      if (filter === 'pharmacy' && c.type !== 'pharmacy') return false
      if (filter === 'flagged') {
        const flagged = c.type === 'clinical' ? c.result?.red_flags?.length > 0 : ['DANGER', 'REVIEW REQUIRED'].includes(c.result?.overall_safety)
        if (!flagged) return false
      }
      if (filter === 'thisWeek' && new Date(c.timestamp) < weekAgo) return false
      return true
    })

    if (sort === 'oldest') result = [...result].reverse()
    if (sort === 'byRisk') {
      result = [...result].sort((a, b) => {
        const riskA = a.type === 'clinical' ? (a.result?.red_flags?.length || 0) : (a.result?.overall_safety === 'DANGER' ? 3 : a.result?.overall_safety === 'REVIEW REQUIRED' ? 2 : 0)
        const riskB = b.type === 'clinical' ? (b.result?.red_flags?.length || 0) : (b.result?.overall_safety === 'DANGER' ? 3 : b.result?.overall_safety === 'REVIEW REQUIRED' ? 2 : 0)
        return riskB - riskA
      })
    }
    return result
  }, [cases, search, filter, sort])

  const handleDelete = (id) => {
    deleteCase(id)
    addToast('Case deleted', 'success')
  }

  const handleClearAll = () => {
    clearAll()
    addToast('All cases cleared', 'success')
  }

  const filterLabels = { all: t('library.all'), clinical: t('library.clinical'), pharmacy: t('library.pharmacy'), flagged: t('library.flagged'), thisWeek: t('library.thisWeek') }
  const sortLabels = { newest: t('library.newest'), oldest: t('library.oldest'), byRisk: t('library.byRisk') }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-navy">{t('library.title')}</h1>
          <p className="text-gray-500 text-sm mt-1">{t('library.subtitle')} · {cases.length} {t('library.total').toLowerCase()}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="white" size="sm" onClick={exportCSV} disabled={!cases.length}>
            <DownloadIcon size={14} /> {t('library.exportCSV')}
          </Button>
          {cases.length > 0 && (
            <Button variant="danger" size="sm" onClick={() => setShowClearConfirm(true)}>
              <TrashIcon size={14} /> Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="bg-white rounded-2xl border border-navy-100 p-4 mb-6 shadow-card">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="form-input pl-9"
              placeholder={t('library.search')}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1 flex-wrap">
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f ? 'bg-navy text-white' : 'bg-navy-50 text-navy-500 hover:bg-navy-100'}`}>
                {filterLabels[f]}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <FilterIcon size={12} />
            <select className="form-select py-1.5 text-xs" value={sort} onChange={e => setSort(e.target.value)}>
              {SORTS.map(s => <option key={s} value={s}>{sortLabels[s]}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Results grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(c => (
            <CaseCard key={c.id} c={c} onOpen={setSelected} onDelete={id => setDeleteId(id)} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-navy-100">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="font-bold text-navy mb-2">{t('library.empty')}</h3>
          <p className="text-sm text-gray-400">{t('library.emptySubtitle')}</p>
        </div>
      )}

      {/* View case modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `${selected.type === 'clinical' ? '🩺 Clinical' : '💊 Pharmacy'} Case — ${formatDate(selected.timestamp)}` : ''} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-navy-50 rounded-xl p-3 text-sm">
                <div className="text-xs font-bold text-navy-400 uppercase mb-1">Type</div>
                <div className="font-semibold text-navy capitalize">{selected.type}</div>
              </div>
              <div className="bg-navy-50 rounded-xl p-3 text-sm">
                <div className="text-xs font-bold text-navy-400 uppercase mb-1">Date</div>
                <div className="font-semibold text-navy">{formatDate(selected.timestamp)} {formatTime(selected.timestamp)}</div>
              </div>
              {selected.type === 'clinical' && selected.result?.primary_diagnosis && (
                <div className="bg-green-50 rounded-xl p-3 text-sm col-span-2">
                  <div className="text-xs font-bold text-green-600 uppercase mb-1">Primary Diagnosis</div>
                  <div className="font-bold text-green-800">{selected.result.primary_diagnosis}</div>
                  {selected.result.confidence && <div className="text-xs text-green-600 mt-1">Confidence: {selected.result.confidence}%</div>}
                </div>
              )}
              {selected.type === 'pharmacy' && (
                <div className="bg-navy-50 rounded-xl p-3 text-sm col-span-2">
                  <div className="text-xs font-bold text-navy-400 uppercase mb-1">Overall Safety</div>
                  <div className={`font-bold ${selected.result?.overall_safety === 'SAFE' ? 'text-green-600' : selected.result?.overall_safety === 'DANGER' ? 'text-red-600' : 'text-amber-600'}`}>
                    {selected.result?.overall_safety}
                  </div>
                </div>
              )}
            </div>
            <div>
              <div className="text-xs font-bold text-navy uppercase tracking-wide mb-2">Full Result (JSON)</div>
              <pre className="text-xs bg-navy-50 rounded-xl p-4 overflow-auto max-h-64 text-navy whitespace-pre-wrap leading-relaxed">
                {JSON.stringify(selected.result, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title={t('library.delete_confirm')}
        message="This action cannot be undone."
        confirmLabel="Delete"
        danger
      />

      <ConfirmModal
        open={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={handleClearAll}
        title="Clear All Cases"
        message={t('settings.clearConfirm')}
        confirmLabel="Clear All"
        danger
      />
    </div>
  )
}
