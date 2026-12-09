import { ExternalLink, Terminal } from 'lucide-react'
import { useApp } from '../context/AppContext'

interface FooterProps {
  onNavigate: (page: 'home' | 'discover' | 'auth' | 'panel' | 'dashboard') => void
}

export function Footer({ onNavigate }: FooterProps) {
  const { t, user } = useApp()

  return (
    <footer className="relative z-10 mt-14 border-t-2 border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 md:grid-cols-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-sm font-bold">
            <span className="inline-flex h-7 w-7 items-center justify-center border-2 border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]">
              <Terminal size={14} />
            </span>
            <span>{t('brand')}</span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--muted)]">{t('footerAbout')}</p>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-bold uppercase text-[var(--muted)]">
            {t('footerLinksTitle')}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigate('discover')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="brutal-btn px-3 py-1.5 text-xs font-bold"
            >
              {t('navDiscover')}
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate(user ? 'panel' : 'auth')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="brutal-btn px-3 py-1.5 text-xs font-bold"
            >
              {user ? t('navPanel') : t('navLogin')}
            </button>
            <a
              href="https://github.com/SeyyedAliKamel/Portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="brutal-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
            >
              <span>GitHub</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-bold uppercase text-[var(--muted)]">
            {t('footerDemoTitle')}
          </div>
          <p className="font-mono text-xs text-[var(--muted)]">{t('demoHint')}</p>
          <p className="font-mono text-[11px] text-[var(--muted)]">{t('footerStackNote')}</p>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--muted)]">
          <span>{t('brand')} · 2026</span>
          <span>{t('freeBadge')}</span>
        </div>
      </div>
    </footer>
  )
}
