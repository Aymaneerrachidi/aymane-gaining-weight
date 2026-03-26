export default function CalorieRing({ consumed, target, size = 180 }) {
  const radius = (size - 24) / 2
  const circ = 2 * Math.PI * radius
  const pct = Math.min(consumed / target, 1)
  const offset = circ * (1 - pct)
  const color = pct >= 1 ? '#3DFFA0' : pct >= 0.7 ? '#FF6B2B' : '#00D9FF'

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="#1A2540" strokeWidth={12}
        />
        {/* Glow blur duplicate */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={8}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ filter: `blur(6px) drop-shadow(0 0 8px ${color})`, opacity: 0.5, transition: 'stroke-dashoffset 1s ease' }}
        />
        {/* Main arc */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.4s ease' }}
        />
      </svg>
      {/* Center text */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 2,
      }}>
        <span style={{ fontFamily: 'Bebas Neue', fontSize: size * 0.22, color, lineHeight: 1 }}>
          {consumed.toLocaleString()}
        </span>
        <span style={{ fontFamily: 'Outfit', fontSize: size * 0.075, color: '#4A5880', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          / {target.toLocaleString()} kcal
        </span>
        <div style={{
          marginTop: 4,
          background: pct >= 1 ? 'rgba(61,255,160,0.12)' : 'rgba(0,217,255,0.1)',
          border: `1px solid ${pct >= 1 ? 'rgba(61,255,160,0.3)' : 'rgba(0,217,255,0.25)'}`,
          borderRadius: 999, padding: '2px 10px',
          fontSize: size * 0.065, fontWeight: 600,
          color: pct >= 1 ? '#3DFFA0' : '#00D9FF',
        }}>
          {Math.round(pct * 100)}%
        </div>
      </div>
    </div>
  )
}
