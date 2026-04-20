import { useEffect, useRef, useState } from 'react'

export default function ConfidenceBar({ value = 0, label, showValue = true, height = 'h-2', colorOverride }) {
  const [width, setWidth] = useState(0)
  const mounted = useRef(false)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      const t = setTimeout(() => setWidth(Math.min(100, Math.max(0, value))), 120)
      return () => clearTimeout(t)
    }
  }, [value])

  const color = colorOverride || (
    value >= 80 ? 'bg-green-500' :
    value >= 60 ? 'bg-amber-500' :
    value >= 40 ? 'bg-primary' :
    'bg-red-500'
  )

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs text-gray-500">{label}</span>}
          {showValue && <span className="text-xs font-bold text-navy">{value}%</span>}
        </div>
      )}
      <div className={`w-full bg-navy-100 rounded-full overflow-hidden ${height}`}>
        <div
          className={`${height} ${color} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  )
}

export function ConfidenceDisplay({ value, label = 'Confidence' }) {
  const color = value >= 80 ? 'text-green-600' : value >= 60 ? 'text-amber-600' : 'text-red-600'
  return (
    <div className="text-center">
      <div className={`text-4xl font-black ${color}`}>{value}<span className="text-lg">%</span></div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  )
}
