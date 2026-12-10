import { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  RotateCcw,
  Sparkles,
  Strikethrough,
  Underline as UnderlineIcon,
  Wand2,
} from 'lucide-react'
import { api } from '../api/client'
import { useApp } from '../context/AppContext'

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  sectionHeader?: string
  profileContext?: Record<string, string>
  onAiApply?: (contentHtml: string, suggestedHeader?: string) => void
}

export function RichTextEditor({
  value,
  onChange,
  sectionHeader,
  profileContext,
  onAiApply,
}: RichTextEditorProps) {
  const { t, lang } = useApp()
  const [aiOpen, setAiOpen] = useState(false)
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiModel, setAiModel] = useState('')
  const [prevSnapshot, setPrevSnapshot] = useState<string | null>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: value || '<p></p>',
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML())
    },
  })

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '<p></p>', false)
    }
  }, [value, editor])

  if (!editor) return null

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('URL:', prev || 'https://')
    if (url === null) return
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  const runAi = async (action: string) => {
    setAiLoading(true)
    setAiError('')
    const currentHtml = editor.getHTML()
    try {
      const res = await api.aiAssist({
        mode: 'text',
        action,
        prompt: aiPrompt.trim(),
        current_content: currentHtml,
        section_header: sectionHeader || '',
        language: lang,
        profile_context: profileContext,
      })
      setPrevSnapshot(currentHtml)
      editor.commands.setContent(res.result || '<p></p>', false)
      if (onAiApply) {
        onAiApply(res.result, res.suggested_header || undefined)
      } else {
        onChange(res.result)
      }
      setAiModel(res.model_used)
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI request failed')
    } finally {
      setAiLoading(false)
    }
  }

  const undoAi = () => {
    if (prevSnapshot === null) return
    editor.commands.setContent(prevSnapshot || '<p></p>', false)
    onChange(prevSnapshot)
    setPrevSnapshot(null)
  }

  const ToolBtn = ({
    active,
    onClick,
    title,
    children,
  }: {
    active?: boolean
    onClick: () => void
    title: string
    children: React.ReactNode
  }) => (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`border px-2 py-1 text-xs ${
        active
          ? 'border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--border)]'
      }`}
    >
      {children}
    </button>
  )

  return (
    <div className="border-2 border-[var(--border-subtle)] focus-within:border-[var(--border)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border-subtle)] bg-[var(--surface-alt)] p-2">
        <div className="flex flex-wrap gap-1">
          <ToolBtn
            title="Bold"
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold size={14} />
          </ToolBtn>
          <ToolBtn
            title="Italic"
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic size={14} />
          </ToolBtn>
          <ToolBtn
            title="Underline"
            active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <UnderlineIcon size={14} />
          </ToolBtn>
          <ToolBtn
            title="Strike"
            active={editor.isActive('strike')}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough size={14} />
          </ToolBtn>
          <ToolBtn
            title="Heading 2"
            active={editor.isActive('heading', { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 size={14} />
          </ToolBtn>
          <ToolBtn
            title="Heading 3"
            active={editor.isActive('heading', { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <Heading3 size={14} />
          </ToolBtn>
          <ToolBtn
            title="Bullet List"
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List size={14} />
          </ToolBtn>
          <ToolBtn
            title="Ordered List"
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={14} />
          </ToolBtn>
          <ToolBtn
            title="Quote"
            active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote size={14} />
          </ToolBtn>
          <ToolBtn
            title="Code Block"
            active={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          >
            <Code size={14} />
          </ToolBtn>
          <ToolBtn title="Link" active={editor.isActive('link')} onClick={setLink}>
            <LinkIcon size={14} />
          </ToolBtn>
          <ToolBtn
            title="Align Right"
            active={editor.isActive({ textAlign: 'right' })}
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
          >
            <AlignRight size={14} />
          </ToolBtn>
          <ToolBtn
            title="Align Center"
            active={editor.isActive({ textAlign: 'center' })}
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
          >
            <AlignCenter size={14} />
          </ToolBtn>
          <ToolBtn
            title="Align Left"
            active={editor.isActive({ textAlign: 'left' })}
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
          >
            <AlignLeft size={14} />
          </ToolBtn>
          <ToolBtn
            title="Clear Formatting"
            onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          >
            <RemoveFormatting size={14} />
          </ToolBtn>
        </div>

        <button
          type="button"
          data-testid="toggle-text-ai-btn"
          onClick={() => setAiOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-bold ${
            aiOpen
              ? 'border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:bg-[var(--surface)]'
          }`}
        >
          <Sparkles size={13} />
          <span>{t('aiAssistBtn')}</span>
        </button>
      </div>

      {aiOpen && (
        <div
          data-testid="text-ai-panel"
          className="space-y-2.5 border-b-2 border-[var(--border-subtle)] bg-[var(--surface)] p-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void runAi('generate')
                }
              }}
              placeholder={t('aiTextPlaceholder')}
              className="brutal-input flex-1 px-2.5 py-1.5 text-xs"
              disabled={aiLoading}
            />
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void runAi(aiPrompt.trim() ? 'generate' : 'improve')}
              className="brutal-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold disabled:opacity-50"
            >
              <Wand2 size={13} />
              <span>{aiLoading ? t('aiGenerating') : t('aiApply')}</span>
            </button>
            {prevSnapshot !== null && (
              <button
                type="button"
                disabled={aiLoading}
                onClick={undoAi}
                className="brutal-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold"
              >
                <RotateCcw size={12} />
                <span>{t('aiUndo')}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'generate', label: t('aiGenerate') },
                { id: 'improve', label: t('aiImprove') },
                { id: 'shorten', label: t('aiShorten') },
                { id: 'expand', label: t('aiExpand') },
                { id: 'fix_grammar', label: t('aiFixGrammar') },
                { id: 'translate_en', label: t('aiToEn') },
                { id: 'translate_fa', label: t('aiToFa') },
              ].map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void runAi(act.id)}
                  className="brutal-btn px-2 py-1 text-[11px] font-semibold disabled:opacity-50"
                >
                  {act.label}
                </button>
              ))}
            </div>
            {aiModel && (
              <span className="font-mono text-[10px] text-[var(--muted)]">{aiModel}</span>
            )}
          </div>

          {aiError && (
            <div className="border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-1.5 text-[11px] font-bold">
              {aiError}
            </div>
          )}
        </div>
      )}

      <div dir="auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
