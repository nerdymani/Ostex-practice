export default function Card({ children, className = '', padding = true, hover = false }) {
  return (
    <div className={`bg-white rounded-2xl border border-navy-100 shadow-card ${padding ? 'p-6' : ''} ${hover ? 'hover:shadow-card-hover transition-shadow duration-200' : ''} ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, icon, action, className = '' }) {
  return (
    <div className={`flex items-start justify-between mb-5 ${className}`}>
      <div className="flex items-center gap-3">
        {icon && <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center text-primary">{icon}</div>}
        <div>
          <h3 className="font-bold text-navy text-base">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

export function SectionDivider({ label }) {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px bg-navy-100" />
      {label && <span className="text-xs font-bold text-navy-300 uppercase tracking-widest px-2">{label}</span>}
      <div className="flex-1 h-px bg-navy-100" />
    </div>
  )
}

export function InfoCard({ children, variant = 'blue', className = '' }) {
  const variants = {
    blue:   'bg-blue-50 border-l-4 border-blue-400 text-blue-900',
    green:  'bg-green-50 border-l-4 border-green-500 text-green-900',
    amber:  'bg-amber-50 border-l-4 border-amber-500 text-amber-900',
    red:    'bg-red-50 border-l-4 border-red-500 text-red-900',
    orange: 'bg-primary-50 border-l-4 border-primary text-navy',
    teal:   'bg-teal-50 border-l-4 border-teal-500 text-teal-900',
    navy:   'bg-navy-50 border-l-4 border-navy text-navy',
  }
  return (
    <div className={`rounded-r-xl rounded-l-none p-4 text-sm leading-relaxed ${variants[variant] || variants.blue} ${className}`}>
      {children}
    </div>
  )
}
