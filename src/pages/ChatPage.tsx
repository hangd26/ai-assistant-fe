import { useEffect, useState } from 'react'
import api from '../services/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface Policy {
  id: string
  title: string
  category: string
  content: string
}

interface ChatSession {
  session_id: string
  title: string
  updated_at?: string
}

interface DraftPending {
  ticket_id: string
  ticket_title?: string
  ticket_type?: string
  ticket_priority?: string
  actions: Array<{ step: number; action: string; owner?: string }>
}

const ROBOT_FONT = '"Roboto Mono", "Share Tech Mono", "Arial", monospace'
const CHAT_CONTENT_FONT = 'Arial, sans-serif'
const CHAT_CONTENT_FONT_SIZE = 15
const EARTH_PURPLE = '#03521f'
const EARTH_PURPLE_LIGHT = '#e5d6e8'
const EARTH_PURPLE_BG = '#F7F3F7'

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [relatedPolicies, setRelatedPolicies] = useState<Policy[]>([])
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [draftPending, setDraftPending] = useState<DraftPending | null>(null)
  const [requiresConfirmation, setRequiresConfirmation] = useState(false)

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async () => {
    try {
      const res = await api.get('/chat/sessions')
      setSessions(res.data || [])
    } catch {
      setSessions([])
    }
  }

  const loadSession = async (sid: string) => {
    setLoading(true)
    try {
      const res = await api.get(`/chat/history/${sid}`)
      setMessages(res.data || [])
      setSessionId(sid)
      setRelatedPolicies([])
      setDraftPending(null)
      setRequiresConfirmation(false)
    } catch {
      setMessages([])
    } finally {
      setLoading(false)
    }
  }

  const createNewSession = () => {
    setSessionId(null)
    setMessages([])
    setRelatedPolicies([])
    setInput('')
    setDraftPending(null)
    setRequiresConfirmation(false)
  }

  const sendMessage = async (messageOverride?: string) => {
    const message = (messageOverride ?? input).trim()
    if (!message || loading) return

    const userMsg: Message = { role: 'user', content: message }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    setRelatedPolicies([])
    setDraftPending(null)
    setRequiresConfirmation(false)

    try {
      const res = await api.post('/chat', {
        message: userMsg.content,
        session_id: sessionId,
      })

      const reply = res.data.reply
      const newSid = res.data.session_id
      setSessionId(newSid)
      setMessages([...newMessages, { role: 'assistant', content: reply }])

      if (res.data.policies) {
        setRelatedPolicies(res.data.policies)
      }
      setDraftPending(res.data.draft_pending || null)
      setRequiresConfirmation(Boolean(res.data.requires_confirmation))

      loadSessions()
    } catch {
      setMessages([...newMessages, { role: 'assistant', content: 'Lỗi khi gọi AI. Vui lòng thử lại.' }])
    } finally {
      setLoading(false)
    }
  }


  const handleConfirm = async () => {
  if (!draftPending?.ticket_id) return
  setLoading(true)
  try {
    const res = await api.post('/chat/confirm', { ticket_id: draftPending.ticket_id, session_id: sessionId })
    setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }])
    setDraftPending(null)
    setRequiresConfirmation(false)
  } catch (err) {
    setMessages(prev => [...prev, { role: 'assistant', content: 'Lỗi khi xác nhận thực thi.' }])
  } finally {
    setLoading(false)
  }
}



  const deleteSession = async (sid: string) => {
    if (!confirm('Xóa cuộc trò chuyện này?')) return
    try {
      await api.delete(`/chat/session/${sid}`)
      if (sessionId === sid) createNewSession()
      loadSessions()
    } catch {}
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 100px)', gap: 16, fontFamily: ROBOT_FONT, fontWeight: 600 }}>
      {/* Sidebar */}
      <div style={{ width: 200, borderRight: '1px solid #e0e0e0', paddingRight: 12, overflowY: 'auto' }}>
        <button
          onClick={createNewSession}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: 12,
            background: EARTH_PURPLE,
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontFamily: ROBOT_FONT,
            fontSize: 15,
          }}
        >
          + Cuộc trò chuyện mới
        </button>

        {sessions.length === 0 && (
          <p style={{ color: '#888', fontSize: 13, fontFamily: ROBOT_FONT }}>Chưa có cuộc trò chuyện nào</p>
        )}

        {sessions.map((s) => (
          <div
            key={s.session_id}
            style={{
              padding: '8px 10px',
              marginBottom: 4,
              borderRadius: 4,
              cursor: 'pointer',
              background: sessionId === s.session_id ? '#e8f0e8' : 'transparent',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: ROBOT_FONT,
            }}
            onClick={() => loadSession(s.session_id)}
          >
            <span style={{ fontSize: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: EARTH_PURPLE }}>
              {s.title || 'Cuộc trò chuyện'}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                deleteSession(s.session_id)
              }}
              style={{ border: 'none', background: 'transparent', color: '#999', cursor: 'pointer', fontSize: 14 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Khu vực chat */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="chat-message-area">
          {messages.length === 0 && (
            <p className="chat-empty-state">
              Tạo một ticket yêu cầu hỗ trợ để Hỏi về chính sách cấp laptop, quyền truy cập, quy trình hỗ trợ phần mềm...
            </p>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`chat-message-row ${m.role}`}>
              <span className="chat-message-bubble">{m.content}</span>
            </div>
          ))}
          {loading && (
            <p className="chat-loading">Đang xử lý...</p>
          )}
        </div>

        {relatedPolicies.length > 0 && (
          <div
            style={{
              marginBottom: 12,
              padding: 15,
              background: EARTH_PURPLE_BG,
              borderRadius: 8,
              fontSize: 12,
              fontFamily: ROBOT_FONT,
              border: `1px solid ${EARTH_PURPLE_LIGHT}`,
              color: EARTH_PURPLE,
            }}
          >
            <strong>Chính sách liên quan:</strong>
            {relatedPolicies.map((p) => (
              <div key={p.id} style={{ marginTop: 8 }}>
                <b>{p.title}</b> ({p.category})
                <div style={{ color: '#5a4a5a' }}>{p.content.slice(0, 180)}...</div>
              </div>
            ))}
          </div>
        )}

        {requiresConfirmation && draftPending && (
          <div
            style={{
              marginBottom: 12,
              padding: 14,
              border: `1px solid ${EARTH_PURPLE_LIGHT}`,
              borderRadius: 8,
              background: EARTH_PURPLE_BG,
              fontFamily: ROBOT_FONT,
              color: EARTH_PURPLE,
            }}
          >
            <strong>Kế hoạch đang chờ xác nhận</strong>
            {draftPending.actions?.length > 0 && (
              <ul style={{ margin: '8px 0', paddingLeft: 18, fontSize: 13 }}>
                {draftPending.actions.map((a) => (
                  <li key={a.step}>{a.action}</li>
                ))}
              </ul>
            )}
            <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={loading}
                style={{
                  background: EARTH_PURPLE,
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontFamily: ROBOT_FONT,
                  fontWeight: 200,
                }}
              >
                Đồng ý thực thi
              </button>
              <button
                type="button"
                onClick={() => setInput(`Chỉnh sửa kế hoạch ticket ${draftPending.ticket_id}: `)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 4,
                  border: `1px solid ${EARTH_PURPLE}`,
                  background: '#fff',
                  color: EARTH_PURPLE,
                  fontFamily: ROBOT_FONT,
                  cursor: 'pointer',
                }}
              >
                Chỉnh sửa
              </button>
              <button
                type="button"
                onClick={() => sendMessage(`Hủy kế hoạch ticket ${draftPending.ticket_id}`)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 4,
                  border: '1px solid #c4a0a0',
                  background: '#fff',
                  color: '#8a4e4e',
                  fontFamily: ROBOT_FONT,
                  cursor: 'pointer',
                }}
              >
                Hủy
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            placeholder="Hỏi về chính sách, quy trình IT..."
            rows={4}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 4,
              border: `1px solid ${EARTH_PURPLE_LIGHT}`,
              fontFamily: CHAT_CONTENT_FONT,
              fontSize: CHAT_CONTENT_FONT_SIZE,
              fontWeight: 400,
              color: EARTH_PURPLE,
              height: 112,
              minHeight: 112,
              boxSizing: 'border-box',
              resize: 'none',
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading}
            style={{
              background: EARTH_PURPLE,
              color: '#fff',
              border: 'none',
              padding: '14px 22px',
              borderRadius: 4,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: ROBOT_FONT,
              fontSize: 15,
              fontWeight: 700,
              opacity: loading ? 0.7 : 1,
              height: 112,
              boxSizing: 'border-box',
            }}
          >
            Gửi
          </button>
        </div>
      </div>
    </div>
  )
}
