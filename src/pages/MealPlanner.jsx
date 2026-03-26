import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { generateMealPlan } from '../services/openai'
import { Utensils, RefreshCw, ChevronDown, ChevronUp, Plus, AlertCircle } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

const MEAL_COLORS = { Breakfast: '#FBBF24', Lunch: '#34D399', Snack: '#00D9FF', Dinner: '#FF6B2B' }
const MEAL_BORDER = { Breakfast: 'meal-breakfast', Lunch: 'meal-lunch', Snack: 'meal-snack', Dinner: 'meal-dinner' }

export default function MealPlanner() {
  const { profile, logCalories } = useApp()
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState({})
  const [opts, setOpts] = useState({ calories: profile.targetCalories, budget: profile.budget, restrictions: '' })
  const isMobile = useIsMobile()

  const generate = async () => {
    if (!profile.openaiKey) { setError('Add your OpenAI API key in Settings first.'); return }
    setLoading(true); setError(''); setPlan(null)
    try {
      const data = await generateMealPlan(profile.openaiKey, profile, opts)
      setPlan(data)
    } catch (e) {
      setError(e.message || 'Failed to generate. Check your API key.')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 900, margin: '0 auto' }}>
      <PageHeader icon={<Utensils size={22} color="#FF6B2B" />} title="MEAL PLANNER" subtitle="AI-generated daily meal plan using local Moroccan foods" />

      {/* Options */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 2fr', gap: 16, alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Calories (kcal)</label>
            <input className="input-field" style={inputStyle} type="number"
              value={opts.calories} onChange={e => setOpts(o => ({ ...o, calories: +e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Budget (MAD)</label>
            <input className="input-field" style={inputStyle} type="number"
              value={opts.budget} onChange={e => setOpts(o => ({ ...o, budget: +e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Restrictions / Preferences</label>
            <input className="input-field" style={inputStyle} placeholder="e.g. no pork, no onions..."
              value={opts.restrictions} onChange={e => setOpts(o => ({ ...o, restrictions: e.target.value }))} />
          </div>
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
          <button className="btn-primary" style={{ padding: '12px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}
            onClick={generate} disabled={loading}>
            {loading ? <><Spinner /> Generating...</> : <><RefreshCw size={16} /> Generate Plan</>}
          </button>
          {plan && (
            <button className="btn-ghost" style={{ padding: '12px 20px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
              onClick={generate}>
              <RefreshCw size={15} /> Regenerate
            </button>
          )}
        </div>
      </div>

      {error && <ErrorBox message={error} />}

      {loading && <LoadingCards />}

      {plan && !loading && (
        <div>
          {/* Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
            {[
              { label: 'Total Calories', val: `${plan.totalCalories?.toLocaleString()} kcal`, color: '#FF6B2B' },
              { label: 'Total Cost', val: `${plan.totalCost} MAD`, color: '#3DFFA0' },
              { label: 'Meals', val: `${plan.meals?.length} meals`, color: '#00D9FF' },
            ].map(s => (
              <div key={s.label} className="card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 11, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</span>
                <span style={{ fontFamily: 'Bebas Neue', fontSize: 26, color: s.color }}>{s.val}</span>
              </div>
            ))}
          </div>

          {/* Meals */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {plan.meals?.map((meal, i) => (
              <MealCard key={i} meal={meal} onLog={() => logCalories(meal.calories)} expanded={expanded[i]} onToggle={() => setExpanded(e => ({ ...e, [i]: !e[i] }))} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MealCard({ meal, onLog, expanded, onToggle }) {
  const color = MEAL_COLORS[meal.time] || '#FF6B2B'
  const isMobile = useIsMobile()
  return (
    <div className={`card ${MEAL_BORDER[meal.time] || ''}`} style={{ overflow: 'hidden' }}>
      <div style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }} onClick={onToggle}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ fontSize: 18 }}>{meal.time === 'Breakfast' ? '🌅' : meal.time === 'Lunch' ? '☀️' : meal.time === 'Snack' ? '🍎' : '🌙'}</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{meal.time}</span>
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#E8F0FF' }}>{meal.name}</div>
          <div style={{ fontSize: 13, color: '#4A5880', marginTop: 2 }}>{meal.description}</div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: 24, color }}>{meal.calories}</div>
          <div style={{ fontSize: 11, color: '#4A5880' }}>kcal · {meal.cost} MAD</div>
        </div>
        <div style={{ marginLeft: 8, color: '#4A5880' }}>
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {expanded && (
        <div style={{ padding: '0 20px 20px', borderTop: '1px solid #1A2540', paddingTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
            <div>
              <h4 style={{ fontSize: 12, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Ingredients</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {meal.ingredients?.map((ing, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: '#E8F0FF' }}>{ing.item}</span>
                    <span style={{ color: '#4A5880', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{ing.amount}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(0,217,255,0.06)', border: '1px solid rgba(0,217,255,0.15)' }}>
                <div style={{ fontSize: 11, color: '#00D9FF', marginBottom: 4 }}>PREP TIME</div>
                <div style={{ fontSize: 14, color: '#E8F0FF' }}>{meal.prepTime}</div>
              </div>
              {meal.protein && (
                <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(61,255,160,0.06)', border: '1px solid rgba(61,255,160,0.15)' }}>
                  <div style={{ fontSize: 11, color: '#3DFFA0', marginBottom: 4 }}>PROTEIN</div>
                  <div style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#3DFFA0' }}>{meal.protein}g</div>
                </div>
              )}
              {meal.tip && (
                <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(255,107,43,0.06)', border: '1px solid rgba(255,107,43,0.15)' }}>
                  <div style={{ fontSize: 12, color: '#FF6B2B', lineHeight: 1.5 }}>💡 {meal.tip}</div>
                </div>
              )}
            </div>
          </div>
          <button className="btn-primary"
            style={{ marginTop: 16, padding: '10px 20px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
            onClick={onLog}>
            <Plus size={15} /> Log {meal.calories} kcal
          </button>
        </div>
      )}
    </div>
  )
}

const PageHeader = ({ icon, title, subtitle }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 24 }}>
    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,107,43,0.1)', border: '1px solid rgba(255,107,43,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>{icon}</div>
    <div>
      <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: '#E8F0FF', letterSpacing: 1 }}>{title}</h1>
      <p style={{ color: '#4A5880', fontSize: 14 }}>{subtitle}</p>
    </div>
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

const LoadingCards = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
    {[1,2,3,4].map(i => (
      <div key={i} className="card shimmer" style={{ height: 88, borderRadius: 16 }} />
    ))}
  </div>
)

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: '#4A5880', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }
const inputStyle = { width: '100%', padding: '11px 13px', fontSize: 14 }
