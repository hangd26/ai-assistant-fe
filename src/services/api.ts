import axios, { type AxiosInstance } from 'axios'

export type TicketType = 'software_support' | 'device_request' | 'access_request'

export interface Ticket {
  id: string
  title: string
  description: string
  type: TicketType | null
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: string
  created_by: string
  assigned_to?: string | null
  created_at?: string
  ticket_created_datetime?: string
  updated_at?: string
}

export interface CreateTicketPayload {
  title: string
  description: string
  input_query: string
  type?: TicketType
  priority?: Ticket['priority']
}

export interface ApprovalRequest {
  id: string
  ticket_id: string
  approver_id?: string | null
  payload_hash: string
  decision: 'pending' | 'approved' | 'rejected'
  notes?: string | null
  payload?: Record<string, unknown>
}

export interface DiagramData {
  ticket_id: string
  nodes: Array<{ id: string; label: string; status: 'pending' | 'current' | 'completed' }>
  edges: Array<{ from: string; to: string }>
  current_status: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user_id: string
  role: 'sender' | 'support' | 'approver' | 'admin'
}

export interface ManagedUser {
  id: string
  user_id: string
  username: string
  email: string
  role: 'sender' | 'support' | 'approver' | 'admin'
}

export interface CreateUserPayload {
  username: string
  email: string
  password: string
  role: ManagedUser['role']
}

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const ticketApi = {
  list: (params?: Record<string, string>) => api.get<{ items: Ticket[]; total: number }>('/tickets', { params }).then((r) => r.data),
  get: (id: string) => api.get<Ticket>(`/tickets/${id}`).then((r) => r.data),
  create: (payload: CreateTicketPayload) => api.post<Ticket>('/tickets', payload).then((r) => r.data),
  resume: (id: string, payload: { state_updates?: Record<string, unknown>; approval_status?: string }) => api.post(`/tickets/${id}/resume`, payload).then((r) => r.data),
  update: (id: string, payload: Partial<Pick<Ticket, 'title' | 'description' | 'priority'>> & { type?: TicketType | null }) => api.patch<Ticket>(`/tickets/${id}`, payload).then((r) => r.data),
  delete: (id: string) => api.delete<{ ok: boolean }>(`/tickets/${id}`).then((r) => r.data),
  assign: (id: string, assignedTo: string) => api.patch(`/tickets/${id}/assign`, { assigned_to: assignedTo }).then((r) => r.data),
  requestInfo: (id: string, question: string) => api.post(`/tickets/${id}/request-info`, { question }).then((r) => r.data),
  submitForApproval: (id: string) => api.post(`/workflows/${id}/submit-for-approval`).then((r) => r.data),
}

export const approvalApi = {
  pending: () => api.get<ApprovalRequest[]>('/approvals/pending').then((r) => r.data),
  decide: (id: string, decision: 'approve' | 'reject', payloadHash: string, notes?: string) =>
    api.post<ApprovalRequest>(`/approvals/${id}/decide`, { decision, payload_hash: payloadHash, notes }).then((r) => r.data),
}

export const workflowApi = {
  diagram: (ticketId: string) => api.get<DiagramData>(`/workflows/${ticketId}/diagram`).then((r) => r.data),
  state: (ticketId: string) => api.get(`/workflows/${ticketId}/state`).then((r) => r.data),
  resume: (ticketId: string, payload: { state_updates?: Record<string, unknown>; approval_status?: string }) =>
    api.post(`/workflows/${ticketId}/resume`, payload).then((r) => r.data),
}

export const authApi = {
  demoLogin: (role: AuthResponse['role']) =>
    api.post<AuthResponse>('/auth/demo-login', { role }).then((response) => response.data),
  login: (username: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { username, password }).then((response) => response.data),
  me: () => api.get<{ id: string; username: string; role: AuthResponse['role'] }>('/auth/me').then((response) => response.data),
  listUsers: () => api.get<ManagedUser[]>('/auth/users').then((response) => response.data),
  createUser: (payload: CreateUserPayload) => api.post<ManagedUser>('/auth/users', payload).then((response) => response.data),
  deleteUser: (userId: string) => api.delete<{ ok: boolean }>(`/auth/users/${userId}`).then((response) => response.data),
}

export default api
