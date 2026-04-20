export default function Button({ children, variant = 'primary', size = 'md', className = '', loading = false, disabled = false, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-bold rounded-xl transition-all duration-150 select-none focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary:   'bg-primary text-white hover:bg-primary-dark focus:ring-primary/50 shadow-sm hover:shadow-md',
    secondary: 'bg-navy text-white hover:bg-navy-800 focus:ring-navy/40 shadow-sm',
    outline:   'border-2 border-navy text-navy hover:bg-navy-50 focus:ring-navy/30',
    ghost:     'text-navy hover:bg-navy-100 focus:ring-navy/20',
    danger:    'bg-red-600 text-white hover:bg-red-700 focus:ring-red-400 shadow-sm',
    success:   'bg-green-600 text-white hover:bg-green-700 focus:ring-green-400 shadow-sm',
    amber:     'bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-400 shadow-sm',
    white:     'bg-white text-navy border border-navy-200 hover:bg-navy-50 focus:ring-navy/20 shadow-sm',
  }

  const sizes = {
    xs: 'px-3 py-1.5 text-xs',
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
    xl: 'px-8 py-4 text-lg',
  }

  return (
    <button
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-0.5" width={size === 'lg' || size === 'xl' ? 18 : 16} height={size === 'lg' || size === 'xl' ? 18 : 16} viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
}
