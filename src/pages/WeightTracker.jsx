import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, ReferenceLine } from 'recharts'
import { TrendingUp, Plus, Trash2, Target } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

export default function WeightTracker() {
  const { profile, weightLog, logWeight } = useApp()
  const [inputWeight, setInputWeight] = useState('')
  const [logged, setLogged] = useState(false)
  const isMobile = useIsMobile()

  const handleLog = () => {
    const w = parseFloat(inputWeight)
    if (!w || w < 30 || w > 200) return
    logWeight(w)
    setInputWeight('')
    setLogged(true)
    setTimeout(() => setLogged(false), 2000)
  }

  const chartData = weightLog.slice(-30).map(e => ({
    date: new Date(e.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    weight: e.weight,
  }))

  const latestWeight = weightLog.length ? weightLog[weightLog.length - 1].weight : profile.weight
  const firstWeight = weightLog.length ? weightLog[0].weight : profile.weight
  const totalGain = (latestWeight - firstWeight).toFixed(1)
  const weeklyAvg = weightLog.length >= 7
    ? ((weightLog[weightLog.length - 1].weight - weightLog[weightLog.length - 7].weight) / 1).toFixed(2)
    : null
  const goalWeight = profile.weight + 10
  const progress = Math.min(((latestWeight - firstWeight) / (goalWeight - firstWeight)) * 100, 100)

  return (
    <div className="page-enter" style={{ padding: isMobile ? '16px' : '28px 32px', maxWidth: 900, margin: '0 auto' }}>
      <PageHeader icon={<TrendingUp size={22} color="#FF6B2B" />} title="WEIGHT TRACKER" subtitle="Log daily weight to track your gain progress" />

      {/* Log input */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 14, alignItems: isMobile ? 'stretch' : 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Today's Weight (kg)</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input-field"
                style={{ width: '100%', padding: '13px 14px 13px 44px', fontSize: 18, fontFamily: 'Bebas Neue', letterSpacing: 1 }}
                type="number" step="0.1" min={30} max={200}
                placeholder={latestWeight.toString()}
                value={inputWeight}
                onChange={e => setInputWeight(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLog()}
              />
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4A5880', fontSize: 13, fontWeight: 600 }}>kg</span>
            </div>
          </div>
          <button
            className="btn-primary"
            style={{ padding: '13px 28px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, height: 54, width: isMobile ? '100%' : 'auto', justifyContent: isMobile ? 'center' : 'flex-start' }}
            onClick={handleLog}
          >
            {logged ? '✓ Logged!' : <><Plus size={16} /> Log Weight</>}
          </button>
        </div>
        <p style={{ fontSize: 12, color: '#4A5880', marginTop: 10 }}>Weigh yourself every morning, before eating, after using the bathroom.</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4,1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Current', val: `${latestWeight}`, unit: 'kg', color: '#FF6B2B' },
          { label: 'Starting', val: `${firstWeight}`, unit: 'kg', color: '#4A5880' },
          { label: 'Total Gain', val: `${totalGain > 0 ? '+' : ''}${totalGain}`, unit: 'kg', color: totalGain > 0 ? '#3DFFA0' : '#FF3B5C' },
          { label: 'This Week', val: weeklyAvg !== null ? `${weeklyAvg > 0 ? '+' : ''}${weeklyAvg}` : '—', unit: weeklyAvg !== null ? 'kg' : '', color: '#00D9FF' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 11, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{s.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
              <span style={{ fontFamily: 'Bebas Neue', fontSize: 30, color: s.color }}>{s.val}</span>
              <span style={{ fontSize: 12, color: '#4A5880' }}>{s.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Goal progress */}
      <div className="card" style={{ padding: 20, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
        <Target size={20} color="#FF6B2B" style={{ flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#E8F0FF' }}>Goal: {goalWeight} kg (+10 kg from start)</span>
            <span style={{ fontSize: 13, fontFamily: 'Bebas Neue', color: '#FF6B2B' }}>{Math.max(0, progress).toFixed(1)}%</span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: '#1A2540', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #FF6B2B, #3DFFA0)', width: `${Math.max(0, progress)}%`, transition: 'width 0.8s ease' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: '#4A5880' }}>
            <span>{firstWeight} kg</span>
            <span>{goalWeight} kg</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#4A5880', letterSpacing: 1, marginBottom: 20 }}>30-DAY TREND</h3>
        {chartData.length >= 2 ? (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="wGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3DFFA0" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3DFFA0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1A2540" strokeDasharray="3 6" />
              <XAxis dataKey="date" tick={{ fill: '#4A5880', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} tick={{ fill: '#4A5880', fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
              <Tooltip
                contentStyle={{ background: '#0C1220', border: '1px solid #1A2540', borderRadius: 10, color: '#E8F0FF', fontSize: 13 }}
                formatter={v => [`${v} kg`, 'Weight']}
              />
              <ReferenceLine y={firstWeight} stroke="#4A5880" strokeDasharray="4 4" label={{ value: 'Start', fill: '#4A5880', fontSize: 11 }} />
              <Area type="monotone" dataKey="weight" stroke="#3DFFA0" strokeWidth={2.5} fill="url(#wGrad2)"
                dot={{ fill: '#3DFFA0', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#3DFFA0', strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <TrendingUp size={40} color="#1A2540" />
            <p style={{ color: '#4A5880', fontSize: 14 }}>Log at least 2 days to see your trend</p>
          </div>
        )}
      </div>

      {/* Log history */}
      {weightLog.length > 0 && (
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#4A5880', letterSpacing: 1, marginBottom: 16 }}>LOG HISTORY</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[...weightLog].reverse().slice(0, 14).map((entry, i, arr) => {
              const prev = arr[i + 1]
              const diff = prev ? (entry.weight - prev.weight).toFixed(1) : null
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: i < arr.length - 1 ? '1px solid #1A2540' : 'none' }}>
                  <span style={{ fontSize: 13, color: '#4A5880' }}>{new Date(entry.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {diff !== null && (
                      <span style={{ fontSize: 12, fontWeight: 600, color: parseFloat(diff) >= 0 ? '#3DFFA0' : '#FF3B5C' }}>
                        {parseFloat(diff) >= 0 ? '+' : ''}{diff} kg
                      </span>
                    )}
                    <span style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#E8F0FF' }}>{entry.weight} kg</span>
                  </div>
                </div>
              )
            })}
          </div>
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
const labelStyle = { display: 'block', fontSize: 11, fontWeight: 600, color: '#4A5880', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }
