import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client'
import { translations, type TranslationKey } from '../i18n/translations'
import type { Lang, Theme, User } from '../types'

interface AppContextValue {
  lang: Lang
  toggleLang: () => void
  theme: Theme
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
    const saved = localStorage.getItem('app_theme')
    return saved === 'light' ? 'light' : 'dark'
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
  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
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
      value={{ lang, toggleLang, theme, toggleTheme, t, user, setUser, authLoading, logout }}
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
