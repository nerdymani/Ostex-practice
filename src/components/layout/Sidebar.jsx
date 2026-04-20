import { NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useLanguage } from '../../hooks/useLanguage'
import {
  HomeIcon, StethoscopeIcon, PillIcon, FolderIcon,
  SettingsIcon, GlobeIcon, ChevronLeftIcon, XIcon,
} from '../ui/Icons'

const navItems = [
  { to: '/',         icon: HomeIcon,        key: 'nav.dashboard' },
  { to: '/clinical', icon: StethoscopeIcon, key: 'nav.clinical' },
  { to: '/pharmacy', icon: PillIcon,        key: 'nav.pharmacy' },
  { to: '/library',  icon: FolderIcon,      key: 'nav.library' },
  { to: '/settings', icon: SettingsIcon,    key: 'nav.settings' },
]

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen, language, setLanguage } = useApp()
  const { t } = useLanguage()
  const location = useLocation()

  const close = () => setSidebarOpen(false)

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={close} />
      )}

      <aside
        id="sidebar"
        className={`fixed top-0 left-0 h-full z-40 flex flex-col bg-navy-dark transition-all duration-300
          ${sidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0 lg:w-16'}`}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/10 flex-shrink-0">
          {sidebarOpen ? (
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black text-primary tracking-widest">OSTEX</span>
              <span className="text-xs font-bold text-white tracking-wider mt-0.5">DAWA</span>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white text-xs font-black">OD</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors hidden lg:flex"
          >
            <ChevronLeftIcon size={16} className={`transition-transform duration-300 ${sidebarOpen ? '' : 'rotate-180'}`} />
          </button>
          <button onClick={close} className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 lg:hidden">
            <XIcon size={16} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, key }) => {
            const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
            return (
              <NavLink
                key={to}
                to={to}
                onClick={() => { if (window.innerWidth < 1024) close() }}
                className={`sidebar-link ${active ? 'sidebar-link-active' : 'sidebar-link-inactive text-white/70 hover:text-white hover:bg-white/10'} ${!sidebarOpen ? 'justify-center px-2' : ''}`}
                title={!sidebarOpen ? t(key) : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{t(key)}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-3 border-t border-white/10 flex-shrink-0 space-y-2">
          <div className={`flex ${sidebarOpen ? 'gap-2' : 'flex-col gap-1.5 items-center'}`}>
            <button
              onClick={() => setLanguage('en')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${language === 'en' ? 'bg-primary text-white' : 'text-white/50 hover:text-white hover:bg-white/10'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('sw')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${language === 'sw' ? 'bg-primary text-white' : 'text-white/50 hover:text-white hover:bg-white/10'}`}
            >
              SW
            </button>
          </div>

          {sidebarOpen && (
            <p className="text-white/30 text-xs text-center pb-1">Ostex Dawa v1.0</p>
          )}
        </div>
      </aside>
    </>
  )
}
