import { useApp } from '../context/AppContext'
import CalorieRing from '../components/CalorieRing'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Flame, Target, Droplets, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'

const TIPS = [
  "Eat every 3–4 hours. Set alarms if needed.",
  "Add olive oil or butter to every meal — free calories.",
  "Drink whole milk instead of water when possible.",
  "Peanut butter on bread = 350+ kcal in 2 mins.",
  "Dates + peanuts = elite hardgainer snack.",
  "Don't skip breakfast — it sets the calorie tone for the day.",
  "Blend oats + milk + banana for a 500 kcal liquid meal.",
]

export default function Dashboard() {
  const { profile, weightLog, todayCalories, setCurrentPage, logCalories } = useApp()
  const [quickKcal, setQuickKcal] = useState('')

  const remaining = profile.targetCalories - todayCalories
  const gain = weightLog.length >= 2
    ? (weightLog[weightLog.length - 1].weight - weightLog[0].weight).toFixed(1)
    : '0.0'

  const chartData = weightLog.slice(-14).map(e => ({
    date: new Date(e.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    weight: e.weight,
  }))

  const tip = TIPS[new Date().getDay() % TIPS.length]
  const bmi = (profile.weight / ((profile.height / 100) ** 2)).toFixed(1)

  return (
    <div className="page-enter" style={{ padding: '28px 32px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 38, color: '#E8F0FF', letterSpacing: 1 }}>
          Hey {profile.name || 'Athlete'} 👊
        </h1>
        <p style={{ color: '#4A5880', fontSize: 15 }}>
          {new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
          {remaining > 0
            ? ` · ${remaining} kcal left to hit your goal`
            : ' · 🎯 Calorie goal crushed today!'}
        </p>
      </div>

      {/* Top row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 20, marginBottom: 20 }}>
        {/* Calorie ring card */}
        <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, minWidth: 260 }}>
          <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#4A5880', letterSpacing: 1, alignSelf: 'flex-start' }}>TODAY'S CALORIES</h3>
          <CalorieRing consumed={todayCalories} target={profile.targetCalories} size={190} />

          {/* Quick log */}
          <div style={{ width: '100%', display: 'flex', gap: 8 }}>
            <input
              className="input-field"
              style={{ flex: 1, padding: '9px 12px', fontSize: 14 }}
              type="number"
              placeholder="Add kcal..."
              value={quickKcal}
              onChange={e => setQuickKcal(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && quickKcal) {
                  logCalories(+quickKcal)
                  setQuickKcal('')
                }
              }}
            />
            <button
              className="btn-primary"
              style={{ padding: '9px 14px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}
              onClick={() => { if (quickKcal) { logCalories(+quickKcal); setQuickKcal('') } }}
            >
              <Plus size={16} /> Log
            </button>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 16 }}>
          <StatCard
            label="Total Gain"
            value={`${gain > 0 ? '+' : ''}${gain}`}
            unit="kg"
            color="#3DFFA0"
            sub={`from ${weightLog.length} logs`}
            icon={<TrendingUp size={18} color="#3DFFA0" />}
          />
          <StatCard
            label="Target"
            value={profile.targetCalories.toLocaleString()}
            unit="kcal/day"
            color="#FF6B2B"
            sub="with +400 surplus"
            icon={<Target size={18} color="#FF6B2B" />}
          />
          <StatCard
            label="Current Weight"
            value={profile.weight}
            unit="kg"
            color="#00D9FF"
            sub={`BMI ${bmi} · Underweight`}
            icon={<Droplets size={18} color="#00D9FF" />}
          />
          <StatCard
            label="Budget"
            value={profile.budget}
            unit="MAD/day"
            color="#FBBF24"
            sub="daily food budget"
            icon={<Flame size={18} color="#FBBF24" />}
          />
        </div>
      </div>

      {/* Weight chart + tip */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, marginBottom: 20 }}>
        {/* Chart */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#4A5880', letterSpacing: 1 }}>WEIGHT TREND</h3>
            <button
              style={{ fontSize: 12, color: '#FF6B2B', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
              onClick={() => setCurrentPage('tracker')}
            >
              Log Weight <ChevronRight size={14} />
            </button>
          </div>
          {chartData.length >= 2 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3DFFA0" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3DFFA0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#4A5880', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fill: '#4A5880', fontSize: 11 }} axisLine={false} tickLine={false} width={35} />
                <Tooltip
                  contentStyle={{ background: '#0C1220', border: '1px solid #1A2540', borderRadius: 10, color: '#E8F0FF', fontSize: 13 }}
                  formatter={v => [`${v} kg`, 'Weight']}
                />
                <Area type="monotone" dataKey="weight" stroke="#3DFFA0" strokeWidth={2.5} fill="url(#wGrad)" dot={{ fill: '#3DFFA0', r: 3, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <p style={{ color: '#4A5880', fontSize: 14 }}>Log your weight to see trends</p>
              <button className="btn-primary" style={{ padding: '10px 20px', fontSize: 13 }} onClick={() => setCurrentPage('tracker')}>
                Log Weight
              </button>
            </div>
          )}
        </div>

        {/* Today's tip */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 24, flex: 1, background: 'linear-gradient(135deg, rgba(255,107,43,0.08), rgba(255,59,92,0.04))', borderColor: 'rgba(255,107,43,0.2)' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Flame size={18} color="#FF6B2B" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <h4 style={{ fontFamily: 'Bebas Neue', fontSize: 16, color: '#FF6B2B', letterSpacing: 1, marginBottom: 8 }}>TODAY'S TIP</h4>
                <p style={{ fontSize: 14, color: '#E8F0FF', lineHeight: 1.6 }}>{tip}</p>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="card" style={{ padding: 20 }}>
            <h4 style={{ fontFamily: 'Bebas Neue', fontSize: 16, color: '#4A5880', letterSpacing: 1, marginBottom: 12 }}>QUICK ACCESS</h4>
            {[
              { label: 'Generate Meal Plan', page: 'meals', color: '#FF6B2B' },
              { label: 'AI Coach Chat', page: 'coach', color: '#00D9FF' },
              { label: 'Emergency Calories', page: 'emergency', color: '#3DFFA0' },
            ].map(a => (
              <button key={a.page}
                onClick={() => setCurrentPage(a.page)}
                style={{
                  width: '100%', padding: '10px 14px', marginBottom: 8,
                  background: 'none', border: `1px solid ${a.color}22`,
                  borderRadius: 10, cursor: 'pointer',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  color: a.color, fontSize: 13, fontWeight: 600,
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = `${a.color}11`}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                {a.label} <ChevronRight size={14} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, unit, color, sub, icon }) {
  return (
    <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#4A5880', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
        {icon}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span className="stat-num" style={{ fontSize: 36, color }}>{value}</span>
        <span style={{ fontSize: 13, color: '#4A5880', fontWeight: 500 }}>{unit}</span>
      </div>
      <span style={{ fontSize: 12, color: '#4A5880' }}>{sub}</span>
    </div>
  )
}
