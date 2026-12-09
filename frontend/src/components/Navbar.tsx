import { Languages, LogOut, Moon, Sun, Terminal } from 'lucide-react'
import { useApp } from '../context/AppContext'

interface NavbarProps {
  page: 'home' | 'auth' | 'dashboard'
  onNavigate: (page: 'home' | 'auth' | 'dashboard') => void
}

export function Navbar({ page, onNavigate }: NavbarProps) {
  const { t, theme, toggleTheme, toggleLang, user, logout } = useApp()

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

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? t('themeDark') : t('themeLight')}
            className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span className="hidden md:inline">
              {theme === 'dark' ? t('themeDark') : t('themeLight')}
            </span>
          </button>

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
