import { useState } from 'react'
import { getApiKey, setApiKey, testConnection } from '../config/groq'
import { useCaseHistory } from '../hooks/useCaseHistory'
import { useLanguage } from '../hooks/useLanguage'
import { useApp } from '../context/AppContext'
import Button from '../components/ui/Button'
import { ConfirmModal } from '../components/ui/Modal'
import {
  KeyIcon, EyeIcon, EyeOffIcon, RefreshIcon, CheckCircleIcon,
  XCircleIcon, DatabaseIcon, DownloadIcon, TrashIcon, GlobeIcon,
  ExternalLinkIcon, InfoIcon,
} from '../components/ui/Icons'

function Section({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-navy-100 shadow-card overflow-hidden mb-5">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-navy-100 bg-navy-50">
        <div className="w-8 h-8 rounded-lg bg-primary-light flex items-center justify-center text-primary">
          <Icon size={16} />
        </div>
        <h2 className="font-bold text-navy text-sm uppercase tracking-wide">{title}</h2>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  )
}

function SettingRow({ label, sub, children }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <div className="text-sm font-semibold text-navy">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  )
}

export default function Settings() {
  const { t, language, setLanguage } = useLanguage()
  const { fontSize, setFontSize, addToast } = useApp()
  const { cases, clearAll, exportJSON, storageSize } = useCaseHistory()

  const [apiKey, setApiKeyState] = useState(() => getApiKey())
  const [showKey, setShowKey] = useState(false)
  const [testStatus, setTestStatus] = useState(null)
  const [testing, setTesting] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const saveKey = () => {
    setApiKey(apiKey.trim())
    addToast(t('settings.saved'), 'success')
  }

  const testConn = async () => {
    setApiKey(apiKey.trim())
    setTesting(true)
    setTestStatus(null)
    try {
      const res = await testConnection()
      setTestStatus({ ok: true, latency: res.latency })
    } catch {
      setTestStatus({ ok: false })
    } finally {
      setTesting(false)
    }
  }

  const handleClearAll = () => {
    clearAll()
    addToast('Case history cleared', 'success')
  }

  const maskedKey = apiKey ? `gsk_${'•'.repeat(24)}${apiKey.slice(-4)}` : ''

  const exportKey = () => {
    if (!apiKey) return
    const blob = new Blob([JSON.stringify({ groq_api_key: apiKey.trim() }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ostex-dawa-key.json'
    a.click()
    URL.revokeObjectURL(url)
    addToast('API key exported', 'success')
  }

  const importKey = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result)
        const key = parsed.groq_api_key
        if (!key || !key.startsWith('gsk_')) throw new Error('Invalid key file')
        setApiKeyState(key)
        setApiKey(key)
        addToast('API key imported successfully', 'success')
      } catch {
        addToast('Invalid key file', 'error')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-navy">{t('settings.title')}</h1>
        <p className="text-gray-500 text-sm mt-1">{t('settings.subtitle')}</p>
      </div>

      {/* AI Config */}
      <Section title={t('settings.aiConfig')} icon={KeyIcon}>
        <div>
          <label className="form-label">{t('settings.apiKey')}</label>
          <div className="relative mb-2">
            <input
              type={showKey ? 'text' : 'password'}
              className="form-input pr-10 font-mono text-sm"
              placeholder="gsk_..."
              value={apiKey}
              onChange={e => setApiKeyState(e.target.value)}
              autoComplete="off"
            />
            <button
              onClick={() => setShowKey(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy"
            >
              {showKey ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
            </button>
          </div>

          {testStatus && (
            <div className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg mb-3 ${testStatus.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {testStatus.ok ? <CheckCircleIcon size={15} /> : <XCircleIcon size={15} />}
              {testStatus.ok ? `${t('settings.connected')} — ${testStatus.latency}ms` : t('settings.failed')}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={testConn} loading={testing}>
              <RefreshIcon size={13} /> {t('settings.testConnection')}
            </Button>
            <Button variant="primary" size="sm" onClick={saveKey}>
              Save Key
            </Button>
            <Button variant="white" size="sm" onClick={exportKey} disabled={!apiKey}>
              <DownloadIcon size={13} /> Export Key
            </Button>
            <label className="cursor-pointer">
              <input type="file" accept=".json" className="hidden" onChange={importKey} />
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-navy-200 bg-white text-navy hover:bg-navy-50 transition-colors">
                <RefreshIcon size={13} /> Import Key
              </span>
            </label>
          </div>
        </div>

        <div className="bg-navy-50 rounded-xl p-4 text-xs text-navy-500 leading-relaxed">
          <InfoIcon size={13} className="inline mr-1.5 text-primary" />
          {t('settings.modelInfo')}
        </div>
      </Section>

      {/* Language */}
      <Section title={t('settings.language')} icon={GlobeIcon}>
        <SettingRow label={t('settings.defaultLang')} sub="Affects all UI labels">
          <div className="inline-flex rounded-xl border border-navy-200 overflow-hidden">
            {[['en', t('settings.english')], ['sw', t('settings.swahili')]].map(([lang, label]) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-5 py-2 text-sm font-bold transition-all ${language === lang ? 'bg-primary text-white' : 'text-navy-500 hover:bg-navy-50'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </SettingRow>
      </Section>

      {/* Display */}
      <Section title={t('settings.display')} icon={InfoIcon}>
        <SettingRow label={t('settings.fontSize')} sub="Affects text size throughout the app">
          <div className="inline-flex rounded-xl border border-navy-200 overflow-hidden">
            {[['normal', t('settings.normal')], ['large', t('settings.large')]].map(([size, label]) => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className={`px-5 py-2 text-sm font-bold transition-all ${fontSize === size ? 'bg-navy text-white' : 'text-navy-500 hover:bg-navy-50'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </SettingRow>
      </Section>

      {/* Data */}
      <Section title={t('settings.data')} icon={DatabaseIcon}>
        <SettingRow label={t('settings.storageUsed')} sub={`${cases.length} cases stored`}>
          <span className="text-sm font-bold text-navy px-3 py-1.5 bg-navy-50 rounded-lg">{storageSize()}</span>
        </SettingRow>

        <div className="flex flex-wrap gap-3 pt-1">
          <Button variant="white" size="sm" onClick={exportJSON} disabled={!cases.length}>
            <DownloadIcon size={14} /> {t('settings.exportAll')}
          </Button>
          <Button variant="danger" size="sm" onClick={() => setShowClearConfirm(true)} disabled={!cases.length}>
            <TrashIcon size={14} /> {t('settings.clearHistory')}
          </Button>
        </div>
      </Section>

      {/* About */}
      <Section title={t('settings.about')} icon={InfoIcon}>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Version</span>
            <span className="font-semibold text-navy">{t('settings.version')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Model</span>
            <span className="font-semibold text-navy">Llama 3.3 70B (Groq)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Company</span>
            <span className="font-semibold text-navy">Ostex Global Technologies</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Website</span>
            <a href="https://ostexs.com" target="_blank" rel="noopener noreferrer"
              className="font-semibold text-primary flex items-center gap-1 hover:underline">
              ostexs.com <ExternalLinkIcon size={12} />
            </a>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800 leading-relaxed mt-2">
          <strong>Disclaimer:</strong> {t('common.disclaimer')}
        </div>
      </Section>

      <ConfirmModal
        open={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={handleClearAll}
        title="Clear Case History"
        message={t('settings.clearConfirm')}
        confirmLabel="Clear All"
        danger
      />
    </div>
  )
}
