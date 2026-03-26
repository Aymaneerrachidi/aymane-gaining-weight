import { useState, useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import MealPlanner from './pages/MealPlanner'
import PantryMode from './pages/PantryMode'
import ImageCalories from './pages/ImageCalories'
import Workout from './pages/Workout'
import Coach from './pages/Coach'
import WeightTracker from './pages/WeightTracker'
import GroceryList from './pages/GroceryList'
import Emergency from './pages/Emergency'
import Settings from './pages/Settings'

const PAGES = {
  dashboard: Dashboard,
  meals:     MealPlanner,
  pantry:    PantryMode,
  image:     ImageCalories,
  workout:   Workout,
  coach:     Coach,
  tracker:   WeightTracker,
  grocery:   GroceryList,
  emergency: Emergency,
  settings:  Settings,
}

function AppShell() {
  const { profile, currentPage } = useApp()
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  if (!profile.setupDone) return <Onboarding />

  const Page = PAGES[currentPage] || Dashboard

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#07080C', overflow: 'hidden' }}>
      {!isMobile && <Sidebar />}

      <main style={{
        flex: 1, overflowY: 'auto', height: '100vh',
        paddingBottom: isMobile ? 80 : 0,
      }}>
        <Page key={currentPage} />
      </main>

      {isMobile && <Sidebar mobile />}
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
