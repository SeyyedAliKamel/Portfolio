import { useState } from 'react'
import { KeyRound, UserPlus } from 'lucide-react'
import { api } from '../api/client'
import { useApp } from '../context/AppContext'

interface AuthPageProps {
  onSuccess: () => void
}

export function AuthPage({ onSuccess }: AuthPageProps) {
  const { t, setUser } = useApp()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user =
        mode === 'login'
          ? await api.login(username, password)
          : await api.register(username, password)
      setUser(user)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <div className="brutal-box brutal-shadow p-6 md:p-8">
        <div className="mb-6 flex border-2 border-[var(--border)]">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`flex-1 py-2.5 text-sm font-bold ${
              mode === 'login' ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]' : ''
            }`}
          >
            {t('loginBtn')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError('')
            }}
            className={`flex-1 py-2.5 text-sm font-bold ${
              mode === 'register' ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]' : ''
            }`}
          >
            {t('registerBtn')}
          </button>
        </div>

        <h1 className="mb-2 flex items-center gap-2 text-2xl font-extrabold">
          {mode === 'login' ? <KeyRound size={22} /> : <UserPlus size={22} />}
          <span>{mode === 'login' ? t('authTitleLogin') : t('authTitleRegister')}</span>
        </h1>
        <p className="mb-6 border-s-2 border-[var(--border)] ps-3 text-xs text-[var(--muted)]">
          {t('demoHint')}
        </p>

        {error && (
          <div className="mb-4 border-2 border-[var(--border)] bg-[var(--invert-bg)] p-3 text-xs font-bold text-[var(--invert-fg)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold">{t('usernameLabel')}</label>
            <input
              type="text"
              dir="ltr"
              required
              minLength={2}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="brutal-input font-mono"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold">{t('passwordLabel')}</label>
            <input
              type="password"
              dir="ltr"
              required
              minLength={3}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="brutal-input font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="brutal-btn-primary w-full py-3 text-sm disabled:opacity-50"
          >
            {mode === 'login' ? t('loginBtn') : t('registerBtn')}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login')
            setError('')
          }}
          className="mt-5 w-full text-center text-xs font-semibold text-[var(--muted)] underline hover:text-[var(--fg)]"
        >
          {mode === 'login' ? t('switchToRegister') : t('switchToLogin')}
        </button>
      </div>
    </main>
  )
}
