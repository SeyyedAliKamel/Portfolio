import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  FileText,
  ImageDown,
  LayoutGrid,
  Palette,
  Presentation,
  Sparkles,
} from 'lucide-react'
import { api } from '../api/client'
import { useApp } from '../context/AppContext'
import type { DiscoverResponse } from '../types'

interface HomePageProps {
  onNavigate: (page: 'home' | 'discover' | 'auth' | 'panel' | 'dashboard' | 'presentation') => void
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { t, user, lang } = useApp()
  const [data, setData] = useState<DiscoverResponse | null>(null)

  useEffect(() => {
    api
      .discover('', false)
      .then((res) => setData(res))
      .catch(() => {
        // ignore transient load failure for counter
      })
  }, [])

  const ArrowIcon = lang === 'fa' ? ArrowLeft : ArrowRight

  const features = [
    { icon: <FileText size={20} />, title: t('feat1Title'), desc: t('feat1Desc') },
    { icon: <Palette size={20} />, title: t('feat2Title'), desc: t('feat2Desc') },
    { icon: <LayoutGrid size={20} />, title: t('feat3Title'), desc: t('feat3Desc') },
    { icon: <ImageDown size={20} />, title: t('feat4Title'), desc: t('feat4Desc') },
  ]

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      {/* Hero Banner */}
      <section className="brutal-box brutal-shadow p-6 md:p-10">
        <div className="mb-3 inline-flex items-center gap-2 border border-[var(--border)] px-2.5 py-1 font-mono text-xs font-bold">
          <Sparkles size={14} />
          <span>{t('tagline')}</span>
        </div>
        <h1 className="mb-4 text-3xl font-extrabold leading-tight md:text-5xl">{t('heroTitle')}</h1>
        <p className="mb-6 max-w-3xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
          {t('heroSub')}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate(user ? 'panel' : 'auth')}
              className="brutal-btn-primary px-5 py-2.5 text-sm"
            >
              {t('createPortfolioCta')}
            </button>
            <button
              type="button"
              data-testid="go-discover-cta"
              onClick={() => onNavigate('discover')}
              className="brutal-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
            >
              <Compass size={16} />
              <span>{t('browseCta')}</span>
            </button>
            <button
              type="button"
              data-testid="go-presentation-cta"
              onClick={() => onNavigate('presentation')}
              className="brutal-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
            >
              <Presentation size={16} />
              <span>{t('navPresentation')}</span>
            </button>
          </div>

          {data && (
            <div
              data-testid="portfolio-counter"
              className="grid grid-cols-3 border-2 border-[var(--border)] bg-[var(--bg)]"
            >
              <div className="border-e border-[var(--border-subtle)] px-4 py-2 text-center">
                <div className="font-mono text-xl font-extrabold">{data.total_portfolios}</div>
                <div className="text-[11px] font-semibold text-[var(--muted)]">
                  {t('totalPortfoliosLabel')}
                </div>
              </div>
              <div className="border-e border-[var(--border-subtle)] px-4 py-2 text-center">
                <div className="font-mono text-xl font-extrabold">{data.public_portfolios}</div>
                <div className="text-[11px] font-semibold text-[var(--muted)]">
                  {t('publicPortfoliosLabel')}
                </div>
              </div>
              <div className="px-4 py-2 text-center">
                <div className="font-mono text-xl font-extrabold">{data.open_to_job_count}</div>
                <div className="text-[11px] font-semibold text-[var(--muted)]">
                  {t('openToJobCountLabel')}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Platform Features Overview + Link to Discover Page */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--border)] pb-2">
          <h2 className="text-xl font-extrabold">{t('homeFeaturesTitle')}</h2>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="brutal-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
          >
            <span>{t('navDiscover')}</span>
            <ArrowIcon size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat, idx) => (
            <article key={idx} className="brutal-box brutal-shadow flex flex-col gap-2.5 p-5">
              <div className="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface-alt)]">
                {feat.icon}
              </div>
              <h3 className="text-sm font-extrabold">{feat.title}</h3>
              <p className="text-xs leading-relaxed text-[var(--muted)]">{feat.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
