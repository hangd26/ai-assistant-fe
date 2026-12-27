import { Navigate, NavLink, Route, Routes } from 'react-router-dom'
import ApprovalPage from './pages/ApprovalPage'
import LoginPage from './pages/LoginPage'
import TicketDetailPage from './pages/TicketDetailPage'
import TicketQueuePage from './pages/TicketQueuePage'
import UserManagementPage from './pages/UserManagementPage'
import NewTicketPage from './pages/NewTicketPage' 
import { useRole } from './store/RoleContext'
import ChatPage from './pages/ChatPage'

function Dashboard() {
  const { role, userId, logout } = useRole()

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/tickets" className="brand">
          <span className="brand-mark">AI</span>
          <span>Internal Assistant - Trợ lý AI nội bộ</span>
        </NavLink>
        <nav>
          <NavLink to="/tickets">Yêu cầu</NavLink>
          {(role === 'approver' || role === 'admin') && <NavLink to="/approvals">Duyệt</NavLink>}
          {role === 'admin' && <NavLink to="/users">Users</NavLink>}

          <NavLink to="/chat" className="ai-chat-link">Chat với AI</NavLink>
        </nav>
        <div className="role-badge" title="Role and ID of authenticated account">
          <span className="role-badge-main">Role: <strong>{role}</strong></span>
          {userId && <small className="role-user-id">User ID: {userId}</small>}
        </div>
        <button className="logout-button" type="button" onClick={logout}>Đăng xuất</button>
      </header>

      <main>
        <Routes>
          <Route path="/tickets" element={<TicketQueuePage />} />
          <Route path="/tickets/new" element={<NewTicketPage />} />
          <Route path="/tickets/:id" element={<TicketDetailPage />} />
          <Route
            path="/approvals"
            element={(role === 'approver' || role === 'admin')
              ? <ApprovalPage />
              : <div className="card"><h2>Không có quyền truy cập</h2><p>Chỉ Approver hoặc Admin mới xem được Màn hình Duyệt.</p></div>}
          />
          <Route path="/users" element={role === 'admin' ? <UserManagementPage /> : <div className="card"><h2>Không có quyền truy cập</h2></div>} />
          <Route path="*" element={<Navigate to="/tickets" replace />} />

          <Route path="/chat" element={<ChatPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  const { isAuthenticated } = useRole()

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/tickets" replace /> : <LoginPage />} />
      <Route path="/*" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}
