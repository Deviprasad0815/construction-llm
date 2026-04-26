import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const STAGES = ['architect', 'engineer', 'contractor', 'project_manager']
const STAGE_LABELS = {
  architect: '📐 Architect', engineer: '⚙️ Engineer',
  contractor: '🏗️ Contractor', project_manager: '📋 Project Manager',
  completed: '✅ Completed', rejected: '❌ Rejected'
}
const REQUEST_TYPES = ['Design Change', 'Material Change', 'Budget Revision', 'Schedule Change', 'Scope Change', 'Safety Issue']
const roleColors = {
  client: '#3b82f6', architect: '#8b5cf6', engineer: '#f59e0b',
  contractor: '#10b981', project_manager: '#ef4444'
}
const roleIcons = { client: '🏢', architect: '📐', engineer: '⚙️', contractor: '🏗️', project_manager: '📋' }

export default function Workflow() {
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || 'client'
  const color = roleColors[role] || '#3b82f6'
  const [requests, setRequests] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [requestType, setRequestType] = useState('Design Change')
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState('')
  const [comment, setComment] = useState({})
  const [activeRequest, setActiveRequest] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [attachments, setAttachments] = useState({})

  useEffect(() => { fetchRequests() }, [])

  const fetchRequests = async () => {
    try {
      const res = await fetch('http://localhost:8000/workflow')
      const data = await res.json()
      setRequests(data)
    } catch { setRequests([]) }
  }

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) return
    setSubmitting(true)
    setSubmitSuccess('')
    try {
      const res = await fetch('http://localhost:8000/workflow/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, submitted_by: role, request_type: requestType })
      })
      const data = await res.json()
      setSubmitSuccess(`✅ Submitted! AI Summary: ${data.ai_summary}`)
      setTitle('')
      setDescription('')
      fetchRequests()
    } catch { setSubmitSuccess('❌ Submission failed.') }
    setSubmitting(false)
  }

//   const handleAction = async (id, action) => {
//     setActionLoading(true)
//     const formData = new FormData()
//     formData.append('role', role === 'project_manager' ? 'project_manager' : role)
//     formData.append('comment', comment[id] || '')
//     try {
//       await fetch(`http://localhost:8000/workflow/${id}/${action}`, { method: 'POST', body: formData })
//       fetchRequests()
//       setComment(prev => ({ ...prev, [id]: '' }))
//     } catch {}
//     setActionLoading(false)
//   }

  const handleAction = async (id, action) => {
  setActionLoading(true)
  const formData = new FormData()
  formData.append('role', role)
  formData.append('comment', comment[id] || '')
  if (attachments[id]) {
    formData.append('file', attachments[id])
  }
  try {
    await fetch(`http://localhost:8000/workflow/${id}/${action}`, { method: 'POST', body: formData })
    fetchRequests()
    setComment(prev => ({ ...prev, [id]: '' }))
    setAttachments(prev => ({ ...prev, [id]: null }))
  } catch {}
  setActionLoading(false)
}

  const myPendingRequests = requests.filter(r => r.current_stage === role || (role === 'project_manager' && r.current_stage === 'project_manager'))
  const allRequests = requests

  const getStageColor = (stage) => {
    if (stage === 'completed') return '#10b981'
    if (stage === 'rejected') return '#ef4444'
    return roleColors[stage] || '#64748b'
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
            { label: 'Documents', icon: '📁', path: '/documents' },
            { label: 'Workflow', icon: '🔄', path: '/workflow' },
            { label: 'Inspections', icon: '✅', path: '/checklist' },
          ].map(item => (
            <button key={item.label} onClick={() => navigate(item.path)}
              style={{ ...s.navBtn, background: item.label === 'Workflow' ? color + '22' : 'transparent', borderLeft: item.label === 'Workflow' ? `3px solid ${color}` : '3px solid transparent', color: item.label === 'Workflow' ? color : '#64748b' }}>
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
            <h1 style={s.headerTitle}>🔄 Approval Workflow</h1>
            <p style={s.headerSub}>Change request routing · Planning Phase · CE499 BTP</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ ...s.badge, background: '#f59e0b22', color: '#f59e0b' }}>
              ⏳ {requests.filter(r => r.status === 'in_progress').length} In Progress
            </div>
            <div style={{ ...s.badge, background: '#10b98122', color: '#10b981' }}>
              ✅ {requests.filter(r => r.status === 'approved').length} Approved
            </div>
          </div>
        </div>

        <div style={s.grid}>
          {/* Submit Request - Client only */}
          {role === 'client' && (
            <div style={s.card}>
              <h2 style={s.cardTitle}>📝 Submit Change Request</h2>
              <div style={s.field}>
                <label style={s.label}>Request Type</label>
                <select value={requestType} onChange={e => setRequestType(e.target.value)} style={s.input}>
                  {REQUEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Title</label>
                <input value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Switch facade from glass to stone cladding"
                  style={s.input} />
              </div>
              <div style={s.field}>
                <label style={s.label}>Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="Describe the change request in detail..."
                  style={{ ...s.input, height: 80, resize: 'none' }} />
              </div>
              {submitSuccess && (
                <div style={{ ...s.aiBox, marginBottom: 12 }}>
                  <p style={{ fontSize: 13, color: submitSuccess.includes('✅') ? '#10b981' : '#ef4444' }}>
                    {submitSuccess}
                  </p>
                </div>
              )}
              <button onClick={handleSubmit} disabled={submitting || !title || !description}
                style={{ ...s.btn, background: title && description ? color : '#334155' }}>
                {submitting ? '⏳ Submitting + AI Summarising...' : '🚀 Submit Request'}
              </button>
            </div>
          )}

          {/* My Pending Actions */}
          <div style={{ ...s.card, gridColumn: role === 'client' ? '1' : '1 / -1' }}>
            <h2 style={s.cardTitle}>
              ⚡ {role === 'client' ? 'My Submitted Requests' : 'Pending My Approval'}
              {myPendingRequests.length > 0 && (
                <span style={{ ...s.countBadge, background: color + '22', color }}> {myPendingRequests.length}</span>
              )}
            </h2>
            {myPendingRequests.length === 0 ? (
              <div style={s.empty}>
                {role === 'client' ? 'No requests submitted yet.' : '✅ No pending approvals for you right now.'}
              </div>
            ) : (
              myPendingRequests.map(req => (
                <div key={req.id} style={s.requestCard}>
                  <div style={s.requestHeader}>
                    <div>
                      <span style={{ ...s.typeBadge, background: color + '22', color }}>{req.request_type}</span>
                      <h3 style={s.requestTitle}>{req.title}</h3>
                      <p style={s.requestDesc}>{req.description}</p>
                    </div>
                    <div style={{ ...s.stageBadge, background: getStageColor(req.current_stage) + '22', color: getStageColor(req.current_stage) }}>
                      {STAGE_LABELS[req.current_stage] || req.current_stage}
                    </div>
                  </div>

                  {/* AI Summary */}
                  {req.ai_summary && (
                    <div style={s.aiBox}>
                      <p style={s.aiLabel}>🤖 AI Summary:</p>
                      <p style={s.aiText}>{req.ai_summary}</p>
                    </div>
                  )}

                  {/* Approve/Reject for non-client roles */}
                  {role !== 'client' && req.current_stage === role && (
                    <div style={s.actionArea}>
                    <textarea
                    value={comment[req.id] || ''}
                    onChange={e => setComment(prev => ({ ...prev, [req.id]: e.target.value }))}
                    placeholder="Add your review comment..."
                    style={{ ...s.input, height: 60, resize: 'none', marginBottom: 10 }}
                    />
                    {/* File attachment */}
                    <div style={s.attachBox}>
                    <label style={s.attachLabel}>
                        📎 Attach file (optional):
                        <input type="file" onChange={e => setAttachments(prev => ({ ...prev, [req.id]: e.target.files[0] }))}
                        style={{ marginLeft: 10, color: '#94a3b8', fontSize: 12 }} />
                    </label>
                    {attachments[req.id] && (
                        <p style={{ color: '#10b981', fontSize: 12, marginTop: 4 }}>
                        ✅ {attachments[req.id].name} ready to attach
                        </p>
                    )}
                    </div>
                    <div style={s.actionBtns}>
                    <button onClick={() => handleAction(req.id, 'approve')} disabled={actionLoading}
                        style={s.approveBtn}>
                        ✅ Approve & Forward
                    </button>
                    <button onClick={() => handleAction(req.id, 'reject')} disabled={actionLoading}
                        style={s.rejectBtn}>
                        ❌ Reject
                    </button>
                    </div>
                </div>
                )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* All Requests - Full Audit Trail */}
        <div style={{ ...s.card, marginTop: 20 }}>
          <h2 style={s.cardTitle}>📋 All Change Requests — Audit Trail ({allRequests.length})</h2>
          {allRequests.length === 0 ? (
            <div style={s.empty}>No change requests yet.</div>
          ) : (
            allRequests.map(req => (
              <div key={req.id} style={{ ...s.requestCard, cursor: 'pointer' }}
                onClick={() => setActiveRequest(activeRequest === req.id ? null : req.id)}>
                <div style={s.requestHeader}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ ...s.typeBadge, background: roleColors[req.submitted_by] + '22', color: roleColors[req.submitted_by] }}>
                        {req.request_type}
                      </span>
                      <span style={{ color: '#475569', fontSize: 11 }}>by {req.submitted_by} · {new Date(req.time).toLocaleDateString()}</span>
                    </div>
                    <h3 style={s.requestTitle}>{req.title}</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <div style={{ ...s.stageBadge, background: getStageColor(req.current_stage) + '22', color: getStageColor(req.current_stage) }}>
                      {STAGE_LABELS[req.current_stage] || req.current_stage}
                    </div>
                    <span style={{ color: '#475569', fontSize: 11 }}>#{req.id}</span>
                  </div>
                </div>

                {/* Expanded view */}
                {activeRequest === req.id && (
                  <div style={{ marginTop: 12 }}>
                    {req.ai_summary && (
                      <div style={{ ...s.aiBox, marginBottom: 10 }}>
                        <p style={s.aiLabel}>🤖 AI Summary:</p>
                        <p style={s.aiText}>{req.ai_summary}</p>
                      </div>
                    )}
                    {/* Stage tracker */}
                    <div style={s.stageTracker}>
                      {['client', ...STAGES].map((stage, i) => {
                        const stageRole = stage === 'client' ? 'submitted' : stage
                        const stageStatus = stage === 'client' ? 'approved' : req[`${stage}_status`]
                        const isCurrent = req.current_stage === stage
                        const stageComment = req[`${stage}_comment`]
                        return (
                          <div key={stage} style={s.stageItem}>
                            <div style={{ ...s.stageDot, background: stageStatus === 'approved' ? '#10b981' : stageStatus === 'rejected' ? '#ef4444' : isCurrent ? color : '#334155' }}>
                              {stageStatus === 'approved' ? '✓' : stageStatus === 'rejected' ? '✗' : i + 1}
                            </div>
                            <div style={s.stageInfo}>
                            <p style={{ color: '#f1f5f9', fontSize: 12, fontWeight: 600 }}>
                                {roleIcons[stage]} {stage.replace('_', ' ')}
                            </p>
                            {stageComment && (
                                <p style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>"{stageComment}"</p>
                            )}
                            {req[`${stage}_attachment`] && (
                                <button
                                onClick={e => {
                                    e.stopPropagation()
                                    window.open(`http://localhost:8000/workflow/attachment/${req[`${stage}_attachment`]}`, '_blank')
                                }}
                                style={{ marginTop: 4, padding: '2px 8px', background: '#1e293b', border: '1px solid #334155', borderRadius: 6, color: '#3b82f6', cursor: 'pointer', fontSize: 11 }}>
                                📎 Download Attachment
                                </button>
                            )}
                            </div>
                            {i < STAGES.length && <div style={s.stageLine} />}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))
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
  cardTitle: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 },
  countBadge: { padding: '2px 8px', borderRadius: 20, fontSize: 12, fontWeight: 700 },
  field: { marginBottom: 14 },
  label: { display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6, fontWeight: 500 },
  input: { width: '100%', padding: '10px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' },
  btn: { width: '100%', padding: 12, border: 'none', borderRadius: 10, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  requestCard: { background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 12 },
  requestHeader: { display: 'flex', justifyContent: 'space-between', gap: 12 },
  typeBadge: { display: 'inline-block', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600, marginBottom: 6 },
  requestTitle: { color: '#f1f5f9', fontSize: 14, fontWeight: 600, marginBottom: 4 },
  requestDesc: { color: '#64748b', fontSize: 13 },
  stageBadge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' },
  aiBox: { background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: 12, marginTop: 10 },
  aiLabel: { color: '#64748b', fontSize: 11, marginBottom: 4 },
  aiText: { color: '#94a3b8', fontSize: 13, lineHeight: 1.5 },
  actionArea: { marginTop: 12, borderTop: '1px solid #334155', paddingTop: 12 },
  actionBtns: { display: 'flex', gap: 10 },
  approveBtn: { flex: 1, padding: '10px', background: '#10b98122', border: '1px solid #10b981', borderRadius: 8, color: '#10b981', cursor: 'pointer', fontWeight: 600, fontSize: 13 },
  rejectBtn: { flex: 1, padding: '10px', background: '#ef444422', border: '1px solid #ef4444', borderRadius: 8, color: '#ef4444', cursor: 'pointer', fontWeight: 600, fontSize: 13 },
  empty: { color: '#475569', fontSize: 14, textAlign: 'center', padding: 24 },
  stageTracker: { display: 'flex', gap: 0, flexWrap: 'wrap', marginTop: 8 },
  stageItem: { display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, flex: '1 1 180px' },
  stageDot: { width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff', fontWeight: 700, flexShrink: 0 },
  stageInfo: { flex: 1 },
  stageLine: { display: 'none' },
  attachBox: { background: '#0f172a', border: '1px dashed #334155', borderRadius: 8, padding: 10, marginBottom: 10 },
  attachLabel: { color: '#94a3b8', fontSize: 13, cursor: 'pointer' },
}