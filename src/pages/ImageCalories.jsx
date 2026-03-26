import { useState, useRef } from 'react'
import { useApp } from '../context/AppContext'
import { analyzeImageCalories } from '../services/openai'
import { Camera, Upload, X, Plus, AlertCircle } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

export default function ImageCalories() {
  const { profile, logCalories } = useApp()
  const isMobile = useIsMobile()
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [logged, setLogged] = useState(false)
  const inputRef = useRef()

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setResult(null); setError(''); setLogged(false)
    const reader = new FileReader()
    reader.onload = e => {
      setPreview(e.target.result)
      // Extract base64 without data URL prefix
      const b64 = e.target.result.split(',')[1]
      setImage(b64)
    }
    reader.readAsDataURL(file)
  }

  const analyze = async () => {
    if (!profile.openaiKey) { setError('Add your OpenAI API key in Settings first.'); return }
    if (!image) return
    setLoading(true); setError(''); setResult(null)
    try {
      const data = await analyzeImageCalories(profile.openaiKey, image)
      setResult(data)
    } catch (e) {
      setError(e.message || 'Failed to analyze image.')
    } finally { setLoading(false) }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const confColor = { low: '#FBBF24', medium: '#00D9FF', high: '#3DFFA0' }

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 800, margin: '0 auto' }}>
      <PageHeader icon={<Camera size={22} color="#FF6B2B" />} title="PHOTO CALORIES" subtitle="Snap a photo of your meal — AI estimates the calories instantly" />

      {/* Upload zone */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        {!preview ? (
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            style={{
              border: '2px dashed #1A2540', borderRadius: 16,
              padding: '60px 40px', textAlign: 'center',
              cursor: 'pointer', transition: 'border-color 0.2s, background 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#FF6B2B'; e.currentTarget.style.background = 'rgba(255,107,43,0.03)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#1A2540'; e.currentTarget.style.background = 'transparent' }}
          >
            <Upload size={40} color="#4A5880" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: '#E8F0FF', marginBottom: 8 }}>Drop your food photo here</p>
            <p style={{ fontSize: 13, color: '#4A5880' }}>or click to browse · JPG, PNG, WEBP</p>
          </div>
        ) : (
          <div style={{ position: 'relative' }}>
            <img src={preview} alt="Food" style={{ width: '100%', maxHeight: 400, objectFit: 'contain', borderRadius: 12, background: '#070810' }} />
            <button
              onClick={() => { setPreview(null); setImage(null); setResult(null) }}
              style={{
                position: 'absolute', top: 10, right: 10,
                width: 32, height: 32, borderRadius: '50%',
                background: 'rgba(7,8,12,0.8)', border: '1px solid #1A2540',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#E8F0FF',
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => handleFile(e.target.files[0])} />

        {preview && (
          <button className="btn-primary"
            style={{ marginTop: 16, padding: '13px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}
            onClick={analyze} disabled={loading}>
            {loading ? <><Spinner /> Analyzing...</> : <><Camera size={17} /> Analyze Calories</>}
          </button>
        )}
      </div>

      {error && <ErrorBox message={error} />}

      {loading && (
        <div className="card shimmer" style={{ height: 200, borderRadius: 16, marginBottom: 20 }} />
      )}

      {result && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Total */}
          <div className="card" style={{
            padding: 24,
            background: 'linear-gradient(135deg, rgba(255,107,43,0.08), rgba(255,59,92,0.04))',
            borderColor: 'rgba(255,107,43,0.25)',
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            justifyContent: 'space-between',
            alignItems: isMobile ? 'flex-start' : 'center',
            gap: isMobile ? 16 : 0,
          }}>
            <div>
              <p style={{ fontSize: 12, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Total Calories Detected</p>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: 56, color: '#FF6B2B', lineHeight: 1 }}>{result.totalCalories}</div>
              <p style={{ fontSize: 13, color: '#4A5880', marginTop: 4 }}>kcal</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ padding: '10px 16px', borderRadius: 10, background: `${confColor[result.confidence]}18`, border: `1px solid ${confColor[result.confidence]}30` }}>
                <div style={{ fontSize: 10, color: confColor[result.confidence], textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Confidence</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: confColor[result.confidence], textTransform: 'capitalize' }}>{result.confidence}</div>
              </div>
              <button className="btn-primary"
                style={{ padding: '10px 18px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, opacity: logged ? 0.5 : 1 }}
                onClick={() => { if (!logged) { logCalories(result.totalCalories); setLogged(true) } }}
                disabled={logged}>
                {logged ? '✓ Logged!' : <><Plus size={15} /> Log Calories</>}
              </button>
            </div>
          </div>

          {/* Macros */}
          {result.macros && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
              {[
                { label: 'Protein', val: result.macros.protein, unit: 'g', color: '#3DFFA0' },
                { label: 'Carbs', val: result.macros.carbs, unit: 'g', color: '#FBBF24' },
                { label: 'Fat', val: result.macros.fat, unit: 'g', color: '#00D9FF' },
              ].map(m => (
                <div key={m.label} className="card" style={{ padding: '16px 20px' }}>
                  <div style={{ fontSize: 11, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{m.label}</div>
                  <div style={{ fontFamily: 'Bebas Neue', fontSize: 30, color: m.color }}>{m.val}<span style={{ fontSize: 16 }}>{m.unit}</span></div>
                </div>
              ))}
            </div>
          )}

          {/* Food items */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#4A5880', letterSpacing: 1, marginBottom: 16 }}>DETECTED FOODS</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.foodItems?.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #1A2540' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#E8F0FF' }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#4A5880' }}>{item.estimatedAmount}</div>
                  </div>
                  <div style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#FF6B2B' }}>{item.calories} kcal</div>
                </div>
              ))}
            </div>
          </div>

          {result.notes && (
            <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(0,217,255,0.06)', border: '1px solid rgba(0,217,255,0.2)' }}>
              <span style={{ fontSize: 13, color: '#00D9FF', lineHeight: 1.6 }}>ℹ️ {result.notes}</span>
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
