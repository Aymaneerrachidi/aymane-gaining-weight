import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { generateWorkout } from '../services/openai'
import { Dumbbell, RefreshCw, Clock, Zap, AlertCircle } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

const EQUIPMENT = ['bodyweight', 'dumbbells only', 'full gym', 'resistance bands', 'barbell + rack']
const FOCUS = ['full body', 'upper body', 'lower body', 'push (chest/shoulders/triceps)', 'pull (back/biceps)', 'legs']
const DIFF_COLORS = { Beginner: '#3DFFA0', Intermediate: '#FBBF24', Advanced: '#FF3B5C' }

export default function Workout() {
  const { profile } = useApp()
  const isMobile = useIsMobile()
  const [workout, setWorkout] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [prefs, setPrefs] = useState({ equipment: 'bodyweight', experience: 'beginner', focus: 'full body' })
  const [done, setDone] = useState({})

  const generate = async () => {
    if (!profile.openaiKey) { setError('Add your OpenAI API key in Settings first.'); return }
    setLoading(true); setError(''); setWorkout(null); setDone({})
    try {
      const data = await generateWorkout(profile.openaiKey, profile, prefs)
      setWorkout(data)
    } catch (e) {
      setError(e.message || 'Failed to generate workout.')
    } finally { setLoading(false) }
  }

  const totalDone = Object.values(done).filter(Boolean).length
  const total = workout?.exercises?.length || 0

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 900, margin: '0 auto' }}>
      <PageHeader icon={<Dumbbell size={22} color="#FF6B2B" />} title="WORKOUT GENERATOR" subtitle="Compound-focused training plan built for hardgainer muscle gain" />

      {/* Options */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
          <div>
            <label style={labelStyle}>Equipment</label>
            <select className="input-field" style={{ width: '100%', padding: '11px 13px', fontSize: 14 }}
              value={prefs.equipment} onChange={e => setPrefs(p => ({ ...p, equipment: e.target.value }))}>
              {EQUIPMENT.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Experience</label>
            <select className="input-field" style={{ width: '100%', padding: '11px 13px', fontSize: 14 }}
              value={prefs.experience} onChange={e => setPrefs(p => ({ ...p, experience: e.target.value }))}>
              {['beginner', 'intermediate', 'advanced'].map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Focus</label>
            <select className="input-field" style={{ width: '100%', padding: '11px 13px', fontSize: 14 }}
              value={prefs.focus} onChange={e => setPrefs(p => ({ ...p, focus: e.target.value }))}>
              {FOCUS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>
        <button className="btn-primary" style={{ padding: '13px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}
          onClick={generate} disabled={loading}>
          {loading ? <><Spinner /> Building workout...</> : <><RefreshCw size={16} /> Generate Workout</>}
        </button>
      </div>

      {error && <ErrorBox message={error} />}
      {loading && <LoadingCards />}

      {workout && !loading && (
        <div>
          {/* Header */}
          <div className="card" style={{ padding: 24, marginBottom: 16, background: 'linear-gradient(135deg, rgba(255,107,43,0.06),rgba(255,59,92,0.03))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 28, color: '#E8F0FF', letterSpacing: 1 }}>{workout.workoutName}</h2>
                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#4A5880' }}>
                    <Clock size={14} /> {workout.duration}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#4A5880' }}>
                    <Zap size={14} /> ~{workout.caloriesBurned} kcal burned
                  </span>
                  <span style={{
                    padding: '2px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                    background: `${DIFF_COLORS[workout.difficulty]}18`,
                    color: DIFF_COLORS[workout.difficulty] || '#4A5880',
                    border: `1px solid ${DIFF_COLORS[workout.difficulty]}30`,
                  }}>{workout.difficulty}</span>
                </div>
              </div>
              {total > 0 && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: totalDone === total ? '#3DFFA0' : '#FF6B2B' }}>{totalDone}/{total}</div>
                  <div style={{ fontSize: 11, color: '#4A5880' }}>exercises done</div>
                </div>
              )}
            </div>
            {/* Progress bar */}
            {total > 0 && (
              <div style={{ marginTop: 16, height: 6, borderRadius: 3, background: '#1A2540', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 3, background: totalDone === total ? '#3DFFA0' : '#FF6B2B', width: `${(totalDone / total) * 100}%`, transition: 'width 0.4s ease' }} />
              </div>
            )}
          </div>

          {/* Warmup */}
          {workout.warmup?.length > 0 && (
            <Section title="🔥 Warm-up">
              {workout.warmup.map((w, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #1A2540', fontSize: 14 }}>
                  <span style={{ color: '#E8F0FF' }}>{w.exercise}</span>
                  <span style={{ color: '#FBBF24', fontFamily: 'JetBrains Mono', fontSize: 13 }}>{w.duration}</span>
                </div>
              ))}
            </Section>
          )}

          {/* Exercises */}
          <Section title="💪 Main Workout">
            {workout.exercises?.map((ex, i) => (
              <div key={i} style={{
                padding: '16px', borderRadius: 12, marginBottom: 10,
                background: done[i] ? 'rgba(61,255,160,0.05)' : '#101828',
                border: `1px solid ${done[i] ? 'rgba(61,255,160,0.25)' : '#1A2540'}`,
                transition: 'all 0.3s',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontFamily: 'Bebas Neue', fontSize: 16, color: '#4A5880', minWidth: 22 }}>#{i + 1}</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: done[i] ? '#3DFFA0' : '#E8F0FF' }}>{ex.name}</span>
                      <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: 10, fontWeight: 600, background: 'rgba(0,217,255,0.1)', color: '#00D9FF', border: '1px solid rgba(0,217,255,0.2)' }}>
                        {ex.muscleGroup}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                      <span style={{ fontSize: 13, color: '#4A5880' }}><span style={{ color: '#FF6B2B', fontWeight: 600 }}>{ex.sets}</span> sets</span>
                      <span style={{ fontSize: 13, color: '#4A5880' }}><span style={{ color: '#FF6B2B', fontWeight: 600 }}>{ex.reps}</span> reps</span>
                      <span style={{ fontSize: 13, color: '#4A5880' }}>rest: <span style={{ color: '#4A5880' }}>{ex.rest}</span></span>
                    </div>
                    {ex.tip && <p style={{ fontSize: 12, color: '#4A5880', marginTop: 8, fontStyle: 'italic' }}>💡 {ex.tip}</p>}
                  </div>
                  <button
                    style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: done[i] ? '#3DFFA0' : 'transparent',
                      border: `2px solid ${done[i] ? '#3DFFA0' : '#1A2540'}`,
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: done[i] ? '#07080C' : '#4A5880', fontSize: 14, transition: 'all 0.2s',
                    }}
                    onClick={() => setDone(d => ({ ...d, [i]: !d[i] }))}
                  >
                    {done[i] ? '✓' : ''}
                  </button>
                </div>
              </div>
            ))}
          </Section>

          {/* Cooldown */}
          {workout.cooldown?.length > 0 && (
            <Section title="🧘 Cool-down">
              {workout.cooldown.map((c, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #1A2540', fontSize: 14 }}>
                  <span style={{ color: '#E8F0FF' }}>{c.exercise}</span>
                  <span style={{ color: '#00D9FF', fontFamily: 'JetBrains Mono', fontSize: 13 }}>{c.duration}</span>
                </div>
              ))}
            </Section>
          )}

          {/* Notes */}
          {(workout.progressionTip || workout.nutritionNote) && (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
              {workout.progressionTip && (
                <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(255,107,43,0.06)', border: '1px solid rgba(255,107,43,0.2)' }}>
                  <div style={{ fontSize: 11, color: '#FF6B2B', fontWeight: 700, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Progression</div>
                  <p style={{ fontSize: 13, color: '#E8F0FF', lineHeight: 1.6 }}>{workout.progressionTip}</p>
                </div>
              )}
              {workout.nutritionNote && (
                <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(61,255,160,0.06)', border: '1px solid rgba(61,255,160,0.2)' }}>
                  <div style={{ fontSize: 11, color: '#3DFFA0', fontWeight: 700, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Nutrition Note</div>
                  <p style={{ fontSize: 13, color: '#E8F0FF', lineHeight: 1.6 }}>{workout.nutritionNote}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const Section = ({ title, children }) => (
  <div className="card" style={{ padding: 20, marginBottom: 14 }}>
    <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 17, color: '#4A5880', letterSpacing: 1, marginBottom: 14 }}>{title}</h3>
    {children}
  </div>
)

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
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    {[1,2,3,4,5].map(i => <div key={i} className="card shimmer" style={{ height: 72, borderRadius: 12 }} />)}
  </div>
)
const labelStyle = { display: 'block', fontSize: 11, fontWeight: 600, color: '#4A5880', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }
