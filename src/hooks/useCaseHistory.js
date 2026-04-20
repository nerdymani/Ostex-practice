import { useState, useCallback } from 'react'

const CASE_KEY = 'ostex_cases'
const STATS_KEY = 'ostex_stats'

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

const DEFAULT_STATS = { casesAnalysed: 0, interactionsFlagged: 0, redFlagsCaught: 0, prescriptionsChecked: 0 }

export function useCaseHistory() {
  const [cases, setCases] = useState(() => load(CASE_KEY, []))
  const [stats, setStats] = useState(() => ({ ...DEFAULT_STATS, ...load(STATS_KEY, {}) }))

  const persist = useCallback((updated) => {
    localStorage.setItem(CASE_KEY, JSON.stringify(updated))
    setCases(updated)
  }, [])

  const persistStats = useCallback((updated) => {
    localStorage.setItem(STATS_KEY, JSON.stringify(updated))
    setStats(updated)
  }, [])

  const saveCase = useCallback((data) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...data,
    }
    const current = load(CASE_KEY, [])
    persist([entry, ...current])

    const s = { ...DEFAULT_STATS, ...load(STATS_KEY, {}) }
    if (data.type === 'clinical') s.casesAnalysed = (s.casesAnalysed || 0) + 1
    if (data.type === 'pharmacy') s.prescriptionsChecked = (s.prescriptionsChecked || 0) + 1
    if (data.redFlagsCount > 0) s.redFlagsCaught = (s.redFlagsCaught || 0) + data.redFlagsCount
    if (data.interactionsCount > 0) s.interactionsFlagged = (s.interactionsFlagged || 0) + data.interactionsCount
    persistStats(s)

    return entry
  }, [persist, persistStats])

  const deleteCase = useCallback((id) => {
    const current = load(CASE_KEY, [])
    persist(current.filter(c => c.id !== id))
  }, [persist])

  const clearAll = useCallback(() => {
    persist([])
    persistStats({ ...DEFAULT_STATS })
  }, [persist, persistStats])

  const exportCSV = useCallback(() => {
    const all = load(CASE_KEY, [])
    if (!all.length) return
    const headers = ['ID', 'Type', 'Date', 'Time', 'Diagnosis / Safety', 'Confidence / Score', 'Red Flags']
    const rows = all.map(c => {
      const d = new Date(c.timestamp)
      return [
        c.id,
        c.type,
        d.toLocaleDateString(),
        d.toLocaleTimeString(),
        c.type === 'clinical' ? (c.result?.primary_diagnosis || '') : (c.result?.overall_safety || ''),
        c.type === 'clinical' ? (c.result?.confidence || '') : (c.result?.safety_score || ''),
        c.type === 'clinical' ? (c.result?.red_flags?.length || 0) : 0,
      ]
    })
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ostex-dawa-cases-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  const exportJSON = useCallback(() => {
    const all = load(CASE_KEY, [])
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ostex-dawa-cases-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  const storageSize = useCallback(() => {
    const data = localStorage.getItem(CASE_KEY) || ''
    const kb = (new Blob([data]).size / 1024).toFixed(1)
    return `${kb} KB`
  }, [])

  return { cases, stats, saveCase, deleteCase, clearAll, exportCSV, exportJSON, storageSize }
}
