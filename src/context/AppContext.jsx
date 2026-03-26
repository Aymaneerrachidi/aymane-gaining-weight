import { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext(null)

const DEFAULT_PROFILE = {
  name: '', age: 21, height: 186, weight: 60,
  activity: 'moderate', budget: 50, targetCalories: 2800,
  openaiKey: import.meta.env.VITE_OPENAI_API_KEY || '', setupDone: false,
}

function calcTDEE(weight, height, age, activity) {
  const bmr = 10 * weight + 6.25 * height - 5 * age + 5
  const factors = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, veryActive: 1.9 }
  return Math.round(bmr * (factors[activity] || 1.55))
}

export function AppProvider({ children }) {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem('massa_profile')) || DEFAULT_PROFILE }
    catch { return DEFAULT_PROFILE }
  })

  const [weightLog, setWeightLog] = useState(() => {
    try { return JSON.parse(localStorage.getItem('massa_weights')) || [] }
    catch { return [] }
  })

  const [mealLog, setMealLog] = useState(() => {
    try { return JSON.parse(localStorage.getItem('massa_meals')) || {} }
    catch { return {} }
  })

  const [todayCalories, setTodayCalories] = useState(() => {
    const today = new Date().toDateString()
    try {
      const log = JSON.parse(localStorage.getItem('massa_meals')) || {}
      return log[today]?.calories || 0
    } catch { return 0 }
  })

  const [streak, setStreak] = useState(() => {
    try { return parseInt(localStorage.getItem('massa_streak')) || 0 }
    catch { return 0 }
  })

  const [currentPage, setCurrentPage] = useState('dashboard')

  useEffect(() => {
    localStorage.setItem('massa_profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem('massa_weights', JSON.stringify(weightLog))
  }, [weightLog])

  useEffect(() => {
    localStorage.setItem('massa_meals', JSON.stringify(mealLog))
  }, [mealLog])

  const updateProfile = (updates) => {
    setProfile(prev => {
      const next = { ...prev, ...updates }
      if (updates.weight || updates.height || updates.age || updates.activity) {
        next.targetCalories = calcTDEE(
          next.weight, next.height, next.age, next.activity
        ) + 400
      }
      return next
    })
  }

  const logWeight = (weight) => {
    const entry = { date: new Date().toISOString(), weight: parseFloat(weight) }
    setWeightLog(prev => {
      const filtered = prev.filter(e => new Date(e.date).toDateString() !== new Date().toDateString())
      const next = [...filtered, entry].sort((a, b) => new Date(a.date) - new Date(b.date))
      return next.slice(-90)
    })
    updateProfile({ weight: parseFloat(weight) })
    setStreak(s => { const n = s + 1; localStorage.setItem('massa_streak', n); return n })
  }

  const logCalories = (kcal) => {
    const today = new Date().toDateString()
    setTodayCalories(prev => prev + kcal)
    setMealLog(prev => ({
      ...prev,
      [today]: { calories: (prev[today]?.calories || 0) + kcal, meals: [...(prev[today]?.meals || []), kcal] }
    }))
  }

  return (
    <AppContext.Provider value={{
      profile, updateProfile,
      weightLog, logWeight,
      mealLog, logCalories,
      todayCalories, setTodayCalories,
      streak,
      currentPage, setCurrentPage,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
