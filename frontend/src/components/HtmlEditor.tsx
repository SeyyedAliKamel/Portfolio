import { useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { RotateCcw, Sparkles, Wand2 } from 'lucide-react'
import { api } from '../api/client'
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
  profileContext?: Record<string, string>
}

export function HtmlEditor({ value, onChange, profileContext }: HtmlEditorProps) {
  const { t, theme, lang } = useApp()
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiModel, setAiModel] = useState('')
  const [prevCode, setPrevCode] = useState<string | null>(null)

  const runCodeAi = async (action: string) => {
    setAiLoading(true)
    setAiError('')
    try {
      const res = await api.aiAssist({
        mode: 'code',
        action,
        prompt: aiPrompt.trim(),
        current_content: value,
        language: lang,
        profile_context: profileContext,
      })
      setPrevCode(value)
      onChange(res.result)
      setAiModel(res.model_used)
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI code request failed')
    } finally {
      setAiLoading(false)
    }
  }

  const undoAiCode = () => {
    if (prevCode === null) return
    onChange(prevCode)
    setPrevCode(null)
  }

  return (
    <div className="space-y-3">
      {/* AI HTML / CSS Assistant */}
      <div
        data-testid="code-ai-panel"
        className="space-y-2.5 border-2 border-[var(--border)] bg-[var(--surface-alt)] p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold">
            <Sparkles size={15} />
            <span>{t('aiCodeTitle')}</span>
          </div>
          {aiModel && (
            <span className="border border-[var(--border-subtle)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]">
              {aiModel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void runCodeAi(value.trim() ? 'modify' : 'generate')
              }
            }}
            placeholder={t('aiCodePlaceholder')}
            className="brutal-input flex-1 px-3 py-2 text-xs"
            disabled={aiLoading}
            data-testid="code-ai-prompt"
          />
          <button
            type="button"
            disabled={aiLoading}
            onClick={() => void runCodeAi(value.trim() ? 'modify' : 'generate')}
            data-testid="code-ai-run"
            className="brutal-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold disabled:opacity-50"
          >
            <Wand2 size={14} />
            <span>{aiLoading ? t('aiGenerating') : t('aiApply')}</span>
          </button>
          {prevCode !== null && (
            <button
              type="button"
              disabled={aiLoading}
              onClick={undoAiCode}
              className="brutal-btn inline-flex items-center gap-1 px-3 py-2 text-xs font-bold"
            >
              <RotateCcw size={13} />
              <span>{t('aiUndo')}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'generate', label: t('aiCodeGenerate') },
              { id: 'modify', label: t('aiCodeModify') },
              { id: 'beautify_css', label: t('aiCodeBeautify') },
              { id: 'fix_html', label: t('aiCodeFix') },
            ].map((act) => (
              <button
                key={act.id}
                type="button"
                disabled={aiLoading}
                onClick={() => void runCodeAi(act.id)}
                className="brutal-btn px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50"
              >
                {act.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[var(--muted)]">{t('aiCodeHint')}</span>
        </div>

        {aiError && (
          <div className="border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold">
            {aiError}
          </div>
        )}
      </div>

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
          theme={theme === 'light' ? 'light' : 'dark'}
          extensions={[html()]}
          onChange={(val) => onChange(val)}
        />
      </div>
    </div>
  )
}
