import { useApp } from '../../context/AppContext'

export default function LanguageToggle({ className = '' }) {
  const { language, setLanguage } = useApp()

  return (
    <div className={`inline-flex rounded-lg border border-navy-200 overflow-hidden ${className}`}>
      {['en', 'sw'].map(lang => (
        <button
          key={lang}
          onClick={() => setLanguage(lang)}
          className={`px-3 py-1.5 text-xs font-bold transition-all ${
            language === lang ? 'bg-primary text-white' : 'text-navy-500 hover:bg-navy-50'
          }`}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
