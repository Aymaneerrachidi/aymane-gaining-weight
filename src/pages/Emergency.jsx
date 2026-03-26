import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { getEmergencyMeals } from '../services/openai'
import { Zap, RefreshCw, Plus, AlertCircle, Flame } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

export default function Emergency() {
  const { profile, logCalories } = useApp()
  const isMobile = useIsMobile()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loggedItems, setLoggedItems] = useState({})

  const generate = async () => {
    if (!profile.openaiKey) { setError('Add your OpenAI API key in Settings first.'); return }
    setLoading(true); setError(''); setData(null); setLoggedItems({})
    try {
      const res = await getEmergencyMeals(profile.openaiKey, profile)
      setData(res)
    } catch (e) {
      setError(e.message || 'Failed to generate.')
    } finally { setLoading(false) }
  }

  const logItem = (key, kcal) => {
    if (loggedItems[key]) return
    logCalories(kcal)
    setLoggedItems(l => ({ ...l, [key]: true }))
  }

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 900, margin: '0 auto' }}>
      {/* Header with pulse effect */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 24 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: 'rgba(255,107,43,0.15)', border: '1px solid rgba(255,107,43,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'pulse 2s ease-in-out infinite',
          marginTop: 2,
        }}>
          <Zap size={22} color="#FF6B2B" />
        </div>
        <div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: '#FF6B2B', letterSpacing: 1 }}>EMERGENCY CALORIES</h1>
          <p style={{ color: '#4A5880', fontSize: 14 }}>No appetite? No time? These get you calories FAST.</p>
        </div>
      </div>

      {/* Alert banner */}
      <div style={{
        padding: '16px 20px', borderRadius: 14, marginBottom: 20,
        background: 'linear-gradient(135deg, rgba(255,107,43,0.1), rgba(255,59,92,0.05))',
        border: '1px solid rgba(255,107,43,0.25)',
        display: 'flex', gap: 12, alignItems: 'flex-start',
      }}>
        <Flame size={18} color="#FF6B2B" style={{ marginTop: 1, flexShrink: 0 }} />
        <p style={{ fontSize: 13, color: '#E8F0FF', lineHeight: 1.6 }}>
          <strong style={{ color: '#FF6B2B' }}>Hardgainer rule:</strong> If you can't eat a full meal, drink your calories.
          A 700 kcal shake takes 3 minutes to make and 1 minute to drink.
          Missing a meal = losing ground. Don't skip, adapt.
        </p>
      </div>

      <button className="btn-primary"
        style={{ padding: '13px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}
        onClick={generate} disabled={loading}>
        {loading ? <><Spinner /> Loading emergencies...</> : <><Zap size={16} /> Get Emergency Meals</>}
      </button>

      {error && <ErrorBox message={error} />}
      {loading && <LoadingState />}

      {data && !loading && (
        <div>
          {/* Shakes */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: 20 }}>🥤</span>
              <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 24, color: '#E8F0FF', letterSpacing: 1 }}>HIGH-CALORIE SHAKES</h2>
              <span style={{ fontSize: 12, color: '#4A5880' }}>— 3 min to make</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
              {data.shakes?.map((shake, i) => (
                <div key={i} className="card" style={{
                  padding: 20,
                  background: 'linear-gradient(135deg, rgba(255,107,43,0.06), rgba(255,59,92,0.03))',
                  borderColor: 'rgba(255,107,43,0.2)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E8F0FF', flex: 1 }}>{shake.name}</h3>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'Bebas Neue', fontSize: 28, color: '#FF6B2B', lineHeight: 1 }}>{shake.calories}</div>
                      <div style={{ fontSize: 11, color: '#4A5880' }}>kcal</div>
                    </div>
                  </div>

                  {shake.protein && (
                    <div style={{ marginBottom: 12 }}>
                      <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: 'rgba(61,255,160,0.1)', color: '#3DFFA0', border: '1px solid rgba(61,255,160,0.2)' }}>
                        {shake.protein}g protein
                      </span>
                    </div>
                  )}

                  <div style={{ marginBottom: 12 }}>
                    <p style={{ fontSize: 11, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Ingredients</p>
                    {shake.ingredients?.map((ing, j) => (
                      <div key={j} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                        <span style={{ color: '#E8F0FF' }}>{ing.item}</span>
                        <span style={{ color: '#4A5880', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{ing.amount}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(0,217,255,0.06)', border: '1px solid rgba(0,217,255,0.15)', marginBottom: 12 }}>
                    <p style={{ fontSize: 12, color: '#E8F0FF', lineHeight: 1.5 }}>{shake.instructions}</p>
                  </div>

                  {shake.whyItWorks && (
                    <p style={{ fontSize: 12, color: '#3DFFA0', marginBottom: 12, lineHeight: 1.5 }}>✓ {shake.whyItWorks}</p>
                  )}

                  <button
                    style={{
                      width: '100%', padding: '9px 0', borderRadius: 10, fontSize: 13, fontWeight: 600,
                      background: loggedItems[`shake-${i}`] ? 'rgba(61,255,160,0.1)' : 'rgba(255,107,43,0.12)',
                      border: `1px solid ${loggedItems[`shake-${i}`] ? 'rgba(61,255,160,0.3)' : 'rgba(255,107,43,0.25)'}`,
                      color: loggedItems[`shake-${i}`] ? '#3DFFA0' : '#FF6B2B',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      transition: 'all 0.2s',
                    }}
                    onClick={() => logItem(`shake-${i}`, shake.calories)}
                  >
                    {loggedItems[`shake-${i}`] ? '✓ Logged!' : <><Plus size={14} /> Log {shake.calories} kcal</>}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick meals */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: 20 }}>⚡</span>
              <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 24, color: '#E8F0FF', letterSpacing: 1 }}>QUICK MEALS</h2>
              <span style={{ fontSize: 12, color: '#4A5880' }}>— under 15 mins</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {data.quickMeals?.map((meal, i) => (
                <div key={i} className="card" style={{ padding: 22, borderLeft: '3px solid #00D9FF' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div>
                      <h3 style={{ fontSize: 17, fontWeight: 700, color: '#E8F0FF' }}>{meal.name}</h3>
                      <span style={{ fontSize: 12, color: '#00D9FF' }}>⏱ {meal.prepTime}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'Bebas Neue', fontSize: 30, color: '#00D9FF', lineHeight: 1 }}>{meal.calories}</div>
                      <div style={{ fontSize: 11, color: '#4A5880' }}>kcal</div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14, marginBottom: 14 }}>
                    <div>
                      <p style={{ fontSize: 11, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Ingredients</p>
                      {meal.ingredients?.map((ing, j) => (
                        <div key={j} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                          <span style={{ color: '#E8F0FF' }}>{ing.item}</span>
                          <span style={{ color: '#4A5880', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{ing.amount}</span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <p style={{ fontSize: 11, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Instructions</p>
                      <p style={{ fontSize: 13, color: '#E8F0FF', lineHeight: 1.6 }}>{meal.instructions}</p>
                      {meal.tip && <p style={{ fontSize: 12, color: '#FBBF24', marginTop: 8 }}>💡 {meal.tip}</p>}
                    </div>
                  </div>

                  <button
                    style={{
                      padding: '9px 20px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                      background: loggedItems[`meal-${i}`] ? 'rgba(61,255,160,0.1)' : 'rgba(0,217,255,0.1)',
                      border: `1px solid ${loggedItems[`meal-${i}`] ? 'rgba(61,255,160,0.3)' : 'rgba(0,217,255,0.25)'}`,
                      color: loggedItems[`meal-${i}`] ? '#3DFFA0' : '#00D9FF',
                      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
                      transition: 'all 0.2s',
                    }}
                    onClick={() => logItem(`meal-${i}`, meal.calories)}
                  >
                    {loggedItems[`meal-${i}`] ? '✓ Logged!' : <><Plus size={14} /> Log {meal.calories} kcal</>}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const LoadingState = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
      {[1,2,3].map(i => <div key={i} className="card shimmer" style={{ height: 200, borderRadius: 16 }} />)}
    </div>
    {[1,2,3].map(i => <div key={i} className="card shimmer" style={{ height: 120, borderRadius: 16 }} />)}
  </div>
)
const ErrorBox = ({ message }) => (
  <div style={{ display: 'flex', gap: 10, padding: '14px 16px', borderRadius: 12, background: 'rgba(255,59,92,0.08)', border: '1px solid rgba(255,59,92,0.25)', marginBottom: 20 }}>
    <AlertCircle size={18} color="#FF3B5C" style={{ flexShrink: 0, marginTop: 1 }} />
    <span style={{ fontSize: 14, color: '#FF3B5C' }}>{message}</span>
  </div>
)
const Spinner = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" style={{ animation: 'spin 0.8s linear infinite' }}>
    <circle cx={12} cy={12} r={10} fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray="31.4" strokeDashoffset="10" />
  </svg>
)
