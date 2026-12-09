import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { useApp } from '../context/AppContext'

const PLACEHOLDERS = [
  '{{name}}',
  '{{title}}',
  '{{bio}}',
  '{{phone}}',
  '{{email}}',
  '{{location}}',
  '{{avatar_html}}',
  '{{avatar_url}}',
  '{{resume_button_html}}',
  '{{resume_url}}',
  '{{links_html}}',
  '{{sections_html}}',
  '{{open_to_job_badge}}',
  '{{username}}',
  '{{user_id}}',
]

interface HtmlEditorProps {
  value: string
  onChange: (code: string) => void
}

export function HtmlEditor({ value, onChange }: HtmlEditorProps) {
  const { t, theme } = useApp()

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-2 text-xs text-[var(--muted)]">{t('placeholdersHint')}</p>
        <div className="flex flex-wrap gap-1.5">
          {PLACEHOLDERS.map((token) => (
            <button
              key={token}
              type="button"
              onClick={() => onChange(`${value}\n${token}`)}
              className="brutal-btn px-2 py-0.5 font-mono text-[11px]"
            >
              {token}
            </button>
          ))}
        </div>
      </div>

      <div dir="ltr" className="border-2 border-[var(--border)]">
        <CodeMirror
          value={value}
          height="360px"
          theme={
            theme === 'light' || theme === 'bauhaus' || theme === 'sakura' || theme === 'banana'
              ? 'light'
              : 'dark'
          }
          extensions={[html()]}
          onChange={(val) => onChange(val)}
        />
      </div>
    </div>
  )
}
