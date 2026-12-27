import { useEffect, useState } from 'react'
import ApprovalScreen from '../components/ApprovalScreen/ApprovalScreen'
import { approvalApi, type ApprovalRequest } from '../services/api'
import { useRole } from '../store/RoleContext'

const sampleApprovals: ApprovalRequest[] = [{ id: 'approval-1', ticket_id: 'T-1001', payload_hash: '6b21dc6c5cae4e76f4f7efb2d9d7b8e7', decision: 'pending', payload: { action: 'grant_vpn', target_user: 'sender-1' } }]

export default function ApprovalPage() {
  const { role } = useRole()
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    approvalApi.pending()
      .then(setApprovals)
      .catch(() => { setError('Đợi phê duyệt không thể tải — hiển thị dữ liệu mẫu.'); setApprovals(sampleApprovals) })
      .finally(() => setLoading(false))
  }, [])

  const decide = async (approval: ApprovalRequest, decision: 'approve' | 'reject') => {
    try {
      await approvalApi.decide(approval.id, decision, approval.payload_hash)
      setApprovals((items) => items.filter((item) => item.id !== approval.id))
      setError(null)
    } catch (reason) {
      const requestError = reason as {
        response?: { status?: number; data?: { detail?: string } }
        message?: string
      }
      setError(requestError.response?.data?.detail || requestError.message || 'Không thể cập nhật quyết định phê duyệt.')
      if (requestError.response?.status === 409) {
        try {
          setApprovals(await approvalApi.pending())
        } catch {
          
        }
      }
    }
  }

  if (loading) return <div className="loading">Loading approvals…</div>
  return <>{error && <div className="notice warning">{error}</div>}<ApprovalScreen approvals={approvals} canApprove={role === 'approver' || role === 'admin'} onDecide={decide} /></>
}
