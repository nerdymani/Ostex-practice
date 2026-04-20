import { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { getApiKey, setApiKey, testConnection } from '../../config/groq'
import { EyeIcon, EyeOffIcon, RefreshIcon, CheckIcon } from '../ui/Icons'

export default function SettingsModal({ open, onClose }) {
  const [key, setKey] = useState(() => getApiKey())
  const [show, setShow] = useState(false)
  const [testStatus, setTestStatus] = useState(null)
  const [testing, setTesting] = useState(false)

  const save = () => {
    setApiKey(key.trim())
    onClose()
  }

  const test = async () => {
    setApiKey(key.trim())
    setTesting(true)
    setTestStatus(null)
    try {
      const result = await testConnection()
      setTestStatus({ ok: true, latency: result.latency })
    } catch {
      setTestStatus({ ok: false })
    } finally {
      setTesting(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="API Settings" size="sm">
      <div className="space-y-4">
        <div>
          <label className="form-label">Groq API Key</label>
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={key}
              onChange={e => setKey(e.target.value)}
              placeholder="gsk_..."
              className="form-input pr-10 font-mono text-xs"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => setShow(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy"
            >
              {show ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1.5">Get a free key at <strong>console.groq.com</strong></p>
        </div>

        {testStatus && (
          <div className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${testStatus.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            <CheckIcon size={14} />
            {testStatus.ok ? `Connected — ${testStatus.latency}ms latency` : 'Connection failed. Check your key.'}
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={test} loading={testing} className="flex-1">
            <RefreshIcon size={14} />
            Test Connection
          </Button>
          <Button variant="primary" size="sm" onClick={save} className="flex-1">
            Save Key
          </Button>
        </div>
      </div>
    </Modal>
  )
}
