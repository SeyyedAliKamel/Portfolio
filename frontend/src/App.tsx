import { useCallback, useEffect, useState } from 'react'
import { AnimatedBackground } from './components/AnimatedBackground'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { AppProvider, useApp } from './context/AppContext'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { DiscoverPage } from './pages/DiscoverPage'
import { HomePage } from './pages/HomePage'
import { PresentationPage } from './pages/PresentationPage'
import { UserPanelPage } from './pages/UserPanelPage'

type Page = 'home' | 'discover' | 'auth' | 'panel' | 'dashboard' | 'presentation'

function pathToPage(pathname: string): Page {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/presentation' || clean === '/slides') return 'presentation'
  if (clean === '/discover') return 'discover'
  if (clean === '/user/panel' || clean === '/panel') return 'panel'
  if (clean === '/user/editor') return 'dashboard'
  if (clean === '/auth' || clean === '/login' || clean === '/register') return 'auth'
  return 'home'
}

function readPortfolioIdFromSearch(): string | undefined {
  const id = new URLSearchParams(window.location.search).get('id')
  return id || undefined
}

function pageToPath(page: Page, portfolioId?: string): string {
  if (page === 'presentation') return '/presentation'
  if (page === 'discover') return '/discover'
  if (page === 'panel') return '/user/panel'
  if (page === 'dashboard') {
    return portfolioId ? `/user/editor?id=${encodeURIComponent(portfolioId)}` : '/user/editor'
  }
  if (page === 'auth') return '/auth'
  return '/'
}

function AppShell() {
  const { user, authLoading } = useApp()
  const [page, setPage] = useState<Page>(() => pathToPage(window.location.pathname))
  const [activePortfolioId, setActivePortfolioId] = useState<string | undefined>(() =>
    readPortfolioIdFromSearch(),
  )

  const navigate = useCallback((target: Page, replace = false, portfolioId?: string) => {
    const resolvedId = target === 'dashboard' ? portfolioId : undefined
    const nextPath = pageToPath(target, resolvedId)
    const currentFull = `${window.location.pathname}${window.location.search}`
    if (currentFull !== nextPath) {
      if (replace) {
        window.history.replaceState(null, '', nextPath)
      } else {
        window.history.pushState(null, '', nextPath)
      }
    }
    if (target === 'dashboard') {
      setActivePortfolioId(resolvedId)
    } else {
      setActivePortfolioId(undefined)
    }
    setPage(target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const onPopState = () => {
      setPage(pathToPage(window.location.pathname))
      setActivePortfolioId(readPortfolioIdFromSearch())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (authLoading) return
    if ((page === 'dashboard' || page === 'panel') && !user) {
      navigate('auth', true)
    } else if (page === 'auth' && user) {
      navigate('panel', true)
    }
  }, [authLoading, page, user, navigate])

  const openEditor = (portfolioId?: string) => navigate('dashboard', false, portfolioId)

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <AnimatedBackground />
      <Navbar page={page} onNavigate={(p) => navigate(p)} />
      <div className="relative flex-1">
        {page === 'home' && <HomePage onNavigate={(p) => navigate(p)} />}
        {page === 'discover' && <DiscoverPage onNavigate={(p) => navigate(p)} />}
        {page === 'presentation' && <PresentationPage onNavigate={(p) => navigate(p)} />}
        {page === 'auth' && <AuthPage onSuccess={() => navigate('panel')} />}
        {(page === 'panel' || page === 'dashboard') && authLoading && (
          <main className="mx-auto max-w-7xl px-4 py-10">
            <div className="brutal-box h-64 animate-pulse p-6" />
          </main>
        )}
        {page === 'panel' && !authLoading && user && (
          <UserPanelPage onOpenEditor={(pid) => openEditor(pid)} />
        )}
        {page === 'dashboard' && !authLoading && user && (
          <DashboardPage
            portfolioId={activePortfolioId}
            onSelectPortfolio={(pid) => openEditor(pid)}
            onOpenPanel={() => navigate('panel')}
          />
        )}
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
