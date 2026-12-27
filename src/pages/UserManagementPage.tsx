import { useEffect, useState, type FormEvent } from 'react'
import { authApi, type ManagedUser } from '../services/api'

export default function UserManagementPage() {
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<ManagedUser['role']>('sender')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null)
  const currentUserId = localStorage.getItem('user_id')

  const loadUsers = async () => {
    setLoading(true)
    try {
      setUsers(await authApi.listUsers())
      setError(null)
    } catch {
      setError('Không thể tải danh sách tài khoản.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadUsers() }, [])

  const createUser = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await authApi.createUser({ username, email, password, role })
      setUsername('')
      setEmail('')
      setPassword('')
      await loadUsers()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Không thể tạo tài khoản.')
    } finally {
      setLoading(false)
    }
  }

  const deleteUser = async (user: ManagedUser) => {
    if (!window.confirm(`Bạn có chắc muốn xóa tài khoản “${user.username}” không?`)) return

    setDeletingUserId(user.id)
    setError(null)
    try {
      await authApi.deleteUser(user.id)
      await loadUsers()
    } catch (reason) {
      const detail = (reason as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(detail || (reason instanceof Error ? reason.message : 'Không thể xóa tài khoản.'))
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <div className="detail-layout">
      <section className="card">
        <p className="eyebrow">Administration</p>
        <h2>Tạo tài khoản</h2>
        {error && <div className="notice danger">{error}</div>}
        <form className="create-user-form" onSubmit={createUser}>
          <label>Tên đăng nhập<input value={username} onChange={(event) => setUsername(event.target.value)} required /></label>
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Mật khẩu<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required /></label>
          <label>Role<select value={role} onChange={(event) => setRole(event.target.value as ManagedUser['role'])}><option>sender</option><option>support</option><option>approver</option><option>admin</option></select></label>
          <button className="button primary" type="submit" disabled={loading}>Tạo tài khoản</button>
        </form>
      </section>

      <section className="card">
        <p className="eyebrow">Accounts</p>
        <h2>Danh sách người dùng</h2>
        {loading ? <div className="loading">Đang tải…</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Thao tác</th></tr></thead>
              <tbody>
                {users.map((user) => {
                  const isCurrentUser = user.id === currentUserId
                  return (
                    <tr key={user.id}>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td className="user-role-cell">
                        <span className="status-pill">{user.role}</span>
                        <small className="user-id-subtext">ID: {user.user_id}</small>
                      </td>
                      <td>
                        <button
                          className="user-delete-button"
                          type="button"
                          onClick={() => void deleteUser(user)}
                          disabled={isCurrentUser || deletingUserId === user.id}
                          title={isCurrentUser ? 'Không thể xóa tài khoản đang đăng nhập' : 'Xóa tài khoản'}
                        >
                          {deletingUserId === user.id ? 'Đang xóa…' : 'Xóa tài khoản'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
