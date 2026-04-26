// ------------------------------------------------------------------------------------

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const WORK_TYPES = ['Brickwork', 'Concrete', 'Plaster', 'Tiles', 'Steel Fabrication']
const STAKEHOLDERS = ['contractor', 'engineer', 'architect', 'project_manager', 'client']

export default function Admin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('dashboard')
  const [templates, setTemplates] = useState([])
  const [assignments, setAssignments] = useState([])
  const [workType, setWorkType] = useState('Brickwork')
  const [title, setTitle] = useState('')
  const [assignTo, setAssignTo] = useState('contractor')
  const [projectName, setProjectName] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [creating, setCreating] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [msg, setMsg] = useState('')
  const [activeId, setActiveId] = useState(null)
  const [pdfFile, setPdfFile] = useState(null)
const [extracting, setExtracting] = useState(false)
const [extractedData, setExtractedData] = useState(null)
const [extractedQuestions, setExtractedQuestions] = useState([])
const [extractMsg, setExtractMsg] = useState('')
const [description, setDescription] = useState('')
const [headerFields, setHeaderFields] = useState([])
const [sectionsMeta, setSectionsMeta] = useState([])
const [previewTemplate, setPreviewTemplate] = useState(null)
const [duplicateTemplate, setDuplicateTemplate] = useState(null)
const [dupTitle, setDupTitle] = useState('')
const [dupWorkType, setDupWorkType] = useState('')
const [dupQuestions, setDupQuestions] = useState([])
const [dupSaving, setDupSaving] = useState(false)
const [dupMsg, setDupMsg] = useState('')
const [imageGallery, setImageGallery] = useState(null)

  useEffect(() => {
    fetchTemplates()
    fetchAssignments()
  }, [])

  const fetchTemplates = async () => {
    try {
      const res = await fetch('http://localhost:8000/checklist/templates')
      const data = await res.json()
      setTemplates(data)
    } catch { setTemplates([]) }
  }

  const fetchAssignments = async () => {
    try {
      const res = await fetch('http://localhost:8000/checklist/assignments/all/list')
      const data = await res.json()
      setAssignments(data)
    } catch { setAssignments([]) }
  }

  const handleCreateTemplate = async () => {
    if (!title.trim()) return
    setCreating(true)
    const formData = new FormData()
    formData.append('work_type', workType)
    formData.append('title', title)
    formData.append('created_by', 'admin')
    try {
      await fetch('http://localhost:8000/checklist/template', { method: 'POST', body: formData })
      setMsg('✅ Checklist template created!')
      setTitle('')
      fetchTemplates()
    } catch { setMsg('❌ Failed to create template.') }
    setCreating(false)
  }

  const handleAssign = async () => {
    if (!selectedTemplate || !projectName || !dueDate) {
      setMsg('❌ Please fill all fields before assigning.')
      return
    }
    setAssigning(true)
    const formData = new FormData()
    formData.append('template_id', selectedTemplate)
    formData.append('assigned_to', assignTo)
    formData.append('project_name', projectName)
    formData.append('due_date', dueDate)
    formData.append('assigned_by', 'admin')
    try {
      await fetch('http://localhost:8000/checklist/assign', { method: 'POST', body: formData })
      setMsg('✅ Checklist assigned successfully!')
      setProjectName('')
      setDueDate('')
      fetchAssignments()
    } catch { setMsg('❌ Failed to assign.') }
    setAssigning(false)
  }

  const handleExtract = async () => {
  if (!pdfFile) return
  setExtracting(true)
  setExtractMsg('')
  setExtractedData(null)
  setExtractedQuestions([])
  const formData = new FormData()
  formData.append('file', pdfFile)
  formData.append('work_type', workType)
  try {
    const res = await fetch('http://localhost:8000/checklist/extract-from-pdf', {
      method: 'POST', body: formData
    })
    const data = await res.json()
    if (data.success) {
      setExtractedData(data.data)
      setExtractedQuestions(data.data.questions || [])
      setHeaderFields(data.data.header_fields || [])
setSectionsMeta(data.data.sections?.map(sec => ({
  name: sec.name,
  has_time_fields: sec.has_time_fields || false,
  has_weather_fields: sec.has_weather_fields || false,
  signature_teams: sec.signature_teams || []
})) || [])
      setTitle(data.data.title || '')
      setDescription(data.data.description || '')
      setExtractMsg(
        `✅ Extracted: ${data.stats.total_questions} questions · ${data.stats.total_sections} sections · ${data.stats.header_fields} header fields`
      )
    } else {
      setExtractMsg(`❌ ${data.error}`)
    }
  } catch {
    setExtractMsg('❌ Failed to connect to backend.')
  }
  setExtracting(false)
}

const handleSaveCustom = async () => {
  if (!title || extractedQuestions.length === 0) return
  setCreating(true)
  setMsg('')
  const formData = new FormData()
  formData.append('work_type', workType)
  formData.append('title', title)
  formData.append('description', description)
  formData.append('created_by', 'admin')
  formData.append('questions', JSON.stringify(extractedQuestions))
  formData.append('header_fields', JSON.stringify(headerFields))
  formData.append('sections_meta', JSON.stringify(sectionsMeta))
  try {
    const res = await fetch('http://localhost:8000/checklist/save-custom', {
      method: 'POST', body: formData
    })
    const data = await res.json()
    if (data.success) {
      setMsg('✅ Checklist template saved successfully!')
      setExtractedData(null)
      setExtractedQuestions([])
      setTitle('')
      setDescription('')
      setPdfFile(null)
      fetchTemplates()
    } else {
      setMsg(`❌ Failed: ${data.error}`)
    }
  } catch {
    setMsg('❌ Save failed.')
  }
  setCreating(false)
}

// ------------added 21st april-------------
const handleDuplicate = (template) => {
  setDuplicateTemplate(template)
  setDupTitle(`${template.title} (Copy)`)
  setDupWorkType(template.work_type)
  try {
    const qs = template.questions.map((q, i) =>
      typeof q === 'string'
        ? { id: i, question: q, answer_type: 'yes_no_na', category: 'General', critical: false }
        : q
    )
    setDupQuestions(qs)
  } catch { setDupQuestions([]) }
  setDupMsg('')
}

const handleSaveDuplicate = async () => {
  if (!dupTitle.trim()) { setDupMsg('❌ Please enter a title.'); return }
  setDupSaving(true)
  setDupMsg('')
  const formData = new FormData()
  formData.append('new_title', dupTitle)
  formData.append('work_type', dupWorkType)
  formData.append('questions', JSON.stringify(dupQuestions))
  try {
    const res = await fetch(`http://localhost:8000/checklist/template/duplicate/${duplicateTemplate.id}`, {
      method: 'POST', body: formData
    })
    const data = await res.json()
    if (data.success) {
      setDupMsg('✅ Template duplicated successfully!')
      fetchTemplates()
      setTimeout(() => {
        setDuplicateTemplate(null)
        setDupMsg('')
      }, 1500)
    } else {
      setDupMsg(`❌ ${data.error}`)
    }
  } catch { setDupMsg('❌ Failed to duplicate.') }
  setDupSaving(false)
}

const handleDeleteTemplate = async (templateId) => {
  if (!window.confirm('Delete this template?')) return
  try {
    await fetch(`http://localhost:8000/checklist/template/${templateId}`, { method: 'DELETE' })
    fetchTemplates()
  } catch {}
}
// -----------------------------------------

  const pending = assignments.filter(a => a.status === 'pending').length
  const submitted = assignments.filter(a => a.status === 'submitted').length
  const issues = assignments.reduce((sum, a) => sum + (a.response?.issues_found || 0), 0)

  return (
    <>
    <div style={s.page}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.sidebarTop}>
          <div style={s.logo}>🏛️</div>
          <div style={s.logoText}>ConstructAI</div>
          <div style={s.adminBadge}>🔑 ADMIN</div>
        </div>
        <nav style={s.nav}>
          {[
            { id: 'dashboard', icon: '📊', label: 'Dashboard' },
            { id: 'create', icon: '📝', label: 'Create Checklist' },
            { id: 'assign', icon: '📤', label: 'Assign Checklist' },
            { id: 'responses', icon: '📋', label: 'View Responses' },
          ].map(item => (
            <button key={item.id} onClick={() => { setTab(item.id); setMsg('') }}
              style={{ ...s.navBtn, background: tab === item.id ? '#f9731622' : 'transparent', borderLeft: tab === item.id ? '3px solid #f97316' : '3px solid transparent', color: tab === item.id ? '#f97316' : '#64748b' }}>
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div style={s.sidebarBottom}>
          <button onClick={() => { localStorage.clear(); navigate('/') }} style={s.logoutBtn}>← Logout</button>
        </div>
      </div>

      {/* Main */}
      <div style={s.main}>

        {/* Dashboard Tab */}
        {tab === 'dashboard' && (
          <>
            <div style={s.header}>
              <div>
                <h1 style={s.headerTitle}>🔑 Admin Dashboard</h1>
                <p style={s.headerSub}>Checklist Management · Construction Quality Control</p>
              </div>
            </div>
            <div style={s.statsGrid}>
              <div style={s.statCard}>
                <div style={s.statIcon}>📝</div>
                <div style={{ ...s.statValue, color: '#f97316' }}>{templates.length}</div>
                <div style={s.statLabel}>Templates Created</div>
              </div>
              <div style={s.statCard}>
                <div style={s.statIcon}>📤</div>
                <div style={{ ...s.statValue, color: '#3b82f6' }}>{assignments.length}</div>
                <div style={s.statLabel}>Checklists Assigned</div>
              </div>
              <div style={s.statCard}>
                <div style={s.statIcon}>⏳</div>
                <div style={{ ...s.statValue, color: '#f59e0b' }}>{pending}</div>
                <div style={s.statLabel}>Pending Submissions</div>
              </div>
              <div style={s.statCard}>
                <div style={s.statIcon}>✅</div>
                <div style={{ ...s.statValue, color: '#10b981' }}>{submitted}</div>
                <div style={s.statLabel}>Submitted</div>
              </div>
              <div style={s.statCard}>
                <div style={s.statIcon}>⚠️</div>
                <div style={{ ...s.statValue, color: '#ef4444' }}>{issues}</div>
                <div style={s.statLabel}>Total Issues Found</div>
              </div>
            </div>

            {/* Recent Assignments */}
            <div style={s.card}>
              <h2 style={s.cardTitle}>📋 Recent Assignments</h2>
              {assignments.length === 0 ? (
                <div style={s.empty}>No checklists assigned yet. Go to "Assign Checklist" to start.</div>
              ) : (
                assignments.slice(0, 5).map(a => (
                  <div key={a.id} style={s.assignRow}>
                    <div style={s.assignInfo}>
                      <span style={{ ...s.workBadge, background: '#f9731622', color: '#f97316' }}>{a.work_type}</span>
                      <span style={s.assignTitle}>{a.title}</span>
                      <span style={s.assignMeta}>→ {a.assigned_to} · {a.project_name} · Due: {a.due_date}</span>
                    </div>
                    <div style={{ ...s.statusBadge, background: a.status === 'submitted' ? '#10b98122' : '#f59e0b22', color: a.status === 'submitted' ? '#10b981' : '#f59e0b' }}>
                      {a.status === 'submitted' ? '✅ Submitted' : '⏳ Pending'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Create Checklist Tab */}
        {tab === 'create' && (
  <>
    <div style={s.header}>
      <h1 style={s.headerTitle}>📝 Create Checklist Template</h1>
      <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
        Upload a PDF checklist — AI extracts all questions automatically
      </p>
    </div>

    {/* Step 1 - Upload PDF */}
    <div style={s.card}>
      <h2 style={s.stepTitle}>
        <span style={s.stepNum}>1</span> Upload PDF Checklist
      </h2>
      <div style={s.field}>
        <label style={s.label}>Work Type</label>
        <select value={workType} onChange={e => setWorkType(e.target.value)} style={s.input}>
          {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div style={s.field}>
        <label style={s.label}>Checklist PDF</label>
        <div style={s.uploadBox}>
          <input type="file" accept=".pdf"
            onChange={e => setPdfFile(e.target.files[0])}
            style={{ color: '#94a3b8', fontSize: 13 }} />
          {pdfFile && <p style={{ color: '#10b981', fontSize: 12, marginTop: 4 }}>✅ {pdfFile.name}</p>}
        </div>
      </div>
      <button onClick={handleExtract} disabled={!pdfFile || extracting}
        style={{ ...s.btn, background: pdfFile ? 'linear-gradient(135deg, #f97316, #ef4444)' : '#334155' }}>
        {extracting ? '🤖 AI Reading PDF...' : '🤖 Step 2: AI Extract Checklist'}
      </button>
      {extractMsg && <p style={{ color: extractMsg.includes('✅') ? '#10b981' : '#ef4444', fontSize: 13, marginTop: 8 }}>{extractMsg}</p>}
    </div>

    {/* Step 3 - Review and Edit */}
    {extractedData && (
  <div style={{ ...s.card, marginTop: 20 }}>
    <h2 style={s.stepTitle}>
      <span style={s.stepNum}>3</span> Admin Reviews and Edits
    </h2>

    {/* Basic Info */}
    <div style={s.field}>
      <label style={s.label}>Checklist Title</label>
      <input value={title} onChange={e => setTitle(e.target.value)} style={s.input} />
    </div>
    <div style={s.field}>
      <label style={s.label}>Work Type</label>
      <select value={workType} onChange={e => setWorkType(e.target.value)} style={s.input}>
        {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
      </select>
    </div>
    <div style={s.field}>
      <label style={s.label}>Description</label>
      <textarea value={description} onChange={e => setDescription(e.target.value)}
        style={{ ...s.input, height: 60, resize: 'none' }} />
    </div>

    {/* AI Stats */}
    <div style={s.aiSuggestion}>
      <p style={{ color: '#f97316', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
        🤖 AI Extraction Summary
      </p>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <span style={s.statChip}>📋 {extractedQuestions.length} Questions</span>
        <span style={s.statChip}>📑 {extractedData.sections?.length || 0} Sections</span>
        <span style={s.statChip}>🏷️ {extractedData.header_fields?.length || 0} Header Fields</span>
        <span style={s.statChip}>👤 Suggested: {extractedData.suggested_role}</span>
        <span style={{ ...s.statChip, color: '#ef4444' }}>
          🔴 {extractedQuestions.filter(q => q.critical).length} Critical
        </span>
      </div>
    </div>

    {/* Header Fields Preview */}
    {/* Header Fields - EDITABLE */}
<div style={{ marginBottom: 20 }}>
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
    <p style={s.label}>📝 Header Fields ({headerFields.length})</p>
    <button onClick={() => setHeaderFields([...headerFields, { label: 'New Field', type: 'text' }])}
      style={s.addBtn}>+ Add Field</button>
  </div>
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {headerFields.map((f, i) => (
      <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#0f172a', borderRadius: 8, padding: '8px 12px', border: '1px solid #334155' }}>
        <span style={{ color: '#64748b', fontSize: 12, minWidth: 20 }}>{i + 1}</span>
        <input
          value={f.label}
          onChange={e => setHeaderFields(prev => prev.map((item, idx) =>
            idx === i ? { ...item, label: e.target.value } : item
          ))}
          style={{ ...s.input, flex: 1 }}
          placeholder="Field name..." />
        <select
          value={f.type || 'text'}
          onChange={e => setHeaderFields(prev => prev.map((item, idx) =>
            idx === i ? { ...item, type: e.target.value } : item
          ))}
          style={{ ...s.input, width: 120, padding: '8px' }}>
          <option value="text">Text</option>
          <option value="number">Number</option>
          <option value="date">Date</option>
        </select>
        <button
          onClick={() => setHeaderFields(prev => prev.filter((_, idx) => idx !== i))}
          style={s.deleteBtn}>🗑️</button>
      </div>
    ))}
  </div>
</div>

    {/* Sections Preview */}
    {/* Sections Meta - EDITABLE */}
{sectionsMeta.length > 0 && (
  <div style={{ marginBottom: 20 }}>
    <p style={{ ...s.label, marginBottom: 10 }}>📂 Sections ({sectionsMeta.length})</p>
    {sectionsMeta.map((sec, si) => (
      <div key={si} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <input
            value={sec.name}
            onChange={e => setSectionsMeta(prev => prev.map((item, idx) =>
              idx === si ? { ...item, name: e.target.value } : item
            ))}
            style={{ ...s.input, fontWeight: 700, color: '#f97316', maxWidth: 200 }}
            placeholder="Section name..." />
          <span style={{ color: '#64748b', fontSize: 12 }}>
            {extractedQuestions.filter(q => q.section === sec.name).length} questions
          </span>
        </div>

        {/* Toggles */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
          <button
            onClick={() => setSectionsMeta(prev => prev.map((item, idx) =>
              idx === si ? { ...item, has_time_fields: !item.has_time_fields } : item
            ))}
            style={{ padding: '4px 12px', borderRadius: 20, border: '1px solid #334155', background: sec.has_time_fields ? '#3b82f622' : 'transparent', color: sec.has_time_fields ? '#3b82f6' : '#64748b', cursor: 'pointer', fontSize: 12 }}>
            ⏰ Time Tracking {sec.has_time_fields ? '✅' : '☐'}
          </button>
          <button
            onClick={() => setSectionsMeta(prev => prev.map((item, idx) =>
              idx === si ? { ...item, has_weather_fields: !item.has_weather_fields } : item
            ))}
            style={{ padding: '4px 12px', borderRadius: 20, border: '1px solid #334155', background: sec.has_weather_fields ? '#10b98122' : 'transparent', color: sec.has_weather_fields ? '#10b981' : '#64748b', cursor: 'pointer', fontSize: 12 }}>
            🌤️ Weather {sec.has_weather_fields ? '✅' : '☐'}
          </button>
        </div>

        {/* Signature Teams */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <p style={{ color: '#64748b', fontSize: 12 }}>✍️ Signature Teams:</p>
            <button
              onClick={() => setSectionsMeta(prev => prev.map((item, idx) =>
                idx === si ? { ...item, signature_teams: [...(item.signature_teams || []), 'New Team'] } : item
              ))}
              style={{ ...s.addBtn, fontSize: 11, padding: '3px 8px' }}>+ Add Team</button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(sec.signature_teams || []).map((team, ti) => (
              <div key={ti} style={{ display: 'flex', gap: 4, alignItems: 'center', background: '#1e293b', borderRadius: 8, padding: '4px 8px', border: '1px solid #334155' }}>
                <input
                  value={team}
                  onChange={e => setSectionsMeta(prev => prev.map((item, idx) =>
                    idx === si ? {
                      ...item,
                      signature_teams: item.signature_teams.map((t, ti2) =>
                        ti2 === ti ? e.target.value : t
                      )
                    } : item
                  ))}
                  style={{ background: 'transparent', border: 'none', color: '#f97316', fontSize: 12, outline: 'none', width: 100 }} />
                <button
                  onClick={() => setSectionsMeta(prev => prev.map((item, idx) =>
                    idx === si ? {
                      ...item,
                      signature_teams: item.signature_teams.filter((_, ti2) => ti2 !== ti)
                    } : item
                  ))}
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 12 }}>✕</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    ))}
  </div>
)}

    {/* Questions Editor */}
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <p style={s.label}>Questions ({extractedQuestions.length})</p>
        <button onClick={() => setExtractedQuestions([...extractedQuestions, {
          id: Date.now(), question: '', answer_type: 'yes_no_na',
          has_remarks: true, category: 'General', critical: false, section: 'Custom'
        }])} style={s.addBtn}>+ Add Question</button>
      </div>

      {extractedQuestions.map((q, i) => (
        <div key={q.id} style={{
          ...s.questionRow,
          borderLeft: q.critical ? '3px solid #ef4444' : '3px solid #334155'
        }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <span style={s.qNum}>{i + 1}</span>
              {q.section && (
                <span style={{ fontSize: 9, color: '#475569', textAlign: 'center', maxWidth: 40 }}>
                  {q.section}
                </span>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <input value={q.question}
                onChange={e => setExtractedQuestions(prev =>
                  prev.map((item, idx) => idx === i ? { ...item, question: e.target.value } : item)
                )}
                style={{ ...s.input, marginBottom: 6 }}
                placeholder="Question text..." />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <select value={q.category}
                  onChange={e => setExtractedQuestions(prev =>
                    prev.map((item, idx) => idx === i ? { ...item, category: e.target.value } : item)
                  )}
                  style={{ ...s.input, flex: 1, padding: '4px 8px', fontSize: 11 }}>
                  {['Safety', 'Quality', 'Compliance', 'General'].map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={q.answer_type}
                  onChange={e => setExtractedQuestions(prev =>
                    prev.map((item, idx) => idx === i ? { ...item, answer_type: e.target.value } : item)
                  )}
                  style={{ ...s.input, flex: 1, padding: '4px 8px', fontSize: 11 }}>
                  <option value="yes_no_na">Yes / No / NA</option>
                  <option value="yes_no">Yes / No</option>
                  <option value="text">Text Input</option>
                  <option value="number">Number</option>
                </select>
                <button
                  onClick={() => setExtractedQuestions(prev =>
                    prev.map((item, idx) => idx === i ? { ...item, critical: !item.critical } : item)
                  )}
                  style={{
                    padding: '4px 10px',
                    background: q.critical ? '#ef444422' : '#334155',
                    border: `1px solid ${q.critical ? '#ef4444' : '#475569'}`,
                    borderRadius: 6, color: q.critical ? '#ef4444' : '#64748b',
                    cursor: 'pointer', fontSize: 11
                  }}>
                  {q.critical ? '🔴 Critical' : '⚪ Normal'}
                </button>
              </div>
            </div>
          </div>
          <button onClick={() => setExtractedQuestions(prev => prev.filter((_, idx) => idx !== i))}
            style={s.deleteBtn}>🗑️</button>
        </div>
      ))}
    </div>
  </div>
)}

    {/* Step 4 - Save */}
    {extractedData && (
      <div style={{ ...s.card, marginTop: 20 }}>
        <h2 style={s.stepTitle}>
          <span style={s.stepNum}>4</span> Save as Checklist Template
        </h2>
        {msg && <p style={{ color: msg.includes('✅') ? '#10b981' : '#ef4444', fontSize: 13, marginBottom: 12 }}>{msg}</p>}
        <button onClick={handleSaveCustom} disabled={creating || !title || extractedQuestions.length === 0}
          style={{ ...s.btn, background: title ? '#f97316' : '#334155' }}>
          {creating ? 'Saving...' : '✅ Finalize and Create Checklist'}
        </button>
      </div>
    )}

    {/* Existing Templates */}
    {/* <div style={{ ...s.card, marginTop: 20 }}>
      <h2 style={s.cardTitle}>📚 Existing Templates ({templates.length})</h2>
      {templates.length === 0 ? (
        <div style={s.empty}>No templates yet.</div>
      ) : (
        templates.map(t => (
          <div key={t.id} style={s.assignRow}>
            <div style={s.assignInfo}>
              <span style={{ ...s.workBadge, background: '#f9731622', color: '#f97316' }}>{t.work_type}</span>
              <span style={s.assignTitle}>{t.title}</span>
              <span style={s.assignMeta}>{t.questions.length} questions</span>
            </div>
            <span style={{ color: '#475569', fontSize: 12 }}>#{t.id}</span>
          </div>
        ))
      )}
    </div> */}

    {/* Existing Templates */}
<div style={{ ...s.card, marginTop: 20 }}>
  <h2 style={s.cardTitle}>📚 Existing Templates ({templates.length})</h2>
  {templates.length === 0 ? (
    <div style={s.empty}>No templates yet. Upload a PDF above to create one.</div>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {templates.map(t => {
        const questions = (() => {
          try {
            const qs = typeof t.questions === 'string' ? JSON.parse(t.questions) : t.questions
            return Array.isArray(qs) ? qs : []
          } catch { return [] }
        })()
        const headerFields = (() => {
          try { return JSON.parse(t.header_fields || '[]') } catch { return [] }
        })()
        const sectionsMeta = (() => {
          try { return JSON.parse(t.sections_meta || '[]') } catch { return [] }
        })()
        const sections = [...new Set(questions.map(q => (typeof q === 'object' ? q.section : null)).filter(Boolean))]

        return (
          <div key={t.id} style={s.templateCard}>
            {/* Left Info */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <span style={{ ...s.workBadge, background: '#f9731622', color: '#f97316' }}>
                  {t.work_type}
                </span>
                <span style={{ color: '#475569', fontSize: 11 }}>#{t.id}</span>
              </div>
              <h3 style={{ color: '#f1f5f9', fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
                {t.title}
              </h3>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <span style={s.metaChip}>📋 {questions.length} questions</span>
                {sections.length > 0 && (
                  <span style={s.metaChip}>📂 {sections.length} sections: {sections.join(', ')}</span>
                )}
                {headerFields.length > 0 && (
                  <span style={s.metaChip}>🏷️ {headerFields.length} header fields</span>
                )}
                <span style={s.metaChip}>👤 {t.created_by}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
              <button onClick={() => setPreviewTemplate({ ...t, parsedQuestions: questions, parsedHeaderFields: headerFields, parsedSectionsMeta: sectionsMeta })}
                style={s.previewBtn}>
                👁️ Preview
              </button>
              <button onClick={() => handleDuplicate({ ...t, questions })}
                style={s.duplicateBtn}>
                📋 Duplicate
              </button>
              <button onClick={() => handleDeleteTemplate(t.id)}
                style={s.deleteTemplateBtn}>
                🗑️
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )}
</div>
  </>
)}

        {/* Assign Checklist Tab */}
        {tab === 'assign' && (
          <>
            <div style={s.header}>
              <h1 style={s.headerTitle}>📤 Assign Checklist</h1>
            </div>
            <div style={s.card}>
              {templates.length === 0 ? (
                <div style={s.empty}>No templates yet. Create a template first!</div>
              ) : (
                <>
                  <div style={s.field}>
                    <label style={s.label}>Select Template</label>
                    <select value={selectedTemplate} onChange={e => setSelectedTemplate(e.target.value)} style={s.input}>
                      <option value="">-- Select a checklist template --</option>
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.work_type} — {t.title}</option>
                      ))}
                    </select>
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>Assign To</label>
                    <select value={assignTo} onChange={e => setAssignTo(e.target.value)} style={s.input}>
                      {STAKEHOLDERS.map(s => <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>)}
                    </select>
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>Project Name</label>
                    <input value={projectName} onChange={e => setProjectName(e.target.value)}
                      placeholder="e.g. IIT Guwahati Academic Block A"
                      style={s.input} />
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>Due Date</label>
                    <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} style={s.input} />
                  </div>
                  {msg && <p style={{ color: msg.includes('✅') ? '#10b981' : '#ef4444', fontSize: 13, marginBottom: 12 }}>{msg}</p>}
                  <button onClick={handleAssign} disabled={assigning}
                    style={{ ...s.btn, background: '#f97316' }}>
                    {assigning ? 'Assigning...' : '📤 Assign to Stakeholder'}
                  </button>
                </>
              )}
            </div>
          </>
        )}

        {/* View Responses Tab */}
        {tab === 'responses' && (
  <>
    <div style={s.header}>
      <h1 style={s.headerTitle}>📋 Submitted Responses</h1>
    </div>
    {assignments.filter(a => a.status === 'submitted').length === 0 ? (
      <div style={s.card}><div style={s.empty}>No submissions yet.</div></div>
    ) : (
      assignments.filter(a => a.status === 'submitted').map(a => {
        // Safely parse responses
        let questionResponses = []
        let headerResponses = []
        try {
          const raw = typeof a.response?.responses === 'string'
            ? JSON.parse(a.response.responses)
            : a.response?.responses
          if (Array.isArray(raw)) {
            questionResponses = raw
          } else if (raw?.questions) {
            questionResponses = raw.questions
            headerResponses = raw.header || []
          }
        } catch { questionResponses = [] }

        let signatures = {}
try {
  const raw = typeof a.response?.responses === 'string'
    ? JSON.parse(a.response.responses)
    : a.response?.responses
  signatures = raw?.signatures || {}
} catch { signatures = {} }

        // Group questions by section
        const sectionGroups = {}
        questionResponses.forEach(r => {
          const sec = r.section || 'Checklist'
          if (!sectionGroups[sec]) sectionGroups[sec] = []
          sectionGroups[sec].push(r)
        })

        const totalIssues = questionResponses.filter(r => r.answer === 'No').length
        const isOpen = activeId === a.id

        return (
          <div key={a.id} style={{ ...s.card, marginBottom: 16 }}>
            {/* Card Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              onClick={() => setActiveId(isOpen ? null : a.id)}>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ ...s.workBadge, background: '#f9731622', color: '#f97316' }}>{a.work_type}</span>
                  <span style={{ ...s.workBadge, background: totalIssues > 0 ? '#ef444422' : '#10b98122', color: totalIssues > 0 ? '#ef4444' : '#10b981' }}>
                    {totalIssues > 0 ? `⚠️ ${totalIssues} Issues` : '✅ All Clear'}
                  </span>
                </div>
                <h3 style={{ color: '#f1f5f9', fontSize: 15, fontWeight: 700 }}>{a.title}</h3>
                <p style={{ color: '#64748b', fontSize: 12 }}>Submitted by {a.assigned_to} · {a.project_name}</p>
              </div>
              {/* <button style={{ padding: '8px 16px', background: '#334155', border: 'none', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 13 }}>
                {isOpen ? '▲ Close' : '▼ View Details'}
              </button> */}
              <div style={{ display: 'flex', gap: 8 }}>
  {a.response?.image_paths?.length > 0 && (
    <button
      onClick={e => { e.stopPropagation(); setImageGallery(a) }}
      style={{ padding: '8px 14px', background: '#3b82f622', border: '1px solid #3b82f644', borderRadius: 8, color: '#3b82f6', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
      📷 Images ({a.response.image_paths.length})
    </button>
  )}
  <button
    onClick={e => {
      e.stopPropagation()
      window.open(`http://localhost:8000/checklist/report/${a.id}`, '_blank')
    }}
    style={{ padding: '8px 14px', background: '#10b98122', border: '1px solid #10b98144', borderRadius: 8, color: '#10b981', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
    📄 Download Report
  </button>
  <button style={{ padding: '8px 16px', background: '#334155', border: 'none', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 13 }}>
    {isOpen ? '▲ Close' : '▼ View Details'}
  </button>
</div>
            </div>

            {/* Expanded Content */}
            {isOpen && (
              <div style={{ marginTop: 16, borderTop: '1px solid #334155', paddingTop: 16 }}>

                {/* 1. Project Information */}
                {headerResponses.length > 0 && (
                  <div style={{ background: '#0f172a', border: '1px solid #f9731633', borderRadius: 12, padding: 16, marginBottom: 24 }}>
                    <p style={{ color: '#f97316', fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
                      📋 Project Information
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                      {headerResponses.map((h, i) => (
                        <div key={i} style={{ background: '#1e293b', borderRadius: 8, padding: '8px 12px' }}>
                          <p style={{ color: '#64748b', fontSize: 11 }}>{h.label}</p>
                          <p style={{ color: '#f1f5f9', fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                            {h.value || '—'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Summary */}
                {a.response?.ai_summary && (
                  <div style={{ ...s.aiBox, marginBottom: 24 }}>
                    <p style={{ color: '#64748b', fontSize: 11, marginBottom: 6 }}>🤖 AI Inspection Summary:</p>
                    <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6 }}>
                      {a.response.ai_summary.replace(/\*\*/g, '')}
                    </p>
                  </div>
                )}

                {/* 2. Section by Section */}
                {Object.entries(sectionGroups).map(([sectionName, sectionQs]) => {
                  const yesItems = sectionQs.filter(r => r.answer === 'Yes')
                  const noItems = sectionQs.filter(r => r.answer === 'No')
                  const naItems = sectionQs.filter(r => r.answer === 'NA')

                  // Find section meta for signature teams
                  const secMeta = (a.sections_meta || []).find(s => s.name === sectionName)

                  return (
                    <div key={sectionName} style={{ marginBottom: 28 }}>
                      {/* Section Header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                        <div style={{ background: '#f9731622', border: '1px solid #f9731644', borderRadius: 20, padding: '4px 16px' }}>
                          <p style={{ color: '#f97316', fontSize: 14, fontWeight: 700 }}>{sectionName}</p>
                        </div>
                        <p style={{ color: '#64748b', fontSize: 12 }}>
                          ✅ {yesItems.length} · ❌ {noItems.length} · — {naItems.length}
                        </p>
                      </div>

                      {/* Left / Right split */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 12 }}>
                        {/* Passed */}
                        <div style={{ background: '#10b98111', border: '1px solid #10b98133', borderRadius: 12, padding: 16 }}>
                          <h4 style={{ color: '#10b981', fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                            ✅ Passed ({yesItems.length})
                          </h4>
                          {yesItems.length === 0 ? (
                            <p style={{ color: '#475569', fontSize: 13 }}>None passed in this section.</p>
                          ) : yesItems.map((r, i) => (
                            <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #10b98122' }}>
                              <p style={{ color: '#94a3b8', fontSize: 13 }}>✓ {r.question}</p>
                              {r.remark && <p style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>💬 {r.remark}</p>}
                              {r.inspected_by && <p style={{ color: '#475569', fontSize: 10, marginTop: 2 }}>👤 {r.inspected_by}</p>}
                            </div>
                          ))}
                          {/* NA items shown at bottom of passed */}
                          {naItems.length > 0 && (
                            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #10b98122' }}>
                              <p style={{ color: '#64748b', fontSize: 11, marginBottom: 6 }}>— Not Applicable ({naItems.length})</p>
                              {naItems.map((r, i) => (
                                <p key={i} style={{ color: '#475569', fontSize: 12, marginBottom: 4 }}>— {r.question}</p>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Issues */}
                        <div style={{ background: '#ef444411', border: '1px solid #ef444433', borderRadius: 12, padding: 16 }}>
                          <h4 style={{ color: '#ef4444', fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                            ❌ Issues Found ({noItems.length})
                          </h4>
                          {noItems.length === 0 ? (
                            <p style={{ color: '#475569', fontSize: 13 }}>No issues in this section! ✅</p>
                          ) : noItems.map((r, i) => (
                            <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid #ef444422' }}>
                              <p style={{ color: '#fca5a5', fontSize: 13, fontWeight: 500 }}>✗ {r.question}</p>
                              {r.remark && <p style={{ color: '#f87171', fontSize: 11, marginTop: 4 }}>💬 {r.remark}</p>}
                              {r.critical && (
                                <p style={{ color: '#ef4444', fontSize: 11, fontWeight: 600, marginTop: 4 }}>🔴 Critical Item</p>
                              )}
                              {r.inspected_by && <p style={{ color: '#475569', fontSize: 10, marginTop: 2 }}>👤 {r.inspected_by}</p>}
                              <div style={{ marginTop: 8, padding: '6px 10px', background: '#ef444422', borderRadius: 6, border: '1px dashed #ef444444' }}>
                                <p style={{ color: '#f87171', fontSize: 11, fontWeight: 600 }}>🔧 Action Required</p>
                                <p style={{ color: '#94a3b8', fontSize: 11 }}>Corrective action needed</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Signature Block for this section */}
                      {secMeta?.signature_teams?.length > 0 && (
  <div style={{ background: '#0f172a', border: '1px dashed #334155', borderRadius: 10, padding: 16 }}>
    <p style={{ color: '#64748b', fontSize: 12, fontWeight: 600, marginBottom: 10 }}>
      ✍️ {sectionName} Signature Block
    </p>
    <div style={{ display: 'flex', gap: 16 }}>
      {secMeta.signature_teams.map((team, ti) => {
        const sigData = signatures[sectionName]?.[ti] || {}
        return (
          <div key={ti} style={{ flex: 1, background: '#1e293b', borderRadius: 8, padding: '10px 12px' }}>
            <p style={{ color: '#f97316', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>{team}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <p style={{ color: '#64748b', fontSize: 11 }}>Name:</p>
              <p style={{ color: sigData.name ? '#f1f5f9' : '#475569', fontSize: 11, fontWeight: sigData.name ? 600 : 400 }}>
                {sigData.name || '_______________'}
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <p style={{ color: '#64748b', fontSize: 11 }}>Signature:</p>
              <p style={{ color: sigData.signature ? '#f1f5f9' : '#475569', fontSize: 11, fontWeight: sigData.signature ? 600 : 400 }}>
                {sigData.signature || '___________'}
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <p style={{ color: '#64748b', fontSize: 11 }}>Date:</p>
              <p style={{ color: sigData.date ? '#f1f5f9' : '#475569', fontSize: 11, fontWeight: sigData.date ? 600 : 400 }}>
                {sigData.date || '_______________'}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  </div>
)}

                      {/* Section divider */}
                      <div style={{ height: 1, background: '#1e293b', marginTop: 20 }} />
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })
    )}
  </>
)}
      </div>
    </div>
    {/* PREVIEW MODAL */}
{previewTemplate && (
  <div style={s.modalOverlay} onClick={() => setPreviewTemplate(null)}>
    <div style={s.modalBox} onClick={e => e.stopPropagation()}>
      <div style={s.modalHeader}>
        <div>
          <span style={{ ...s.workBadge, background: '#f9731622', color: '#f97316', marginBottom: 6, display: 'inline-block' }}>
            {previewTemplate.work_type}
          </span>
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700 }}>{previewTemplate.title}</h2>
          <p style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>
            {previewTemplate.parsedQuestions.length} questions
            {previewTemplate.parsedHeaderFields.length > 0 && ` · ${previewTemplate.parsedHeaderFields.length} header fields`}
          </p>
        </div>
        <button onClick={() => setPreviewTemplate(null)} style={s.closeBtn}>✕</button>
      </div>

      <div style={s.modalBody}>
        {/* Header Fields */}
        {previewTemplate.parsedHeaderFields.length > 0 && (
          <div style={s.previewSection}>
            <h3 style={s.previewSectionTitle}>📋 Header Fields</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {previewTemplate.parsedHeaderFields.map((f, i) => (
                <div key={i} style={s.previewFieldChip}>
                  <span style={{ color: '#94a3b8', fontSize: 12 }}>{f.label}</span>
                  <span style={{ color: '#475569', fontSize: 11 }}>({f.type || 'text'})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Questions grouped by section */}
        {(() => {
          const groups = {}
          previewTemplate.parsedQuestions.forEach((q, i) => {
            const sec = (typeof q === 'object' ? q.section : null) || 'Checklist'
            if (!groups[sec]) groups[sec] = []
            groups[sec].push({ ...q, idx: i })
          })
          return Object.entries(groups).map(([secName, qs]) => (
            <div key={secName} style={s.previewSection}>
              <h3 style={s.previewSectionTitle}>
                <span style={{ background: '#f9731622', color: '#f97316', padding: '3px 12px', borderRadius: 20, fontSize: 13 }}>
                  {secName}
                </span>
                <span style={{ color: '#475569', fontSize: 12 }}>{qs.length} questions</span>
              </h3>
              {qs.map((q, qi) => (
                <div key={qi} style={{ ...s.previewQuestion, borderLeft: q.critical ? '3px solid #ef4444' : '3px solid #334155' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <span style={s.qNum}>{q.idx + 1}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ color: '#cbd5e1', fontSize: 13, lineHeight: 1.5 }}>
                        {typeof q === 'string' ? q : q.question}
                      </p>
                      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                        <span style={s.metaChip}>{q.answer_type || 'yes_no_na'}</span>
                        {q.category && <span style={s.metaChip}>{q.category}</span>}
                        {q.critical && <span style={{ ...s.metaChip, color: '#ef4444' }}>🔴 Critical</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))
        })()}

        {/* Signature blocks */}
        {previewTemplate.parsedSectionsMeta.length > 0 && (
          <div style={s.previewSection}>
            <h3 style={s.previewSectionTitle}>✍️ Signature Blocks</h3>
            {previewTemplate.parsedSectionsMeta.map((sec, i) => (
              sec.signature_teams?.length > 0 && (
                <div key={i} style={{ marginBottom: 8 }}>
                  <p style={{ color: '#f97316', fontSize: 12, marginBottom: 4 }}>{sec.name}</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {sec.signature_teams.map((team, ti) => (
                      <span key={ti} style={s.previewFieldChip}>{team}</span>
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        )}
      </div>

      {/* Modal Footer */}
      <div style={s.modalFooter}>
        <button onClick={() => {
          handleDuplicate({ ...previewTemplate, questions: previewTemplate.parsedQuestions })
          setPreviewTemplate(null)
        }} style={s.duplicateBtn}>
          📋 Duplicate & Edit
        </button>
        <button onClick={() => {
          setSelectedTemplate(String(previewTemplate.id))
          setTab('assign')
          setPreviewTemplate(null)
        }} style={{ ...s.btn, background: '#f97316', width: 'auto', padding: '10px 24px' }}>
          ✅ Use This Template
        </button>
      </div>
    </div>
  </div>
)}

{/* DUPLICATE MODAL */}
{duplicateTemplate && (
  <div style={s.modalOverlay} onClick={() => setDuplicateTemplate(null)}>
    <div style={s.modalBox} onClick={e => e.stopPropagation()}>
      <div style={s.modalHeader}>
        <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700 }}>📋 Duplicate Template</h2>
        <button onClick={() => setDuplicateTemplate(null)} style={s.closeBtn}>✕</button>
      </div>

      <div style={s.modalBody}>
        <div style={s.field}>
          <label style={s.label}>New Title</label>
          <input value={dupTitle} onChange={e => setDupTitle(e.target.value)}
            style={s.input} placeholder="Enter new title..." />
        </div>
        <div style={s.field}>
          <label style={s.label}>Work Type</label>
          <select value={dupWorkType} onChange={e => setDupWorkType(e.target.value)} style={s.input}>
            {WORK_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>

        {/* Questions Editor */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <label style={s.label}>Questions ({dupQuestions.length})</label>
            <button onClick={() => setDupQuestions([...dupQuestions, {
              id: Date.now(), question: '', answer_type: 'yes_no_na',
              category: 'General', critical: false, section: 'Checklist'
            }])} style={s.addBtn}>+ Add</button>
          </div>
          <div style={{ maxHeight: 350, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {dupQuestions.map((q, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, background: '#0f172a', borderRadius: 8, padding: 10, border: '1px solid #334155' }}>
                <span style={s.qNum}>{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <input value={typeof q === 'string' ? q : q.question}
                    onChange={e => setDupQuestions(prev => prev.map((item, idx) =>
                      idx === i ? { ...(typeof item === 'string' ? { question: item, answer_type: 'yes_no_na', category: 'General', critical: false } : item), question: e.target.value } : item
                    ))}
                    style={{ ...s.input, marginBottom: 6 }}
                    placeholder="Question text..." />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <select value={typeof q === 'object' ? q.answer_type : 'yes_no_na'}
                      onChange={e => setDupQuestions(prev => prev.map((item, idx) =>
                        idx === i ? { ...item, answer_type: e.target.value } : item
                      ))}
                      style={{ ...s.input, flex: 1, padding: '4px 8px', fontSize: 11 }}>
                      <option value="yes_no_na">Yes / No / NA</option>
                      <option value="yes_no">Yes / No</option>
                      <option value="text">Text Input</option>
                      <option value="number">Number</option>
                    </select>
                    <select value={typeof q === 'object' ? (q.category || 'General') : 'General'}
                      onChange={e => setDupQuestions(prev => prev.map((item, idx) =>
                        idx === i ? { ...item, category: e.target.value } : item
                      ))}
                      style={{ ...s.input, flex: 1, padding: '4px 8px', fontSize: 11 }}>
                      {['Safety', 'Quality', 'Compliance', 'General'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={() => setDupQuestions(prev => prev.filter((_, idx) => idx !== i))}
                  style={s.deleteBtn}>🗑️</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={s.modalFooter}>
        {dupMsg && <p style={{ color: dupMsg.includes('✅') ? '#10b981' : '#ef4444', fontSize: 13 }}>{dupMsg}</p>}
        <button onClick={() => setDuplicateTemplate(null)} style={s.cancelBtn}>Cancel</button>
        <button onClick={handleSaveDuplicate} disabled={dupSaving}
          style={{ ...s.btn, background: '#f97316', width: 'auto', padding: '10px 24px' }}>
          {dupSaving ? 'Saving...' : '💾 Save New Template'}
        </button>
      </div>
    </div>
  </div>
)}

{/* IMAGE GALLERY MODAL */}
{imageGallery && (
  <div style={s.modalOverlay} onClick={() => setImageGallery(null)}>
    <div style={s.modalBox} onClick={e => e.stopPropagation()}>
      <div style={s.modalHeader}>
        <div>
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700 }}>
            📷 Site Images
          </h2>
          <p style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>
            {imageGallery.title} · {imageGallery.assigned_to} · {imageGallery.project_name}
          </p>
        </div>
        <button onClick={() => setImageGallery(null)} style={s.closeBtn}>✕</button>
      </div>

      <div style={s.modalBody}>
        {imageGallery.response?.image_paths?.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {imageGallery.response.image_paths.map((imgPath, i) => (
              <div key={i} style={{ background: '#0f172a', borderRadius: 12, overflow: 'hidden', border: '1px solid #334155' }}>
                <img
                  src={`http://localhost:8000/uploads/${imgPath}`}
                  alt={`site-${i + 1}`}
                  style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }}
                  onError={e => { e.target.src = ''; e.target.style.display = 'none' }} />
                <div style={{ padding: '8px 12px' }}>
                  <p style={{ color: '#64748b', fontSize: 11 }}>Image {i + 1}</p>
                  <a 
                    href={`http://localhost:8000/uploads/${imgPath}`}
                    download
                    style={{ color: '#3b82f6', fontSize: 11, textDecoration: 'none' }}
                  >
                    ⬇️ Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={s.empty}>No images uploaded for this submission.</div>
        )}
      </div>

      <div style={s.modalFooter}>
        <button onClick={() => setImageGallery(null)} style={s.cancelBtn}>Close</button>
      </div>
    </div>
  </div>
)}

</>
  )
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: '#0f172a' },
  sidebar: { width: 220, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0 },
  sidebarTop: { padding: '0 20px 24px', borderBottom: '1px solid #334155', textAlign: 'center' },
  logo: { fontSize: 36 }, logoText: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginTop: 4 },
  adminBadge: { marginTop: 8, padding: '4px 12px', background: '#f9731622', color: '#f97316', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  nav: { flex: 1, padding: '16px 0' },
  navBtn: { width: '100%', padding: '12px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, display: 'flex', gap: 10, alignItems: 'center' },
  sidebarBottom: { padding: '16px 20px', borderTop: '1px solid #334155' },
  logoutBtn: { width: '100%', padding: 8, background: 'transparent', border: '1px solid #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 13 },
  main: { flex: 1, padding: 32, overflowY: 'auto' },
  header: { marginBottom: 24 },
  headerTitle: { fontSize: 24, fontWeight: 700, color: '#f1f5f9' },
  headerSub: { fontSize: 13, color: '#64748b', marginTop: 4 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: '20px 16px', textAlign: 'center' },
  statIcon: { fontSize: 28, marginBottom: 8 },
  statValue: { fontSize: 28, fontWeight: 700, marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#64748b' },
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 24 },
  cardTitle: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 6, fontWeight: 500 },
  input: { width: '100%', padding: '10px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' },
  btn: { width: '100%', padding: 12, border: 'none', borderRadius: 10, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  assignRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #334155' },
  assignInfo: { display: 'flex', flexDirection: 'column', gap: 4 },
  assignTitle: { color: '#f1f5f9', fontSize: 14, fontWeight: 600 },
  assignMeta: { color: '#64748b', fontSize: 12 },
  workBadge: { display: 'inline-block', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600, marginBottom: 4 },
  statusBadge: { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  previewBox: { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: 16 },
  previewQuestion: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1e293b', color: '#94a3b8', fontSize: 13 },
  previewAnswer: { color: '#475569', fontSize: 12, marginLeft: 8 },
  aiBox: { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: 12 },
  empty: { color: '#475569', fontSize: 14, textAlign: 'center', padding: 24 },
  stepTitle: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 },
stepNum: { background: '#f97316', color: '#fff', width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0 },
uploadBox: { background: '#0f172a', border: '1px dashed #334155', borderRadius: 8, padding: 16 },
aiSuggestion: { background: '#f9731611', border: '1px solid #f9731633', borderRadius: 8, padding: 12, marginBottom: 12 },
questionRow: { display: 'flex', gap: 10, alignItems: 'flex-start', background: '#0f172a', borderRadius: 10, padding: 12, marginBottom: 8, border: '1px solid #334155' },
qNum: { background: '#334155', color: '#94a3b8', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0, marginTop: 8 },
addBtn: { padding: '6px 14px', background: '#f9731622', border: '1px solid #f97316', borderRadius: 8, color: '#f97316', cursor: 'pointer', fontSize: 12, fontWeight: 600 },
deleteBtn: { padding: '6px 10px', background: '#ef444422', border: '1px solid #ef444444', borderRadius: 8, color: '#ef4444', cursor: 'pointer', fontSize: 14, flexShrink: 0 },
statChip: { background: '#f9731622', border: '1px solid #f9731633', borderRadius: 20, padding: '3px 10px', color: '#f97316', fontSize: 11, fontWeight: 600 },
fieldChip: { background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '3px 8px', color: '#94a3b8', fontSize: 11 },
sectionChip: { background: '#f9731611', border: '1px solid #f9731633', borderRadius: 10, padding: '8px 12px', minWidth: 100 },
templateCard: { display: 'flex', alignItems: 'center', gap: 16, background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: '16px 20px', transition: 'border-color 0.2s' },
metaChip: { background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: '2px 8px', color: '#64748b', fontSize: 11 },
previewBtn: { padding: '8px 14px', background: '#3b82f622', border: '1px solid #3b82f644', borderRadius: 8, color: '#3b82f6', cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' },
duplicateBtn: { padding: '8px 14px', background: '#8b5cf622', border: '1px solid #8b5cf644', borderRadius: 8, color: '#8b5cf6', cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' },
deleteTemplateBtn: { padding: '8px 12px', background: '#ef444422', border: '1px solid #ef444444', borderRadius: 8, color: '#ef4444', cursor: 'pointer', fontSize: 14 },
modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 },
modalBox: { background: '#1e293b', border: '1px solid #334155', borderRadius: 20, width: '100%', maxWidth: 700, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' },
modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '24px 28px 16px', borderBottom: '1px solid #334155' },
modalBody: { flex: 1, overflowY: 'auto', padding: '20px 28px' },
modalFooter: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: '16px 28px', borderTop: '1px solid #334155' },
closeBtn: { background: '#334155', border: 'none', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 18, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' },
cancelBtn: { padding: '10px 20px', background: 'transparent', border: '1px solid #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 13 },
previewSection: { marginBottom: 20 },
previewSectionTitle: { display: 'flex', alignItems: 'center', gap: 10, color: '#f1f5f9', fontSize: 14, fontWeight: 700, marginBottom: 12 },
previewQuestion: { background: '#0f172a', borderRadius: 8, padding: '10px 12px', marginBottom: 8, border: '1px solid #334155' },
previewFieldChip: { background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '4px 10px', display: 'flex', gap: 6, alignItems: 'center' },
}


// -------------------------------------------------------------------

// import { useState, useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'

// const WORK_TYPES = ['Brickwork', 'Concrete', 'Plaster', 'Tiles', 'Steel Fabrication']
// const STAKEHOLDERS = ['contractor', 'engineer', 'architect', 'project_manager', 'client']

// export default function Admin() {
//   const navigate = useNavigate()

//   const [tab, setTab] = useState('dashboard')
//   const [templates, setTemplates] = useState([])
//   const [assignments, setAssignments] = useState([])

//   const [workType, setWorkType] = useState('Brickwork')
//   const [title, setTitle] = useState('')
//   const [assignTo, setAssignTo] = useState('contractor')
//   const [projectName, setProjectName] = useState('')
//   const [dueDate, setDueDate] = useState('')
//   const [selectedTemplate, setSelectedTemplate] = useState('')
//   const [creating, setCreating] = useState(false)
//   const [assigning, setAssigning] = useState(false)
//   const [msg, setMsg] = useState('')
//   const [activeId, setActiveId] = useState(null)

//   const [checklistFile, setChecklistFile] = useState(null)
//   const [extractingChecklist, setExtractingChecklist] = useState(false)
//   const [aiChecklistDraft, setAiChecklistDraft] = useState({
//     title: '',
//     work_type: 'Brickwork',
//     description: '',
//     questions: []
//   })

//   useEffect(() => {
//     fetchTemplates()
//     fetchAssignments()
//   }, [])

//   async function fetchTemplates() {
//     try {
//       const res = await fetch('http://127.0.0.1:8000/checklist/templates')
//       const data = await res.json()
//       setTemplates(Array.isArray(data) ? data : [])
//     } catch (err) {
//       console.error(err)
//     }
//   }

//   async function fetchAssignments() {
//     try {
//       const res = await fetch('http://127.0.0.1:8000/checklist/assignments/all/list')
//       const data = await res.json()
//       setAssignments(Array.isArray(data) ? data : [])
//     } catch (err) {
//       console.error(err)
//     }
//   }

//   function onChecklistFileChange(e) {
//     const file = e.target.files?.[0]
//     if (!file) return
//     setChecklistFile(file)
//     setMsg('')
//   }

//   async function extractChecklistFromPdf() {
//     if (!checklistFile) {
//       setMsg('Please upload a PDF first.')
//       return
//     }

//     try {
//       setExtractingChecklist(true)
//       setMsg('Extracting checklist from PDF...')

//       const formData = new FormData()
//       formData.append('file', checklistFile)
//       formData.append('work_type', workType)

//       const res = await fetch('http://127.0.0.1:8000/checklist/extract-from-pdf', {
//         method: 'POST',
//         body: formData
//       })

//       const data = await res.json()

//       if (!res.ok) {
//         throw new Error(data.detail || data.message || 'Failed to extract checklist')
//       }

//       setAiChecklistDraft({
//         title: data.title || '',
//         work_type: data.work_type || workType,
//         description: data.description || '',
//         questions: Array.isArray(data.questions) ? data.questions : []
//       })

//       setTitle(data.title || '')
//       setWorkType(data.work_type || workType)
//       setMsg('Checklist extracted. Review and finalize it below.')
//     } catch (err) {
//       console.error(err)
//       setMsg(err.message || 'Failed to extract checklist from PDF.')
//     } finally {
//       setExtractingChecklist(false)
//     }
//   }

//   function updateDraftField(field, value) {
//     setAiChecklistDraft((prev) => ({
//       ...prev,
//       [field]: value
//     }))
//   }

//   function updateQuestion(index, field, value) {
//     setAiChecklistDraft((prev) => {
//       const updated = [...prev.questions]
//       updated[index] = { ...updated[index], [field]: value }
//       return { ...prev, questions: updated }
//     })
//   }

//   function addQuestion() {
//     setAiChecklistDraft((prev) => ({
//       ...prev,
//       questions: [
//         ...prev.questions,
//         {
//           question: '',
//           answer_type: 'yes_no',
//           required: true,
//           remarks_required: false
//         }
//       ]
//     }))
//   }

//   function removeQuestion(index) {
//     setAiChecklistDraft((prev) => ({
//       ...prev,
//       questions: prev.questions.filter((_, i) => i !== index)
//     }))
//   }

//   async function finalizeChecklistTemplate() {
//     if (!aiChecklistDraft.title.trim()) {
//       setMsg('Checklist title is required.')
//       return
//     }

//     if (!aiChecklistDraft.questions.length) {
//       setMsg('At least one checklist question is required.')
//       return
//     }

//     try {
//       setCreating(true)
//       setMsg('Saving checklist template...')

//       const payload = {
//         title: aiChecklistDraft.title,
//         work_type: aiChecklistDraft.work_type,
//         description: aiChecklistDraft.description,
//         questions: aiChecklistDraft.questions
//           .filter((q) => q.question?.trim())
//           .map((q, index) => ({
//             order_no: index + 1,
//             question: q.question.trim(),
//             answer_type: q.answer_type || 'yes_no',
//             required: Boolean(q.required),
//             remarks_required: Boolean(q.remarks_required)
//           }))
//       }

//       const res = await fetch('http://127.0.0.1:8000/checklist/templates/create-ai', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(payload)
//       })

//       const data = await res.json()

//       if (!res.ok) {
//         throw new Error(data.detail || data.message || 'Failed to save checklist template')
//       }

//       setMsg('Checklist template created successfully.')
//       setChecklistFile(null)
//       setAiChecklistDraft({
//         title: '',
//         work_type: 'Brickwork',
//         description: '',
//         questions: []
//       })
//       setTitle('')
//       fetchTemplates()
//     } catch (err) {
//       console.error(err)
//       setMsg(err.message || 'Failed to save checklist template.')
//     } finally {
//       setCreating(false)
//     }
//   }

//   async function assignChecklist() {
//     if (!selectedTemplate || !assignTo || !projectName || !dueDate) {
//       setMsg('Please fill all assignment fields.')
//       return
//     }

//     try {
//       setAssigning(true)
//       setMsg('Assigning checklist...')

//       const res = await fetch('http://127.0.0.1:8000/checklist/assign', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           template_id: Number(selectedTemplate),
//           assigned_to: assignTo,
//           project_name: projectName,
//           due_date: dueDate
//         })
//       })

//       const data = await res.json()

//       if (!res.ok) {
//         throw new Error(data.detail || data.message || 'Failed to assign checklist')
//       }

//       setMsg('Checklist assigned successfully.')
//       setSelectedTemplate('')
//       setProjectName('')
//       setDueDate('')
//       fetchAssignments()
//     } catch (err) {
//       console.error(err)
//       setMsg(err.message || 'Failed to assign checklist.')
//     } finally {
//       setAssigning(false)
//     }
//   }

//   return (
//     <div className="admin-page">
//       <aside className="admin-sidebar">
//         <div className="brand">ConstructAI</div>

//         <button onClick={() => setTab('dashboard')}>Dashboard</button>
//         <button onClick={() => setTab('create')}>Create Checklist</button>
//         <button onClick={() => setTab('assign')}>Assign Checklist</button>
//         <button onClick={() => setTab('responses')}>View Responses</button>
//         <button onClick={() => navigate('/')}>Logout</button>
//       </aside>

//       <main className="admin-content">
//         {msg && <div className="admin-message">{msg}</div>}

//         {tab === 'create' && (
//           <section className="admin-card">
//             <h2>Create Checklist Template</h2>

//             <div className="step-box">
//               <h3>Step 1: Upload PDF</h3>
//               <div className="form-group">
//                 <label>Work Type</label>
//                 <select value={workType} onChange={(e) => setWorkType(e.target.value)}>
//                   {WORK_TYPES.map((item) => (
//                     <option key={item} value={item}>
//                       {item}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="form-group">
//                 <label>Checklist PDF</label>
//                 <input type="file" accept=".pdf" onChange={onChecklistFileChange} />
//               </div>

//               <button
//                 className="primary-btn"
//                 onClick={extractChecklistFromPdf}
//                 disabled={extractingChecklist}
//               >
//                 {extractingChecklist ? 'Extracting...' : 'Step 2: AI Extract Checklist'}
//               </button>
//             </div>

//             <div className="step-box">
//               <h3>Step 3: Admin Reviews and Edits</h3>

//               <div className="form-group">
//                 <label>Checklist Title</label>
//                 <input
//                   type="text"
//                   value={aiChecklistDraft.title}
//                   onChange={(e) => updateDraftField('title', e.target.value)}
//                   placeholder="Checklist title"
//                 />
//               </div>

//               <div className="form-group">
//                 <label>Work Type</label>
//                 <select
//                   value={aiChecklistDraft.work_type}
//                   onChange={(e) => updateDraftField('work_type', e.target.value)}
//                 >
//                   {WORK_TYPES.map((item) => (
//                     <option key={item} value={item}>
//                       {item}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="form-group">
//                 <label>Description</label>
//                 <textarea
//                   rows="3"
//                   value={aiChecklistDraft.description}
//                   onChange={(e) => updateDraftField('description', e.target.value)}
//                   placeholder="Optional description"
//                 />
//               </div>

//               <div className="questions-list">
//                 {aiChecklistDraft.questions.map((q, index) => (
//                   <div className="question-card" key={index}>
//                     <div className="form-group">
//                       <label>Question {index + 1}</label>
//                       <input
//                         type="text"
//                         value={q.question || ''}
//                         onChange={(e) => updateQuestion(index, 'question', e.target.value)}
//                         placeholder="Enter checklist question"
//                       />
//                     </div>

//                     <div className="question-grid">
//                       <div className="form-group">
//                         <label>Answer Type</label>
//                         <select
//                           value={q.answer_type || 'yes_no'}
//                           onChange={(e) => updateQuestion(index, 'answer_type', e.target.value)}
//                         >
//                           <option value="yes_no">Yes / No</option>
//                           <option value="text">Text</option>
//                           <option value="number">Number</option>
//                           <option value="yes_no_remarks">Yes / No + Remarks</option>
//                         </select>
//                       </div>

//                       <div className="form-check">
//                         <label>
//                           <input
//                             type="checkbox"
//                             checked={Boolean(q.required)}
//                             onChange={(e) => updateQuestion(index, 'required', e.target.checked)}
//                           />
//                           Required
//                         </label>
//                       </div>

//                       <div className="form-check">
//                         <label>
//                           <input
//                             type="checkbox"
//                             checked={Boolean(q.remarks_required)}
//                             onChange={(e) =>
//                               updateQuestion(index, 'remarks_required', e.target.checked)
//                             }
//                           />
//                           Remarks Required
//                         </label>
//                       </div>
//                     </div>

//                     <button
//                       type="button"
//                       className="danger-btn"
//                       onClick={() => removeQuestion(index)}
//                     >
//                       Remove Question
//                     </button>
//                   </div>
//                 ))}
//               </div>

//               <button type="button" className="secondary-btn" onClick={addQuestion}>
//                 + Add Question
//               </button>
//             </div>

//             <div className="step-box">
//               <h3>Step 4: Save as Checklist Template</h3>
//               <button
//                 className="primary-btn"
//                 onClick={finalizeChecklistTemplate}
//                 disabled={creating}
//               >
//                 {creating ? 'Saving...' : 'Finalize and Create Checklist'}
//               </button>
//             </div>

//             <div className="admin-card" style={{ marginTop: '24px' }}>
//               <h3>Existing Templates ({templates.length})</h3>
//               {templates.map((template) => (
//                 <div className="template-row" key={template.id}>
//                   <strong>{template.title}</strong>
//                   <span>{template.work_type}</span>
//                 </div>
//               ))}
//             </div>
//           </section>
//         )}

//         {tab === 'assign' && (
//           <section className="admin-card">
//             <h2>Assign Checklist</h2>

//             <div className="form-group">
//               <label>Select Template</label>
//               <select value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value)}>
//                 <option value="">-- Select a checklist template --</option>
//                 {templates.map((template) => (
//                   <option key={template.id} value={template.id}>
//                     {template.title} ({template.work_type})
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Assign To</label>
//               <select value={assignTo} onChange={(e) => setAssignTo(e.target.value)}>
//                 {STAKEHOLDERS.map((role) => (
//                   <option key={role} value={role}>
//                     {role.toUpperCase()}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Project Name</label>
//               <input
//                 type="text"
//                 value={projectName}
//                 onChange={(e) => setProjectName(e.target.value)}
//                 placeholder="Project name"
//               />
//             </div>

//             <div className="form-group">
//               <label>Due Date</label>
//               <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
//             </div>

//             <button className="primary-btn" onClick={assignChecklist} disabled={assigning}>
//               {assigning ? 'Assigning...' : 'Assign to Stakeholder'}
//             </button>
//           </section>
//         )}

//         {tab === 'dashboard' && (
//           <section className="admin-card">
//             <h2>Admin Dashboard</h2>
//             <p>Templates: {templates.length}</p>
//             <p>Assignments: {assignments.length}</p>
//           </section>
//         )}

//         {tab === 'responses' && (
//           <section className="admin-card">
//             <h2>Submitted Responses</h2>
//             {assignments.map((item) => (
//               <div key={item.id} className="template-row">
//                 <strong>{item.project_name}</strong>
//                 <span>{item.status}</span>
//               </div>
//             ))}
//           </section>
//         )}
//       </main>
//     </div>
//   )
// }