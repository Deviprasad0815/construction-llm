import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Documents() {
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || 'client'
  const [docs, setDocs] = useState([])
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [description, setDescription] = useState('')
  const [question, setQuestion] = useState('')
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [aiReply, setAiReply] = useState('')
  const [asking, setAsking] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState('')

  const roleColors = {
    client: '#3b82f6', architect: '#8b5cf6', engineer: '#f59e0b',
    contractor: '#10b981', project_manager: '#ef4444'
  }
  const color = roleColors[role] || '#3b82f6'

  useEffect(() => { fetchDocs() }, [])

  const fetchDocs = async () => {
    try {
      const res = await fetch('http://localhost:8000/documents')
      const data = await res.json()
      setDocs(data)
    } catch { setDocs([]) }
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    setUploading(true)
    setUploadSuccess('')
    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('uploaded_by', role)
    formData.append('description', description)
    try {
      await fetch('http://localhost:8000/documents/upload', { method: 'POST', body: formData })
      setUploadSuccess('✅ Document uploaded successfully!')
      setSelectedFile(null)
      setDescription('')
      fetchDocs()
    } catch { setUploadSuccess('❌ Upload failed.') }
    setUploading(false)
  }

  const handleAskDoc = async () => {
    if (!selectedDoc || !question.trim()) return
    setAsking(true)
    setAiReply('')
    const formData = new FormData()
    formData.append('document_id', selectedDoc.id)
    formData.append('question', question)
    formData.append('role', role)
    try {
      const res = await fetch('http://localhost:8000/documents/ask', { method: 'POST', body: formData })
      const data = await res.json()
      setAiReply(data.reply)
    } catch { setAiReply('Error connecting to backend.') }
    setAsking(false)
  }

  const roleIcons = { client: '🏢', architect: '📐', engineer: '⚙️', contractor: '🏗️', project_manager: '📋' }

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
            { label: 'Documents', icon: '📁', path: '/documents' },
            { label: 'Workflow', icon: '🔄', path: '/workflow' },
            { label: 'Inspections', icon: '✅', path: '/checklist' },
          ].map(item => (
            <button key={item.label} onClick={() => navigate(item.path)}
              style={{ ...s.navBtn, background: item.label === 'Documents' ? color + '22' : 'transparent', borderLeft: item.label === 'Documents' ? `3px solid ${color}` : '3px solid transparent', color: item.label === 'Documents' ? color : '#64748b' }}>
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div style={s.sidebarBottom}>
          <div style={{ ...s.roleTag, background: color + '22', color }}>
            {roleIcons[role]} {role.replace('_', ' ').toUpperCase()}
          </div>
          <button onClick={() => { localStorage.clear(); navigate('/') }} style={s.logoutBtn}>← Logout</button>
        </div>
      </div>

      {/* Main */}
      <div style={s.main}>
        <div style={s.header}>
          <div>
            <h1 style={s.headerTitle}>📁 Documents</h1>
            <p style={s.headerSub}>Upload and query project documents · Planning Phase</p>
          </div>
          <div style={{ ...s.badge, background: '#10b98122', color: '#10b981' }}>
            {docs.length} Documents Stored
          </div>
        </div>

        <div style={s.grid}>
          {/* Upload Section */}
          <div style={s.card}>
            <h2 style={s.cardTitle}>⬆️ Upload Document</h2>
            <div style={s.uploadBox}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); setSelectedFile(e.dataTransfer.files[0]) }}>
              {selectedFile ? (
                <div>
                  <p style={{ color: color, fontWeight: 600 }}>📄 {selectedFile.name}</p>
                  <p style={{ color: '#64748b', fontSize: 12 }}>{(selectedFile.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <div>
                  <p style={{ fontSize: 32 }}>📂</p>
                  <p style={{ color: '#64748b', fontSize: 14 }}>Drag & drop or click to select</p>
                  <p style={{ color: '#475569', fontSize: 12 }}>PDF, DOCX, TXT supported</p>
                </div>
              )}
              <input type="file" onChange={e => setSelectedFile(e.target.files[0])}
                style={s.fileInput} accept=".pdf,.docx,.txt" />
            </div>
            <textarea value={description} onChange={e => setDescription(e.target.value)}
              placeholder="Brief description (optional)..." style={s.textarea} rows={2} />
            {uploadSuccess && <p style={{ fontSize: 13, marginBottom: 8, color: uploadSuccess.includes('✅') ? '#10b981' : '#ef4444' }}>{uploadSuccess}</p>}
            <button onClick={handleUpload} disabled={!selectedFile || uploading}
              style={{ ...s.btn, background: selectedFile ? color : '#334155' }}>
              {uploading ? 'Uploading...' : '⬆️ Upload Document'}
            </button>
          </div>

          {/* Document List */}
          <div style={s.card}>
            <h2 style={s.cardTitle}>📋 Project Documents ({docs.length})</h2>
            {docs.length === 0 ? (
              <div style={s.empty}>No documents uploaded yet. Upload your first document!</div>
            ) : (
              <div style={s.docList}>
                {docs.map(doc => (
  <div key={doc.id}
    onClick={() => setSelectedDoc(selectedDoc?.id === doc.id ? null : doc)}
    style={{ ...s.docItem, borderColor: selectedDoc?.id === doc.id ? color : '#334155', background: selectedDoc?.id === doc.id ? color + '11' : '#0f172a' }}>
    <div style={s.docIcon}>📄</div>
    <div style={s.docInfo}>
      <p style={{ color: '#f1f5f9', fontSize: 14, fontWeight: 600 }}>{doc.filename}</p>
      <p style={{ color: '#64748b', fontSize: 12 }}>{doc.description || 'No description'}</p>
      <p style={{ color: '#475569', fontSize: 11 }}>
        Uploaded by {doc.uploaded_by} · {new Date(doc.time).toLocaleDateString()}
      </p>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
      {selectedDoc?.id === doc.id && <span style={{ color: color }}>✓</span>}
      <button
        onClick={e => {
          e.stopPropagation()
          window.open(`http://localhost:8000/documents/download/${doc.id}`, '_blank')
        }}
        style={{ padding: '4px 10px', background: '#1e293b', border: '1px solid #334155', borderRadius: 6, color: '#64748b', cursor: 'pointer', fontSize: 11 }}>
        ⬇️ Download
      </button>
    </div>
  </div>
))}
              </div>
            )}
          </div>
        </div>

        {/* Ask AI About Document */}
        <div style={{ ...s.card, marginTop: 20 }}>
          <h2 style={s.cardTitle}>🤖 Ask AI About a Document</h2>
          {!selectedDoc ? (
            <p style={{ color: '#64748b', fontSize: 14 }}>👆 Select a document above to ask questions about it.</p>
          ) : (
            <div>
              <p style={{ color: color, fontSize: 14, marginBottom: 12 }}>
                Selected: <strong>{selectedDoc.filename}</strong>
              </p>
              <div style={s.askRow}>
                <input value={question} onChange={e => setQuestion(e.target.value)}
                  placeholder="Ask anything about this document..."
                  style={{ ...s.input, flex: 1 }}
                  onKeyDown={e => e.key === 'Enter' && handleAskDoc()} />
                <button onClick={handleAskDoc} disabled={asking || !question.trim()}
                  style={{ ...s.btn, background: color, width: 'auto', padding: '12px 20px' }}>
                  {asking ? '...' : 'Ask →'}
                </button>
              </div>
              {aiReply && (
                <div style={s.aiReply}>
                  <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 8 }}>🤖 AI Response:</p>
                  {aiReply.split('\n').map((line, i) => (
                    <p key={i} style={{ color: '#cbd5e1', fontSize: 14, lineHeight: 1.6, margin: '2px 0' }}>{line}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: '#0f172a' },
  sidebar: { width: 220, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0 },
  sidebarTop: { padding: '0 20px 24px', borderBottom: '1px solid #334155', textAlign: 'center' },
  logo: { fontSize: 36 }, logoText: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginTop: 4 },
  nav: { flex: 1, padding: '16px 0' },
  navBtn: { width: '100%', padding: '12px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, display: 'flex', gap: 10, alignItems: 'center' },
  sidebarBottom: { padding: '16px 20px', borderTop: '1px solid #334155' },
  roleTag: { padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, textAlign: 'center', marginBottom: 12 },
  logoutBtn: { width: '100%', padding: 8, background: 'transparent', border: '1px solid #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 13 },
  main: { flex: 1, padding: 32, overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  headerTitle: { fontSize: 24, fontWeight: 700, color: '#f1f5f9' },
  headerSub: { fontSize: 13, color: '#64748b', marginTop: 4 },
  badge: { padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 24 },
  cardTitle: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 },
  uploadBox: { border: '2px dashed #334155', borderRadius: 12, padding: 24, textAlign: 'center', marginBottom: 12, cursor: 'pointer', position: 'relative', minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  fileInput: { position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' },
  textarea: { width: '100%', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: '10px 12px', color: '#f1f5f9', fontSize: 13, resize: 'none', marginBottom: 12, boxSizing: 'border-box', fontFamily: 'inherit' },
  btn: { width: '100%', padding: 12, border: 'none', borderRadius: 10, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  docList: { display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto' },
  docItem: { display: 'flex', gap: 12, alignItems: 'center', padding: 12, border: '1px solid', borderRadius: 10, cursor: 'pointer', transition: 'all 0.2s' },
  docIcon: { fontSize: 24, flexShrink: 0 },
  docInfo: { flex: 1 },
  empty: { color: '#475569', fontSize: 14, textAlign: 'center', padding: 24 },
  askRow: { display: 'flex', gap: 12, marginBottom: 16 },
  input: { background: '#0f172a', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, outline: 'none' },
  aiReply: { background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: 16 },
}