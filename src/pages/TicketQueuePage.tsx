import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TicketQueue from '../components/TicketQueue/TicketQueue'
import { ticketApi, type Ticket } from '../services/api'
import { useRole } from '../store/RoleContext'

export default function TicketQueuePage() {
  const navigate = useNavigate()
  const { role } = useRole()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')

  const deleteTicket = async (ticket: Ticket) => {
    if (!window.confirm(`Bạn có chắc muốn xóa ticket “${ticket.title}” không?`)) return
    setError(null)
    try {
      await ticketApi.delete(ticket.id)
      setTickets((current) => current.filter((item) => item.id !== ticket.id))
    } catch (reason) {
      const detail = (reason as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(detail || 'Không thể xóa ticket này.')
    }
  }

  useEffect(() => {
    let active = true
    const loadTickets = async () => {
      try {
        const data = await ticketApi.list({ ...(status ? { status } : {}), ...(priority ? { priority } : {}) })
        if (active) {
          setTickets(Array.isArray(data) ? data : data.items ?? [])
          setError(null)
        }
      } catch {
        if (active) setError('Không thể tải danh sách ticket từ máy chủ.')
      } finally {
        if (active) setLoading(false)
      }
    }

    setLoading(true)
    void loadTickets()
    const intervalId = window.setInterval(() => void loadTickets(), 15000)
    window.addEventListener('focus', loadTickets)

    return () => {
      active = false
      window.clearInterval(intervalId)
      window.removeEventListener('focus', loadTickets)
    }
  }, [status, priority])

  if (loading) return <div className="loading">Loading tickets…</div>

  return (
    <div className="ticket-page">
      <div className="ticket-page-header">
        <div>
          <p className="eyebrow">Danh sách Ticket được tạo - Ticket Queue</p>
          <h1>Danh sách</h1>
        </div>
      </div>

      {error && <div className="notice warning">{error}</div>}
      <div className="filters">
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option>New</option>
          <option>Triage</option>
          <option>NeedInfo</option>
          <option>Planned</option>
          <option>PendingApproval</option>
          <option>Executed</option>
          <option>Rejected</option>
          <option>Closed</option>
        </select>

        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">All priorities</option>
          <option>low</option>
          <option>medium</option>
          <option>high</option>
          <option>urgent</option>
        </select>
      </div>
      <TicketQueue
        tickets={tickets}
        onSelect={(ticket) => navigate(`/tickets/${ticket.id}`)}
        onCreate={() => navigate('/tickets/new')}
        onEdit={(ticket) => navigate(`/tickets/${ticket.id}?edit=true`)}
        onDelete={(ticket) => void deleteTicket(ticket)}
        canManage={role === 'support' || role === 'admin'}
        canDelete={role === 'admin'}
        canCreate={role !== 'approver'}
      />
    </div>
  )
}
