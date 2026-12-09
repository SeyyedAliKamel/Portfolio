import { Check, Columns2, FileText, Grid2x2, Shapes, Terminal, Zap } from 'lucide-react'
import type { HtmlTemplateMeta, TemplateId } from '../types'

interface ThemeVisualMeta {
  icon: React.ReactNode
  bg: string
  surface: string
  fg: string
  muted: string
  border: string
  accent: string
  accentText: string
  shadow: string
  layout: 'grid' | 'cv' | 'split' | 'cyber' | 'bauhaus' | 'acid'
}

const THEME_VISUALS: Record<TemplateId, ThemeVisualMeta> = {
  'brutalist-grid': {
    icon: <Grid2x2 size={16} />,
    bg: '#0b0b0d',
    surface: '#141417',
    fg: '#f4f4f5',
    muted: '#a1a1aa',
    border: '#d4d4d8',
    accent: '#f4f4f5',
    accentText: '#0b0b0d',
    shadow: '#3f3f46',
    layout: 'grid',
  },
  'resume-minimal': {
    icon: <FileText size={16} />,
    bg: '#e4e4e7',
    surface: '#ffffff',
    fg: '#18181b',
    muted: '#52525b',
    border: '#27272a',
    accent: '#18181b',
    accentText: '#ffffff',
    shadow: '#a1a1aa',
    layout: 'cv',
  },
  'editorial-split': {
    icon: <Columns2 size={16} />,
    bg: '#0d0d10',
    surface: '#16161a',
    fg: '#e4e4e7',
    muted: '#a1a1aa',
    border: '#52525b',
    accent: '#e4e4e7',
    accentText: '#0d0d10',
    shadow: '#27272a',
    layout: 'split',
  },
  'cyber-terminal': {
    icon: <Terminal size={16} />,
    bg: '#060b19',
    surface: '#0b1428',
    fg: '#e0f2fe',
    muted: '#38bdf8',
    border: '#22d3ee',
    accent: '#22d3ee',
    accentText: '#060b19',
    shadow: '#0284c7',
    layout: 'cyber',
  },
  'bauhaus-pop': {
    icon: <Shapes size={16} />,
    bg: '#f8f4ec',
    surface: '#ffffff',
    fg: '#18181b',
    muted: '#1d4ed8',
    border: '#18181b',
    accent: '#dc2626',
    accentText: '#ffffff',
    shadow: '#1d4ed8',
    layout: 'bauhaus',
  },
  'acid-brutal': {
    icon: <Zap size={16} />,
    bg: '#0a0d08',
    surface: '#12180e',
    fg: '#f7fee7',
    muted: '#bef264',
    border: '#bef264',
    accent: '#bef264',
    accentText: '#0a0d08',
    shadow: '#4d7c0f',
    layout: 'acid',
  },
}

function MiniThemePreview({ meta }: { meta: ThemeVisualMeta }) {
  if (meta.layout === 'split') {
    return (
      <div
        className="grid h-24 w-full grid-cols-3 overflow-hidden border"
        style={{ backgroundColor: meta.bg, borderColor: meta.border }}
      >
        <div
          className="col-span-1 flex flex-col justify-between border-e p-2"
          style={{ backgroundColor: meta.surface, borderColor: meta.border }}
        >
          <div className="h-6 w-6 border" style={{ backgroundColor: meta.accent, borderColor: meta.border }} />
          <div className="space-y-1">
            <div className="h-1.5 w-full" style={{ backgroundColor: meta.fg }} />
            <div className="h-1.5 w-3/4" style={{ backgroundColor: meta.muted }} />
          </div>
        </div>
        <div className="col-span-2 flex flex-col justify-between p-2.5">
          <div className="h-5 w-full border" style={{ backgroundColor: meta.surface, borderColor: meta.border }} />
          <div className="space-y-1">
            <div className="h-2 w-2/3" style={{ backgroundColor: meta.fg }} />
            <div className="h-1.5 w-full" style={{ backgroundColor: meta.muted, opacity: 0.6 }} />
          </div>
        </div>
      </div>
    )
  }

  if (meta.layout === 'cv') {
    return (
      <div
        className="flex h-24 w-full items-center justify-center p-2.5"
        style={{ backgroundColor: meta.bg }}
      >
        <div
          className="flex h-full w-full flex-col justify-between border-2 p-2"
          style={{
            backgroundColor: meta.surface,
            borderColor: meta.border,
            boxShadow: `3px 3px 0 ${meta.shadow}`,
          }}
        >
          <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: meta.border }}>
            <div className="space-y-1">
              <div className="h-2 w-16" style={{ backgroundColor: meta.fg }} />
              <div className="h-1.5 w-10" style={{ backgroundColor: meta.muted }} />
            </div>
            <div className="h-5 w-5 border" style={{ borderColor: meta.border, backgroundColor: meta.bg }} />
          </div>
          <div className="h-2 w-full" style={{ backgroundColor: meta.bg }} />
          <div className="flex gap-1.5">
            <div className="h-2.5 w-10" style={{ backgroundColor: meta.accent }} />
            <div className="h-2.5 w-8 border" style={{ borderColor: meta.border }} />
          </div>
        </div>
      </div>
    )
  }

  if (meta.layout === 'bauhaus') {
    return (
      <div className="flex h-24 w-full flex-col justify-between p-2" style={{ backgroundColor: meta.bg }}>
        <div className="grid h-2 w-full grid-cols-3 border border-[#18181b]">
          <div className="bg-[#1d4ed8]" />
          <div className="border-x border-[#18181b] bg-[#dc2626]" />
          <div className="bg-[#eab308]" />
        </div>
        <div
          className="flex items-center justify-between border-2 p-2"
          style={{
            backgroundColor: meta.surface,
            borderColor: meta.border,
            boxShadow: `3px 3px 0 ${meta.shadow}`,
          }}
        >
          <div className="space-y-1">
            <div className="h-2 w-14 bg-[#18181b]" />
            <div className="h-1.5 w-10 bg-[#1d4ed8]" />
          </div>
          <div className="h-4 w-8 border border-[#18181b] bg-[#dc2626]" />
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex h-24 w-full flex-col justify-between p-2.5"
      style={{
        backgroundColor: meta.bg,
        backgroundImage:
          meta.layout === 'cyber'
            ? 'linear-gradient(to right, rgba(34,211,238,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.14) 1px, transparent 1px)'
            : undefined,
        backgroundSize: '12px 12px',
      }}
    >
      <div
        className="flex items-center justify-between border p-2"
        style={{
          backgroundColor: meta.surface,
          borderColor: meta.border,
          boxShadow: `3px 3px 0 ${meta.shadow}`,
        }}
      >
        <div className="space-y-1">
          <div className="h-2 w-16" style={{ backgroundColor: meta.fg }} />
          <div className="h-1.5 w-11" style={{ backgroundColor: meta.muted }} />
        </div>
        <div className="h-6 w-6 border" style={{ borderColor: meta.border, backgroundColor: meta.accent }} />
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <div className="h-3 border" style={{ borderColor: meta.border, backgroundColor: meta.surface }} />
        <div className="h-3 border" style={{ borderColor: meta.border, backgroundColor: meta.surface }} />
        <div className="h-3" style={{ backgroundColor: meta.accent }} />
      </div>
    </div>
  )
}

interface ThemeTemplateCardProps {
  template: HtmlTemplateMeta
  lang: 'fa' | 'en'
  selected: boolean
  onSelect: () => void
}

export function ThemeTemplateCard({
  template,
  lang,
  selected,
  onSelect,
}: ThemeTemplateCardProps) {
  const meta = THEME_VISUALS[template.id] || THEME_VISUALS['brutalist-grid']

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        borderColor: selected ? meta.border : undefined,
        boxShadow: selected ? `5px 5px 0 ${meta.shadow}` : undefined,
      }}
      className={`group flex flex-col justify-between border-2 p-3 text-start transition-transform hover:-translate-y-0.5 ${
        selected ? 'bg-[var(--surface-alt)]' : 'border-[var(--border-subtle)] bg-[var(--bg)]'
      }`}
    >
      <div className="w-full space-y-3">
        <div className="relative overflow-hidden border border-[var(--border-subtle)]">
          <MiniThemePreview meta={meta} />
          {selected && (
            <span
              style={{ backgroundColor: meta.accent, color: meta.accentText }}
              className="absolute end-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center border border-current"
            >
              <Check size={12} strokeWidth={3} />
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
            <span
              style={{
                backgroundColor: meta.surface,
                color: meta.accent,
                borderColor: meta.border,
              }}
              className="inline-flex h-7 w-7 items-center justify-center border"
            >
              {meta.icon}
            </span>
            <span>{lang === 'fa' ? template.name_fa : template.name_en}</span>
          </span>
          <span className="font-mono text-[10px] uppercase text-[var(--muted)]">{template.id}</span>
        </div>

        <p className="text-xs leading-relaxed text-[var(--muted)]">
          {lang === 'fa' ? template.description_fa : template.description_en}
        </p>
      </div>
    </button>
  )
}
