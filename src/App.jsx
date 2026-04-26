// import { BrowserRouter, Routes, Route } from 'react-router-dom'
// import Login from './pages/Login'
// import Dashboard from './pages/Dashboard'
// import Chat from './pages/Chat'
// import Documents from './pages/Documents'
// import Workflow from './pages/Workflow'
// import Admin from './pages/Admin'
// import Checklist from './pages/Checklist'

// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Login />} />
//         <Route path="/admin" element={<Admin />} />
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="/chat" element={<Chat />} />
//         <Route path="/documents" element={<Documents />} />
//         <Route path="/workflow" element={<Workflow />} />
//         <Route path="/checklist" element={<Checklist />} />
//       </Routes>
//     </BrowserRouter>
//   )
// }

// export default App

// ------------- added april 18th ---------------
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'
import Documents from './pages/Documents'
import Workflow from './pages/Workflow'
import Checklist from './pages/Checklist'
import Admin from './pages/Admin'

// Protected route component
function Protected({ children, adminOnly = false }) {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')
  if (!token) return <Navigate to="/" replace />
  if (adminOnly && role !== 'admin') return <Navigate to="/dashboard" replace />
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/chat" element={<Protected><Chat /></Protected>} />
        <Route path="/documents" element={<Protected><Documents /></Protected>} />
        <Route path="/workflow" element={<Protected><Workflow /></Protected>} />
        <Route path="/checklist" element={<Protected><Checklist /></Protected>} />
        <Route path="/admin" element={<Protected adminOnly><Admin /></Protected>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App