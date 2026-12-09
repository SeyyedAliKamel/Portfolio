import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  Cpu,
  Crown,
  Flower2,
  Gem,
  Languages,
  LogOut,
  Moon,
  Palette,
  Shapes,
  Sparkles,
  Sun,
  Sunset,
  Terminal,
  Trees,
  Zap,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { TranslationKey } from '../i18n/translations'
import type { Theme } from '../types'

function BananaIcon({ size = 13 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 13c3.5-2 8.5-2 12-7 1 5-1 11-7 13-3.5 1-6-2-5-6Z" />
      <path d="M16 6l2-2" />
    </svg>
  )
}

interface NavbarProps {
  page: 'home' | 'auth' | 'dashboard'
  onNavigate: (page: 'home' | 'auth' | 'dashboard') => void
}

const THEME_OPTIONS: {
  id: Theme
  labelKey: TranslationKey
  icon: React.ReactNode
  swatchBg: string
  swatchAccent: string
  radius: string
  borderW: string
}[] = [
  {
    id: 'dark',
    labelKey: 'themeDark',
    icon: <Moon size={13} />,
    swatchBg: '#0b0b0d',
    swatchAccent: '#e4e4e7',
    radius: '0px',
    borderW: '2px',
  },
  {
    id: 'light',
    labelKey: 'themeLight',
    icon: <Sun size={13} />,
    swatchBg: '#f4f4f5',
    swatchAccent: '#18181b',
    radius: '2px',
    borderW: '1.5px',
  },
  {
    id: 'cyber',
    labelKey: 'themeCyber',
    icon: <Cpu size={13} />,
    swatchBg: '#060b19',
    swatchAccent: '#22d3ee',
    radius: '0px',
    borderW: '2px',
  },
  {
    id: 'acid',
    labelKey: 'themeAcid',
    icon: <Zap size={13} />,
    swatchBg: '#0a0d08',
    swatchAccent: '#bef264',
    radius: '0px',
    borderW: '3px',
  },
  {
    id: 'violet',
    labelKey: 'themeViolet',
    icon: <Sparkles size={13} />,
    swatchBg: '#0d0815',
    swatchAccent: '#c084fc',
    radius: '9px',
    borderW: '1.5px',
  },
  {
    id: 'bauhaus',
    labelKey: 'themeBauhaus',
    icon: <Shapes size={13} />,
    swatchBg: '#f7f2e7',
    swatchAccent: '#1d4ed8',
    radius: '999px',
    borderW: '2.5px',
  },
  {
    id: 'sakura',
    labelKey: 'themeSakura',
    icon: <Flower2 size={13} />,
    swatchBg: '#fff5f7',
    swatchAccent: '#ec4899',
    radius: '999px',
    borderW: '1.5px',
  },
  {
    id: 'emerald',
    labelKey: 'themeEmerald',
    icon: <Trees size={13} />,
    swatchBg: '#04120c',
    swatchAccent: '#34d399',
    radius: '4px',
    borderW: '2px',
  },
  {
    id: 'sunset',
    labelKey: 'themeSunset',
    icon: <Sunset size={13} />,
    swatchBg: '#140812',
    swatchAccent: '#fb7185',
    radius: '6px',
    borderW: '2.5px',
  },
  {
    id: 'banana',
    labelKey: 'themeBanana',
    icon: <BananaIcon size={13} />,
    swatchBg: '#fef9c3',
    swatchAccent: '#eab308',
    radius: '999px',
    borderW: '2.5px',
  },
  {
    id: 'royal',
    labelKey: 'themeRoyal',
    icon: <Crown size={13} />,
    swatchBg: '#18181b',
    swatchAccent: '#991b1b',
    radius: '0px',
    borderW: '2px',
  },
  {
    id: 'amethyst',
    labelKey: 'themeAmethyst',
    icon: <Gem size={13} />,
    swatchBg: '#12091f',
    swatchAccent: '#a855f7',
    radius: '8px 2px 8px 2px',
    borderW: '1.5px',
  },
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

          {/* Multi-Theme Picker with Icons & Style Previews */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold"
            >
              <Palette size={14} />
              <span
                className="inline-flex h-4 w-4 items-center justify-center"
                style={{
                  backgroundColor: currentTheme.swatchBg,
                  color: currentTheme.swatchAccent,
                  border: `${currentTheme.borderW} solid ${currentTheme.swatchAccent}`,
                  borderRadius: currentTheme.radius,
                }}
              >
                {currentTheme.icon}
              </span>
              <span className="hidden md:inline">{t(currentTheme.labelKey)}</span>
              <ChevronDown size={13} />
            </button>

            {themeMenuOpen && (
              <div className="brutal-box brutal-shadow absolute end-0 top-full z-50 mt-2 w-56 space-y-1 p-1.5">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTheme(opt.id)
                      setThemeMenuOpen(false)
                    }}
                    style={{ borderRadius: opt.radius }}
                    className={`flex w-full items-center justify-between px-2.5 py-2 text-xs font-bold transition-colors ${
                      theme === opt.id
                        ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                        : 'hover:bg-[var(--surface-alt)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {opt.icon}
                      <span>{t(opt.labelKey)}</span>
                    </span>
                    <span
                      className="inline-flex h-5 w-8 items-center justify-center"
                      style={{
                        backgroundColor: opt.swatchBg,
                        border: `${opt.borderW} solid ${opt.swatchAccent}`,
                        borderRadius: opt.radius,
                      }}
                    >
                      <span
                        className="h-2 w-2"
                        style={{ backgroundColor: opt.swatchAccent, borderRadius: opt.radius }}
                      />
                    </span>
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
