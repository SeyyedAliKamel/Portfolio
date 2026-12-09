import { useCallback, useEffect, useState } from 'react'
import { AnimatedBackground } from './components/AnimatedBackground'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { AppProvider, useApp } from './context/AppContext'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { HomePage } from './pages/HomePage'

type Page = 'home' | 'auth' | 'dashboard'

function pathToPage(pathname: string): Page {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/user/editor') return 'dashboard'
  if (clean === '/auth' || clean === '/login' || clean === '/register') return 'auth'
  return 'home'
}

function pageToPath(page: Page): string {
  if (page === 'dashboard') return '/user/editor'
  if (page === 'auth') return '/auth'
  return '/'
}

function AppShell() {
  const { user, authLoading } = useApp()
  const [page, setPage] = useState<Page>(() => pathToPage(window.location.pathname))

  const navigate = useCallback((target: Page, replace = false) => {
    const nextPath = pageToPath(target)
    if (window.location.pathname !== nextPath) {
      if (replace) {
        window.history.replaceState(null, '', nextPath)
      } else {
        window.history.pushState(null, '', nextPath)
      }
    }
    setPage(target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const onPopState = () => {
      setPage(pathToPage(window.location.pathname))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (page === 'dashboard' && !user) {
      navigate('auth', true)
    } else if (page === 'auth' && user) {
      navigate('dashboard', true)
    }
  }, [authLoading, page, user, navigate])

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <AnimatedBackground />
      <Navbar page={page} onNavigate={(p) => navigate(p)} />
      <div className="relative flex-1">
        {page === 'home' && <HomePage onNavigate={(p) => navigate(p)} />}
        {page === 'auth' && <AuthPage onSuccess={() => navigate('dashboard')} />}
        {page === 'dashboard' && authLoading && (
          <main className="mx-auto max-w-7xl px-4 py-10">
            <div className="brutal-box h-64 animate-pulse p-6" />
          </main>
        )}
        {page === 'dashboard' && !authLoading && user && <DashboardPage />}
      </div>
      <Footer onNavigate={(p) => navigate(p)} />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
