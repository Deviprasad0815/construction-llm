import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const roleConfig = {
  client: {
    label: 'Client', icon: '🏢', color: '#3b82f6',
    stats: [
      { label: 'Active Projects', value: '3', icon: '📁' },
      { label: 'Pending Approvals', value: '2', icon: '⏳' },
      { label: 'Documents Uploaded', value: '14', icon: '📄' },
      { label: 'Open Queries', value: '5', icon: '💬' },
    ],
    tasks: [
      { text: 'Review feasibility report from Architect', status: 'pending', priority: 'high' },
      { text: 'Approve revised project budget', status: 'pending', priority: 'high' },
      { text: 'Submit site requirements document', status: 'done', priority: 'medium' },
      { text: 'Review structural analysis from Engineer', status: 'pending', priority: 'medium' },
    ]
  },
  architect: {
    label: 'Architect', icon: '📐', color: '#8b5cf6',
    stats: [
      { label: 'Design Revisions', value: '6', icon: '✏️' },
      { label: 'Drawings Uploaded', value: '23', icon: '🗂️' },
      { label: 'Pending Reviews', value: '3', icon: '⏳' },
      { label: 'Client Queries', value: '4', icon: '💬' },
    ],
    tasks: [
      { text: 'Upload revised facade drawings (REV-03)', status: 'pending', priority: 'high' },
      { text: 'Review structural clash report from Engineer', status: 'pending', priority: 'high' },
      { text: 'Submit BIM model for Phase 1', status: 'done', priority: 'medium' },
      { text: 'Respond to client query on material change', status: 'pending', priority: 'low' },
    ]
  },
  engineer: {
    label: 'Engineer', icon: '⚙️', color: '#f59e0b',
    stats: [
      { label: 'Structural Checks', value: '11', icon: '🔩' },
      { label: 'Reports Generated', value: '8', icon: '📊' },
      { label: 'Compliance Issues', value: '1', icon: '⚠️' },
      { label: 'Pending Reviews', value: '3', icon: '⏳' },
    ],
    tasks: [
      { text: 'Check foundation design for grid B4-B8', status: 'pending', priority: 'high' },
      { text: 'Generate structural load analysis report', status: 'pending', priority: 'high' },
      { text: 'Verify reinforcement specs for floor 3', status: 'done', priority: 'medium' },
      { text: 'Flag material compliance issue to PM', status: 'pending', priority: 'low' },
    ]
  },
  contractor: {
    label: 'Contractor', icon: '🏗️', color: '#10b981',
    stats: [
      { label: 'Active Work Orders', value: '5', icon: '📋' },
      { label: 'Material Procurement', value: '78%', icon: '📦' },
      { label: 'Schedule Delay', value: '+4 days', icon: '📅' },
      { label: 'Cost Variance', value: '+3.2%', icon: '💰' },
    ],
    tasks: [
      { text: 'Submit revised cost estimate for facade change', status: 'pending', priority: 'high' },
      { text: 'Update material procurement schedule', status: 'pending', priority: 'high' },
      { text: 'Confirm scaffolding setup for floors 4-6', status: 'done', priority: 'medium' },
      { text: 'Submit daily progress report', status: 'pending', priority: 'low' },
    ]
  },
  project_manager: {
    label: 'Project Manager', icon: '📋', color: '#ef4444',
    stats: [
      { label: 'Total Projects', value: '3', icon: '🏛️' },
      { label: 'Pending Decisions', value: '7', icon: '⚡' },
      { label: 'Stakeholder Alerts', value: '4', icon: '🔔' },
      { label: 'Overall Progress', value: '42%', icon: '📈' },
    ],
    tasks: [
      { text: 'Approve change request CR-014 (facade)', status: 'pending', priority: 'high' },
      { text: 'Review schedule impact from contractor', status: 'pending', priority: 'high' },
      { text: 'Send project status update to client', status: 'done', priority: 'medium' },
      { text: 'Resolve compliance flag raised by engineer', status: 'pending', priority: 'low' },
    ]
  }
}

const priorityColors = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' }

export default function Dashboard() {
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || 'client'
  const config = roleConfig[role] || roleConfig.client
  const [activeTab, setActiveTab] = useState('overview')

  const handleLogout = () => {
    localStorage.clear()
    navigate('/')
  }

  return (
    <div style={s.page}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.sidebarTop}>
          <div style={s.sidebarLogo}>🏛️</div>
          <div style={s.sidebarTitle}>ConstructAI</div>
        </div>
        <nav style={s.nav}>
          {[
            { id: 'overview', icon: '📊', label: 'Overview', path: null },
            { id: 'chat', icon: '💬', label: 'AI Assistant', path: '/chat' },
            { id: 'documents', icon: '📁', label: 'Documents', path: '/documents' },
            { id: 'workflow', icon: '🔄', label: 'Workflow', path: '/workflow' },
            { id: 'checklist', icon: '✅', label: 'Inspections', path: '/checklist' },
          ].map(item => (
            <button key={item.id} onClick={() => item.path ? navigate(item.path) : setActiveTab(item.id)}
            style={{ ...s.navBtn, background: activeTab === item.id ? config.color + '22' : 'transparent', borderLeft: activeTab === item.id ? `3px solid ${config.color}` : '3px solid transparent', color: activeTab === item.id ? config.color : '#64748b' }}>
            <span>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>
        <div style={s.sidebarBottom}>
          <div style={{ ...s.roleTag, background: config.color + '22', color: config.color }}>
            {config.icon} {config.label}
          </div>
          <button onClick={handleLogout} style={s.logoutBtn}>← Logout</button>
        </div>
      </div>

      {/* Main Content */}
      <div style={s.main}>
        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.headerTitle}>{config.icon} {config.label} Dashboard</h1>
            <p style={s.headerSub}>Planning Phase · IIT Guwahati CE499 BTP</p>
          </div>
          <div style={{ ...s.phaseBadge, background: '#3b82f622', color: '#3b82f6' }}>
            🔵 Planning Phase Active
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Stats */}
            <div style={s.statsGrid}>
              {config.stats.map((stat, i) => (
                <div key={i} style={s.statCard}>
                  <div style={s.statIcon}>{stat.icon}</div>
                  <div style={{ ...s.statValue, color: config.color }}>{stat.value}</div>
                  <div style={s.statLabel}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Tasks */}
            <div style={s.section}>
              <h2 style={s.sectionTitle}>📌 Your Action Items</h2>
              <div style={s.taskList}>
                {config.tasks.map((task, i) => (
                  <div key={i} style={{ ...s.taskItem, opacity: task.status === 'done' ? 0.5 : 1 }}>
                    <div style={s.taskLeft}>
                      <span style={s.taskCheck}>{task.status === 'done' ? '✅' : '⬜'}</span>
                      <span style={{ ...s.taskText, textDecoration: task.status === 'done' ? 'line-through' : 'none' }}>
                        {task.text}
                      </span>
                    </div>
                    <span style={{ ...s.priorityTag, background: priorityColors[task.priority] + '22', color: priorityColors[task.priority] }}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Prompt */}
            <div style={{ ...s.section, background: config.color + '11', border: `1px solid ${config.color}33` }}>
              <h2 style={s.sectionTitle}>🤖 AI Assistant Preview</h2>
              <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 16 }}>
                Ask the LLM anything about your project documents, approvals, or coordination needs.
              </p>
              <button onClick={() => setActiveTab('chat')}
                style={{ ...s.chatBtn, background: config.color }}>
                Open AI Chat →
              </button>
            </div>
          </>
        )}

        {activeTab === 'chat' && (
          <div style={s.section}>
            <h2 style={s.sectionTitle}>🤖 AI Assistant</h2>
            <p style={{ color: '#64748b', fontSize: 14 }}>
              AI Chat interface will be built in the next step — connecting to Claude/GPT-4 API with your project documents.
            </p>
            <div style={s.comingSoon}>🚧 Coming Next: RAG-powered chat connected to your uploaded documents</div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div style={s.section}>
            <h2 style={s.sectionTitle}>📁 Documents</h2>
            <p style={{ color: '#64748b', fontSize: 14 }}>Document upload and management — coming next step.</p>
            <div style={s.comingSoon}>🚧 Coming Next: PDF upload + LLM document analysis</div>
          </div>
        )}

        {activeTab === 'workflow' && (
          <div style={s.section}>
            <h2 style={s.sectionTitle}>🔄 Approval Workflow</h2>
            <p style={{ color: '#64748b', fontSize: 14 }}>Stakeholder coordination flow — coming next step.</p>
            <div style={s.comingSoon}>🚧 Coming Next: Change request routing across all 5 roles</div>
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: '#0f172a' },
  sidebar: { width: 220, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', padding: '24px 0' },
  sidebarTop: { padding: '0 20px 24px', borderBottom: '1px solid #334155', textAlign: 'center' },
  sidebarLogo: { fontSize: 36 },
  sidebarTitle: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginTop: 4 },
  nav: { flex: 1, padding: '16px 0' },
  navBtn: { width: '100%', padding: '12px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, display: 'flex', gap: 10, alignItems: 'center', transition: 'all 0.2s' },
  sidebarBottom: { padding: '16px 20px', borderTop: '1px solid #334155' },
  roleTag: { padding: '8px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600, textAlign: 'center', marginBottom: 12 },
  logoutBtn: { width: '100%', padding: '8px', background: 'transparent', border: '1px solid #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 13 },
  main: { flex: 1, padding: 32, overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  headerTitle: { fontSize: 24, fontWeight: 700, color: '#f1f5f9' },
  headerSub: { fontSize: 13, color: '#64748b', marginTop: 4 },
  phaseBadge: { padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: '20px 16px', textAlign: 'center' },
  statIcon: { fontSize: 28, marginBottom: 8 },
  statValue: { fontSize: 28, fontWeight: 700, marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#64748b' },
  section: { background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 24, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 },
  taskList: { display: 'flex', flexDirection: 'column', gap: 12 },
  taskItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#0f172a', borderRadius: 10, border: '1px solid #334155' },
  taskLeft: { display: 'flex', gap: 12, alignItems: 'center' },
  taskCheck: { fontSize: 18 },
  taskText: { fontSize: 14, color: '#cbd5e1' },
  priorityTag: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  chatBtn: { padding: '10px 20px', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  comingSoon: { marginTop: 16, padding: 20, background: '#0f172a', borderRadius: 10, border: '1px dashed #334155', color: '#475569', fontSize: 14, textAlign: 'center' }
}