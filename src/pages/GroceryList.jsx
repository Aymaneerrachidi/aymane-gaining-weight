import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { generateGroceryList } from '../services/openai'
import { ShoppingCart, RefreshCw, Check, AlertCircle, Printer } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

export default function GroceryList() {
  const { profile } = useApp()
  const isMobile = useIsMobile()
  const [list, setList] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checked, setChecked] = useState({})

  const generate = async () => {
    if (!profile.openaiKey) { setError('Add your OpenAI API key in Settings first.'); return }
    setLoading(true); setError(''); setList(null); setChecked({})
    try {
      const data = await generateGroceryList(profile.openaiKey, profile)
      setList(data)
    } catch (e) {
      setError(e.message || 'Failed to generate grocery list.')
    } finally { setLoading(false) }
  }

  const toggleItem = (catName, itemName) => {
    const key = `${catName}::${itemName}`
    setChecked(c => ({ ...c, [key]: !c[key] }))
  }

  const totalItems = list?.categories?.reduce((acc, c) => acc + c.items.length, 0) || 0
  const checkedCount = Object.values(checked).filter(Boolean).length

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 860, margin: '0 auto' }}>
      <PageHeader icon={<ShoppingCart size={22} color="#FF6B2B" />} title="GROCERY LIST" subtitle="7-day shopping list optimized for your calorie target and budget" />

      {/* Generate */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: 14, color: '#E8F0FF', fontWeight: 600 }}>Weekly Budget: <span style={{ color: '#3DFFA0', fontFamily: 'Bebas Neue', fontSize: 22 }}>{profile.budget * 7} MAD</span></p>
            <p style={{ fontSize: 13, color: '#4A5880', marginTop: 4 }}>Based on {profile.budget} MAD/day · {profile.targetCalories} kcal/day target</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-primary" style={{ padding: '12px 24px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}
              onClick={generate} disabled={loading}>
              {loading ? <><Spinner /> Generating...</> : <><RefreshCw size={16} /> Generate List</>}
            </button>
            {list && (
              <button className="btn-ghost" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}
                onClick={() => window.print()}>
                <Printer size={15} /> Print
              </button>
            )}
          </div>
        </div>
      </div>

      {error && <ErrorBox message={error} />}

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[1,2,3,4].map(i => <div key={i} className="card shimmer" style={{ height: 100, borderRadius: 16 }} />)}
        </div>
      )}

      {list && !loading && (
        <div>
          {/* Summary bar */}
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Estimated Cost', val: `${list.totalEstimatedCost} MAD`, color: '#3DFFA0' },
              { label: 'Total Items', val: `${totalItems} items`, color: '#FF6B2B' },
              { label: 'Cart Progress', val: `${checkedCount}/${totalItems}`, color: '#00D9FF' },
            ].map(s => (
              <div key={s.label} className="card" style={{ padding: '14px 18px' }}>
                <div style={{ fontSize: 11, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontFamily: 'Bebas Neue', fontSize: 24, color: s.color }}>{s.val}</div>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          {totalItems > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ height: 6, borderRadius: 3, background: '#1A2540', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 3, background: checkedCount === totalItems ? '#3DFFA0' : '#FF6B2B', width: `${(checkedCount / totalItems) * 100}%`, transition: 'width 0.3s ease' }} />
              </div>
            </div>
          )}

          {/* Categories */}
          {list.categories?.map(cat => (
            <div key={cat.name} className="card" style={{ padding: 20, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: 22 }}>{cat.emoji || '🛒'}</span>
                <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 20, color: '#E8F0FF', letterSpacing: 1 }}>{cat.name}</h3>
                <span style={{ fontSize: 12, color: '#4A5880', marginLeft: 'auto' }}>
                  {cat.items.filter(it => checked[`${cat.name}::${it.name}`]).length}/{cat.items.length}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {cat.items.map((item, i) => {
                  const key = `${cat.name}::${item.name}`
                  const isChecked = checked[key]
                  return (
                    <div
                      key={i}
                      onClick={() => toggleItem(cat.name, item.name)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 4px',
                        borderBottom: i < cat.items.length - 1 ? '1px solid #1A2540' : 'none',
                        cursor: 'pointer', transition: 'opacity 0.2s',
                        opacity: isChecked ? 0.45 : 1,
                      }}
                    >
                      <div style={{
                        width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                        border: `2px solid ${isChecked ? '#3DFFA0' : '#1A2540'}`,
                        background: isChecked ? '#3DFFA0' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s',
                      }}>
                        {isChecked && <Check size={13} color="#07080C" strokeWidth={3} />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 14, color: '#E8F0FF', textDecoration: isChecked ? 'line-through' : 'none' }}>{item.name}</span>
                        {item.notes && <span style={{ fontSize: 12, color: '#4A5880', marginLeft: 8 }}>— {item.notes}</span>}
                      </div>
                      <span style={{ fontSize: 12, color: '#4A5880', fontFamily: 'JetBrains Mono', flexShrink: 0 }}>{item.quantity}</span>
                      <span style={{ fontFamily: "Bebas Neue", fontSize: 18, fontWeight: 600, color: "#3DFFA0", flexShrink: 0 }}>{item.estimatedCost} MAD</span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Tips */}
          {list.shoppingTips?.length > 0 && (
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#4A5880', letterSpacing: 1, marginBottom: 14 }}>💡 SHOPPING TIPS</h3>
              {list.shoppingTips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: i < list.shoppingTips.length - 1 ? '1px solid #1A2540' : 'none' }}>
                  <span style={{ color: '#FF6B2B', fontWeight: 700, flexShrink: 0 }}>→</span>
                  <span style={{ fontSize: 13, color: '#E8F0FF', lineHeight: 1.5 }}>{tip}</span>
                </div>
              ))}
            </div>
          )}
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
