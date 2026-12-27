import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ticketApi, type TicketType } from '../services/api'

export default function NewTicketPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<TicketType | ''>('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const ticket = await ticketApi.create({
        title,
        description,
        input_query: `${title.trim()}\n${description.trim()}`,
        ...(type ? { type } : {}),
      })
      navigate(`/tickets/${ticket.id}`)
    } catch (err: any) {
      const message = err.response?.data?.detail || err.message || 'Không thể tạo ticket'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="card">
      <p className="eyebrow">Tạo Ticket</p>
      <h2>Ticket mới</h2>

      {error && <div className="notice danger">{error}</div>}

      <form onSubmit={handleSubmit} className="form-grid">
        <label>
          Tiêu đề
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tóm tắt tiêu đề hoặc yêu cầu"
            required
            minLength={8}
          />
        </label>
        <label >
          Mô tả chi tiết
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả chi tiết về vấn đề hoặc yêu cầu của bạn"
            required
            minLength={8}
            rows={8}
          />
        </label>
        <label >
          Loại
          <select value={type} onChange={(e) => setType(e.target.value as TicketType | '')}>
            <option value="">AI tự phân loại từ nội dung yêu cầu</option>
            <option value="software_support">Software Support</option>
            <option value="device_request">Device Request</option>
            <option value="access_request">Access Request</option>
          </select>
        </label>
        <p className="priority-auto-note">AI sẽ tự phân loại mức độ ưu tiên dựa trên nội dung yêu cầu.</p>

        <div className="form-actions">
          <button type="button" className="button" onClick={() => navigate('/tickets')}>
            Huỷ bỏ
          </button>
          <button type="submit" className="button primary" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create Ticket'}
          </button>
        </div>
      </form>
    </section>
  )
}