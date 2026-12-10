import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  Code2,
  Copy,
  Cpu,
  Disc3,
  Download,
  Eye,
  ExternalLink,
  FileDown,
  FileText,
  FileUp,
  Flower2,
  Globe,
  Image as ImageIcon,
  ImageDown,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  Smile,
  Sparkles,
  SunMedium,
  Trash2,
  Upload,
  Waves,
  X,
} from 'lucide-react'
import { api } from '../api/client'
import { HtmlEditor } from '../components/HtmlEditor'
import { LinksBuilder } from '../components/LinksBuilder'
import { RichTextEditor } from '../components/RichTextEditor'
import { ThemeTemplateCard } from '../components/ThemeTemplateCard'
import { useApp } from '../context/AppContext'
import type {
  BgAnimationMeta,
  BgMode,
  BgPresetMeta,
  CustomSection,
  HtmlMode,
  HtmlTemplateMeta,
  Portfolio,
  PortfolioUpdatePayload,
  TemplateId,
} from '../types'
import { downloadPortfolioAs, type ExportFormat } from '../utils/exportPortfolio'

const MAX_RESUME_BYTES = 5 * 1024 * 1024

interface DashboardPageProps {
  portfolioId?: string
  onSelectPortfolio?: (portfolioId: string) => void
  onOpenPanel?: () => void
}

export function DashboardPage({ portfolioId, onSelectPortfolio, onOpenPanel }: DashboardPageProps) {
  const { t, lang } = useApp()
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [allPortfolios, setAllPortfolios] = useState<Portfolio[]>([])
  const [templates, setTemplates] = useState<HtmlTemplateMeta[]>([])
  const [bgPresets, setBgPresets] = useState<BgPresetMeta[]>([])
  const [bgAnimations, setBgAnimations] = useState<BgAnimationMeta[]>([])
  const [form, setForm] = useState<PortfolioUpdatePayload | null>(null)
  const [previewHtml, setPreviewHtml] = useState('')
  const [previewSyncing, setPreviewSyncing] = useState(false)
  const [previewWindow, setPreviewWindow] = useState<'closed' | 'minimized' | 'open' | 'maximized'>(
    'minimized',
  )
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [copiedUrl, setCopiedUrl] = useState(false)

  useEffect(() => {
    setLoading(true)
    setMessage('')
    setError('')
    Promise.all([
      api.getMyPortfolio(portfolioId),
      api.getPanelPortfolios(),
      api.getTemplates(),
      api.getBackgrounds(),
    ])
      .then(([p, panelRes, tmpl, bgs]) => {
        setPortfolio(p)
        setAllPortfolios(panelRes.portfolios)
        setTemplates(tmpl.templates)
        setBgPresets(bgs.presets)
        setBgAnimations(bgs.animations)
        const initialForm: PortfolioUpdatePayload = {
          portfolio_name: p.portfolio_name || p.full_name || p.username,
          full_name: p.full_name,
          title: p.title,
          bio: p.bio,
          phone: p.phone,
          email: p.email,
          location: p.location,
          links: p.links,
          sections: p.sections,
          is_public: p.is_public,
          open_to_job: p.open_to_job,
          html_mode: p.html_mode,
          template_id: p.template_id,
          custom_html: p.custom_html,
          bg_mode: p.bg_mode || 'theme',
          bg_preset: p.bg_preset || 'geometric-horizon',
          bg_animation: p.bg_animation || 'stars',
          bg_color: p.bg_color || '',
        }
        setForm(initialForm)
        return api.previewPortfolio(initialForm, p.id)
      })
      .then((res) => setPreviewHtml(res.html))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [portfolioId])

  // Auto-update preview whenever form text, sections, links, html_mode, template_id, or background changes
  useEffect(() => {
    if (!form || !portfolio) return
    setPreviewSyncing(true)
    const activeId = portfolio.id
    const timer = window.setTimeout(() => {
      api
        .previewPortfolio(form, activeId)
        .then((res) => setPreviewHtml(res.html))
        .catch(() => {
          // ignore transient preview error
        })
        .finally(() => setPreviewSyncing(false))
    }, 260)
    return () => window.clearTimeout(timer)
  }, [form, portfolio])

  if (loading || !portfolio || !form) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10">
        <div className="brutal-box h-64 animate-pulse p-6" />
      </main>
    )
  }

  const activePortfolioId = portfolio.id

  const refreshPreview = async (draft: PortfolioUpdatePayload = form) => {
    try {
      const res = await api.previewPortfolio(draft, activePortfolioId)
      setPreviewHtml(res.html)
    } catch {
      // ignore preview error
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const updated = await api.updateMyPortfolio(form, activePortfolioId)
      setPortfolio(updated)
      setAllPortfolios((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setMessage(t('savedMsg'))
      await refreshPreview(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleExportCurrent = async (format: ExportFormat) => {
    setExportingFormat(format)
    setError('')
    setMessage('')
    try {
      const htmlDoc = previewHtml || (await api.exportPortfolioHtml(activePortfolioId)).html
      await downloadPortfolioAs(htmlDoc, `portfolio-${activePortfolioId}`, format)
      setMessage(t('panelExportDone'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setExportingFormat(null)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const updated = await api.uploadAvatar(file, activePortfolioId)
      setPortfolio(updated)
      await refreshPreview(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Avatar upload failed')
    }
  }

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError(t('resumeTypeError'))
      return
    }
    if (file.size > MAX_RESUME_BYTES) {
      setError(t('resumeMaxError'))
      return
    }
    try {
      const updated = await api.uploadResume(file, activePortfolioId)
      setPortfolio(updated)
      await refreshPreview(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resume upload failed')
    }
  }

  const handleDeleteResume = async () => {
    setError('')
    try {
      const updated = await api.deleteResume(activePortfolioId)
      setPortfolio(updated)
      await refreshPreview(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove resume')
    }
  }

  const handleHtmlFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const res = await api.uploadHtml(file, activePortfolioId)
      setPortfolio(res.portfolio)
      const nextForm: PortfolioUpdatePayload = {
        ...form,
        html_mode: 'upload',
        custom_html: res.uploaded_html,
      }
      setForm(nextForm)
      await refreshPreview(nextForm)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'HTML upload failed')
    }
  }

  const handleBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const updated = await api.uploadBackground(file, activePortfolioId)
      setPortfolio(updated)
      const nextForm: PortfolioUpdatePayload = { ...form, bg_mode: 'upload' }
      setForm(nextForm)
      await refreshPreview(nextForm)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Background image upload failed')
    }
  }

  const handleDeleteBackground = async () => {
    setError('')
    try {
      const updated = await api.deleteBackground(activePortfolioId)
      setPortfolio(updated)
      const nextForm: PortfolioUpdatePayload = { ...form, bg_mode: updated.bg_mode }
      setForm(nextForm)
      await refreshPreview(nextForm)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove background')
    }
  }

  const animVisual = (id: string) => {
    switch (id) {
      case 'stars':
        return {
          icon: <Sparkles size={16} />,
          bg: 'radial-gradient(circle at center, #111827, #05070d)',
          accent: '#e0f2fe',
        }
      case 'aurora':
        return {
          icon: <Waves size={16} />,
          bg: 'radial-gradient(ellipse at 30% 35%, rgba(16,185,129,0.55), transparent 55%), radial-gradient(ellipse at 72% 60%, rgba(34,211,238,0.45), transparent 55%), radial-gradient(ellipse at 55% 45%, rgba(139,92,246,0.32), transparent 50%), #000000',
          accent: '#34d399',
        }
      case 'glows':
        return {
          icon: <SunMedium size={16} />,
          bg: 'linear-gradient(135deg, #be185d, #1d4ed8, #d97706)',
          accent: '#fbbf24',
        }
      case 'molecules':
        return {
          icon: <Share2 size={16} />,
          bg: 'radial-gradient(circle at center, #0f172a, #060913)',
          accent: '#38bdf8',
        }
      case 'sakura-petals':
        return {
          icon: <Flower2 size={16} />,
          bg: 'linear-gradient(150deg, #fff5f7, #fbcfe8)',
          accent: '#db2777',
        }
      case 'coding':
        return {
          icon: <Code2 size={16} />,
          bg: '#080a0f',
          accent: '#94a3b8',
        }
      case 'emojis':
        return {
          icon: <Smile size={16} />,
          bg: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          accent: '#fde047',
        }
      case 'dvd':
        return {
          icon: <Disc3 size={16} />,
          bg: '#050507',
          accent: '#38bdf8',
        }
      default:
        return {
          icon: <Cpu size={16} />,
          bg: '#070b12',
          accent: '#a3e635',
        }
    }
  }

  const addSection = () => {
    const nextSec: CustomSection = {
      id: `sec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      header: '',
      content_html: '<p></p>',
    }
    setForm({ ...form, sections: [...form.sections, nextSec] })
  }

  const updateSection = (idx: number, patch: Partial<CustomSection>) => {
    const next = form.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s))
    setForm({ ...form, sections: next })
  }

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= form.sections.length) return
    const next = [...form.sections]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setForm({ ...form, sections: next })
  }

  const removeSection = (idx: number) => {
    setForm({ ...form, sections: form.sections.filter((_, i) => i !== idx) })
  }

  const loadStarterTemplate = () => {
    const found = templates.find((item) => item.id === form.template_id)
    if (!found) return
    const nextForm: PortfolioUpdatePayload = {
      ...form,
      html_mode: 'custom',
      custom_html: found.html,
    }
    setForm(nextForm)
    void refreshPreview(nextForm)
  }

  const fullPortfolioUrl = `${window.location.origin}${portfolio.portfolio_url}`

  const copyPortfolioUrl = async () => {
    await navigator.clipboard.writeText(fullPortfolioUrl)
    setCopiedUrl(true)
    setTimeout(() => setCopiedUrl(false), 1800)
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      {/* Header & Direct URLs */}
      <section className="brutal-box brutal-shadow p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 border-b-2 border-[var(--border-subtle)] pb-5 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-extrabold md:text-3xl">{t('dashboardTitle')}</h1>
            <p className="mt-1 font-mono text-xs text-[var(--muted)]">
              USER_ID: #{portfolio.user_id} · PORTFOLIO: #{portfolio.id} · @{portfolio.username} ·{' '}
              {portfolio.views} {t('viewsLabel')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenPanel && (
              <button
                type="button"
                onClick={onOpenPanel}
                className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold"
              >
                <LayoutGrid size={15} />
                <span>{t('panelBackToPanel')}</span>
              </button>
            )}

            <button
              type="button"
              disabled={exportingFormat !== null}
              onClick={() => handleExportCurrent('png')}
              className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold"
            >
              <ImageDown size={15} />
              <span>{exportingFormat === 'png' ? t('panelExporting') : 'PNG'}</span>
            </button>

            <button
              type="button"
              disabled={exportingFormat !== null}
              onClick={() => handleExportCurrent('pdf')}
              className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold"
            >
              <FileDown size={15} />
              <span>{exportingFormat === 'pdf' ? t('panelExporting') : 'PDF'}</span>
            </button>

            <a
              href={api.getPortfolioBackupUrl(portfolio.id)}
              download
              className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold"
            >
              <Download size={15} />
              <span>ZIP</span>
            </a>

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="brutal-btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm disabled:opacity-50"
            >
              <Save size={16} />
              <span>{saving ? t('saving') : t('saveBtn')}</span>
            </button>
          </div>
        </div>

        {allPortfolios.length > 1 && onSelectPortfolio && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-2 border-[var(--border-subtle)] bg-[var(--surface-alt)] px-3 py-2.5">
            <span className="text-xs font-bold">{t('panelSwitchPortfolio')}</span>
            <select
              value={portfolio.id}
              onChange={(e) => onSelectPortfolio(e.target.value)}
              className="brutal-input max-w-xs px-2.5 py-1.5 text-xs font-bold"
            >
              {allPortfolios.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.portfolio_name || item.full_name || item.id}
                  {item.is_primary ? ` (${t('panelPrimaryBadge')})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Direct Route Box */}
          <div className="border-2 border-[var(--border-subtle)] bg-[var(--bg)] p-4 lg:col-span-2">
            <div className="mb-2 text-xs font-bold uppercase text-[var(--muted)]">
              {t('yourUrls')}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <code
                dir="ltr"
                className="flex-1 overflow-x-auto border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2 font-mono text-xs"
              >
                {fullPortfolioUrl}
              </code>
              <button
                type="button"
                onClick={copyPortfolioUrl}
                className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold"
              >
                {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedUrl ? t('copied') : t('copyLink')}</span>
              </button>
              <a
                href={portfolio.portfolio_url}
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-btn-primary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
              >
                <span>{t('openLive')}</span>
                <ExternalLink size={14} />
              </a>
            </div>
            {portfolio.resume_url && (
              <div className="mt-2 font-mono text-xs text-[var(--muted)]" dir="ltr">
                Resume: {window.location.origin}
                {portfolio.resume_url}
              </div>
            )}
          </div>

          {/* Visibility & Open to Job */}
          <div className="space-y-3 border-2 border-[var(--border-subtle)] bg-[var(--bg)] p-4">
            <div className="text-xs font-bold uppercase text-[var(--muted)]">
              {t('visibilityLabel')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, is_public: true })}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold ${
                  form.is_public ? 'brutal-btn-primary' : 'brutal-btn'
                }`}
              >
                <Globe size={14} />
                <span>{lang === 'fa' ? 'عمومی' : 'Public'}</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, is_public: false })}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold ${
                  !form.is_public ? 'brutal-btn-primary' : 'brutal-btn'
                }`}
              >
                <Lock size={14} />
                <span>{lang === 'fa' ? 'خصوصی' : 'Private'}</span>
              </button>
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              {form.is_public ? t('publicLabel') : t('privateLabel')}
            </p>

            <label className="flex cursor-pointer items-center gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs font-bold">
              <input
                type="checkbox"
                checked={form.open_to_job}
                onChange={(e) => setForm({ ...form, open_to_job: e.target.checked })}
                className="h-4 w-4 accent-current"
              />
              <span>{t('openToJobToggle')}</span>
            </label>
          </div>
        </div>

        {message && (
          <div className="mt-4 border-2 border-[var(--border)] bg-[var(--invert-bg)] p-3 text-xs font-bold text-[var(--invert-fg)]">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 border-2 border-[var(--border)] bg-[var(--surface-alt)] p-3 text-xs font-bold">
            {error}
          </div>
        )}
      </section>

      {/* 1. Basic Info */}
      <section className="brutal-box space-y-5 p-5 md:p-6">
        <h2 className="border-b-2 border-[var(--border)] pb-2 text-lg font-extrabold">
          {t('basicInfoTitle')}
        </h2>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {portfolio.avatar_url ? (
            <img
              src={`${portfolio.avatar_url}?v=${portfolio.updated_at}`}
              alt={form.full_name}
              className="h-20 w-20 border-2 border-[var(--border)] object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center border-2 border-[var(--border)] font-mono text-xl font-bold">
              {(form.full_name || portfolio.username).slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <div className="mb-2 text-xs font-bold">{t('avatarUpload')}</div>
            <label className="brutal-btn inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-bold">
              <Upload size={14} />
              <span>{t('chooseImage')}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold">{t('panelPortfolioNameLabel')}</label>
            <input
              type="text"
              value={form.portfolio_name}
              onChange={(e) => setForm({ ...form, portfolio_name: e.target.value })}
              className="brutal-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">{t('fullName')}</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="brutal-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">{t('jobTitle')}</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="brutal-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">{t('phone')}</label>
            <input
              type="text"
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="brutal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">{t('email')}</label>
            <input
              type="email"
              dir="ltr"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="brutal-input font-mono"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold">{t('location')}</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="brutal-input"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold">{t('bio')}</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="brutal-input"
            />
          </div>
        </div>
      </section>

      {/* 2. Social Links with Icons */}
      <section className="brutal-box space-y-4 p-5 md:p-6">
        <h2 className="border-b-2 border-[var(--border)] pb-2 text-lg font-extrabold">
          {t('linksTitle')}
        </h2>
        <LinksBuilder links={form.links} onChange={(links) => setForm({ ...form, links })} />
      </section>

      {/* 3. Custom Rich Text Sections */}
      <section className="brutal-box space-y-4 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border)] pb-2">
          <h2 className="text-lg font-extrabold">{t('sectionsTitle')}</h2>
          <button
            type="button"
            onClick={addSection}
            className="brutal-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Plus size={15} />
            <span>{t('addNewTextBtn').replace(/^\+\s*/, '')}</span>
          </button>
        </div>

        {form.sections.length === 0 && (
          <p className="border border-dashed border-[var(--border-subtle)] p-4 text-sm text-[var(--muted)]">
            {t('noSectionsYet')}
          </p>
        )}

        <div className="space-y-5">
          {form.sections.map((sec, idx) => (
            <div key={sec.id} className="space-y-3 border-2 border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={sec.header}
                  onChange={(e) => updateSection(idx, { header: e.target.value })}
                  placeholder={t('sectionHeaderPlaceholder')}
                  className="brutal-input flex-1 font-bold"
                />
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="brutal-btn p-2.5 disabled:opacity-30"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === form.sections.length - 1}
                  className="brutal-btn p-2.5 disabled:opacity-30"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => removeSection(idx)}
                  className="brutal-btn inline-flex items-center gap-1 px-3 py-2 text-xs font-bold"
                >
                  <Trash2 size={14} />
                  <span>{t('deleteSection')}</span>
                </button>
              </div>
              <RichTextEditor
                value={sec.content_html}
                sectionHeader={sec.header}
                profileContext={{
                  full_name: form.full_name,
                  title: form.title,
                  bio: form.bio,
                  location: form.location,
                  email: form.email,
                }}
                onChange={(content_html) => updateSection(idx, { content_html })}
                onAiApply={(content_html, suggestedHeader) =>
                  updateSection(
                    idx,
                    suggestedHeader && !sec.header.trim()
                      ? { header: suggestedHeader, content_html }
                      : { content_html },
                  )
                }
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. Resume PDF Upload */}
      <section className="brutal-box space-y-4 p-5 md:p-6">
        <h2 className="border-b-2 border-[var(--border)] pb-2 text-lg font-extrabold">
          {t('resumeTitle')}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="brutal-btn-primary inline-flex cursor-pointer items-center gap-2 px-4 py-2.5 text-xs">
            <Upload size={15} />
            <span>{t('uploadResumeBtn')}</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleResumeUpload}
              className="hidden"
            />
          </label>

          {portfolio.resume_url && (
            <>
              <a
                href={portfolio.resume_url}
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold"
              >
                <FileText size={15} />
                <span>{t('viewResume')}</span>
              </a>
              <button
                type="button"
                onClick={handleDeleteResume}
                className="brutal-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold"
              >
                <Trash2 size={15} />
                <span>{t('removeResumeBtn')}</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* 5. HTML Source Mode (Separate from Theme Selection) */}
      <section className="brutal-box space-y-5 p-5 md:p-6">
        <h2 className="border-b-2 border-[var(--border)] pb-2 text-lg font-extrabold">
          {t('htmlTitle')}
        </h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(
            [
              {
                id: 'template',
                icon: <LayoutTemplate size={18} />,
                title: t('modeTemplate'),
                desc: t('modeTemplateDesc'),
              },
              {
                id: 'custom',
                icon: <Code2 size={18} />,
                title: t('modeCustom'),
                desc: t('modeCustomDesc'),
              },
              {
                id: 'upload',
                icon: <FileUp size={18} />,
                title: t('modeUpload'),
                desc: t('modeUploadDesc'),
              },
            ] as { id: HtmlMode; icon: React.ReactNode; title: string; desc: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setForm({ ...form, html_mode: m.id })}
              className={`border-2 p-4 text-start transition-colors ${
                form.html_mode === m.id
                  ? 'border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)] brutal-shadow'
                  : 'border-[var(--border-subtle)] bg-[var(--bg)] hover:border-[var(--border)]'
              }`}
            >
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center border border-current">
                {m.icon}
              </div>
              <div className="text-sm font-extrabold">{m.title}</div>
              <div className="mt-1 text-xs opacity-80">{m.desc}</div>
            </button>
          ))}
        </div>

        {form.html_mode === 'custom' && (
          <div className="space-y-3 border-t-2 border-[var(--border-subtle)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={loadStarterTemplate}
                className="brutal-btn px-3 py-2 text-xs font-bold"
              >
                {t('loadStarterBtn')} ({form.template_id})
              </button>
            </div>
            <HtmlEditor
              value={form.custom_html}
              profileContext={{
                full_name: form.full_name,
                title: form.title,
                bio: form.bio,
                location: form.location,
                email: form.email,
              }}
              onChange={(custom_html) => setForm({ ...form, custom_html })}
            />
          </div>
        )}

        {form.html_mode === 'upload' && (
          <div className="space-y-3 border-2 border-dashed border-[var(--border-subtle)] p-5">
            <label className="brutal-btn-primary inline-flex cursor-pointer items-center gap-2 px-4 py-2.5 text-xs">
              <Upload size={15} />
              <span>{t('uploadHtmlBtn')}</span>
              <input
                type="file"
                accept=".html,.htm,text/html"
                onChange={handleHtmlFileUpload}
                className="hidden"
              />
            </label>
            {portfolio.has_uploaded_html && (
              <p className="font-mono text-xs text-[var(--muted)]">
                Uploaded: custom.html ({t('openLive')}: {portfolio.portfolio_url})
              </p>
            )}
          </div>
        )}
      </section>

      {/* 6. Ready Portfolio Themes (Separate Gallery with Icons & Visual Previews) */}
      <section className="brutal-box space-y-4 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border)] pb-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Palette size={18} />
            <span>{t('readyThemesTitle')}</span>
          </h2>
          <span className="text-xs text-[var(--muted)]">{t('readyThemesHint')}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <ThemeTemplateCard
              key={tpl.id}
              template={tpl}
              lang={lang}
              selected={form.template_id === tpl.id && form.html_mode === 'template'}
              onSelect={() =>
                setForm({
                  ...form,
                  html_mode: 'template',
                  template_id: tpl.id as TemplateId,
                })
              }
            />
          ))}
        </div>
      </section>

      {/* 7. Edit Portfolio Background (Static Presets, Upload Image, or Animations) */}
      <section className="brutal-box space-y-5 p-5 md:p-6">
        <h2 className="flex items-center gap-2 border-b-2 border-[var(--border)] pb-2 text-lg font-extrabold">
          <Layers size={18} />
          <span>{t('bgTitle')}</span>
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              {
                id: 'theme',
                icon: <Palette size={17} />,
                title: t('bgModeTheme'),
                desc: t('bgModeThemeDesc'),
              },
              {
                id: 'preset',
                icon: <ImageIcon size={17} />,
                title: t('bgModePreset'),
                desc: t('bgModePresetDesc'),
              },
              {
                id: 'upload',
                icon: <Upload size={17} />,
                title: t('bgModeUpload'),
                desc: t('bgModeUploadDesc'),
              },
              {
                id: 'animation',
                icon: <Sparkles size={17} />,
                title: t('bgModeAnim'),
                desc: t('bgModeAnimDesc'),
              },
            ] as { id: BgMode; icon: React.ReactNode; title: string; desc: string }[]
          ).map((modeItem) => (
            <button
              key={modeItem.id}
              type="button"
              onClick={() => setForm({ ...form, bg_mode: modeItem.id })}
              className={`border-2 p-3.5 text-start transition-colors ${
                form.bg_mode === modeItem.id
                  ? 'border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)] brutal-shadow'
                  : 'border-[var(--border-subtle)] bg-[var(--bg)] hover:border-[var(--border)]'
              }`}
            >
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center border border-current">
                {modeItem.icon}
              </div>
              <div className="text-xs font-extrabold">{modeItem.title}</div>
              <div className="mt-1 text-[11px] opacity-80">{modeItem.desc}</div>
            </button>
          ))}
        </div>

        {form.bg_mode === 'preset' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bgPresets.map((preset) => {
              const active = form.bg_preset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setForm({ ...form, bg_mode: 'preset', bg_preset: preset.id })}
                  className={`border-2 p-2.5 text-start transition-transform hover:-translate-y-0.5 ${
                    active
                      ? 'border-[var(--border)] bg-[var(--surface-alt)] brutal-shadow'
                      : 'border-[var(--border-subtle)] bg-[var(--bg)]'
                  }`}
                >
                  <div className="relative mb-2 h-24 w-full overflow-hidden border border-[var(--border-subtle)]">
                    <img
                      src={preset.data_uri}
                      alt={lang === 'fa' ? preset.name_fa : preset.name_en}
                      className="h-full w-full object-cover"
                    />
                    {active && (
                      <span className="absolute end-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center border border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-extrabold">
                    {lang === 'fa' ? preset.name_fa : preset.name_en}
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {form.bg_mode === 'upload' && (
          <div className="space-y-4 border-2 border-dashed border-[var(--border-subtle)] p-5">
            <div className="flex flex-wrap items-center gap-3">
              <label className="brutal-btn-primary inline-flex cursor-pointer items-center gap-2 px-4 py-2.5 text-xs">
                <Upload size={15} />
                <span>{t('uploadBgBtn')}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleBackgroundUpload}
                  className="hidden"
                />
              </label>

              {portfolio.background_url && (
                <button
                  type="button"
                  onClick={handleDeleteBackground}
                  className="brutal-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold"
                >
                  <Trash2 size={14} />
                  <span>{t('removeBgBtn')}</span>
                </button>
              )}
            </div>

            {portfolio.background_url && (
              <img
                src={`${portfolio.background_url}?v=${portfolio.updated_at}`}
                alt="Uploaded Background"
                className="h-40 w-full max-w-md border-2 border-[var(--border)] object-cover"
              />
            )}
          </div>
        )}

        {form.bg_mode === 'animation' && (
          <div className="space-y-4">
            {/* Custom Background Color for Animation (with per-animation default & Reset) */}
            {(() => {
              const activeAnimMeta = bgAnimations.find((a) => a.id === form.bg_animation)
              const defaultColor = activeAnimMeta?.default_color || '#05070d'
              const effectiveColor = form.bg_color || defaultColor
              const quickSwatches = [
                '#000000',
                '#0f172a',
                '#18181b',
                '#1e1b4b',
                '#042f2e',
                '#fff5f7',
                '#fef9c3',
                '#ffffff',
              ]
              return (
                <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--border-subtle)] bg-[var(--bg)] p-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-extrabold">{t('animBgColorLabel')}:</span>
                    <label className="inline-flex cursor-pointer items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1">
                      <input
                        type="color"
                        aria-label={t('animBgColorLabel')}
                        value={effectiveColor}
                        onChange={(e) => setForm({ ...form, bg_color: e.target.value })}
                        className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-xs font-bold" dir="ltr">
                        {form.bg_color ? form.bg_color : `${defaultColor} (${t('animBgColorDefault')})`}
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {quickSwatches.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          title={hex}
                          onClick={() => setForm({ ...form, bg_color: hex })}
                          className={`h-6 w-6 border-2 ${
                            effectiveColor.toLowerCase() === hex
                              ? 'border-[var(--border)] scale-110'
                              : 'border-[var(--border-subtle)]'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {form.bg_color && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, bg_color: '' })}
                      className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                    >
                      <RotateCcw size={13} />
                      <span>{t('animBgColorReset')}</span>
                    </button>
                  )}
                </div>
              )
            })()}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {bgAnimations.map((anim) => {
                const active = form.bg_animation === anim.id
                const vis = animVisual(anim.id)
                const previewBg = active && form.bg_color ? form.bg_color : vis.bg
                return (
                  <button
                    key={anim.id}
                    type="button"
                    onClick={() =>
                      setForm({ ...form, bg_mode: 'animation', bg_animation: anim.id })
                    }
                    className={`border-2 p-3 text-start transition-transform hover:-translate-y-0.5 ${
                      active
                        ? 'border-[var(--border)] bg-[var(--surface-alt)] brutal-shadow'
                        : 'border-[var(--border-subtle)] bg-[var(--bg)]'
                    }`}
                  >
                    <div
                      className="relative mb-2.5 flex h-16 w-full items-center justify-center border border-[var(--border-subtle)]"
                      style={{ background: previewBg, color: vis.accent }}
                    >
                      {vis.icon}
                      {active && (
                        <span className="absolute end-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center border border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold">
                        {lang === 'fa' ? anim.name_fa : anim.name_en}
                      </span>
                      <span
                        title={anim.default_color}
                        className="inline-block h-3.5 w-3.5 shrink-0 border border-[var(--border-subtle)]"
                        style={{ backgroundColor: anim.default_color }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--muted)]">
                      {lang === 'fa' ? anim.description_fa : anim.description_en}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>

      {/* 8. Inline Live Preview (Visible when scrolling down in Editor) */}
      <section data-testid="inline-live-preview" className="brutal-box space-y-4 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border)] pb-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Eye size={18} />
            <span>{t('previewTitle')}</span>
            {previewSyncing && (
              <span className="font-mono text-xs font-normal text-[var(--muted)]">
                ({t('previewUpdating')})
              </span>
            )}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshPreview(form)}
              className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
            >
              <RefreshCw size={14} className={previewSyncing ? 'animate-spin' : ''} />
              <span>{t('refreshPreview')}</span>
            </button>
            {previewWindow === 'closed' && (
              <button
                type="button"
                onClick={() => setPreviewWindow('open')}
                className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
              >
                <Eye size={14} />
                <span>{t('previewOpenPopup')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setPreviewWindow('maximized')}
              className="brutal-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
            >
              <Maximize2 size={14} />
              <span>{t('previewMaximize')}</span>
            </button>
          </div>
        </div>

        <iframe
          title="Portfolio Inline Live Preview"
          srcDoc={previewHtml}
          sandbox="allow-scripts allow-same-origin"
          className="h-[540px] w-full border-2 border-[var(--border)] bg-white"
        />
      </section>

      {/* Floating Chat-Like Live Preview Popup */}
      {(previewWindow === 'open' || previewWindow === 'maximized') && (
        <div
          className={`brutal-box brutal-shadow fixed z-50 flex flex-col overflow-hidden ${
            previewWindow === 'maximized'
              ? 'inset-3 md:inset-6'
              : 'bottom-20 end-5 h-[min(460px,calc(100vh-170px))] w-[min(94vw,470px)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <Eye size={15} />
              <span className="truncate text-xs font-extrabold">{t('previewTitle')}</span>
              {previewSyncing && (
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  ({t('previewUpdating')})
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                title={t('refreshPreview')}
                onClick={() => void refreshPreview(form)}
                className="brutal-btn p-1.5"
              >
                <RefreshCw size={13} className={previewSyncing ? 'animate-spin' : ''} />
              </button>
              <button
                type="button"
                title={previewWindow === 'maximized' ? t('previewRestore') : t('previewMaximize')}
                onClick={() =>
                  setPreviewWindow((prev) => (prev === 'maximized' ? 'open' : 'maximized'))
                }
                className="brutal-btn p-1.5"
              >
                {previewWindow === 'maximized' ? (
                  <Minimize2 size={13} />
                ) : (
                  <Maximize2 size={13} />
                )}
              </button>
              <button
                type="button"
                title={t('previewMinimize')}
                onClick={() => setPreviewWindow('minimized')}
                className="brutal-btn p-1.5"
              >
                <Minus size={13} />
              </button>
              <button
                type="button"
                data-testid="popup-close-btn"
                title={t('previewClose')}
                aria-label={t('previewClose')}
                onClick={() => setPreviewWindow('closed')}
                className="brutal-btn p-1.5"
              >
                <X size={13} />
              </button>
            </div>
          </div>

          <iframe
            title="Portfolio Live Preview"
            srcDoc={previewHtml}
            sandbox="allow-scripts allow-same-origin"
            className="w-full flex-1 bg-white"
          />
        </div>
      )}

      {/* Always-visible floating chat-style Live Preview button while in Editor (unless closed via X) */}
      {(previewWindow === 'minimized' || previewWindow === 'open') && (
        <div className="fixed bottom-5 end-5 z-50">
          <button
            type="button"
            data-testid="live-preview-chat-btn"
            onClick={() =>
              setPreviewWindow((prev) => (prev === 'minimized' ? 'open' : 'minimized'))
            }
            className="brutal-glare-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-extrabold shadow-lg"
          >
            <span className="h-2.5 w-2.5 animate-pulse bg-[var(--glare-accent)]" />
            {previewWindow === 'open' ? <Minus size={16} /> : <Eye size={16} />}
            <span>{t('previewTitle')}</span>
          </button>
        </div>
      )}
    </main>
  )
}
