import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client'
import { translations, type TranslationKey } from '../i18n/translations'
import type { Lang, Theme, User } from '../types'

const VALID_THEMES: Theme[] = [
  'dark',
  'light',
  'cyber',
  'acid',
  'violet',
  'bauhaus',
  'sakura',
  'emerald',
  'sunset',
  'banana',
  'royal',
  'amethyst',
]

interface AppContextValue {
  lang: Lang
  toggleLang: () => void
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  t: (key: TranslationKey) => string
  user: User | null
  setUser: (u: User | null) => void
  authLoading: boolean
  logout: () => Promise<void>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('app_lang')
    return saved === 'en' ? 'en' : 'fa'
  })
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('app_theme') as Theme | null
    return saved && VALID_THEMES.includes(saved) ? saved : 'dark'
  })
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'
    localStorage.setItem('app_lang', lang)
  }, [lang])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('app_theme', theme)
  }, [theme])

  useEffect(() => {
    api
      .me()
      .then((u) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false))
  }, [])

  const toggleLang = () => setLang((prev) => (prev === 'fa' ? 'en' : 'fa'))
  const toggleTheme = () =>
    setTheme((prev) => {
      const idx = VALID_THEMES.indexOf(prev)
      return VALID_THEMES[(idx + 1) % VALID_THEMES.length]
    })
  const t = (key: TranslationKey) => translations[lang][key]

  const logout = async () => {
    try {
      await api.logout()
    } finally {
      setUser(null)
    }
  }

  return (
    <AppContext.Provider
      value={{ lang, toggleLang, theme, setTheme, toggleTheme, t, user, setUser, authLoading, logout }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
