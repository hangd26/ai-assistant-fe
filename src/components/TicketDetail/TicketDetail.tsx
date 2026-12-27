import { useState } from 'react'
import { ticketApi, type Ticket, type TicketType } from '../../services/api'

interface Props {
  ticket: Ticket
  onResume: (additionalInfo: string) => Promise<void>
  onUpdated?: () => void
  onDeleted?: () => void
  currentUserRole?: string
  startInEditMode?: boolean
}

const SUPPORT_USERS = [
  { id: 'u-support-01', name: 'Phạm Hỗ Trợ' },
  { id: 'u-support-02', name: 'Hoàng Hỗ Trợ' },
]

function formatTicketCreatedAt(value?: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date)
}

export default function TicketDetail({ ticket, onResume, onUpdated, onDeleted, currentUserRole, startInEditMode = false }: Props) {
  const [assignee, setAssignee] = useState(ticket.assigned_to || '')
  const [question, setQuestion] = useState('')
  const [resumeDetails, setResumeDetails] = useState('')
  const [resuming, setResuming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isEditing, setIsEditing] = useState(startInEditMode)
  const [editForm, setEditForm] = useState<{
    title: string
    description: string
    type: TicketType | ''
    priority: Ticket['priority']
  }>({
    title: ticket.title,
    description: ticket.description,
    type: ticket.type ?? '',
    priority: ticket.priority,
  })

  const status = (ticket.status || '').trim()
  const canManage = currentUserRole === 'support' || currentUserRole === 'admin'
  const canDelete = currentUserRole === 'admin'
  const isSender = currentUserRole?.trim().toLowerCase() === 'sender'

  const handleAssign = async () => {
    if (!assignee) {
      setMessage('Vui lòng chọn người được giao')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      await ticketApi.assign(ticket.id, assignee)
      setMessage('Đã giao việc thành công')
      onUpdated?.()
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.message
      setMessage(`Giao việc thất bại: ${detail}`)
    } finally {
      setLoading(false)
    }
  }

  const handleRequestInfo = async () => {
    if (!question.trim()) {
      setMessage('Nhập nội dung cần làm rõ')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      await ticketApi.requestInfo(ticket.id, question)
      setMessage('Đã gửi yêu cầu làm rõ cho người tạo ticket')
    } catch (err: any) {
      setMessage('Gửi yêu cầu thất bại')
    } finally {
      setLoading(false)
    }
  }

  const handleResume = async () => {
    const additionalInfo = resumeDetails.trim()
    if (!additionalInfo) {
      setMessage('Vui lòng nhập thông tin bổ sung trước khi tiếp tục.')
      return
    }

    setResuming(true)
    setMessage('')
    try {
      await onResume(additionalInfo)
      setResumeDetails('')
    } catch {
      setMessage('Không thể tiếp tục workflow. Vui lòng kiểm tra thông tin và thử lại.')
    } finally {
      setResuming(false)
    }
  }

  const handleSubmitApproval = async () => {
    setLoading(true)
    setMessage('')
    try {
      await ticketApi.submitForApproval(ticket.id)
      setMessage('Đã gửi phê duyệt')
      onUpdated?.()
    } catch (err: any) {
      setMessage('Gửi phê duyệt thất bại')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTicket = async () => {
    setLoading(true)
    setMessage('')
    try {
      await ticketApi.update(ticket.id, { ...editForm, type: editForm.type || null })
      setIsEditing(false)
      setMessage('Đã cập nhật ticket thành công')
      onUpdated?.()
    } catch (err: any) {
      setMessage(`Cập nhật ticket thất bại: ${err.response?.data?.detail || err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTicket = async () => {
    if (!window.confirm(`Bạn có chắc muốn xóa ticket “${ticket.title}” không?`)) return
    setLoading(true)
    setMessage('')
    try {
      await ticketApi.delete(ticket.id)
      onDeleted?.()
    } catch (err: any) {
      setMessage(`Xóa ticket thất bại: ${err.response?.data?.detail || err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card ticket-detail">
      <p className="eyebrow">Ticket {ticket.id}</p>
      <div className="detail-heading">
        <h2>{ticket.title}</h2>
        <span className="status-pill">{status}</span>
      </div>

      {/* Inline edit form - chỉ Support/Admin được chỉnh sửa */}
      {isEditing ? (
        <div className="ticket-edit-form">
          <label>
            Tiêu đề
            <input
              value={editForm.title}
              onChange={(event) => setEditForm({ ...editForm, title: event.target.value })}
              className="border rounded px-2 py-1 w-full"
            />
          </label>
          <label>
            Mô tả
            <textarea
              rows={4}
              value={editForm.description}
              onChange={(event) => setEditForm({ ...editForm, description: event.target.value })}
              className="border rounded px-2 py-1 w-full"
            />
          </label>
          <label>
            Loại ticket
            <select
              value={editForm.type}
              onChange={(event) => setEditForm({ ...editForm, type: event.target.value as TicketType | '' })}
              className="border rounded px-2 py-1 w-full"
            >
              <option value="">Chưa phân loại</option>
              <option value="software_support">Hỗ trợ phần mềm</option>
              <option value="device_request">Yêu cầu thiết bị</option>
              <option value="access_request">Yêu cầu truy cập</option>
            </select>
          </label>
          <label>
            Ưu tiên
            <select
              value={editForm.priority}
              onChange={(event) => setEditForm({ ...editForm, priority: event.target.value as Ticket['priority'] })}
              className="border rounded px-2 py-1 w-full"
            >
              <option value="low">Thấp</option>
              <option value="medium">Trung bình</option>
              <option value="high">Cao</option>
              <option value="urgent">Khẩn cấp</option>
            </select>
          </label>
          <div className="ticket-management-actions">
            <button
              type="button"
              onClick={handleSaveTicket}
              disabled={loading}
              className="ticket-edit-button"
            >
              Lưu thay đổi
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={loading}
              className="ticket-cancel-button"
            >
              Hủy
            </button>
          </div>
        </div>
      ) : (
        <div className="ticket-management-actions">
          {canManage && (
            <button
              type="button"
              className="ticket-edit-button"
              onClick={() => {
                setEditForm({ title: ticket.title, description: ticket.description, type: ticket.type ?? '', priority: ticket.priority })
                setIsEditing(true)
              }}
            >
              Chỉnh sửa ticket
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={handleDeleteTicket}
              disabled={loading}
              className="ticket-delete-button"
            >
              Xóa ticket
            </button>
          )}
        </div>
      )}

      <section className="ticket-description" aria-labelledby="ticket-description-heading">
        <h3 id="ticket-description-heading">Mô tả chi tiết</h3>
        <p className="description">{ticket.description || 'Chưa có mô tả.'}</p>
      </section>

      <dl className="detail-grid">
        <div><dt>Type</dt><dd>{ticket.type ?? 'Chưa phân loại'}</dd></div>
        <div><dt>Priority</dt><dd>{ticket.priority}</dd></div>
        <div><dt>Created by</dt><dd>{ticket.created_by}</dd></div>
        <div>
          <dt>Ngày giờ tạo</dt>
          <dd>{formatTicketCreatedAt(ticket.ticket_created_datetime ?? ticket.created_at)}</dd>
        </div>
        {canManage && (
          <div>
            <dt>Giao việc</dt>
            <dd className="assignee-controls">
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="assignee-select"
                disabled={loading}
              >
                <option value="">-- Unassigned --</option>
                {SUPPORT_USERS.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
              <button
                onClick={handleAssign}
                disabled={loading}
                className="assignee-button"
              >
                Giao việc
              </button>
            </dd>
          </div>
        )}
      </dl>

      {message && (
        <p className={`mt-3 text-sm ${message.includes('thất bại') ? 'text-red-600' : 'text-green-600'}`}>
          {message}
        </p>
      )}

      {/* Khu vực yêu cầu làm rõ - chỉ hiện với Support/Admin */}
      {canManage && status !== 'NeedInfo' && status !== 'Closed' && (
        <div className="request-info-panel">
          <label htmlFor="request-info-question" className="request-info-label">
            Yêu cầu làm rõ
          </label>
          <textarea
            id="request-info-question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Nhập nội dung cần bổ sung..."
            className="request-info-textarea"
            rows={3}
          />
          <button
            onClick={handleRequestInfo}
            disabled={loading || !question.trim()}
            className="request-info-button"
          >
            Gửi yêu cầu làm rõ
          </button>
        </div>
      )}

      {status === 'NeedInfo' && !isSender && (
        <div className="resume-info-panel">
          <label htmlFor="resume-info-details">Bổ sung thông tin còn thiếu</label>
          <textarea
            id="resume-info-details"
            value={resumeDetails}
            onChange={(event) => setResumeDetails(event.target.value)}
            placeholder="Nhập thông tin cần thiết để AI phân tích lại yêu cầu..."
            rows={3}
            disabled={resuming}
          />
          <button
            className="resume-info-button"
            onClick={() => void handleResume()}
            disabled={resuming || !resumeDetails.trim()}
          >
            {resuming ? 'Đang tiếp tục…' : 'Resume / Bổ sung thông tin'}
          </button>
        </div>
      )}

      {status === 'Planned' && (
        <div className="ticket-action-panel">
          <button
            onClick={handleSubmitApproval}
            disabled={loading}
            className="request-info-button"
          >
            Gửi phê duyệt
          </button>
        </div>
      )}
    </section>
  )
}






