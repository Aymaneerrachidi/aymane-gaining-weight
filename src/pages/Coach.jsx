import { useState, useRef, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { chatWithCoach } from '../services/openai'
import { MessageCircle, Send, Trash2, Zap } from 'lucide-react'
import { useIsMobile } from '../hooks/useIsMobile'

const QUICK_PROMPTS = [
  "I'm not hungry today",
  "I missed lunch and dinner",
  "I feel weak at the gym",
  "What should I eat right now?",
  "I can't gain weight, what am I doing wrong?",
  "Give me a 500 kcal snack idea",
  "Should I eat before bed?",
  "I only have 20 MAD today",
]

export default function Coach() {
  const { profile } = useApp()
  const isMobile = useIsMobile()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Salam ${profile.name || 'bro'} 👊 I'm MASSA, your weight gain coach.\n\nYou're ${profile.weight}kg at ${profile.height}cm — let's change that. Hit me with your questions, struggles, or just tell me what you ate today. No BS, just results.`,
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef()
  const textareaRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text) => {
    const content = text || input.trim()
    if (!content) return
    if (!profile.openaiKey) { setError('Add your OpenAI API key in Settings first.'); return }

    setInput('')
    setError('')
    const userMsg = { role: 'user', content }
    setMessages(m => [...m, userMsg])
    setLoading(true)

    try {
      const apiMessages = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }))
      const reply = await chatWithCoach(profile.openaiKey, apiMessages, profile)
      setMessages(m => [...m, { role: 'assistant', content: reply }])
    } catch (e) {
      setError(e.message || 'Failed to get response.')
      setMessages(m => m.slice(0, -1))
    } finally { setLoading(false) }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="page-enter" style={{ height: isMobile ? 'calc(100vh - 80px)' : '100vh', display: 'flex', flexDirection: 'column', padding: isMobile ? '16px 16px 0' : '28px 32px 0', maxWidth: 860, margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,107,43,0.1)', border: '1px solid rgba(255,107,43,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <MessageCircle size={22} color="#FF6B2B" />
          </div>
          <div>
            <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: '#E8F0FF', letterSpacing: 1 }}>AI COACH</h1>
            <p style={{ color: '#4A5880', fontSize: 14 }}>Direct. Practical. No fluff.</p>
          </div>
        </div>
        <button
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'none', border: '1px solid #1A2540', color: '#4A5880', fontSize: 13, cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#FF3B5C'; e.currentTarget.style.color = '#FF3B5C' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#1A2540'; e.currentTarget.style.color = '#4A5880' }}
          onClick={() => setMessages([{ role: 'assistant', content: `Salam ${profile.name || 'bro'} 👊 Fresh start. What do you need?` }])}>
          <Trash2 size={14} /> Clear
        </button>
      </div>

      {/* Quick prompts */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 12, flexShrink: 0, scrollbarWidth: 'none' }}>
        {QUICK_PROMPTS.map(p => (
          <button key={p}
            style={{
              padding: '7px 14px', borderRadius: 999, whiteSpace: 'nowrap',
              background: 'rgba(16,24,40,0.8)', border: '1px solid #1A2540',
              color: '#4A5880', fontSize: 12, cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#FF6B2B'; e.currentTarget.style.color = '#FF6B2B'; e.currentTarget.style.background = 'rgba(255,107,43,0.06)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#1A2540'; e.currentTarget.style.color = '#4A5880'; e.currentTarget.style.background = 'rgba(16,24,40,0.8)' }}
            onClick={() => send(p)}>
            <Zap size={11} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />{p}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 20 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'assistant' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg, #FF6B2B, #FF3B5C)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Zap size={13} color="#fff" />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#FF6B2B', letterSpacing: '0.04em' }}>MASSA</span>
              </div>
            )}
            <div className={msg.role === 'user' ? 'chat-user' : 'chat-ai'}
              style={{
                maxWidth: '80%', padding: '12px 16px', borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                fontSize: 14, lineHeight: 1.7, color: '#E8F0FF', whiteSpace: 'pre-wrap',
              }}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg, #FF6B2B, #FF3B5C)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={13} color="#fff" />
            </div>
            <div className="chat-ai" style={{ padding: '12px 16px', borderRadius: '16px 16px 16px 4px', display: 'flex', gap: 5, alignItems: 'center' }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF6B2B', animation: `pulse 1.2s ease ${i * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', fontSize: 13, color: '#FF3B5C' }}>{error}</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ flexShrink: 0, padding: isMobile ? '12px 0 16px' : '16px 0 24px', borderTop: '1px solid #1A2540' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <textarea
            ref={textareaRef}
            className="input-field"
            style={{ flex: 1, padding: '12px 14px', fontSize: 14, resize: 'none', minHeight: 48, maxHeight: 140, lineHeight: 1.5 }}
            placeholder="Ask your coach anything..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button
            className="btn-primary"
            style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, flexShrink: 0 }}
            onClick={() => send()}
            disabled={loading || !input.trim()}
          >
            <Send size={16} />
          </button>
        </div>
        <p style={{ fontSize: 11, color: '#1A2540', marginTop: 8, textAlign: 'center' }}>Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
