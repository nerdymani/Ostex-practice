export default function LoadingSpinner({ size = 24, className = '' }) {
  return (
    <svg className={`animate-spin ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-navy-100 p-6 ${className}`}>
      <div className="skeleton-shimmer h-5 w-1/2 rounded-lg mb-4" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`skeleton-shimmer h-3 rounded mb-2 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  )
}

export function SkeletonResults() {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="skeleton-shimmer h-24 rounded-2xl" />
      <div className="grid grid-cols-3 gap-3">
        {[...Array(3)].map((_, i) => <div key={i} className="skeleton-shimmer h-10 rounded-xl" />)}
      </div>
      <SkeletonCard lines={4} />
      <SkeletonCard lines={3} />
      <SkeletonCard lines={5} />
    </div>
  )
}

export function InlineLoader({ text = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 text-navy-500 py-6 justify-center">
      <LoadingSpinner size={20} className="text-primary" />
      <span className="text-sm font-medium">{text}</span>
    </div>
  )
}
