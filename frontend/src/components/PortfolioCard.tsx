import { Eye, FileText, MapPin, ArrowUpRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { PublicPortfolioCard } from '../types'
import { PlatformIcon } from './PlatformIcon'

export function PortfolioCard({
  card,
  compact = false,
  showMonthly = false,
}: {
  card: PublicPortfolioCard
  compact?: boolean
  showMonthly?: boolean
}) {
  const { t } = useApp()

  if (compact) {
    return (
      <article className="brutal-box brutal-shadow flex flex-col justify-between p-3.5 transition-transform hover:-translate-y-0.5">
        <div>
          <div className="mb-2.5 flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {card.avatar_url ? (
                <img
                  src={card.avatar_url}
                  alt={card.full_name}
                  className="h-10 w-10 shrink-0 border-2 border-[var(--border)] object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[var(--border)] bg-[var(--invert-bg)] font-mono text-xs font-bold text-[var(--invert-fg)]">
                  {(card.full_name || card.username).slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="truncate text-sm font-extrabold leading-snug">{card.full_name}</h3>
                <p className="truncate font-mono text-[11px] text-[var(--muted)]">
                  @{card.username} · #{card.user_id}
                </p>
              </div>
            </div>

            {card.open_to_job && (
              <span className="shrink-0 border border-[var(--border)] bg-[var(--invert-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--invert-fg)]">
                {t('openToJobBadge')}
              </span>
            )}
          </div>

          {card.title && (
            <p className="mb-2 line-clamp-1 text-xs font-semibold text-[var(--fg)]">{card.title}</p>
          )}

          <div className="mb-2.5 flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1">
              <Eye size={12} />
              {card.views}
            </span>
            {card.location && (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin size={12} />
                <span className="truncate">{card.location}</span>
              </span>
            )}
          </div>

          {card.links.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1">
              {card.links.slice(0, 4).map((lk) => (
                <a
                  key={lk.id}
                  href={lk.url.startsWith('http') || lk.url.startsWith('mailto:') ? lk.url : `https://${lk.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={lk.label || lk.platform}
                  className="brutal-btn inline-flex h-7 w-7 items-center justify-center"
                >
                  <PlatformIcon platform={lk.platform} size={13} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
          <a
            href={card.portfolio_url}
            target="_blank"
            rel="noopener noreferrer"
            className="brutal-btn-primary inline-flex flex-1 items-center justify-center gap-1 px-2.5 py-1.5 text-[11px]"
          >
            <span>{t('viewPortfolio')}</span>
            <ArrowUpRight size={13} />
          </a>
          {card.resume_url && (
            <a
              href={card.resume_url}
              target="_blank"
              rel="noopener noreferrer"
              title={t('viewResume')}
              className="brutal-btn inline-flex items-center justify-center px-2.5 py-1.5 text-[11px] font-semibold"
            >
              <FileText size={13} />
            </a>
          )}
        </div>
      </article>
    )
  }

  return (
    <article className="brutal-box brutal-shadow flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5">
      <div>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {card.avatar_url ? (
              <img
                src={card.avatar_url}
                alt={card.full_name}
                className="h-14 w-14 border-2 border-[var(--border)] object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center border-2 border-[var(--border)] bg-[var(--invert-bg)] font-mono text-lg font-bold text-[var(--invert-fg)]">
                {(card.full_name || card.username).slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h3 className="text-lg font-extrabold leading-snug">{card.full_name}</h3>
              <p className="font-mono text-xs text-[var(--muted)]">
                @{card.username} · #{card.user_id}
              </p>
            </div>
          </div>

          {card.open_to_job && (
            <span className="shrink-0 border border-[var(--border)] bg-[var(--invert-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--invert-fg)]">
              {t('openToJobBadge')}
            </span>
          )}
        </div>

        {card.title && <p className="mb-2 text-sm font-bold">{card.title}</p>}
        {card.bio && (
          <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">{card.bio}</p>
        )}

        <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1">
            <Eye size={14} />
            {showMonthly
              ? `${card.monthly_views} ${t('monthlyViewsLabel')}`
              : `${card.views} ${t('viewsLabel')}`}
          </span>
          {card.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} />
              {card.location}
            </span>
          )}
        </div>

        {card.links.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {card.links.slice(0, 5).map((lk) => (
              <a
                key={lk.id}
                href={lk.url.startsWith('http') || lk.url.startsWith('mailto:') ? lk.url : `https://${lk.url}`}
                target="_blank"
                rel="noopener noreferrer"
                title={lk.label || lk.platform}
                className="brutal-btn inline-flex items-center gap-1 px-2 py-1 text-xs"
              >
                <PlatformIcon platform={lk.platform} size={13} />
                <span>{lk.label || lk.platform}</span>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
        <a
          href={card.portfolio_url}
          target="_blank"
          rel="noopener noreferrer"
          className="brutal-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs"
        >
          <span>{t('viewPortfolio')}</span>
          <ArrowUpRight size={14} />
        </a>
        {card.resume_url && (
          <a
            href={card.resume_url}
            target="_blank"
            rel="noopener noreferrer"
            className="brutal-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold"
          >
            <FileText size={14} />
            <span>{t('viewResume')}</span>
          </a>
        )}
      </div>
    </article>
  )
}
