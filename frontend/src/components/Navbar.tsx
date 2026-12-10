import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  Compass,
  ExternalLink,
  Home,
  Languages,
  LayoutGrid,
  LogIn,
  LogOut,
  Moon,
  PenSquare,
  Presentation,
  Sun,
  Terminal,
  User,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

interface NavbarProps {
  page: 'home' | 'discover' | 'auth' | 'panel' | 'dashboard' | 'presentation'
  onNavigate: (page: 'home' | 'discover' | 'auth' | 'panel' | 'dashboard' | 'presentation') => void
}

export function Navbar({ page, onNavigate }: NavbarProps) {
  const { t, theme, toggleTheme, toggleLang, user, logout } = useApp()
  const [profileOpen, setProfileOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const lastScrollY = useRef(0)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      if (y > 64 && y > lastScrollY.current + 4) {
        setHidden(true)
        setProfileOpen(false)
      } else if (y < lastScrollY.current - 4 || y <= 64) {
        setHidden(false)
      }
      lastScrollY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (target: 'home' | 'discover' | 'auth' | 'panel' | 'dashboard' | 'presentation') => {
    setProfileOpen(false)
    onNavigate(target)
  }

  return (
    <header
      data-testid="main-header"
      className={`sticky top-0 z-40 border-b-2 border-[var(--border)] bg-[var(--bg)] transition-transform duration-200 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2 font-mono text-base font-bold tracking-tight hover:opacity-80"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center border-2 border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]">
            <Terminal size={16} />
          </span>
          <span>{t('brand')}</span>
        </button>

        <nav className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? t('themeDark') : t('themeLight')}
            aria-label={theme === 'dark' ? t('themeDark') : t('themeLight')}
            className="brutal-btn inline-flex h-9 w-9 items-center justify-center"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            onClick={toggleLang}
            className="brutal-btn inline-flex h-9 items-center gap-1.5 px-3 font-mono text-xs font-bold"
          >
            <Languages size={15} />
            <span>{t('langSwitch')}</span>
          </button>

          {/* Profile Icon + Unified Dropdown (Login / Editor / My Portfolio / Discover / Exit) */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              data-testid="profile-menu-btn"
              aria-label={t('navProfile')}
              onClick={() => setProfileOpen((prev) => !prev)}
              className={`inline-flex h-9 items-center gap-1.5 px-3 text-xs font-bold ${
                user ? 'brutal-btn' : 'brutal-glare-btn'
              }`}
            >
              <User size={16} />
              <span className="hidden sm:inline">
                {user ? `@${user.username}` : t('navLogin')}
              </span>
              <ChevronDown size={13} />
            </button>

            {profileOpen && (
              <div
                data-testid="profile-dropdown"
                className="brutal-box brutal-shadow absolute end-0 top-full z-50 mt-2 w-56 space-y-1 p-1.5"
              >
                {user ? (
                  <>
                    <div className="border-b border-[var(--border-subtle)] px-2.5 py-2 font-mono text-[11px] text-[var(--muted)]">
                      @{user.username} · #{user.id}
                    </div>

                    <button
                      type="button"
                      data-testid="nav-panel-btn"
                      onClick={() => go('panel')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'panel'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <LayoutGrid size={14} />
                      <span>{t('navPanel')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => go('dashboard')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'dashboard'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <PenSquare size={14} />
                      <span>{t('navBuilder')}</span>
                    </button>

                    <a
                      href={`/users/${user.id}/portfolio`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-xs font-bold hover:bg-[var(--surface-alt)]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ExternalLink size={14} />
                        <span>{t('navMyPortfolio')}</span>
                      </span>
                    </a>

                    <button
                      type="button"
                      data-testid="nav-discover-btn"
                      onClick={() => go('discover')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'discover'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <Compass size={14} />
                      <span>{t('navDiscover')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => go('presentation')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'presentation'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <Presentation size={14} />
                      <span>{t('navPresentation')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => go('home')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'home'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <Home size={14} />
                      <span>{t('navHome')}</span>
                    </button>

                    <div className="border-t border-[var(--border-subtle)] pt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          setProfileOpen(false)
                          await logout()
                          onNavigate('home')
                        }}
                        className="flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold hover:bg-[var(--surface-alt)]"
                      >
                        <LogOut size={14} />
                        <span>{t('navLogout')}</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => go('auth')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'auth'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <LogIn size={14} />
                      <span>{t('navLogin')}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="nav-discover-btn"
                      onClick={() => go('discover')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'discover'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <Compass size={14} />
                      <span>{t('navDiscover')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => go('presentation')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'presentation'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <Presentation size={14} />
                      <span>{t('navPresentation')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => go('home')}
                      className={`flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold ${
                        page === 'home'
                          ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                          : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      <Home size={14} />
                      <span>{t('navHome')}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
