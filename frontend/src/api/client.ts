import type {
  BgAnimationMeta,
  BgPresetMeta,
  DiscoverResponse,
  HtmlTemplateMeta,
  Portfolio,
  PortfolioUpdatePayload,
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

  getTemplates: () => request<{ templates: HtmlTemplateMeta[] }>('/api/portfolio/templates'),
  getBackgrounds: () =>
    request<{ presets: BgPresetMeta[]; animations: BgAnimationMeta[] }>('/api/portfolio/backgrounds'),
  getMyPortfolio: () => request<Portfolio>('/api/portfolio/me'),
  updateMyPortfolio: (payload: PortfolioUpdatePayload) =>
    request<Portfolio>('/api/portfolio/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  previewPortfolio: (payload: PortfolioUpdatePayload) =>
    request<{ html: string }>('/api/portfolio/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  uploadResume: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<Portfolio>('/api/portfolio/upload-resume', { method: 'POST', body: fd })
  },
  deleteResume: () => request<Portfolio>('/api/portfolio/resume', { method: 'DELETE' }),

  uploadAvatar: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<Portfolio>('/api/portfolio/upload-avatar', { method: 'POST', body: fd })
  },

  uploadHtml: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<{ portfolio: Portfolio; uploaded_html: string }>('/api/portfolio/upload-html', {
      method: 'POST',
      body: fd,
    })
  },

  uploadBackground: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return request<Portfolio>('/api/portfolio/upload-background', { method: 'POST', body: fd })
  },
  deleteBackground: () => request<Portfolio>('/api/portfolio/background', { method: 'DELETE' }),
}
