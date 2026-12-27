import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import TicketDetail from '../components/TicketDetail/TicketDetail'
import WorkflowDiagram from '../components/WorkFlowDiagram/WorkflowDiagram'
import { ticketApi, workflowApi, type DiagramData, type Ticket } from '../services/api'
import { useRole } from '../store/RoleContext'

export default function TicketDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [diagram, setDiagram] = useState<DiagramData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { role } = useRole()

  const refreshTicket = useCallback(async () => {
    const [ticketData, diagramData] = await Promise.all([
      ticketApi.get(id),
      workflowApi.diagram(id),
    ])
    setTicket(ticketData)
    setDiagram(diagramData)
    setError(null)
  }, [id])

  useEffect(() => {
    let active = true
    const loadLatest = async () => {
      try {
        await refreshTicket()
      } catch (reason) {
        if (active) {
          if ((reason as { response?: { status?: number } }).response?.status === 404) {
            setTicket(null)
            setDiagram(null)
          }
          setError(reason instanceof Error ? reason.message : 'Không thể tải thông tin ticket.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    setLoading(true)
    void loadLatest()
    const intervalId = window.setInterval(() => void loadLatest(), 10000)
    window.addEventListener('focus', loadLatest)

    return () => {
      active = false
      window.clearInterval(intervalId)
      window.removeEventListener('focus', loadLatest)
    }
  }, [refreshTicket])

  const resume = async (additionalInfo: string) => {
    if (!ticket) return
    try {
      const supplement = additionalInfo.trim()
      const addedContext = `Thông tin bổ sung: ${supplement}`
      await ticketApi.resume(ticket.id, {
        state_updates: {
          missing_fields: [],
          need_info_question: null,
          extracted_data: {
            title: ticket.title,
            description: `${ticket.description}\n\n${addedContext}`,
            input_query: `${ticket.title}\n${ticket.description}\n${addedContext}`,
          },
        },
      })
      await refreshTicket()
    }
    catch (reason) {
      const requestError = reason as {
        response?: { data?: { detail?: string } }
        message?: string
      }
      setError(requestError.response?.data?.detail || requestError.message || 'Không thể tiếp tục workflow.')
      throw reason
    }
  }

  if (loading) return <div className="loading">Loading ticket…</div>
  if (error && !ticket) return <div className="notice danger">{error}</div>
  if (!ticket || !diagram) return <div className="empty-state">Ticket not found.</div>

  return (
    <>
      {error && <div className="notice warning">Không thể làm mới ticket: {error}</div>}
      <div className="detail-layout">
        <TicketDetail
          ticket={ticket}
          onResume={resume}
          onUpdated={() => void refreshTicket().catch((reason) => setError(reason instanceof Error ? reason.message : 'Không thể làm mới ticket.'))}
          onDeleted={() => navigate('/tickets', { replace: true })}
          currentUserRole={role}
          startInEditMode={(role === 'support' || role === 'admin') && searchParams.get('edit') === 'true'}
        />
        <WorkflowDiagram diagram={diagram} />
      </div>
    </>
  )
}
