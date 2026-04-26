import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const DEMO_ACCOUNTS = [
  { email: 'admin@constructai.com', password: 'admin123', role: 'Admin', color: '#f97316' },
  { email: 'client@constructai.com', password: 'demo123', role: 'Client', color: '#3b82f6' },
  { email: 'architect@constructai.com', password: 'demo123', role: 'Architect', color: '#8b5cf6' },
  { email: 'engineer@constructai.com', password: 'demo123', role: 'Engineer', color: '#f59e0b' },
  { email: 'contractor@constructai.com', password: 'demo123', role: 'Contractor', color: '#10b981' },
  { email: 'pm@constructai.com', password: 'demo123', role: 'Project Manager', color: '#ef4444' },
]

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showDemo, setShowDemo] = useState(false)
  const [accessKey, setAccessKey] = useState('')
const [keyError, setKeyError] = useState('')
const [keyUnlocked, setKeyUnlocked] = useState(false)
const [showKeyInput, setShowKeyInput] = useState(false)

const DEMO_ACCESS_KEY = 'iitg2026'
  const navigate = useNavigate()

  const handleLogin = async () => {
  if (!email || !password) { setError('Please enter email and password.'); return }
  setLoading(true)
  setError('')
  try {
    const res = await fetch('http://localhost:8000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()

    if (!data.success) {
      setError(data.message || 'Invalid email or password.')
      setLoading(false)
      return
    }

    localStorage.setItem('token', data.token)
    localStorage.setItem('role', data.user.role)
    localStorage.setItem('userName', data.user.name)
    localStorage.setItem('userEmail', data.user.email)
    localStorage.setItem('userId', String(data.user.id))

    if (data.user.role === 'admin') {
      navigate('/admin')
    } else {
      navigate('/dashboard')
    }
  } catch {
    setError('Cannot connect to server. Make sure backend is running on port 8000.')
  }
  setLoading(false)
}

  const quickLogin = (account) => {
    setEmail(account.email)
    setPassword(account.password)
  }

  const handleDemoToggle = () => {
  if (keyUnlocked) {
    setShowDemo(!showDemo)
  } else {
    setShowKeyInput(!showKeyInput)
    setKeyError('')
    setAccessKey('')
  }
}

const handleKeySubmit = () => {
  if (accessKey === DEMO_ACCESS_KEY) {
    setKeyUnlocked(true)
    setShowKeyInput(false)
    setShowDemo(true)
    setKeyError('')
  } else {
    setKeyError('❌ Invalid access key. Try again.')
  }
}

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* Logo */}
        <div style={s.logoArea}>
          <div style={s.logoIcon}>🏛️</div>
          <h1 style={s.title}>ConstructAI</h1>
          <p style={s.subtitle}>LLM-Powered Construction Management Platform</p>
          <p style={s.iit}>IIT Guwahati · CE499 BTP · 2026</p>
        </div>

        {/* Login Form */}
        <div style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              style={s.input}
              onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={s.input}
              onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>

          {error && (
            <div style={s.error}>⚠️ {error}</div>
          )}

          <button onClick={handleLogin} disabled={loading} style={s.loginBtn}>
            {loading ? '⏳ Logging in...' : 'Login →'}
          </button>
        </div>

        {/* Demo Accounts */}
        {/* Demo Accounts Toggle */}
        <button onClick={handleDemoToggle} style={s.demoToggle}>
          {showDemo ? '▲ Hide' : '▼'} 🔑 Demo Accounts
        </button>

        {/* Key Input */}
        {showKeyInput && !keyUnlocked && (
          <div style={s.keyBox}>
            <p style={s.demoTitle}>🔐 Enter access key to view demo accounts:</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="password"
                value={accessKey}
                onChange={e => setAccessKey(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleKeySubmit()}
                placeholder="Enter access key..."
                style={{ ...s.input, flex: 1, padding: '8px 12px', fontSize: 13 }} />
              <button onClick={handleKeySubmit}
                style={{ padding: '8px 16px', background: '#3b82f6', border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
                Unlock
              </button>
            </div>
            {keyError && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 6 }}>{keyError}</p>}
          </div>
        )}

        {/* Demo Accounts List */}
        {showDemo && keyUnlocked && (
          <div style={s.demoBox}>
            <p style={s.demoTitle}>🔑 Click to auto-fill credentials:</p>
            {DEMO_ACCOUNTS.map((acc, i) => (
              <button key={i} onClick={() => quickLogin(acc)}
                style={{ ...s.demoBtn, borderColor: acc.color + '44' }}>
                <div style={{ ...s.demoRole, background: acc.color + '22', color: acc.color }}>
                  {acc.role}
                </div>
                <div style={s.demoInfo}>
                  <span style={s.demoEmail}>{acc.email}</span>
                  <span style={s.demoPass}>{acc.password}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', padding: 20 },
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: 24, padding: '40px 36px', width: '100%', maxWidth: 460, boxShadow: '0 25px 50px rgba(0,0,0,0.5)' },
  logoArea: { textAlign: 'center', marginBottom: 32 },
  logoIcon: { fontSize: 52, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: 700, color: '#f1f5f9', marginBottom: 6 },
  subtitle: { fontSize: 13, color: '#64748b', marginBottom: 4 },
  iit: { fontSize: 11, color: '#475569' },
  form: { marginBottom: 16 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6, fontWeight: 500 },
  input: { width: '100%', padding: '12px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 10, color: '#f1f5f9', fontSize: 14, outline: 'none', boxSizing: 'border-box' },
  error: { background: '#ef444422', border: '1px solid #ef444444', borderRadius: 8, padding: '10px 14px', color: '#ef4444', fontSize: 13, marginBottom: 16 },
  loginBtn: { width: '100%', padding: 14, background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', border: 'none', borderRadius: 12, color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', marginBottom: 8 },
  demoToggle: { width: '100%', padding: 8, background: 'transparent', border: '1px dashed #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 12, marginBottom: 8 },
  demoBox: { background: '#0f172a', borderRadius: 12, padding: 16, border: '1px solid #334155' },
  demoTitle: { fontSize: 12, color: '#64748b', marginBottom: 10 },
  demoBtn: { width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'transparent', border: '1px solid', borderRadius: 10, cursor: 'pointer', marginBottom: 6 },
  demoRole: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' },
  demoInfo: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 },
  demoEmail: { color: '#94a3b8', fontSize: 12 },
  demoPass: { color: '#475569', fontSize: 11 },
  keyBox: { background: '#0f172a', borderRadius: 12, padding: 16, border: '1px solid #334155', marginBottom: 8 },
}