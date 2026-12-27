import type { Ticket } from '../../services/api'

interface Props {
  tickets: Ticket[]
  onSelect: (ticket: Ticket) => void
  onCreate: () => void
  onEdit: (ticket: Ticket) => void
  onDelete: (ticket: Ticket) => void
  canManage: boolean
  canDelete: boolean
  canCreate: boolean
}

function compactTicketId(id: string): string {
  return id.length > 16 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id
}

function formatCreatedAt(value?: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date)
}

export default function TicketQueue({ tickets, onSelect, onCreate, onEdit, onDelete, canManage, canDelete, canCreate }: Props) {
  return (
    <section className="card">
      <div className="card-header">
        <div>
          <p className="eyebrow">Vận hành</p>
          <h2> Danh sách Yêu cầu</h2>
        </div>
        {canCreate && <button className="button primary" onClick={onCreate}>+ New ticket</button>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Ticket</th><th>Ngày giờ tạo</th><th>Type</th><th>Priority</th><th>Status</th>{(canManage || canDelete) && <th>Thao tác</th>}</tr></thead>
          <tbody>
            {tickets.length === 0 ? (
              <tr><td colSpan={canManage || canDelete ? 6 : 5} className="empty-state">Không có ticket nào trong danh sách.</td></tr>
            ) : tickets.map((ticket) => (
              <tr key={ticket.id} onClick={() => onSelect(ticket)}>
                <td>
                  <div className="ticket-cell">
                    <strong>{ticket.title}</strong>
                    <small title={ticket.id}>#{compactTicketId(ticket.id)}</small>
                  </div>
                </td>
                <td>{formatCreatedAt(ticket.ticket_created_datetime ?? ticket.created_at)}</td>
                <td>{ticket.type?.replace('_', ' ') ?? 'Chưa phân loại'}</td>
                <td><span className={`priority ${ticket.priority}`}>{ticket.priority}</span></td>
                <td><span className="status-pill">{ticket.status}</span></td>
                {(canManage || canDelete) && (
                  <td className="ticket-queue-actions">
                    {canManage && (
                      <button
                        type="button"
                        className="ticket-edit-button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onEdit(ticket)
                        }}
                      >
                        Cập nhật
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="ticket-delete-button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onDelete(ticket)
                        }}
                      >
                        Xóa
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
