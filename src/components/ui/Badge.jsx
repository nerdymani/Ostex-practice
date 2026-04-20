const variants = {
  green:  'bg-green-100 text-green-800',
  red:    'bg-red-100 text-red-700',
  amber:  'bg-amber-100 text-amber-800',
  orange: 'bg-primary-light text-primary-dark',
  blue:   'bg-blue-100 text-blue-800',
  navy:   'bg-navy-100 text-navy',
  gray:   'bg-gray-100 text-gray-600',
  teal:   'bg-teal-100 text-teal-800',
  purple: 'bg-purple-100 text-purple-800',
}

const sizes = {
  xs: 'px-1.5 py-0.5 text-xs',
  sm: 'px-2.5 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
}

export default function Badge({ children, variant = 'gray', size = 'sm', className = '', dot = false }) {
  return (
    <span className={`inline-flex items-center gap-1 font-semibold rounded-full ${variants[variant] || variants.gray} ${sizes[size]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${variant === 'green' ? 'bg-green-500' : variant === 'red' ? 'bg-red-500' : 'bg-current'}`} />}
      {children}
    </span>
  )
}

export function SeverityBadge({ severity }) {
  const map = { Major: 'red', Moderate: 'amber', Minor: 'blue' }
  return <Badge variant={map[severity] || 'gray'}>{severity}</Badge>
}

export function LikelihoodBadge({ value }) {
  const map = { High: 'red', Medium: 'amber', Low: 'blue' }
  return <Badge variant={map[value] || 'gray'}>{value}</Badge>
}

export function PriorityBadge({ priority }) {
  const map = { Urgent: 'red', Routine: 'amber', Optional: 'blue' }
  return <Badge variant={map[priority] || 'gray'}>{priority}</Badge>
}

export function AvailabilityBadge({ avail }) {
  if (!avail) return null
  const lower = avail.toLowerCase()
  const v = lower.includes('most') ? 'green' : lower.includes('district') ? 'amber' : 'red'
  return <Badge variant={v} size="xs">{avail}</Badge>
}

export function SafetyOverallBadge({ safety, large = false }) {
  const map = {
    SAFE: { bg: 'bg-green-500', label: 'SALAMA / SAFE' },
    CAUTION: { bg: 'bg-amber-500', label: 'TAHADHARI / CAUTION' },
    'REVIEW REQUIRED': { bg: 'bg-orange-500', label: 'KAGUA UPYA / REVIEW REQUIRED' },
    DANGER: { bg: 'bg-red-600 animate-pulse-danger', label: 'HATARI / DANGER' },
  }
  const cfg = map[safety] || map.CAUTION
  return (
    <div className={`${cfg.bg} text-white rounded-2xl text-center ${large ? 'p-8' : 'p-5'}`}>
      <div className={`font-black tracking-widest ${large ? 'text-4xl' : 'text-2xl'}`}>{cfg.label}</div>
    </div>
  )
}
