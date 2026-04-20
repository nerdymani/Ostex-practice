export function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatTime(iso) {
  const d = new Date(iso)
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function formatDateTime(iso) {
  return `${formatDate(iso)} at ${formatTime(iso)}`
}

export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export function truncate(str, len = 60) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len) + '…' : str
}

export function confidenceColor(n) {
  if (n >= 80) return 'text-green-600'
  if (n >= 60) return 'text-amber-600'
  return 'text-red-600'
}

export function safetyColor(safety) {
  const map = { SAFE: 'green', CAUTION: 'amber', 'REVIEW REQUIRED': 'orange', DANGER: 'red' }
  return map[safety] || 'gray'
}

export function severityColor(severity) {
  if (!severity) return 'blue'
  const s = severity.toLowerCase()
  if (s === 'major') return 'red'
  if (s === 'moderate') return 'amber'
  return 'blue'
}
