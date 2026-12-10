import { useEffect } from 'react'
import { findSimulationByPath } from './app/routes.js'
import { useHashRoute } from './app/useHashRoute.js'
import AppLayout from './components/AppLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  const path = useHashRoute()
  const simulation = findSimulationByPath(path)
  const isHome = path === '/'

  useEffect(() => {
    document.title = simulation ? `${simulation.title} · ConceptCanvas` : 'ConceptCanvas · Understand, don’t memorise'
  }, [simulation])

  if (simulation) {
    return (
      <AppLayout path={path} fullHeight>
        <simulation.Page />
      </AppLayout>
    )
  }
  return <AppLayout path={path}>{isHome ? <HomePage /> : <NotFoundPage />}</AppLayout>
}