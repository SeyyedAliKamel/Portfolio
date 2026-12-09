import {
  Check,
  Columns2,
  Crown,
  FileText,
  Flower2,
  Gem,
  Grid2x2,
  Shapes,
  Sunset,
  Terminal,
  Trees,
  Zap,
} from 'lucide-react'
import type { HtmlTemplateMeta, TemplateId } from '../types'

function BananaIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 13c3.5-2 8.5-2 12-7 1 5-1 11-7 13-3.5 1-6-2-5-6Z" />
      <path d="M16 6l2-2" />
    </svg>
  )
}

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
  layout:
    | 'grid'
    | 'cv'
    | 'split'
    | 'cyber'
    | 'bauhaus'
    | 'acid'
    | 'sakura'
    | 'emerald'
    | 'sunset'
    | 'banana'
    | 'royal'
    | 'amethyst'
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
  'sakura-blossom': {
    icon: <Flower2 size={16} />,
    bg: '#fff0f5',
    surface: '#ffffff',
    fg: '#500724',
    muted: '#db2777',
    border: '#f472b6',
    accent: '#db2777',
    accentText: '#ffffff',
    shadow: '#f9a8d4',
    layout: 'sakura',
  },
  'emerald-studio': {
    icon: <Trees size={16} />,
    bg: '#04120c',
    surface: '#081f15',
    fg: '#ecfdf5',
    muted: '#6ee7b7',
    border: '#34d399',
    accent: '#34d399',
    accentText: '#04120c',
    shadow: '#059669',
    layout: 'emerald',
  },
  'sunset-synth': {
    icon: <Sunset size={16} />,
    bg: '#140812',
    surface: '#210d1d',
    fg: '#fff1f2',
    muted: '#fdba74',
    border: '#fb7185',
    accent: '#fb923c',
    accentText: '#140812',
    shadow: '#e11d48',
    layout: 'sunset',
  },
  'banana-pop': {
    icon: <BananaIcon size={16} />,
    bg: '#fef9c3',
    surface: '#ffffff',
    fg: '#291d0a',
    muted: '#b45309',
    border: '#291d0a',
    accent: '#facc15',
    accentText: '#291d0a',
    shadow: '#eab308',
    layout: 'banana',
  },
  'royal-crimson': {
    icon: <Crown size={16} />,
    bg: '#18181b',
    surface: '#27272a',
    fg: '#f5f5f4',
    muted: '#d4af37',
    border: '#991b1b',
    accent: '#991b1b',
    accentText: '#fef3c7',
    shadow: '#7f1d1d',
    layout: 'royal',
  },
  'amethyst-velvet': {
    icon: <Gem size={16} />,
    bg: '#12091f',
    surface: '#1c1030',
    fg: '#f3e8ff',
    muted: '#e879f9',
    border: '#a855f7',
    accent: '#e879f9',
    accentText: '#12091f',
    shadow: '#7e22ce',
    layout: 'amethyst',
  },
}

function MiniThemePreview({ meta }: { meta: ThemeVisualMeta }) {
  if (meta.layout === 'sakura' || meta.layout === 'banana') {
    return (
      <div
        className="relative flex h-24 w-full flex-col justify-between overflow-hidden p-2.5"
        style={{
          background:
            meta.layout === 'sakura'
              ? 'linear-gradient(150deg, #fff5f7, #ffe4ec)'
              : '#fef9c3',
        }}
      >
        <div
          className="flex items-center justify-between border-2 p-2"
          style={{
            backgroundColor: meta.surface,
            borderColor: meta.border,
            borderRadius: '10px',
            boxShadow: `3px 3px 0 ${meta.shadow}`,
          }}
        >
          <div className="space-y-1">
            <div className="h-2 w-16 rounded-full" style={{ backgroundColor: meta.fg }} />
            <div className="h-1.5 w-11 rounded-full" style={{ backgroundColor: meta.muted }} />
          </div>
          <div
            className="h-6 w-6 border"
            style={{ borderColor: meta.border, backgroundColor: meta.accent, borderRadius: '8px' }}
          />
        </div>
        <div className="flex gap-1.5">
          <div className="h-3 w-12 rounded-full" style={{ backgroundColor: meta.accent }} />
          <div
            className="h-3 w-10 rounded-full border"
            style={{ borderColor: meta.border, backgroundColor: meta.surface }}
          />
        </div>
      </div>
    )
  }

  if (meta.layout === 'royal') {
    return (
      <div className="flex h-24 w-full flex-col justify-between p-2.5" style={{ backgroundColor: meta.bg }}>
        <div
          className="h-1 w-full"
          style={{ background: 'linear-gradient(90deg, #991b1b, #d4af37, #991b1b)' }}
        />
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
          <div className="h-6 w-6 border border-[#d4af37]" style={{ backgroundColor: meta.accent }} />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <div className="h-2.5 border border-[#52525b] bg-[#202024]" />
          <div className="h-2.5 border border-[#d4af37] bg-[#991b1b]" />
          <div className="h-2.5 border border-[#52525b] bg-[#202024]" />
        </div>
      </div>
    )
  }

  if (meta.layout === 'amethyst') {
    return (
      <div
        className="flex h-24 w-full flex-col justify-between p-2.5"
        style={{ background: 'radial-gradient(circle at top right, #2e1065, #12091f)' }}
      >
        <div
          className="flex items-center justify-between border p-2"
          style={{
            backgroundColor: meta.surface,
            borderColor: meta.border,
            borderRadius: '12px 2px 12px 2px',
            boxShadow: `0 4px 12px rgba(168,85,247,0.35)`,
          }}
        >
          <div className="space-y-1">
            <div className="h-2 w-16" style={{ backgroundColor: meta.fg }} />
            <div className="h-1.5 w-11" style={{ backgroundColor: meta.muted }} />
          </div>
          <div
            className="h-6 w-6 border"
            style={{ borderColor: meta.accent, backgroundColor: meta.accent, borderRadius: '8px 2px 8px 2px' }}
          />
        </div>
        <div className="flex gap-1.5">
          <div className="h-3 w-12" style={{ backgroundColor: meta.border, borderRadius: '8px 2px 8px 2px' }} />
          <div className="h-3 w-10 border" style={{ borderColor: meta.border, borderRadius: '8px 2px 8px 2px' }} />
        </div>
      </div>
    )
  }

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
          borderRadius: meta.layout === 'emerald' || meta.layout === 'sunset' ? '4px' : '0px',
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
