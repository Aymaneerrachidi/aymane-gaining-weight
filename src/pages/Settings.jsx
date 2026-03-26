import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Settings as SettingsIcon, Save, Eye, EyeOff, Trash2, Check } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

export default function Settings() {
  const { profile, updateProfile } = useApp()
  const isMobile = useIsMobile()
  const [form, setForm] = useState({ ...profile })
  const [showKey, setShowKey] = useState(false)
  const [saved, setSaved] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => {
    updateProfile(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    if (window.confirm('Reset ALL data? This cannot be undone.')) {
      localStorage.clear()
      window.location.reload()
    }
  }

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 24 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,107,43,0.1)', border: '1px solid rgba(255,107,43,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
          <SettingsIcon size={22} color="#FF6B2B" />
        </div>
        <div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: '#E8F0FF', letterSpacing: 1 }}>SETTINGS</h1>
          <p style={{ color: '#4A5880', fontSize: 14 }}>Update your profile and API configuration</p>
        </div>
      </div>

      {/* Profile */}
      <Section title="Profile">
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
          <Field label="Name" value={form.name} onChange={v => set('name', v)} />
          <Field label="Age" value={form.age} onChange={v => set('age', +v)} type="number" />
          <Field label="Height (cm)" value={form.height} onChange={v => set('height', +v)} type="number" />
          <Field label="Weight (kg)" value={form.weight} onChange={v => set('weight', +v)} type="number" step="0.1" />
          <Field label="Budget (MAD/day)" value={form.budget} onChange={v => set('budget', +v)} type="number" />
          <div>
            <label style={labelStyle}>Activity Level</label>
            <select className="input-field" style={{ width: '100%', padding: '11px 13px', fontSize: 14 }}
              value={form.activity} onChange={e => set('activity', e.target.value)}>
              {[['sedentary','Sedentary'],['light','Light'],['moderate','Moderate'],['active','Active'],['veryActive','Very Active']].map(([v,l]) =>
                <option key={v} value={v}>{l}</option>
              )}
            </select>
          </div>
        </div>
      </Section>

      {/* API Key */}
      <Section title="OpenAI API Key">
        <div>
          <label style={labelStyle}>API Key</label>
          <div style={{ position: 'relative' }}>
            <input
              className="input-field"
              style={{ width: '100%', padding: '11px 44px 11px 14px', fontSize: 14, fontFamily: showKey ? 'Outfit' : 'JetBrains Mono' }}
              type={showKey ? 'text' : 'password'}
              placeholder="sk-..."
              value={form.openaiKey}
              onChange={e => set('openaiKey', e.target.value)}
            />
            <button
              onClick={() => setShowKey(s => !s)}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4A5880' }}>
              {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <p style={{ fontSize: 12, color: '#4A5880', marginTop: 8 }}>Stored only in your browser's localStorage. Never sent anywhere except directly to OpenAI.</p>
        </div>
      </Section>

      {/* Calorie target */}
      <Section title="Calorie Target">
        <div>
          <label style={labelStyle}>Daily Target (kcal)</label>
          <input className="input-field" style={{ width: '100%', padding: '11px 13px', fontSize: 14 }}
            type="number" value={form.targetCalories} onChange={e => set('targetCalories', +e.target.value)} />
          <p style={{ fontSize: 12, color: '#4A5880', marginTop: 8 }}>Auto-calculated as TDEE + 400 kcal surplus. You can override this manually.</p>
        </div>
      </Section>

      {/* Actions */}
      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 12, justifyContent: 'space-between' }}>
        <button className="btn-primary"
          style={{ padding: '13px 32px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}
          onClick={handleSave}>
          {saved ? <><Check size={16} /> Saved!</> : <><Save size={16} /> Save Changes</>}
        </button>
        <button
          style={{ padding: '13px 20px', borderRadius: 10, background: 'none', border: '1px solid rgba(255,59,92,0.3)', color: '#FF3B5C', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.2s', justifyContent: 'center' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,59,92,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}
          onClick={handleReset}>
          <Trash2 size={15} /> Reset All Data
        </button>
      </div>
    </div>
  )
}

const Section = ({ title, children }) => (
  <div className="card" style={{ padding: 24, marginBottom: 16 }}>
    <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#4A5880', letterSpacing: 1, marginBottom: 18 }}>{title.toUpperCase()}</h3>
    {children}
  </div>
)

const Field = ({ label, value, onChange, type = 'text', step }) => (
  <div>
    <label style={labelStyle}>{label}</label>
    <input className="input-field" style={{ width: '100%', padding: '11px 13px', fontSize: 14 }}
      type={type} step={step} value={value} onChange={e => onChange(e.target.value)} />
  </div>
)

const labelStyle = { display: 'block', fontSize: 11, fontWeight: 600, color: '#4A5880', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }
