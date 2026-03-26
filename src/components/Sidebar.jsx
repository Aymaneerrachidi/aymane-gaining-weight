import { useState } from 'react'
import { useApp } from '../context/AppContext'
import {
  LayoutDashboard, Utensils, ShoppingBasket, Camera,
  Dumbbell, MessageCircle, TrendingUp, ShoppingCart,
  Zap, Settings, ChevronRight, Flame, MoreHorizontal, X,
} from 'lucide-react'

const NAV = [
  { id: 'dashboard', label: 'Dashboard',     icon: LayoutDashboard },
  { id: 'meals',     label: 'Meal Planner',  icon: Utensils },
  { id: 'pantry',    label: 'Pantry Mode',   icon: ShoppingBasket },
  { id: 'image',     label: 'Photo Cals',    icon: Camera },
  { id: 'workout',   label: 'Workout',       icon: Dumbbell },
  { id: 'coach',     label: 'AI Coach',      icon: MessageCircle },
  { id: 'tracker',   label: 'Weight',        icon: TrendingUp },
  { id: 'grocery',   label: 'Grocery',       icon: ShoppingCart },
  { id: 'emergency', label: 'Emergency',     icon: Zap },
]

const MORE_NAV = [
  { id: 'workout',   label: 'Workout',       icon: Dumbbell },
  { id: 'coach',     label: 'AI Coach',      icon: MessageCircle },
  { id: 'tracker',   label: 'Weight Tracker',icon: TrendingUp },
  { id: 'grocery',   label: 'Grocery List',  icon: ShoppingCart },
  { id: 'emergency', label: 'Emergency',     icon: Zap },
  { id: 'settings',  label: 'Settings',      icon: Settings },
]

const PRIMARY_NAV = NAV.slice(0, 4)

export default function Sidebar({ mobile = false }) {
  const { currentPage, setCurrentPage, profile, streak } = useApp()
  const [showMore, setShowMore] = useState(false)

  if (mobile) {
    const isMoreActive = MORE_NAV.some(n => n.id === currentPage)
    return (
      <>
        {showMore && (
          <>
            <div className="more-panel-overlay" onClick={() => setShowMore(false)} />
            <div className="more-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontFamily: 'Bebas Neue', fontSize: 16, color: '#4A5880', letterSpacing: 1 }}>MORE PAGES</span>
                <button onClick={() => setShowMore(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A5880', display: 'flex' }}>
                  <X size={18} />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                {MORE_NAV.map(({ id, label, icon: Icon }) => {
                  const active = currentPage === id
                  return (
                    <button key={id}
                      onClick={() => { setCurrentPage(id); setShowMore(false) }}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                        padding: '12px 8px', borderRadius: 12,
                        background: active ? 'rgba(255,107,43,0.12)' : 'rgba(16,24,40,0.8)',
                        border: `1px solid ${active ? 'rgba(255,107,43,0.3)' : '#1A2540'}`,
                        cursor: 'pointer', color: active ? '#FF6B2B' : '#4A5880',
                        transition: 'all 0.2s',
                      }}
                    >
                      <Icon size={20} />
                      <span style={{ fontSize: 10, fontFamily: 'Outfit', fontWeight: 500, textAlign: 'center', lineHeight: 1.3 }}>{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        )}

        <nav style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
          background: 'rgba(12, 18, 32, 0.97)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid #1A2540',
          display: 'flex',
          padding: '8px 0 env(safe-area-inset-bottom)',
        }}>
          {PRIMARY_NAV.map(({ id, label, icon: Icon }) => {
            const active = currentPage === id
            return (
              <button key={id}
                onClick={() => setCurrentPage(id)}
                style={{
                  flex: 1, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: 3, padding: '6px 4px',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: active ? '#FF6B2B' : '#4A5880', transition: 'color 0.2s',
                }}
              >
                <Icon size={20} />
                <span style={{ fontSize: 10, fontFamily: 'Outfit', fontWeight: 500 }}>{label.split(' ')[0]}</span>
              </button>
            )
          })}
          <button
            onClick={() => setShowMore(s => !s)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 3, padding: '6px 4px',
              background: 'none', border: 'none', cursor: 'pointer',
              color: (showMore || isMoreActive) ? '#FF6B2B' : '#4A5880',
              transition: 'color 0.2s',
            }}
          >
            <MoreHorizontal size={20} />
            <span style={{ fontSize: 10, fontFamily: 'Outfit', fontWeight: 500 }}>More</span>
          </button>
        </nav>
      </>
    )
  }

  return (
    <aside style={{
      width: 240, flexShrink: 0,
      background: '#0C1220',
      borderRight: '1px solid #1A2540',
      display: 'flex', flexDirection: 'column',
      height: '100vh', position: 'sticky', top: 0,
      padding: '20px 12px',
      overflowY: 'auto',
    }}>
      <div style={{ padding: '4px 14px 20px', borderBottom: '1px solid #1A2540', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: '#FF6B2B', letterSpacing: 2 }}>MASSA</span>
          <span style={{ fontFamily: 'Outfit', fontSize: 11, color: '#4A5880', fontWeight: 500, letterSpacing: 3, textTransform: 'uppercase' }}>AI</span>
        </div>
        <div style={{ fontSize: 12, color: '#4A5880', fontWeight: 400, marginTop: 2 }}>Weight Gain Coach</div>
      </div>

      {streak > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(255,107,43,0.08)', border: '1px solid rgba(255,107,43,0.2)',
          borderRadius: 10, padding: '8px 14px', marginBottom: 16,
        }}>
          <Flame size={16} color="#FF6B2B" />
          <div>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#FF6B2B', lineHeight: 1 }}>{streak}</div>
            <div style={{ fontSize: 11, color: '#4A5880' }}>day streak</div>
          </div>
        </div>
      )}

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(({ id, label, icon: Icon }) => (
          <button key={id}
            className={`nav-item${currentPage === id ? ' active' : ''}`}
            onClick={() => setCurrentPage(id)}
            style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
          >
            <Icon size={18} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1 }}>{label}</span>
            {currentPage === id && <ChevronRight size={14} style={{ opacity: 0.5 }} />}
          </button>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid #1A2540', cursor: 'pointer' }}
        onClick={() => setCurrentPage('settings')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, transition: 'background 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,107,43,0.06)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #FF6B2B, #FF3B5C)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Bebas Neue', fontSize: 18, color: '#fff',
          }}>
            {profile.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#E8F0FF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile.name || 'Your Profile'}
            </div>
            <div style={{ fontSize: 11, color: '#4A5880' }}>{profile.weight} kg → goal</div>
          </div>
          <Settings size={14} color="#4A5880" />
        </div>
      </div>
    </aside>
  )
}
