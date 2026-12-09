import { useEffect, useState } from 'react'
import { AnimatedBackground } from './components/AnimatedBackground'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { AppProvider, useApp } from './context/AppContext'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { HomePage } from './pages/HomePage'

type Page = 'home' | 'auth' | 'dashboard'

function AppShell() {
  const { user, authLoading } = useApp()
  const [page, setPage] = useState<Page>('home')

  useEffect(() => {
    if (!authLoading && page === 'dashboard' && !user) {
      setPage('auth')
    }
  }, [authLoading, page, user])

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <AnimatedBackground />
      <Navbar page={page} onNavigate={setPage} />
      <div className="relative z-10 flex-1">
        {page === 'home' && <HomePage onNavigate={setPage} />}
        {page === 'auth' && <AuthPage onSuccess={() => setPage('dashboard')} />}
        {page === 'dashboard' && user && <DashboardPage />}
      </div>
      <Footer onNavigate={setPage} />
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
