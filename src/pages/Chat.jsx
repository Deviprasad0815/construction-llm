import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const roleConfig = {
  client: { label: 'Client', icon: '🏢', color: '#3b82f6',
    suggestions: ['Summarise the feasibility report', 'What approvals are pending?', 'What is the current project budget?'] },
  architect: { label: 'Architect', icon: '📐', color: '#8b5cf6',
    suggestions: ['List all design revisions so far', 'What did the engineer flag?', 'Summarise BIM clash report'] },
  engineer: { label: 'Engineer', icon: '⚙️', color: '#f59e0b',
    suggestions: ['Check structural compliance status', 'Summarise foundation design requirements', 'What are pending structural checks?'] },
  contractor: { label: 'Contractor', icon: '🏗️', color: '#10b981',
    suggestions: ['What is the current schedule delay?', 'List pending work orders', 'Summarise cost variance report'] },
  project_manager: { label: 'Project Manager', icon: '📋', color: '#ef4444',
    suggestions: ['Give full project status summary', 'What decisions are pending?', 'Summarise change request CR-014'] },
}

export default function Chat() {
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || 'client'
  const config = roleConfig[role] || roleConfig.client
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hello ${config.icon} **${config.label}**! I'm your AI construction assistant powered by Claude.\n\nI can help you with project documents, approvals, coordination, and planning phase queries. What would you like to know?`
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
  const loadHistory = async () => {
    try {
      const res = await fetch(`http://localhost:8000/chat/history/${role}`)
      const data = await res.json()
      if (data.length > 0) {
        const loaded = data.map(m => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          text: m.message
        }))
        setMessages(prev => [prev[0], ...loaded])
      }
    } catch {}
  }
  loadHistory()
}, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const systemPrompt = `You are an AI assistant for a construction project management platform called ConstructAI, built for IIT Guwahati's CE499 BTP project.

The current user is a ${config.label} in a construction project during the Planning Phase.

Your role:
- Help coordinate information between stakeholders: Client, Architect, Engineer, Contractor, and Project Manager
- Answer questions about project planning, feasibility, design, scheduling, and approvals
- Simulate reading project documents and providing intelligent summaries
- Route action items to the correct stakeholder when needed
- Be concise, professional, and construction-domain aware

Current phase: Planning Phase (feasibility analysis, requirement gathering, initial project setup).
Always respond as if you have access to the project's documents, schedules, and coordination history.`

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', text: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
  const response = await fetch('http://localhost:8000/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      role: role,
      system: systemPrompt,
      messages: [
        ...messages.slice(1).map(m => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.text
        })),
        { role: 'user', content: input }
      ]
    })
  })
  const data = await response.json()
  setMessages(prev => [...prev, { role: 'assistant', text: data.reply || 'No response.' }])
} catch (err) {
  setMessages(prev => [...prev, { role: 'assistant', text: '⚠️ Cannot connect to backend. Make sure it is running on port 8000.' }])
}
    setLoading(false)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  return (
    <div style={s.page}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.sidebarTop}>
          <div style={s.logo}>🏛️</div>
          <div style={s.logoText}>ConstructAI</div>
        </div>
        <nav style={s.nav}>
          {[
            { label: 'Overview', icon: '📊', path: '/dashboard' },
            { label: 'AI Assistant', icon: '💬', path: '/chat' },
            { label: 'Documents', icon: '📁', path: '/dashboard' },
            { label: 'Workflow', icon: '🔄', path: '/dashboard' },
            { label: 'Inspections', icon: '✅', path: '/checklist' },
          ].map(item => (
            <button key={item.label} onClick={() => navigate(item.path)}
              style={{ ...s.navBtn, background: item.label === 'AI Assistant' ? config.color + '22' : 'transparent', borderLeft: item.label === 'AI Assistant' ? `3px solid ${config.color}` : '3px solid transparent', color: item.label === 'AI Assistant' ? config.color : '#64748b' }}>
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div style={s.sidebarBottom}>
          <div style={{ ...s.roleTag, background: config.color + '22', color: config.color }}>
            {config.icon} {config.label}
          </div>
          <button onClick={() => { localStorage.clear(); navigate('/') }} style={s.logoutBtn}>← Logout</button>
        </div>
      </div>

      {/* Chat Area */}
      <div style={s.chatArea}>
        {/* Header */}
        <div style={s.header}>
        <div>
            <h2 style={s.headerTitle}>🤖 AI Assistant</h2>
            <p style={s.headerSub}>Powered by Claude · Planning Phase · CE499 BTP</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button onClick={async () => {
            await fetch(`http://localhost:8000/chat/clear/${role}`, { method: 'DELETE' })
            setMessages(prev => [prev[0]])
            }} style={{ padding: '6px 14px', background: 'transparent', border: '1px solid #334155', borderRadius: 20, color: '#64748b', cursor: 'pointer', fontSize: 12 }}>
            🗑️ Clear History
            </button>
            <div style={{ ...s.badge, background: '#10b98122', color: '#10b981' }}>● Live</div>
            </div>
        </div>

        {/* Quick Suggestions */}
        <div style={s.suggestions}>
          {config.suggestions.map((s_text, i) => (
            <button key={i} onClick={() => setInput(s_text)} style={{ ...s.chip, borderColor: config.color + '44', color: config.color }}>
              {s_text}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div style={s.messages}>
          {messages.map((msg, i) => (
            <div key={i} style={{ ...s.msgRow, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              {msg.role === 'assistant' && <div style={s.avatar}>🤖</div>}
              <div style={{
                ...s.bubble,
                background: msg.role === 'user' ? config.color : '#1e293b',
                border: msg.role === 'user' ? 'none' : '1px solid #334155',
                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                maxWidth: msg.role === 'user' ? '60%' : '75%',
              }}>
                {msg.text.split('\n').map((line, j) => (
                  <p key={j} style={{ margin: '2px 0', fontSize: 14, lineHeight: 1.6, color: msg.role === 'user' ? '#fff' : '#cbd5e1' }}>
                    {line.replace(/\*\*(.*?)\*\*/g, '$1')}
                  </p>
                ))}
              </div>
              {msg.role === 'user' && <div style={{ ...s.avatar, background: config.color }}>{config.icon}</div>}
            </div>
          ))}
          {loading && (
            <div style={{ ...s.msgRow, justifyContent: 'flex-start' }}>
              <div style={s.avatar}>🤖</div>
              <div style={{ ...s.bubble, background: '#1e293b', border: '1px solid #334155' }}>
                <p style={{ color: '#64748b', fontSize: 14 }}>Thinking...</p>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={s.inputRow}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={`Ask as ${config.label}... (Enter to send)`}
            style={s.textarea}
            rows={2}
          />
          <button onClick={sendMessage} disabled={loading || !input.trim()}
            style={{ ...s.sendBtn, background: input.trim() ? config.color : '#334155' }}>
            ➤
          </button>
        </div>
      </div>
    </div>
  )
}

const s = {
  page: { display: 'flex', height: '100vh', background: '#0f172a', overflow: 'hidden' },
  sidebar: { width: 220, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0 },
  sidebarTop: { padding: '0 20px 24px', borderBottom: '1px solid #334155', textAlign: 'center' },
  logo: { fontSize: 36 }, logoText: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginTop: 4 },
  nav: { flex: 1, padding: '16px 0' },
  navBtn: { width: '100%', padding: '12px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, display: 'flex', gap: 10, alignItems: 'center', transition: 'all 0.2s' },
  sidebarBottom: { padding: '16px 20px', borderTop: '1px solid #334155' },
  roleTag: { padding: '8px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600, textAlign: 'center', marginBottom: 12 },
  logoutBtn: { width: '100%', padding: 8, background: 'transparent', border: '1px solid #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 13 },
  chatArea: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  header: { padding: '20px 28px', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a' },
  headerTitle: { fontSize: 20, fontWeight: 700, color: '#f1f5f9' },
  headerSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  badge: { padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  suggestions: { display: 'flex', gap: 8, padding: '12px 28px', flexWrap: 'wrap', background: '#0f172a', borderBottom: '1px solid #1e293b' },
  chip: { padding: '6px 14px', borderRadius: 20, border: '1px solid', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' },
  messages: { flex: 1, overflowY: 'auto', padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16 },
  msgRow: { display: 'flex', gap: 10, alignItems: 'flex-end' },
  avatar: { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, background: '#1e293b', flexShrink: 0 },
  bubble: { padding: '12px 16px', borderRadius: 18 },
  inputRow: { display: 'flex', gap: 12, padding: '16px 28px', borderTop: '1px solid #1e293b', background: '#0f172a', alignItems: 'flex-end' },
  textarea: { flex: 1, background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: '12px 16px', color: '#f1f5f9', fontSize: 14, resize: 'none', outline: 'none', fontFamily: 'inherit' },
  sendBtn: { padding: '12px 18px', border: 'none', borderRadius: 12, color: '#fff', fontSize: 18, cursor: 'pointer', transition: 'all 0.2s' }
}