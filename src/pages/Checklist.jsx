import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const roleColors = {
  client: '#3b82f6', architect: '#8b5cf6', engineer: '#f59e0b',
  contractor: '#10b981', project_manager: '#ef4444'
}
const roleIcons = {
  client: '🏢', architect: '📐', engineer: '⚙️',
  contractor: '🏗️', project_manager: '📋'
}

export default function Checklist() {
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || 'contractor'
  const color = roleColors[role] || '#10b981'
  const [assignments, setAssignments] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [historyId, setHistoryId] = useState(null)
  const [imageGallery, setImageGallery] = useState(null)
  const [headerAnswers, setHeaderAnswers] = useState({})
  const [answers, setAnswers] = useState({})
  const [remarks, setRemarks] = useState({})
  const [signatureData, setSignatureData] = useState({})
  const [inspectedBy, setInspectedBy] = useState('')
  const [siteImages, setSiteImages] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitMsg, setSubmitMsg] = useState('')

  useEffect(() => { fetchAssignments() }, [])

  const fetchAssignments = async () => {
    try {
      const res = await fetch(`http://localhost:8000/checklist/assignments/${role}`)
      const data = await res.json()
      setAssignments(data)
    } catch { setAssignments([]) }
  }

  const getQuestion = (q) => {
    if (typeof q === 'string') return { question: q, answer_type: 'yes_no_na', section: '', critical: false, has_remarks: true }
    return q
  }

  const groupBySection = (questions) => {
    const groups = {}
    questions.map(getQuestion).forEach((q, i) => {
      const section = q.section || 'Checklist'
      if (!groups[section]) groups[section] = []
      groups[section].push({ ...q, originalIndex: i })
    })
    return groups
  }

  const handleSubmit = async (assignment) => {
    if (!inspectedBy.trim()) { setSubmitMsg('❌ Please enter your name.'); return }
    const questions = assignment.questions.map(getQuestion)
    const unanswered = questions.filter((_, i) => !answers[i])
    if (unanswered.length > 0) { setSubmitMsg(`❌ Please answer all ${unanswered.length} remaining questions.`); return }

    setSubmitting(true)
    setSubmitMsg('')

    const responses = questions.map((q, i) => ({
      question: q.question,
      answer: answers[i],
      remark: remarks[i] || '',
      answer_type: q.answer_type || 'yes_no_na',
      section: q.section || '',
      category: q.category || 'General',
      critical: q.critical || false,
      inspected_by: inspectedBy
    }))

    const headerResponses = (assignment.header_fields || []).map(f => ({
      label: f.label, value: headerAnswers[f.label] || ''
    }))

    const signatureBlocks = {}
    Object.keys(signatureData).forEach(key => {
      const parts = key.split('_')
      const field = parts[parts.length - 1]
      const teamIndex = parts[parts.length - 2]
      const sectionName = parts.slice(0, -2).join('_')
      if (!signatureBlocks[sectionName]) signatureBlocks[sectionName] = {}
      if (!signatureBlocks[sectionName][teamIndex]) signatureBlocks[sectionName][teamIndex] = {}
      signatureBlocks[sectionName][teamIndex][field] = signatureData[key]
    })

    const formData = new FormData()
    formData.append('assignment_id', assignment.id)
    formData.append('submitted_by', role)
    formData.append('responses', JSON.stringify({
      header: headerResponses,
      questions: responses,
      signatures: signatureBlocks
    }))
    const imgs = siteImages[assignment.id] || []
    imgs.forEach(img => formData.append('images', img))

    try {
      const res = await fetch('http://localhost:8000/checklist/submit', { method: 'POST', body: formData })
      const data = await res.json()
      setSubmitMsg(`✅ Submitted! ${data.issues_found > 0 ? `⚠️ ${data.issues_found} issues found.` : 'All clear!'}`)
      setAnswers({})
      setRemarks({})
      setHeaderAnswers({})
      setSignatureData({})
      setSiteImages({})
      setInspectedBy('')
      setActiveId(null)
      fetchAssignments()
    } catch { setSubmitMsg('❌ Submission failed.') }
    setSubmitting(false)
  }

  const pending = assignments.filter(a => a.status === 'pending')
  const submitted = assignments.filter(a => a.status === 'submitted')

  // Parse submitted response for history view
  const parseResponse = (a) => {
    if (!a.response) return { questionResponses: [], headerResponses: [], signatures: {} }
    try {
      const raw = typeof a.response.responses === 'string'
        ? JSON.parse(a.response.responses)
        : a.response.responses
      if (Array.isArray(raw)) return { questionResponses: raw, headerResponses: [], signatures: {} }
      return {
        questionResponses: raw?.questions || [],
        headerResponses: raw?.header || [],
        signatures: raw?.signatures || {}
      }
    } catch { return { questionResponses: [], headerResponses: [], signatures: {} } }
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
              style={{ ...s.navBtn, background: item.label === 'Inspections' ? color + '22' : 'transparent', borderLeft: item.label === 'Inspections' ? `3px solid ${color}` : '3px solid transparent', color: item.label === 'Inspections' ? color : '#64748b' }}>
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
            <h1 style={s.headerTitle}>✅ Inspection Checklists</h1>
            <p style={s.headerSub}>Quality Control · CE499 BTP</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ ...s.badge, background: '#f59e0b22', color: '#f59e0b' }}>⏳ {pending.length} Pending</div>
            <div style={{ ...s.badge, background: '#10b98122', color: '#10b981' }}>✅ {submitted.length} Submitted</div>
          </div>
        </div>

        {/* Pending Checklists */}
        <div style={s.card}>
          <h2 style={s.cardTitle}>⏳ Pending Checklists</h2>
          {pending.length === 0 ? (
            <div style={s.empty}>No pending checklists assigned yet.</div>
          ) : (
            pending.map(a => {
              const questions = a.questions.map(getQuestion)
              const sectionGroups = groupBySection(a.questions)
              const sectionsMetaMap = {}
              ;(a.sections_meta || []).forEach(sec => { sectionsMetaMap[sec.name] = sec })
              const answeredCount = Object.keys(answers).length
              const progress = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0

              return (
                <div key={a.id} style={s.assignCard}>
                  <div style={s.assignHeader}>
                    <div>
                      <span style={{ ...s.workBadge, background: color + '22', color }}>{a.work_type}</span>
                      <h3 style={s.assignTitle}>{a.title}</h3>
                      <p style={s.assignMeta}>📁 {a.project_name} · 📅 Due: {a.due_date}</p>
                      <p style={s.assignMeta}>{questions.length} questions · {Object.keys(sectionGroups).length} sections</p>
                    </div>
                    <button onClick={() => {
                      setActiveId(activeId === a.id ? null : a.id)
                      setAnswers({}); setRemarks({}); setHeaderAnswers({}); setSubmitMsg('')
                    }} style={{ ...s.openBtn, background: color }}>
                      {activeId === a.id ? '▲ Close' : '📝 Fill Checklist'}
                    </button>
                  </div>

                  {activeId === a.id && (
                    <div style={s.formArea}>
                      {/* Header Fields */}
                      {a.header_fields?.length > 0 && (
                        <div style={s.headerSection}>
                          <h3 style={s.sectionTitle}>
                            <span style={{ ...s.sectionBadge, background: '#f9731622', color: '#f97316' }}>📋 Project Information</span>
                          </h3>
                          <div style={s.headerGrid}>
                            {a.header_fields.map((f, i) => (
                              <div key={i} style={s.headerField}>
                                <label style={s.label}>{f.label}</label>
                                <input value={headerAnswers[f.label] || ''}
                                  onChange={e => setHeaderAnswers(prev => ({ ...prev, [f.label]: e.target.value }))}
                                  placeholder={`Enter ${f.label}...`} style={s.input} />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Inspected By */}
                      <div style={{ ...s.headerSection, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <label style={s.label}>Inspected By:</label>
                        <input value={inspectedBy} onChange={e => setInspectedBy(e.target.value)}
                          placeholder="Enter your full name" style={{ ...s.input, maxWidth: 300 }} />
                      </div>

                      {/* Sections + Questions */}
                      {Object.entries(sectionGroups).map(([sectionName, sectionQuestions]) => (
                        <div key={sectionName} style={s.sectionBlock}>
                          <h3 style={s.sectionTitle}>
                            <span style={{ ...s.sectionBadge, background: color + '22', color }}>{sectionName}</span>
                            <span style={{ color: '#64748b', fontSize: 12 }}>{sectionQuestions.length} questions</span>
                          </h3>

                          {sectionsMetaMap[sectionName]?.has_time_fields && (
                            <div style={s.headerGrid}>
                              <div style={s.headerField}>
                                <label style={s.label}>Start Time</label>
                                <input type="time" style={s.input}
                                  value={headerAnswers[`${sectionName}_start_time`] || ''}
                                  onChange={e => setHeaderAnswers(prev => ({ ...prev, [`${sectionName}_start_time`]: e.target.value }))} />
                              </div>
                              <div style={s.headerField}>
                                <label style={s.label}>End Time</label>
                                <input type="time" style={s.input}
                                  value={headerAnswers[`${sectionName}_end_time`] || ''}
                                  onChange={e => setHeaderAnswers(prev => ({ ...prev, [`${sectionName}_end_time`]: e.target.value }))} />
                              </div>
                            </div>
                          )}

                          {sectionsMetaMap[sectionName]?.has_weather_fields && (
                            <div style={{ ...s.headerField, marginBottom: 12 }}>
                              <label style={s.label}>Weather Details</label>
                              <input style={s.input} placeholder="e.g. Sunny, 32°C"
                                value={headerAnswers[`${sectionName}_weather`] || ''}
                                onChange={e => setHeaderAnswers(prev => ({ ...prev, [`${sectionName}_weather`]: e.target.value }))} />
                            </div>
                          )}

                          <div style={s.questionList}>
                            {sectionQuestions.map((q) => {
                              const idx = q.originalIndex
                              const answerType = q.answer_type || 'yes_no_na'
                              return (
                                <div key={idx} style={{ ...s.questionCard, borderLeft: q.critical ? '3px solid #ef4444' : answers[idx] ? `3px solid ${color}` : '3px solid #334155' }}>
                                  <div style={s.questionTop}>
                                    <span style={s.qNumber}>{idx + 1}</span>
                                    <div style={{ flex: 1 }}>
                                      <p style={s.qText}>{q.question}</p>
                                      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                                        {q.category && <span style={s.catBadge}>{q.category}</span>}
                                        {q.critical && <span style={{ ...s.catBadge, color: '#ef4444' }}>🔴 Critical</span>}
                                      </div>
                                    </div>
                                  </div>
                                  <div style={s.answerArea}>
                                    {(answerType === 'yes_no_na') && (
                                      <div style={s.yesNoGroup}>
                                        {['Yes', 'No', 'NA'].map(opt => (
                                          <button key={opt} onClick={() => setAnswers(prev => ({ ...prev, [idx]: opt }))}
                                            style={{ ...s.optBtn, background: answers[idx] === opt ? (opt === 'Yes' ? '#10b981' : opt === 'No' ? '#ef4444' : '#64748b') : 'transparent', border: `1px solid ${opt === 'Yes' ? '#10b981' : opt === 'No' ? '#ef4444' : '#64748b'}`, color: answers[idx] === opt ? '#fff' : (opt === 'Yes' ? '#10b981' : opt === 'No' ? '#ef4444' : '#64748b') }}>
                                            {opt === 'Yes' ? '✓ Yes' : opt === 'No' ? '✗ No' : '— NA'}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                    {(answerType === 'yes_no') && (
                                      <div style={s.yesNoGroup}>
                                        {['Yes', 'No'].map(opt => (
                                          <button key={opt} onClick={() => setAnswers(prev => ({ ...prev, [idx]: opt }))}
                                            style={{ ...s.optBtn, background: answers[idx] === opt ? (opt === 'Yes' ? '#10b981' : '#ef4444') : 'transparent', border: `1px solid ${opt === 'Yes' ? '#10b981' : '#ef4444'}`, color: answers[idx] === opt ? '#fff' : (opt === 'Yes' ? '#10b981' : '#ef4444') }}>
                                            {opt === 'Yes' ? '✓ Yes' : '✗ No'}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                    {answerType === 'text' && (
                                      <input value={answers[idx] || ''} onChange={e => setAnswers(prev => ({ ...prev, [idx]: e.target.value }))}
                                        placeholder="Type answer..." style={{ ...s.input, flex: 1 }} />
                                    )}
                                    {answerType === 'number' && (
                                      <input type="number" value={answers[idx] || ''} onChange={e => setAnswers(prev => ({ ...prev, [idx]: e.target.value }))}
                                        placeholder="Enter number..." style={{ ...s.input, maxWidth: 200 }} />
                                    )}
                                    <input value={remarks[idx] || ''} onChange={e => setRemarks(prev => ({ ...prev, [idx]: e.target.value }))}
                                      placeholder="Remarks (optional)..." style={s.remarkInput} />
                                  </div>
                                  {answers[idx] === 'No' && <p style={s.issueWarning}>⚠️ This will be flagged as an issue</p>}
                                </div>
                              )
                            })}
                          </div>

                          {/* Signature Block */}
                          {sectionsMetaMap[sectionName]?.signature_teams?.length > 0 && (
                            <div style={s.signatureBlock}>
                              <p style={s.label}>✍️ Signatures — {sectionName}</p>
                              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                                {sectionsMetaMap[sectionName].signature_teams.map((team, ti) => (
                                  <div key={ti} style={s.signatureTeam}>
                                    <p style={{ color: '#f97316', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{team}</p>
                                    <input placeholder="Name"
                                      value={signatureData[`${sectionName}_${ti}_name`] || ''}
                                      onChange={e => setSignatureData(prev => ({ ...prev, [`${sectionName}_${ti}_name`]: e.target.value }))}
                                      style={{ ...s.input, marginBottom: 4, fontSize: 12 }} />
                                    <input placeholder="Signature"
                                      value={signatureData[`${sectionName}_${ti}_signature`] || ''}
                                      onChange={e => setSignatureData(prev => ({ ...prev, [`${sectionName}_${ti}_signature`]: e.target.value }))}
                                      style={{ ...s.input, marginBottom: 4, fontSize: 12 }} />
                                    <input placeholder="Date" type="date"
                                      value={signatureData[`${sectionName}_${ti}_date`] || ''}
                                      onChange={e => setSignatureData(prev => ({ ...prev, [`${sectionName}_${ti}_date`]: e.target.value }))}
                                      style={{ ...s.input, fontSize: 12 }} />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      {/* Site Images */}
                      <div style={s.imageUploadSection}>
                        <h3 style={s.sectionTitle}>
                          <span style={{ ...s.sectionBadge, background: '#3b82f622', color: '#3b82f6' }}>📷 Site Images</span>
                          <span style={{ color: '#64748b', fontSize: 12 }}>Upload up to 5 site images</span>
                        </h3>
                        <div style={s.imageUploadBox}>
                          <input type="file" accept="image/*" multiple
                            onChange={e => setSiteImages(prev => ({ ...prev, [a.id]: Array.from(e.target.files).slice(0, 5) }))}
                            style={{ color: '#94a3b8', fontSize: 13 }} />
                          {siteImages[a.id]?.length > 0 && (
                            <div style={s.imagePreviewRow}>
                              {siteImages[a.id].map((img, i) => (
                                <div key={i} style={s.imagePreviewItem}>
                                  <img src={URL.createObjectURL(img)} alt={`site-${i}`} style={s.imageThumb} />
                                  <p style={{ color: '#64748b', fontSize: 10, marginTop: 4, textAlign: 'center' }}>
                                    {img.name.length > 12 ? img.name.substring(0, 12) + '...' : img.name}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Progress */}
                      <div style={s.progressArea}>
                        <p style={{ color: '#64748b', fontSize: 13 }}>
                          Progress: {Object.keys(answers).length}/{questions.length} · {progress}%
                          {Object.values(answers).filter(v => v === 'No').length > 0 && ` · ⚠️ ${Object.values(answers).filter(v => v === 'No').length} issues`}
                        </p>
                        <div style={s.progressBar}>
                          <div style={{ ...s.progressFill, width: `${progress}%`, background: color }} />
                        </div>
                      </div>

                      {submitMsg && <p style={{ color: submitMsg.includes('✅') ? '#10b981' : '#ef4444', fontSize: 13, marginBottom: 12 }}>{submitMsg}</p>}
                      <button onClick={() => handleSubmit(a)} disabled={submitting}
                        style={{ ...s.submitBtn, background: color }}>
                        {submitting ? '⏳ Submitting...' : '🚀 Submit Checklist'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* ── SUBMISSION HISTORY ── */}
        {submitted.length > 0 && (
          <div style={{ ...s.card, marginTop: 20 }}>
            <h2 style={s.cardTitle}>📜 My Submission History ({submitted.length})</h2>
            {submitted.map(a => {
              const { questionResponses, headerResponses, signatures } = parseResponse(a)
              const sectionsMetaMap = {}
              ;(a.sections_meta || []).forEach(sec => { sectionsMetaMap[sec.name] = sec })
              const sectionGroups = {}
              questionResponses.forEach(r => {
                const sec = r.section || 'Checklist'
                if (!sectionGroups[sec]) sectionGroups[sec] = []
                sectionGroups[sec].push(r)
              })
              const passed = questionResponses.filter(r => r.answer === 'Yes').length
              const failed = questionResponses.filter(r => r.answer === 'No').length
              const isOpen = historyId === a.id

              return (
                <div key={a.id} style={{ ...s.assignCard, marginBottom: 12 }}>
                  {/* Card Header */}
                  <div style={s.assignHeader}>
                    <div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ ...s.workBadge, background: color + '22', color }}>{a.work_type}</span>
                        <span style={{ ...s.workBadge, background: failed > 0 ? '#ef444422' : '#10b98122', color: failed > 0 ? '#ef4444' : '#10b981' }}>
                          {failed > 0 ? `⚠️ ${failed} Issues` : '✅ All Clear'}
                        </span>
                      </div>
                      <h3 style={s.assignTitle}>{a.title}</h3>
                      <p style={s.assignMeta}>📁 {a.project_name}</p>
                      <p style={s.assignMeta}>
                        ✅ {passed} Passed · ❌ {failed} Failed · 🕐 {a.response?.timestamp?.slice(0, 16).replace('T', ' ')}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexDirection: 'column', alignItems: 'flex-end' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {a.response?.image_paths?.length > 0 && (
                          <button onClick={() => setImageGallery(a)}
                            style={{ padding: '7px 12px', background: '#3b82f622', border: '1px solid #3b82f644', borderRadius: 8, color: '#3b82f6', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                            📷 Images ({a.response.image_paths.length})
                          </button>
                        )}
                        <button onClick={() => window.open(`http://localhost:8000/checklist/report/${a.id}`, '_blank')}
                          style={{ padding: '7px 12px', background: '#10b98122', border: '1px solid #10b98144', borderRadius: 8, color: '#10b981', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                          📄 Download Report
                        </button>
                        <button onClick={() => setHistoryId(isOpen ? null : a.id)}
                          style={{ padding: '7px 12px', background: '#334155', border: 'none', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 12 }}>
                          {isOpen ? '▲ Hide' : '▼ View Details'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded History Details */}
                  {isOpen && (
                    <div style={{ marginTop: 16, borderTop: '1px solid #334155', paddingTop: 16 }}>

                      {/* Project Info */}
                      {headerResponses.length > 0 && (
                        <div style={{ background: '#0f172a', border: '1px solid #f9731633', borderRadius: 12, padding: 16, marginBottom: 16 }}>
                          <p style={{ color: '#f97316', fontSize: 13, fontWeight: 700, marginBottom: 10 }}>📋 Project Information</p>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                            {headerResponses.map((h, i) => (
                              <div key={i} style={{ background: '#1e293b', borderRadius: 8, padding: '8px 12px' }}>
                                <p style={{ color: '#64748b', fontSize: 11 }}>{h.label}</p>
                                <p style={{ color: '#f1f5f9', fontSize: 13, fontWeight: 600, marginTop: 2 }}>{h.value || '—'}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* AI Summary */}
                      {a.response?.ai_summary && (
                        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 14, marginBottom: 16 }}>
                          <p style={{ color: '#64748b', fontSize: 11, marginBottom: 6 }}>🤖 AI Inspection Summary:</p>
                          <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6 }}>{a.response.ai_summary.replace(/\*\*/g, '')}</p>
                        </div>
                      )}

                      {/* Section by Section */}
                      {Object.entries(sectionGroups).map(([secName, secQs]) => {
                        const yesItems = secQs.filter(r => r.answer === 'Yes')
                        const noItems = secQs.filter(r => r.answer === 'No')
                        const naItems = secQs.filter(r => r.answer === 'NA')
                        const secMeta = sectionsMetaMap[secName]

                        return (
                          <div key={secName} style={{ marginBottom: 20 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                              <span style={{ ...s.sectionBadge, background: color + '22', color }}>
                                {secName}
                              </span>
                              <span style={{ color: '#64748b', fontSize: 12 }}>
                                ✅ {yesItems.length} · ❌ {noItems.length} · — {naItems.length}
                              </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 10 }}>
                              {/* Passed */}
                              <div style={{ background: '#10b98111', border: '1px solid #10b98133', borderRadius: 10, padding: 12 }}>
                                <p style={{ color: '#10b981', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>✅ Passed ({yesItems.length})</p>
                                {yesItems.length === 0 ? <p style={{ color: '#475569', fontSize: 12 }}>None</p> :
                                  yesItems.map((r, i) => (
                                    <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid #10b98122' }}>
                                      <p style={{ color: '#94a3b8', fontSize: 12 }}>✓ {r.question}</p>
                                      {r.remark && <p style={{ color: '#64748b', fontSize: 11 }}>💬 {r.remark}</p>}
                                    </div>
                                  ))}
                              </div>
                              {/* Issues */}
                              <div style={{ background: '#ef444411', border: '1px solid #ef444433', borderRadius: 10, padding: 12 }}>
                                <p style={{ color: '#ef4444', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>❌ Issues ({noItems.length})</p>
                                {noItems.length === 0 ? <p style={{ color: '#475569', fontSize: 12 }}>No issues ✅</p> :
                                  noItems.map((r, i) => (
                                    <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid #ef444422' }}>
                                      <p style={{ color: '#fca5a5', fontSize: 12 }}>✗ {r.question}</p>
                                      {r.remark && <p style={{ color: '#f87171', fontSize: 11 }}>💬 {r.remark}</p>}
                                    </div>
                                  ))}
                              </div>
                            </div>

                            {/* Signature Block */}
                            {secMeta?.signature_teams?.length > 0 && (
                              <div style={{ background: '#0f172a', border: '1px dashed #334155', borderRadius: 10, padding: 12 }}>
                                <p style={{ color: '#64748b', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>✍️ {secName} Signatures</p>
                                <div style={{ display: 'flex', gap: 12 }}>
                                  {secMeta.signature_teams.map((team, ti) => {
                                    const sigData = signatures[secName]?.[ti] || {}
                                    return (
                                      <div key={ti} style={{ flex: 1, background: '#1e293b', borderRadius: 8, padding: '10px 12px' }}>
                                        <p style={{ color: '#f97316', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{team}</p>
                                        <p style={{ color: '#64748b', fontSize: 11 }}>Name: <span style={{ color: sigData.name ? '#f1f5f9' : '#475569' }}>{sigData.name || '—'}</span></p>
                                        <p style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>Sign: <span style={{ color: sigData.signature ? '#f1f5f9' : '#475569' }}>{sigData.signature || '—'}</span></p>
                                        <p style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>Date: <span style={{ color: sigData.date ? '#f1f5f9' : '#475569' }}>{sigData.date || '—'}</span></p>
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* IMAGE GALLERY MODAL */}
      {imageGallery && (
        <div style={s.modalOverlay} onClick={() => setImageGallery(null)}>
          <div style={s.modalBox} onClick={e => e.stopPropagation()}>
            <div style={s.modalHeader}>
              <div>
                <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700 }}>📷 Site Images</h2>
                <p style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>{imageGallery.title} · {imageGallery.project_name}</p>
              </div>
              <button onClick={() => setImageGallery(null)} style={s.closeBtn}>✕</button>
            </div>
            <div style={s.modalBody}>
              {imageGallery.response?.image_paths?.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                  {imageGallery.response.image_paths.map((imgPath, i) => (
                    <div key={i} style={{ background: '#0f172a', borderRadius: 12, overflow: 'hidden', border: '1px solid #334155' }}>
                      <img src={`http://localhost:8000/uploads/${imgPath}`} alt={`site-${i + 1}`}
                        style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }}
                        onError={e => { e.target.style.display = 'none' }} />
                      <div style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p style={{ color: '#64748b', fontSize: 11 }}>Image {i + 1}</p>
                        <a href={`http://localhost:8000/uploads/${imgPath}`} download
                          style={{ color: '#3b82f6', fontSize: 11, textDecoration: 'none' }}>⬇️ Download</a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={s.empty}>No images uploaded.</div>
              )}
            </div>
            <div style={s.modalFooter}>
              <button onClick={() => setImageGallery(null)} style={s.cancelBtn}>Close</button>
            </div>
          </div>
        </div>
      )}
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerTitle: { fontSize: 24, fontWeight: 700, color: '#f1f5f9' },
  headerSub: { fontSize: 13, color: '#64748b', marginTop: 4 },
  badge: { padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600 },
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 24 },
  cardTitle: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 },
  assignCard: { background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: 16 },
  assignHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  workBadge: { display: 'inline-block', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600, marginBottom: 4 },
  assignTitle: { color: '#f1f5f9', fontSize: 14, fontWeight: 700, marginBottom: 4 },
  assignMeta: { color: '#64748b', fontSize: 12, marginBottom: 2 },
  openBtn: { padding: '8px 16px', border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap' },
  formArea: { marginTop: 16, borderTop: '1px solid #334155', paddingTop: 16 },
  headerSection: { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 16 },
  headerGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 },
  headerField: { display: 'flex', flexDirection: 'column', gap: 4 },
  sectionBlock: { marginBottom: 24 },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 },
  sectionBadge: { padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 },
  questionList: { display: 'flex', flexDirection: 'column', gap: 10 },
  questionCard: { background: '#1e293b', borderRadius: 10, padding: 14, border: '1px solid #334155' },
  questionTop: { display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 },
  qNumber: { background: '#334155', color: '#94a3b8', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 },
  qText: { color: '#cbd5e1', fontSize: 14, lineHeight: 1.5 },
  catBadge: { display: 'inline-block', padding: '2px 8px', background: '#334155', borderRadius: 20, fontSize: 10, color: '#94a3b8' },
  answerArea: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  yesNoGroup: { display: 'flex', gap: 8 },
  optBtn: { padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 },
  remarkInput: { flex: 1, minWidth: 150, padding: '6px 10px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 12, outline: 'none' },
  issueWarning: { color: '#f59e0b', fontSize: 11, marginTop: 8 },
  signatureBlock: { marginTop: 16, background: '#0f172a', border: '1px dashed #334155', borderRadius: 10, padding: 12 },
  signatureTeam: { flex: 1 },
  label: { color: '#94a3b8', fontSize: 12, fontWeight: 500 },
  input: { padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' },
  progressArea: { marginBottom: 16, marginTop: 16 },
  progressBar: { height: 4, background: '#334155', borderRadius: 4, marginTop: 6 },
  progressFill: { height: '100%', borderRadius: 4, transition: 'width 0.3s' },
  submitBtn: { width: '100%', padding: 12, border: 'none', borderRadius: 10, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  imageUploadSection: { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 16 },
  imageUploadBox: { background: '#0f172a', border: '1px dashed #334155', borderRadius: 8, padding: 16 },
  imagePreviewRow: { display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 },
  imagePreviewItem: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  imageThumb: { width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid #334155' },
  empty: { color: '#475569', fontSize: 14, textAlign: 'center', padding: 24 },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 },
  modalBox: { background: '#1e293b', border: '1px solid #334155', borderRadius: 20, width: '100%', maxWidth: 700, maxHeight: '90vh', display: 'flex', flexDirection: 'column' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '24px 28px 16px', borderBottom: '1px solid #334155' },
  modalBody: { flex: 1, overflowY: 'auto', padding: '20px 28px' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', padding: '16px 28px', borderTop: '1px solid #334155' },
  closeBtn: { background: '#334155', border: 'none', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 18, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  cancelBtn: { padding: '10px 20px', background: 'transparent', border: '1px solid #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 13 },
}