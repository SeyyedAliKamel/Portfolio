import { useEffect, useState } from 'react'
import { Briefcase, Clock, Flame, Search, Sparkles, X } from 'lucide-react'
import { api } from '../api/client'
import { PortfolioCard } from '../components/PortfolioCard'
import { useApp } from '../context/AppContext'
import type { DiscoverResponse } from '../types'

interface HomePageProps {
  onNavigate: (page: 'home' | 'auth' | 'panel' | 'dashboard') => void
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { t, user } = useApp()
  const [query, setQuery] = useState('')
  const [openOnly, setOpenOnly] = useState(false)
  const [showAllMostVisited, setShowAllMostVisited] = useState(false)
  const [data, setData] = useState<DiscoverResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async (q: string, openFlag: boolean) => {
    setLoading(true)
    setError('')
    try {
      const res = await api.discover(q, openFlag)
      setData(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load('', false)
  }, [])

  const isSearching = Boolean(query.trim()) || openOnly

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void load(query, openOnly)
  }

  const handleToggleOpenOnly = () => {
    const next = !openOnly
    setOpenOnly(next)
    void load(query, next)
  }

  const handleClear = () => {
    setQuery('')
    setOpenOnly(false)
    void load('', false)
  }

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
              onClick={() => onNavigate(user ? 'dashboard' : 'auth')}
              className="brutal-btn-primary px-5 py-2.5 text-sm"
            >
              {t('createPortfolioCta')}
            </button>
            <a href="#discover-feed" className="brutal-btn px-5 py-2.5 text-sm font-bold">
              {t('browseCta')}
            </a>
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

      {/* Search & Filter */}
      <section id="discover-feed" className="brutal-box p-4 md:p-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="brutal-input pe-10"
            />
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--muted)] ltr:right-3 rtl:left-3"
            />
          </div>

          <button
            type="button"
            onClick={handleToggleOpenOnly}
            className={`px-4 py-2.5 text-sm font-bold ${
              openOnly ? 'brutal-btn-primary' : 'brutal-btn'
            }`}
          >
            {t('openOnlyFilter')}
          </button>

          <button type="submit" className="brutal-btn-primary px-6 py-2.5 text-sm">
            {t('searchBtn')}
          </button>

          {isSearching && (
            <button
              type="button"
              onClick={handleClear}
              className="brutal-btn inline-flex items-center justify-center gap-1 px-4 py-2.5 text-sm font-semibold"
            >
              <X size={15} />
              <span>{t('clearSearch')}</span>
            </button>
          )}
        </form>
      </section>

      {error && (
        <div className="border-2 border-[var(--border)] bg-[var(--invert-bg)] p-4 text-sm font-bold text-[var(--invert-fg)]">
          {error}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="brutal-box h-56 animate-pulse p-5" />
          ))}
        </div>
      )}

      {!loading && data && isSearching && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[var(--border)] pb-2">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <Search size={20} />
              <span>{t('searchResultsTitle')}</span>
            </h2>
            <span className="font-mono text-xs">{data.search_results.length}</span>
          </div>
          {data.search_results.length === 0 ? (
            <p className="brutal-box p-6 text-sm text-[var(--muted)]">{t('noResults')}</p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.search_results.map((card) => (
                <PortfolioCard key={card.user_id} card={card} />
              ))}
            </div>
          )}
        </section>
      )}

      {!loading && data && !isSearching && (
        <>
          {/* Most Visited (Top 3 Monthly + Show More) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[var(--border)] pb-2">
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                <Flame size={20} />
                <span>{t('mostVisited')}</span>
              </h2>
              <span className="font-mono text-xs">
                {showAllMostVisited
                  ? data.most_visited.length
                  : Math.min(3, data.most_visited.length)}
                /{data.most_visited.length}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {(showAllMostVisited ? data.most_visited : data.most_visited.slice(0, 3)).map(
                (card) => (
                  <PortfolioCard key={card.user_id} card={card} showMonthly />
                ),
              )}
            </div>
            {data.most_visited.length > 3 && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllMostVisited((prev) => !prev)}
                  className="brutal-btn px-5 py-2 font-mono text-xs font-bold"
                >
                  {showAllMostVisited
                    ? t('showLessBtn')
                    : `${t('showMoreBtn')} (+${data.most_visited.length - 3})`}
                </button>
              </div>
            )}
          </section>

          {/* Currently Open to Job (Compact Cards) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[var(--border)] pb-2">
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                <Briefcase size={20} />
                <span>{t('openToJobSection')}</span>
              </h2>
              <span className="font-mono text-xs">{data.open_to_job.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {data.open_to_job.map((card) => (
                <PortfolioCard key={card.user_id} card={card} compact />
              ))}
            </div>
          </section>

          {/* Recently Added (Compact Cards) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[var(--border)] pb-2">
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                <Clock size={20} />
                <span>{t('recentlyAdded')}</span>
              </h2>
              <span className="font-mono text-xs">{data.recently_added.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {data.recently_added.map((card) => (
                <PortfolioCard key={card.user_id} card={card} compact />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  )
}
