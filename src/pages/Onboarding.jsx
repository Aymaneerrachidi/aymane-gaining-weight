import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { ChevronRight, ChevronLeft, Check, Zap } from 'lucide-react'

const ACTIVITIES = [
  { id: 'sedentary',  label: 'Sedentary',    desc: 'Little/no exercise', mult: '×1.2' },
  { id: 'light',      label: 'Light',         desc: '1–3 days/week',     mult: '×1.375' },
  { id: 'moderate',   label: 'Moderate',      desc: '3–5 days/week',     mult: '×1.55' },
  { id: 'active',     label: 'Active',        desc: '6–7 days/week',     mult: '×1.725' },
  { id: 'veryActive', label: 'Very Active',   desc: 'Physical job + gym',mult: '×1.9' },
]

function calcTarget(weight, height, age, activity) {
  const bmr = 10 * weight + 6.25 * height - 5 * age + 5
  const f = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, veryActive: 1.9 }
  return Math.round(bmr * (f[activity] || 1.55)) + 400
}

export default function Onboarding() {
  const { updateProfile } = useApp()
  const [step, setStep] = useState(0)
  const [data, setData] = useState({
    name: '', age: 21, height: 186, weight: 60,
    activity: 'moderate', budget: 50, openaiKey: '',
  })

  const set = (k, v) => setData(d => ({ ...d, [k]: v }))
  const target = calcTarget(data.weight, data.height, data.age, data.activity)

  const steps = [
    {
      title: "Welcome to MASSA",
      subtitle: "Your AI weight gain coach. Let's build your profile.",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={labelStyle}>Your Name</label>
            <input className="input-field" style={inputStyle}
              placeholder="e.g. Aymane" value={data.name}
              onChange={e => set('name', e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={labelStyle}>Age</label>
              <input className="input-field" style={inputStyle} type="number"
                value={data.age} onChange={e => set('age', +e.target.value)} min={15} max={60} />
            </div>
            <div>
              <label style={labelStyle}>Height (cm)</label>
              <input className="input-field" style={inputStyle} type="number"
                value={data.height} onChange={e => set('height', +e.target.value)} min={140} max={220} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Current Weight (kg)</label>
            <input className="input-field" style={inputStyle} type="number"
              value={data.weight} onChange={e => set('weight', +e.target.value)} min={30} max={150} step={0.1} />
          </div>
        </div>
      )
    },
    {
      title: "Activity Level",
      subtitle: "This determines how many calories you burn daily.",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ACTIVITIES.map(a => (
            <button key={a.id}
              onClick={() => set('activity', a.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 16px', borderRadius: 12, cursor: 'pointer',
                background: data.activity === a.id ? 'rgba(255,107,43,0.12)' : 'rgba(16,24,40,0.8)',
                border: `1px solid ${data.activity === a.id ? 'rgba(255,107,43,0.4)' : '#1A2540'}`,
                transition: 'all 0.2s', textAlign: 'left',
              }}>
              <div style={{
                width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                border: `2px solid ${data.activity === a.id ? '#FF6B2B' : '#1A2540'}`,
                background: data.activity === a.id ? '#FF6B2B' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {data.activity === a.id && <Check size={12} color="#fff" />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: data.activity === a.id ? '#FF6B2B' : '#E8F0FF' }}>{a.label}</div>
                <div style={{ fontSize: 12, color: '#4A5880' }}>{a.desc}</div>
              </div>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: '#4A5880' }}>{a.mult}</span>
            </button>
          ))}
        </div>
      )
    },
    {
      title: "Budget & API Key",
      subtitle: "Set your daily food budget and connect your OpenAI key.",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={labelStyle}>Daily Food Budget (MAD)</label>
            <div style={{ position: 'relative' }}>
              <input className="input-field" style={{ ...inputStyle, paddingLeft: 40 }} type="number"
                value={data.budget} onChange={e => set('budget', +e.target.value)} min={10} max={500} />
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4A5880', fontSize: 14, fontWeight: 600 }}>د.م</span>
            </div>
            <p style={{ fontSize: 12, color: '#4A5880', marginTop: 6 }}>
              Meal plans will be tailored to this budget. 30–80 MAD is typical.
            </p>
          </div>
          <div>
            <label style={labelStyle}>OpenAI API Key</label>
            <input className="input-field" style={inputStyle} type="password"
              placeholder="sk-..." value={data.openaiKey}
              onChange={e => set('openaiKey', e.target.value)} />
            <p style={{ fontSize: 12, color: '#4A5880', marginTop: 6 }}>
              Required for AI features. Stored locally in your browser only.
            </p>
          </div>
        </div>
      )
    },
    {
      title: "Your Plan",
      subtitle: "Based on your data, here's what MASSA calculated:",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { label: 'BMR (Base Metabolic Rate)',     val: `${Math.round(10 * data.weight + 6.25 * data.height - 5 * data.age + 5)} kcal`, color: '#00D9FF' },
            { label: 'TDEE (Total Daily Expenditure)', val: `${Math.round((10 * data.weight + 6.25 * data.height - 5 * data.age + 5) * { sedentary:1.2,light:1.375,moderate:1.55,active:1.725,veryActive:1.9 }[data.activity])} kcal`, color: '#4A5880' },
            { label: 'Surplus (+400 kcal)',            val: '+400 kcal', color: '#3DFFA0' },
            { label: '🎯 Daily Calorie Target',        val: `${target} kcal`, color: '#FF6B2B', big: true },
          ].map(r => (
            <div key={r.label} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: r.big ? '14px 16px' : '10px 16px', borderRadius: 12,
              background: r.big ? 'rgba(255,107,43,0.08)' : 'rgba(16,24,40,0.6)',
              border: `1px solid ${r.big ? 'rgba(255,107,43,0.3)' : '#1A2540'}`,
            }}>
              <span style={{ fontSize: r.big ? 14 : 13, color: r.big ? '#E8F0FF' : '#4A5880', fontWeight: r.big ? 600 : 400 }}>{r.label}</span>
              <span style={{ fontFamily: 'Bebas Neue', fontSize: r.big ? 28 : 20, color: r.color }}>{r.val}</span>
            </div>
          ))}
          <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(61,255,160,0.06)', border: '1px solid rgba(61,255,160,0.2)' }}>
            <p style={{ fontSize: 13, color: '#3DFFA0', lineHeight: 1.6 }}>
              ✓ Eating {target} kcal/day consistently should give you ~0.3–0.5 kg/week gain.
              Focus on eating every 3–4 hours. Consistency beats perfection.
            </p>
          </div>
        </div>
      )
    },
  ]

  const isLast = step === steps.length - 1
  const canNext = step === 0 ? data.name.trim().length > 0 : true

  const handleFinish = () => {
    updateProfile({
      ...data,
      targetCalories: target,
      setupDone: true,
    })
  }

  return (
    <div className="hex-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, background: 'radial-gradient(circle, rgba(255,107,43,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 520 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Zap size={20} color="#FF6B2B" />
            <span style={{ fontFamily: 'Bebas Neue', fontSize: 36, color: '#FF6B2B', letterSpacing: 4 }}>MASSA</span>
          </div>
          {/* Step dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
            {steps.map((_, i) => (
              <div key={i} style={{
                width: i === step ? 24 : 8, height: 8, borderRadius: 4,
                background: i <= step ? '#FF6B2B' : '#1A2540',
                transition: 'all 0.3s ease',
              }} />
            ))}
          </div>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 30, color: '#E8F0FF', marginBottom: 6, letterSpacing: 1 }}>
            {steps[step].title}
          </h2>
          <p style={{ fontSize: 14, color: '#4A5880', marginBottom: 28 }}>{steps[step].subtitle}</p>

          <div className="page-enter">{steps[step].content}</div>

          {/* Navigation */}
          <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
            {step > 0 && (
              <button className="btn-ghost" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => setStep(s => s - 1)}>
                <ChevronLeft size={16} /> Back
              </button>
            )}
            <button className="btn-primary"
              style={{ flex: 1, padding: '14px 24px', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onClick={isLast ? handleFinish : () => setStep(s => s + 1)}
              disabled={!canNext}>
              {isLast ? (
                <><Check size={18} /> Start My Journey</>
              ) : (
                <>Continue <ChevronRight size={16} /></>
              )}
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: '#1A2540' }}>
          Step {step + 1} of {steps.length}
        </p>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: 13, fontWeight: 500, color: '#4A5880', marginBottom: 8, letterSpacing: '0.04em', textTransform: 'uppercase' }
const inputStyle = { width: '100%', padding: '12px 14px', fontSize: 15 }
