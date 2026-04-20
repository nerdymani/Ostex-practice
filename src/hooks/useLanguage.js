import { useApp } from '../context/AppContext'
import translations from '../config/translations'

export function useLanguage() {
  const { language, setLanguage } = useApp()

  function t(key) {
    const parts = key.split('.')
    let node = translations[language]
    for (const p of parts) {
      node = node?.[p]
      if (node === undefined) break
    }
    if (node === undefined) {
      let fallback = translations.en
      for (const p of parts) fallback = fallback?.[p]
      return fallback ?? key
    }
    return node
  }

  return { language, setLanguage, t }
}
