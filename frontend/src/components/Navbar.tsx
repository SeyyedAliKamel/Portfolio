import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Languages, LogOut, Palette, Terminal } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { TranslationKey } from '../i18n/translations'
import type { Theme } from '../types'

interface NavbarProps {
  page: 'home' | 'auth' | 'dashboard'
  onNavigate: (page: 'home' | 'auth' | 'dashboard') => void
}

const THEME_OPTIONS: { id: Theme; labelKey: TranslationKey; swatchBg: string; swatchAccent: string }[] = [
  { id: 'dark', labelKey: 'themeDark', swatchBg: '#0b0b0d', swatchAccent: '#e4e4e7' },
  { id: 'light', labelKey: 'themeLight', swatchBg: '#f4f4f5', swatchAccent: '#18181b' },
  { id: 'cyber', labelKey: 'themeCyber', swatchBg: '#060b19', swatchAccent: '#22d3ee' },
  { id: 'acid', labelKey: 'themeAcid', swatchBg: '#0a0d08', swatchAccent: '#bef264' },
  { id: 'violet', labelKey: 'themeViolet', swatchBg: '#0d0815', swatchAccent: '#c084fc' },
  { id: 'bauhaus', labelKey: 'themeBauhaus', swatchBg: '#f7f2e7', swatchAccent: '#1d4ed8' },
]

export function Navbar({ page, onNavigate }: NavbarProps) {
  const { t, theme, setTheme, toggleLang, user, logout } = useApp()
  const [themeMenuOpen, setThemeMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const currentTheme = THEME_OPTIONS.find((item) => item.id === theme) || THEME_OPTIONS[0]

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 font-mono text-base font-bold tracking-tight hover:opacity-80"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center border-2 border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]">
            <Terminal size={16} />
          </span>
          <span>{t('brand')}</span>
          <span className="hidden border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-bold sm:inline-block">
            {t('freeBadge')}
          </span>
        </button>

        <nav className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`px-3 py-1.5 text-sm font-semibold ${
              page === 'home' ? 'brutal-btn-primary' : 'brutal-btn'
            }`}
          >
            {t('navDiscover')}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className={`px-3 py-1.5 text-sm font-semibold ${
                  page === 'dashboard' ? 'brutal-btn-primary' : 'brutal-btn'
                }`}
              >
                {t('navBuilder')} (@{user.username})
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout()
                  onNavigate('home')
                }}
                className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold"
              >
                <LogOut size={15} />
                <span>{t('navLogout')}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className={`brutal-glare-btn px-3.5 py-1.5 text-sm ${
                page === 'auth' ? 'ring-2 ring-[var(--glare-accent)]' : ''
              }`}
            >
              {t('navLogin')}
            </button>
          )}

          {/* Multi-Theme Picker */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold"
            >
              <Palette size={14} />
              <span
                className="inline-block h-3 w-3 border border-[var(--border)]"
                style={{
                  background: `linear-gradient(135deg, ${currentTheme.swatchBg} 50%, ${currentTheme.swatchAccent} 50%)`,
                }}
              />
              <span className="hidden md:inline">{t(currentTheme.labelKey)}</span>
              <ChevronDown size={13} />
            </button>

            {themeMenuOpen && (
              <div className="brutal-box brutal-shadow absolute end-0 top-full z-50 mt-2 w-48 p-1.5">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTheme(opt.id)
                      setThemeMenuOpen(false)
                    }}
                    className={`flex w-full items-center justify-between px-2.5 py-2 text-xs font-bold ${
                      theme === opt.id
                        ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                        : 'hover:bg-[var(--surface-alt)]'
                    }`}
                  >
                    <span>{t(opt.labelKey)}</span>
                    <span
                      className="inline-block h-4 w-4 border border-[var(--border)]"
                      style={{
                        background: `linear-gradient(135deg, ${opt.swatchBg} 50%, ${opt.swatchAccent} 50%)`,
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleLang}
            className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold"
          >
            <Languages size={15} />
            <span>{t('langSwitch')}</span>
          </button>
        </nav>
      </div>
    </header>
  )
}
