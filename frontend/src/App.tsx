import { useEffect, useState } from 'react'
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
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Navbar page={page} onNavigate={setPage} />
      {page === 'home' && <HomePage onNavigate={setPage} />}
      {page === 'auth' && <AuthPage onSuccess={() => setPage('dashboard')} />}
      {page === 'dashboard' && user && <DashboardPage />}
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
