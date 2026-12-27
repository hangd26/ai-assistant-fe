import type { ApprovalRequest } from '../../services/api'

interface Props {
  approvals: ApprovalRequest[]
  canApprove: boolean
  onDecide: (approval: ApprovalRequest, decision: 'approve' | 'reject') => void
}

const TYPE_LABELS: Record<string, string> = {
  software_support: 'Hỗ trợ phần mềm',
  device_request: 'Yêu cầu thiết bị',
  access_request: 'Yêu cầu truy cập',
}

const PRIORITY_LABELS: Record<string, string> = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
  urgent: 'Khẩn cấp',
}

const TICKET_FIELDS = new Set(['ticket_id', 'title', 'type', 'priority', 'description'])

function formatLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatValue(value: unknown): string {
  if (value == null || value === '') return '—'
  if (Array.isArray(value)) return value.map(formatValue).join(', ')
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => `${formatLabel(key)}: ${formatValue(item)}`)
      .join(' · ')
  }
  return String(value)
}


export default function ApprovalScreen({ approvals, canApprove, onDecide }: Props) {
  if (!canApprove) return <section className="card"><p>Duyệt thực thi chỉ dành cho Approver và Admin.</p></section>

  return (
    <section className="card">
      <div className="card-header"><div><p className="eyebrow">Authorization</p><h2>Đang đợi duyệt</h2></div></div>
      {approvals.length === 0 ? <p className="empty-state">Không có vé nào đang chờ duyệt.</p> : (
        <div className="approval-list">
          {approvals.map((approval) => {
            const payload = approval.payload ?? {}
            const title = formatValue(payload.title)
            const type = formatValue(payload.type)
            const priority = formatValue(payload.priority).toLowerCase()
            const description = formatValue(payload.description)
            const payloadTicketId = formatValue(payload.ticket_id)
            const extraFields = Object.entries(payload).filter(([key]) => !TICKET_FIELDS.has(key))

            return (
              <article className="approval-item" key={approval.id}>
                <div className="approval-content">
                  <div className="approval-heading">
                    <div className="approval-heading-copy">
                      <p className="approval-kicker">Yêu cầu phê duyệt</p>
                      <h3 className="approval-title">{title === '—' ? 'Ticket cần phê duyệt' : title}</h3>
                      <span className="approval-ticket-id">Ticket #{payloadTicketId === '—' ? approval.ticket_id : payloadTicketId}</span>
                    </div>
                    <span className="approval-status-badge">Đang chờ duyệt</span>
                  </div>

                  <div className="approval-facts">
                    <div className="approval-fact">
                      <span className="approval-fact-label">Loại yêu cầu</span>
                      <strong>{TYPE_LABELS[type] ?? (type === '—' ? 'Chưa phân loại' : formatLabel(type))}</strong>
                    </div>
                    <div className="approval-fact">
                      <span className="approval-fact-label">Mức ưu tiên</span>
                      <strong className={`approval-priority ${priority}`}>
                        {PRIORITY_LABELS[priority] ?? (priority === '—' ? 'Chưa xác định' : formatLabel(priority))}
                      </strong>
                    </div>
                  </div>

                  <section className="approval-description">
                    <h4>Mô tả yêu cầu</h4>
                    <p>{description === '—' ? 'Không có mô tả.' : description}</p>
                  </section>

                  {extraFields.length > 0 && (
                    <details className="approval-extra">
                      <summary>Thông tin bổ sung</summary>
                      <dl>
                        {extraFields.map(([key, value]) => (
                          <div key={key}>
                            <dt>{formatLabel(key)}</dt>
                            <dd>{formatValue(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  )}

                  <details className="approval-integrity">
                    <summary>Thông tin xác thực</summary>
                    <code>Payload hash: {approval.payload_hash.slice(0, 16)}…</code>
                  </details>
                </div>
                <div className="approval-actions">
                  <button className="button success" onClick={() => onDecide(approval, 'approve')}>Duyệt</button>
                  <button className="button danger" onClick={() => onDecide(approval, 'reject')}>Từ chối</button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
