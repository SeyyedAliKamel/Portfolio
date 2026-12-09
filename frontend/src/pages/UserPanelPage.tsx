import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from 'react'
import {
  Archive,
  Briefcase,
  CopyPlus,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  Globe,
  ImageDown,
  Layers,
  Lock,
  PenSquare,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react'
import { api } from '../api/client'
import { useApp } from '../context/AppContext'
import type { HtmlTemplateMeta, PanelOverviewResponse, Portfolio, TemplateId } from '../types'
import { downloadPortfolioAs, type ExportFormat } from '../utils/exportPortfolio'

interface UserPanelPageProps {
  onOpenEditor: (portfolioId: string) => void
}

export function UserPanelPage({ onOpenEditor }: UserPanelPageProps) {
  const { t, lang } = useApp()
  const [overview, setOverview] = useState<PanelOverviewResponse | null>(null)
  const [templates, setTemplates] = useState<HtmlTemplateMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [newTemplateId, setNewTemplateId] = useState<TemplateId>('brutalist-grid')
  const [creating, setCreating] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [exportingKey, setExportingKey] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadPanel = useCallback(async () => {
    try {
      const [panelData, tmplData] = await Promise.all([
        api.getPanelPortfolios(),
        api.getTemplates(),
      ])
      setOverview(panelData)
      setTemplates(tmplData.templates)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load panel')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPanel()
  }, [loadPanel])

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    setCreating(true)
    setError('')
    setMessage('')
    try {
      const created = await api.createPanelPortfolio(newName.trim(), newTemplateId)
      setNewName('')
      await loadPanel()
      onOpenEditor(created.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create portfolio')
    } finally {
      setCreating(false)
    }
  }

  const handleDuplicate = async (portfolioId: string) => {
    setError('')
    setMessage('')
    try {
      await api.duplicatePanelPortfolio(portfolioId)
      await loadPanel()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to duplicate portfolio')
    }
  }

  const handleSetPrimary = async (portfolioId: string) => {
    setError('')
    setMessage('')
    try {
      await api.setPrimaryPortfolio(portfolioId)
      await loadPanel()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set primary portfolio')
    }
  }

  const handleDelete = async (portfolio: Portfolio) => {
    if (!overview || overview.portfolios.length <= 1) {
      setError(t('panelDeleteOnlyError'))
      return
    }
    setError('')
    setMessage('')
    try {
      await api.deletePanelPortfolio(portfolio.id)
      await loadPanel()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete portfolio')
    }
  }

  const handleRestoreUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setRestoring(true)
    setError('')
    setMessage('')
    try {
      const res = await api.restoreBackup(file)
      await loadPanel()
      setMessage(`${t('panelRestoredMsg')} (${res.count})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restore backup')
    } finally {
      setRestoring(false)
    }
  }

  const handleExportPage = async (portfolio: Portfolio, format: ExportFormat) => {
    const key = `${portfolio.id}:${format}`
    setExportingKey(key)
    setError('')
    setMessage('')
    try {
      const res = await api.exportPortfolioHtml(portfolio.id)
      await downloadPortfolioAs(res.html, res.filename, format)
      setMessage(t('panelExportDone'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setExportingKey(null)
    }
  }

  if (loading || !overview) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10">
        <div className="brutal-box h-64 animate-pulse p-6" />
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8" data-testid="user-panel-page">
      {/* Top Panel Overview + Backup / Restore Bar */}
      <section className="brutal-box brutal-shadow p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--muted)]">
              <span>@{overview.user.username}</span>
              <span>·</span>
              <span>#{overview.user.id}</span>
            </div>
            <h1 className="text-2xl font-extrabold">{t('panelTitle')}</h1>
            <p className="max-w-2xl text-sm text-[var(--muted)]">{t('panelSub')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={api.getAllBackupsUrl()}
              download
              data-testid="backup-all-btn"
              className="brutal-btn inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold"
            >
              <Archive size={14} />
              <span>{t('panelBackupAllBtn')}</span>
            </a>

            <label
              data-testid="restore-backup-label"
              className="brutal-btn-primary inline-flex cursor-pointer items-center gap-2 px-3.5 py-2 text-xs font-bold"
            >
              <Upload size={14} />
              <span>{restoring ? t('panelRestoring') : t('panelRestoreBtn')}</span>
              <input
                type="file"
                accept=".zip,.json"
                className="hidden"
                onChange={handleRestoreUpload}
                disabled={restoring}
              />
            </label>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="mt-5 grid grid-cols-3 border-2 border-[var(--border)] bg-[var(--surface-alt)]">
          <div className="border-e border-[var(--border-subtle)] px-4 py-3">
            <div className="font-mono text-xl font-extrabold">{overview.total_count}</div>
            <div className="text-xs font-semibold text-[var(--muted)]">
              {t('panelTotalPortfolios')}
            </div>
          </div>
          <div className="border-e border-[var(--border-subtle)] px-4 py-3">
            <div className="font-mono text-xl font-extrabold">{overview.public_count}</div>
            <div className="text-xs font-semibold text-[var(--muted)]">{t('panelPublicCount')}</div>
          </div>
          <div className="px-4 py-3">
            <div className="font-mono text-xl font-extrabold">{overview.total_views}</div>
            <div className="text-xs font-semibold text-[var(--muted)]">{t('panelTotalViews')}</div>
          </div>
        </div>

        {(message || error) && (
          <div
            className={`mt-4 border-2 p-3 text-xs font-bold ${
              error
                ? 'border-[var(--border)] bg-[var(--surface-alt)]'
                : 'border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]'
            }`}
          >
            {error || message}
          </div>
        )}
      </section>

      {/* Create New Portfolio Form */}
      <section className="brutal-box p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
          <Layers size={16} />
          <span>{t('panelCreateTitle')}</span>
        </h2>

        <form onSubmit={handleCreate} className="grid gap-3 md:grid-cols-[1fr_240px_auto]">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t('panelCreateNamePlaceholder')}
            className="brutal-input px-3 py-2 text-sm"
            data-testid="new-portfolio-name-input"
          />

          <select
            value={newTemplateId}
            onChange={(e) => setNewTemplateId(e.target.value as TemplateId)}
            className="brutal-input px-3 py-2 text-xs font-bold"
          >
            {templates.map((tmpl) => (
              <option key={tmpl.id} value={tmpl.id}>
                {lang === 'fa' ? tmpl.name_fa : tmpl.name_en}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={creating}
            data-testid="create-portfolio-submit"
            className="brutal-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold"
          >
            <Plus size={15} />
            <span>{creating ? t('panelCreating') : t('panelCreateBtn')}</span>
          </button>
        </form>
      </section>

      {/* Portfolio Cards Grid */}
      <section className="grid gap-5 md:grid-cols-2">
        {overview.portfolios.map((p) => {
          const isPngBusy = exportingKey === `${p.id}:png`
          const isPdfBusy = exportingKey === `${p.id}:pdf`
          const isBusy = isPngBusy || isPdfBusy
          const displayTitle = p.portfolio_name || p.full_name || p.username

          return (
            <article
              key={p.id}
              data-testid={`panel-portfolio-card-${p.id}`}
              className="brutal-box brutal-shadow flex flex-col justify-between gap-4 p-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold">{displayTitle}</h3>
                    <p className="text-xs text-[var(--muted)]">
                      {p.full_name} {p.title ? `· ${p.title}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {p.is_primary && (
                      <span className="inline-flex items-center gap-1 border border-[var(--border)] bg-[var(--invert-bg)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--invert-fg)]">
                        <Star size={10} />
                        <span>{t('panelPrimaryBadge')}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] font-bold">
                      {p.is_public ? <Globe size={10} /> : <Lock size={10} />}
                      <span>{p.is_public ? t('panelPublicStatus') : t('panelPrivateStatus')}</span>
                    </span>
                    {p.open_to_job && (
                      <span className="inline-flex items-center gap-1 border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] font-bold">
                        <Briefcase size={10} />
                        <span>{t('openToJobBadge')}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--border-subtle)] bg-[var(--surface-alt)] px-3 py-2 font-mono text-[11px] text-[var(--muted)]">
                  <span dir="ltr" className="truncate">
                    {p.portfolio_url}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--fg)]">
                    <Eye size={12} />
                    <span>{p.views}</span>
                  </span>
                </div>

                {/* Page Export Row (PNG / PDF / ZIP Backup) */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleExportPage(p, 'png')}
                    data-testid={`export-png-${p.id}`}
                    className="brutal-btn inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-bold"
                  >
                    <ImageDown size={14} />
                    <span>{isPngBusy ? t('panelExporting') : t('panelDownloadPng')}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleExportPage(p, 'pdf')}
                    data-testid={`export-pdf-${p.id}`}
                    className="brutal-btn inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-bold"
                  >
                    <FileDown size={14} />
                    <span>{isPdfBusy ? t('panelExporting') : t('panelDownloadPdf')}</span>
                  </button>

                  <a
                    href={api.getPortfolioBackupUrl(p.id)}
                    download
                    data-testid={`backup-zip-${p.id}`}
                    className="brutal-btn inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-bold"
                  >
                    <Download size={14} />
                    <span>{t('panelBackupBtn')}</span>
                  </a>
                </div>
              </div>

              {/* Management Actions Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenEditor(p.id)}
                    data-testid={`edit-portfolio-${p.id}`}
                    className="brutal-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                  >
                    <PenSquare size={13} />
                    <span>{t('panelEditBtn')}</span>
                  </button>

                  <a
                    href={p.portfolio_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                  >
                    <ExternalLink size={13} />
                    <span>{t('panelViewBtn')}</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {!p.is_primary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(p.id)}
                      data-testid={`set-primary-${p.id}`}
                      className="brutal-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold"
                    >
                      <Star size={12} />
                      <span>{t('panelSetPrimaryBtn')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDuplicate(p.id)}
                    title={t('panelDuplicateBtn')}
                    data-testid={`duplicate-portfolio-${p.id}`}
                    className="brutal-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold"
                  >
                    <CopyPlus size={12} />
                    <span>{t('panelDuplicateBtn')}</span>
                  </button>

                  <button
                    type="button"
                    disabled={overview.portfolios.length <= 1}
                    onClick={() => handleDelete(p)}
                    title={overview.portfolios.length <= 1 ? t('panelDeleteOnlyError') : t('panelDeleteBtn')}
                    data-testid={`delete-portfolio-${p.id}`}
                    className="brutal-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold disabled:opacity-40"
                  >
                    <Trash2 size={12} />
                    <span>{t('panelDeleteBtn')}</span>
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}
