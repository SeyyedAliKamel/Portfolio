import type {
  AiAssistPayload,
  AiAssistResponse,
  BgAnimationMeta,
  BgPresetMeta,
  DiscoverResponse,
  HtmlTemplateMeta,
  PanelOverviewResponse,
  Portfolio,
  PortfolioUpdatePayload,
  TemplateId,
  User,
} from '../types'

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
  })
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const data = await res.json()
      if (data?.detail) detail = data.detail
    } catch {
      // ignore non-json body
    }
    throw new Error(detail)
  }
  return res.json() as Promise<T>
}

function withPortfolioId(url: string, portfolioId?: string): string {
  if (!portfolioId) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}portfolio_id=${encodeURIComponent(portfolioId)}`
}

export const api = {
  me: () => request<User>('/api/auth/me'),
  login: (username: string, password: string) =>
    request<User>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    }),
  register: (username: string, password: string) =>
    request<User>('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  discover: (q: string, openOnly: boolean) => {
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (openOnly) params.set('open_only', 'true')
    const qs = params.toString()
    return request<DiscoverResponse>(`/api/discover${qs ? `?${qs}` : ''}`)
  },

  // User Panel (Multi-Portfolio & Backup/Restore)
  getPanelPortfolios: () => request<PanelOverviewResponse>('/api/panel/portfolios'),
  createPanelPortfolio: (portfolioName: string, templateId: TemplateId = 'brutalist-grid') =>
    request<Portfolio>('/api/panel/portfolios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portfolio_name: portfolioName, template_id: templateId }),
    }),
  duplicatePanelPortfolio: (portfolioId: string) =>
    request<Portfolio>(`/api/panel/portfolios/${encodeURIComponent(portfolioId)}/duplicate`, {
      method: 'POST',
    }),
  setPrimaryPortfolio: (portfolioId: string) =>
    request<Portfolio>(`/api/panel/portfolios/${encodeURIComponent(portfolioId)}/set-primary`, {
      method: 'POST',
    }),
  deletePanelPortfolio: (portfolioId: string) =>
    request<{ ok: boolean; deleted_id: string }>(
      `/api/panel/portfolios/${encodeURIComponent(portfolioId)}`,
      { method: 'DELETE' },
    ),
  exportPortfolioHtml: (portfolioId: string) =>
    request<{ html: string; filename: string; title: string }>(
      `/api/panel/portfolios/${encodeURIComponent(portfolioId)}/export-html`,
    ),
  restoreBackup: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<{ restored: Portfolio[]; count: number }>('/api/panel/restore', {
      method: 'POST',
      body: fd,
    })
  },
  getPortfolioBackupUrl: (portfolioId: string) =>
    `/api/panel/portfolios/${encodeURIComponent(portfolioId)}/backup`,
  getAllBackupsUrl: () => '/api/panel/backup-all',

  // Editor & Portfolio CRUD
  getTemplates: () => request<{ templates: HtmlTemplateMeta[] }>('/api/portfolio/templates'),
  getBackgrounds: () =>
    request<{ presets: BgPresetMeta[]; animations: BgAnimationMeta[] }>('/api/portfolio/backgrounds'),
  getMyPortfolio: (portfolioId?: string) =>
    request<Portfolio>(withPortfolioId('/api/portfolio/me', portfolioId)),
  updateMyPortfolio: (payload: PortfolioUpdatePayload, portfolioId?: string) =>
    request<Portfolio>(withPortfolioId('/api/portfolio/me', portfolioId), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  previewPortfolio: (payload: PortfolioUpdatePayload, portfolioId?: string) =>
    request<{ html: string }>(withPortfolioId('/api/portfolio/preview', portfolioId), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  uploadResume: (file: File, portfolioId?: string) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<Portfolio>(withPortfolioId('/api/portfolio/upload-resume', portfolioId), {
      method: 'POST',
      body: fd,
    })
  },
  deleteResume: (portfolioId?: string) =>
    request<Portfolio>(withPortfolioId('/api/portfolio/resume', portfolioId), { method: 'DELETE' }),

  uploadAvatar: (file: File, portfolioId?: string) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<Portfolio>(withPortfolioId('/api/portfolio/upload-avatar', portfolioId), {
      method: 'POST',
      body: fd,
    })
  },

  uploadHtml: (file: File, portfolioId?: string) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<{ portfolio: Portfolio; uploaded_html: string }>(
      withPortfolioId('/api/portfolio/upload-html', portfolioId),
      {
        method: 'POST',
        body: fd,
      },
    )
  },

  uploadBackground: (file: File, portfolioId?: string) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<Portfolio>(withPortfolioId('/api/portfolio/upload-background', portfolioId), {
      method: 'POST',
      body: fd,
    })
  },
  deleteBackground: (portfolioId?: string) =>
    request<Portfolio>(withPortfolioId('/api/portfolio/background', portfolioId), {
      method: 'DELETE',
    }),

  // AI Assistance (Google AI Studio Gemini Flash-Lite)
  aiStatus: () =>
    request<{ configured: boolean; model: string; fallback_models: string[] }>('/api/ai/status'),
  aiAssist: (payload: AiAssistPayload) =>
    request<AiAssistResponse>('/api/ai/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
}
