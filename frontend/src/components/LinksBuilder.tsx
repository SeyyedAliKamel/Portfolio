import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { LinkPlatform, SocialLink } from '../types'
import { PLATFORM_OPTIONS, PlatformIcon } from './PlatformIcon'

interface LinksBuilderProps {
  links: SocialLink[]
  onChange: (links: SocialLink[]) => void
}

export function LinksBuilder({ links, onChange }: LinksBuilderProps) {
  const { t } = useApp()

  const addLink = () => {
    const newItem: SocialLink = {
      id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      platform: 'github',
      label: 'GitHub',
      url: 'https://github.com/',
    }
    onChange([...links, newItem])
  }

  const updateItem = (idx: number, patch: Partial<SocialLink>) => {
    const next = links.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    onChange(next)
  }

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= links.length) return
    const next = [...links]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    onChange(next)
  }

  const removeItem = (idx: number) => {
    onChange(links.filter((_, i) => i !== idx))
  }

  return (
    <div className="space-y-3">
      {links.length === 0 && (
        <p className="border border-dashed border-[var(--border-subtle)] p-4 text-sm text-[var(--muted)]">
          {t('noLinksYet')}
        </p>
      )}

      {links.map((item, idx) => (
        <div
          key={item.id}
          className="grid grid-cols-1 gap-2 border-2 border-[var(--border-subtle)] bg-[var(--bg)] p-3 md:grid-cols-12 md:items-center"
        >
          <div className="flex items-center gap-2 md:col-span-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[var(--border)]">
              <PlatformIcon platform={item.platform} size={18} />
            </span>
            <select
              aria-label={t('linkPlatform')}
              value={item.platform}
              onChange={(e) => {
                const platform = e.target.value as LinkPlatform
                const opt = PLATFORM_OPTIONS.find((o) => o.value === platform)
                updateItem(idx, {
                  platform,
                  label: item.label || opt?.label || platform,
                })
              }}
              className="brutal-input text-sm"
            >
              {PLATFORM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <input
              type="text"
              value={item.label}
              onChange={(e) => updateItem(idx, { label: e.target.value })}
              placeholder={t('linkLabel')}
              className="brutal-input text-sm"
            />
          </div>

          <div className="md:col-span-4">
            <input
              type="text"
              dir="ltr"
              value={item.url}
              onChange={(e) => updateItem(idx, { url: e.target.value })}
              placeholder="https://..."
              className="brutal-input font-mono text-sm"
            />
          </div>

          <div className="flex justify-end gap-1 md:col-span-2">
            <button
              type="button"
              onClick={() => moveItem(idx, -1)}
              disabled={idx === 0}
              className="brutal-btn p-2 disabled:opacity-30"
              title="Up"
            >
              <ArrowUp size={14} />
            </button>
            <button
              type="button"
              onClick={() => moveItem(idx, 1)}
              disabled={idx === links.length - 1}
              className="brutal-btn p-2 disabled:opacity-30"
              title="Down"
            >
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="brutal-btn p-2"
              title="Remove"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addLink}
        className="brutal-btn inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold"
      >
        <Plus size={16} />
        <span>{t('addLinkBtn').replace(/^\+\s*/, '')}</span>
      </button>
    </div>
  )
}
