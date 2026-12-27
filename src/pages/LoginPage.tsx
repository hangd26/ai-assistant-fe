import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRole, type Role } from '../store/RoleContext'
import axios from 'axios'

const demoRoles: Array<{ role: Role; label: string; description: string }> = [
  { role: 'sender', label: 'Người gửi', description: 'Tạo và theo dõi ticket của mình' },
  { role: 'support', label: 'Hỗ trợ', description: 'Triage và lập kế hoạch xử lý' },
  { role: 'approver', label: 'Người duyệt', description: 'Xem và phê duyệt ticket' },
  { role: 'admin', label: 'Quản trị viên', description: 'Toàn quyền quản lý hệ thống' },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, demoLogin } = useRole()
  const [username, setUsername] = useState('support')
  const [password, setPassword] = useState('demo123')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await login(username, password)
      navigate('/tickets', { replace: true })
    } catch (reason: unknown) {
      setError(getLoginError(reason))
    } finally {
      setLoading(false)
    }
  }

  const enterDemo = async (role: Role) => {
    setLoading(true)
    setError(null)
    try {
      await demoLogin(role)
      navigate('/tickets', { replace: true })
    } catch (reason: unknown) {
      setError(getLoginError(reason))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <span className="brand-mark large">AI</span>
          <div>
            <p className="eyebrow">Không gian làm việc của Doanh nghiệp</p>
            <h1>AI Internal Assistant - Trợ lý AI Nội bộ</h1>
          </div>
        </div>
        <div className="login-copy">
          <p className="eyebrow">Tự động hóa Yêu cầu</p>
          <h2>Nơi xử lý yêu cầu, phê duyệt tự động hóa bằng AI an toàn có sự can thiệp của Quản trị viên.</h2>
          <p>Chọn tài khoản demo hoặc đăng nhập để truy cập dashboard theo đúng phân quyền RBAC.</p>
        </div>
      </section>

      <section className="login-form-panel">
        <form className="login-card" onSubmit={submit}>
          <p className="eyebrow">Đăng nhập</p>
          <h2>Chào mừng trở lại</h2>
          <p className="login-subtitle">Sử dụng tài khoản demo để truy cập hệ thống. Chỉ có Admin mới có quyền tạo tài khoản</p>

          {error && <div className="notice danger">{error}</div>}

          <label>
            Tên đăng nhập
            <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="support" autoComplete="username" />
          </label>
          <label>
            Mật khẩu
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="demo123" autoComplete="current-password" />
          </label>

          <button className="login-button" type="submit" disabled={loading}>
            {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>

          <div className="demo-divider"><span>hoặc truy cập nhanh</span></div>
          <div className="demo-role-grid">
            {demoRoles.map(({ role, label, description }) => (
              <button type="button" className="demo-role" key={role} onClick={() => enterDemo(role)} disabled={loading}>
                <strong>{role}</strong>
                <span>{label}</span>
                <small>{description}</small>
              </button>
            ))}
          </div>
        </form>
      </section>
    </main>
  )
}

function getLoginError(reason: unknown): string {
  if (!axios.isAxiosError(reason)) {
    return reason instanceof Error ? reason.message : 'Không thể kết nối máy chủ.'
  }
  if (!reason.response) {
    return 'Không thể kết nối Backend. Kiểm tra server tại http://localhost:8000.'
  }
  const detail = reason.response.data?.detail
  if (reason.response.status === 401) {
    return typeof detail === 'string' ? detail : 'Tên đăng nhập hoặc mật khẩu không chính xác.'
  }
  if (reason.response.status >= 500) {
    return 'Backend đang gặp lỗi máy chủ. Vui lòng kiểm tra uvicorn log.'
  }
  return typeof detail === 'string' ? detail : 'Đăng nhập thất bại.'
}
