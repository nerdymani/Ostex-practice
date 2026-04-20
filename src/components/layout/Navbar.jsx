import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useLanguage } from '../../hooks/useLanguage'
import { MenuIcon, SettingsIcon, BellIcon, ChevronRightIcon } from '../ui/Icons'

const pageTitles = {
  '/':         ['nav.dashboard'],
  '/clinical': ['nav.dashboard', 'nav.clinical'],
  '/pharmacy': ['nav.dashboard', 'nav.pharmacy'],
  '/library':  ['nav.dashboard', 'nav.library'],
  '/settings': ['nav.dashboard', 'nav.settings'],
}

export default function Navbar() {
  const { setSidebarOpen, sidebarOpen } = useApp()
  const { t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()

  const crumbs = pageTitles[location.pathname] || ['nav.dashboard']
  const sessionFlags = JSON.parse(sessionStorage.getItem('ostex_session_flags') || '0')

  return (
    <header
      id="navbar"
      className="fixed top-0 right-0 z-30 bg-white border-b border-navy-100 shadow-sm h-16 flex items-center transition-all duration-300"
      style={{ left: typeof window !== 'undefined' && window.innerWidth >= 1024 ? (sidebarOpen ? 256 : 64) : 0 }}
    >
      <div className="flex items-center justify-between w-full px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(v => !v)}
            className="p-2 rounded-lg text-navy-500 hover:text-navy hover:bg-navy-50 transition-colors lg:hidden"
          >
            <MenuIcon size={20} />
          </button>

          <nav className="flex items-center gap-1.5 text-sm">
            {crumbs.map((key, i) => (
              <span key={key} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRightIcon size={14} className="text-navy-300" />}
                <span className={i === crumbs.length - 1 ? 'font-bold text-navy' : 'text-navy-400'}>
                  {t(key)}
                </span>
              </span>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="relative p-2 rounded-lg text-navy-500 hover:text-navy hover:bg-navy-50 transition-colors"
            title="Notifications"
          >
            <BellIcon size={20} />
            {sessionFlags > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {sessionFlags}
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('/settings')}
            className="p-2 rounded-lg text-navy-500 hover:text-navy hover:bg-navy-50 transition-colors"
            title={t('nav.settings')}
          >
            <SettingsIcon size={20} />
          </button>

          <div className="hidden sm:flex items-center gap-2 ml-1 pl-3 border-l border-navy-100">
            <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center">
              <span className="text-white text-xs font-bold">MD</span>
            </div>
            <div className="hidden md:block">
              <div className="text-xs font-bold text-navy leading-none">Daktari</div>
              <div className="text-xs text-gray-400 leading-none mt-0.5">Ostex Dawa</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
