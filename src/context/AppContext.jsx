import { createContext, useContext, useState, useCallback, useEffect } from 'react'

export const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [language, setLanguageState] = useState(() => localStorage.getItem('ostex_lang') || 'en')
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1024)
  const [toasts, setToasts] = useState([])
  const [fontSize, setFontSizeState] = useState(() => localStorage.getItem('ostex_font') || 'normal')

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang)
    localStorage.setItem('ostex_lang', lang)
  }, [])

  const setFontSize = useCallback((size) => {
    setFontSizeState(size)
    localStorage.setItem('ostex_font', size)
  }, [])

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = fontSize === 'large' ? '16px' : '14px'
  }, [fontSize])

  return (
    <AppContext.Provider value={{
      language, setLanguage,
      sidebarOpen, setSidebarOpen,
      toasts, addToast, removeToast,
      fontSize, setFontSize,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
