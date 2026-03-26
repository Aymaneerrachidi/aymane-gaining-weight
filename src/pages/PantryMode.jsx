import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { generateMealsFromPantry } from '../services/openai'
import { ShoppingBasket, X, Plus, ChefHat, AlertCircle } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

const SUGGESTIONS = ['eggs', 'bread', 'olive oil', 'rice', 'chicken', 'pasta', 'lentils', 'tuna',
  'bananas', 'peanut butter', 'whole milk', 'dates', 'chickpeas', 'potatoes',
  'onions', 'tomatoes', 'cheese', 'butter', 'oats', 'sardines', 'flour']

export default function PantryMode() {
  const { profile, logCalories } = useApp()
  const isMobile = useIsMobile()
  const [input, setInput] = useState('')
  const [items, setItems] = useState([])
  const [meals, setMeals] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const addItem = (item) => {
    const clean = item.trim().toLowerCase()
    if (clean && !items.includes(clean)) setItems(i => [...i, clean])
    setInput('')
  }

  const generate = async () => {
    if (!profile.openaiKey) { setError('Add your OpenAI API key in Settings first.'); return }
    if (items.length < 2) { setError('Add at least 2 ingredients.'); return }
    setLoading(true); setError(''); setMeals(null)
    try {
      const data = await generateMealsFromPantry(profile.openaiKey, profile, items)
      setMeals(data)
    } catch (e) {
      setError(e.message || 'Failed to generate.')
    } finally { setLoading(false) }
  }

  const filtered = SUGGESTIONS.filter(s => s.includes(input.toLowerCase()) && !items.includes(s) && input.length > 0)

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 860, margin: '0 auto' }}>
      <PageHeader icon={<ShoppingBasket size={22} color="#FF6B2B" />} title="PANTRY MODE" subtitle="Tell me what you have at home — I'll build high-calorie meals from it" />

      {/* Input */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <label style={labelStyle}>What's in your kitchen?</label>
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              className="input-field"
              style={{ flex: 1, padding: '11px 14px', fontSize: 14 }}
              placeholder="Type an ingredient and press Enter..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && input.trim()) addItem(input) }}
            />
            <button className="btn-primary" style={{ padding: '11px 18px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
              onClick={() => input.trim() && addItem(input)}>
              <Plus size={16} /> Add
            </button>
          </div>

          {/* Autocomplete */}
          {filtered.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 60, zIndex: 10,
              background: '#0C1220', border: '1px solid #1A2540', borderRadius: 10,
              marginTop: 4, overflow: 'hidden',
            }}>
              {filtered.slice(0, 6).map(s => (
                <button key={s}
                  style={{ width: '100%', padding: '10px 14px', background: 'none', border: 'none', color: '#E8F0FF', fontSize: 14, textAlign: 'left', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#1A2540'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  onClick={() => addItem(s)}>{s}</button>
              ))}
            </div>
          )}
        </div>

        {/* Common suggestions */}
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 12, color: '#4A5880', marginBottom: 10 }}>Common items:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SUGGESTIONS.filter(s => !items.includes(s)).slice(0, 12).map(s => (
              <button key={s}
                style={{ padding: '5px 12px', borderRadius: 999, background: '#101828', border: '1px solid #1A2540', color: '#4A5880', fontSize: 12, cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#FF6B2B'; e.currentTarget.style.color = '#FF6B2B' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#1A2540'; e.currentTarget.style.color = '#4A5880' }}
                onClick={() => addItem(s)}>+ {s}</button>
            ))}
          </div>
        </div>

        {/* Added items */}
        {items.length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #1A2540' }}>
            <p style={{ fontSize: 12, color: '#4A5880', marginBottom: 10 }}>Your pantry ({items.length} items):</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {items.map(item => (
                <span key={item} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 999,
                  background: 'rgba(255,107,43,0.1)', border: '1px solid rgba(255,107,43,0.25)',
                  color: '#FF6B2B', fontSize: 13, fontWeight: 500,
                }}>
                  {item}
                  <button onClick={() => setItems(i => i.filter(x => x !== item))}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FF6B2B', display: 'flex', padding: 0, opacity: 0.7 }}>
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <button className="btn-primary"
          style={{ marginTop: 20, padding: '13px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}
          onClick={generate} disabled={loading || items.length < 2}>
          {loading ? <><Spinner /> Finding meals...</> : <><ChefHat size={17} /> Cook From My Pantry</>}
        </button>
      </div>

      {error && <ErrorBox message={error} />}

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[1,2,3].map(i => <div key={i} className="card shimmer" style={{ height: 120, borderRadius: 16 }} />)}
        </div>
      )}

      {meals && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {meals.meals?.map((meal, i) => (
            <div key={i} className="card" style={{ padding: 24, borderLeft: '3px solid #FF6B2B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <span style={{ fontSize: 11, color: '#FF6B2B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{meal.mealType}</span>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#E8F0FF', marginTop: 4 }}>{meal.name}</h3>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Bebas Neue', fontSize: 28, color: '#FF6B2B', lineHeight: 1 }}>{meal.calories}</div>
                  <div style={{ fontSize: 12, color: '#4A5880' }}>kcal · {meal.prepTime}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <p style={labelStyle}>Ingredients</p>
                  {meal.ingredients?.map((ing, j) => (
                    <div key={j} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                      <span style={{ color: '#E8F0FF' }}>{ing.item}</span>
                      <span style={{ color: '#4A5880', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{ing.amount}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p style={labelStyle}>Instructions</p>
                  <p style={{ fontSize: 13, color: '#E8F0FF', lineHeight: 1.6 }}>{meal.instructions}</p>
                </div>
              </div>

              {meal.calorieBoostTip && (
                <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(61,255,160,0.06)', border: '1px solid rgba(61,255,160,0.2)', marginBottom: 14 }}>
                  <span style={{ fontSize: 13, color: '#3DFFA0' }}>🚀 Boost: {meal.calorieBoostTip}</span>
                </div>
              )}

              <button className="btn-primary" style={{ padding: '10px 20px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
                onClick={() => logCalories(meal.calories)}>
                <Plus size={15} /> Log {meal.calories} kcal
              </button>
            </div>
          ))}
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
const labelStyle = { display: 'block', fontSize: 11, fontWeight: 600, color: '#4A5880', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }
