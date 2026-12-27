# Agentic Chat System – Trạng thái hiện tại

## Tổng quan
Hệ thống Chat đã được chuyển thành **Agentic System** sử dụng LangGraph (ReAct pattern) với tool-calling. Agent tự quyết định khi nào gọi tool dựa trên ngữ cảnh và role của user.

## Các thành phần chính

### Backend
- `app/tools/chat_tools.py`  
  Các tool chính:
  - `tool_read_policy`
  - `tool_create_ticket`
  - `tool_update_ticket_info` (xử lý NeedInfo)
  - `tool_draft_action`
  - `tool_get_ticket_status`
  - `tool_get_my_assignments`
  - `tool_confirm_execution` (chỉ Approver/Admin)
  - `tool_approve_ticket`
  - `tool_get_workflow_knowledge`

- `app/graph/chat_agent.py`  
  LangGraph agent + system prompt điều khiển hành vi.

- `app/api/chat.py`  
  Endpoint `/chat` nhận `current_user` thật từ JWT và truyền vào agent.

### Frontend
- `src/pages/ChatPage.tsx`  
  Hiển thị `draft_pending` và UI xác nhận (Đồng ý thực thi / Chỉnh sửa / Hủy).

## Luồng chính đã hoạt động
1. User yêu cầu tạo ticket qua Chat.
2. Agent gọi tool tạo ticket + khởi động workflow.
3. Nếu thiếu thông tin → NeedInfo → agent hỏi bổ sung.
4. Khi đủ thông tin → chuyển Planned → PendingApproval.
5. Approver/Admin xác nhận → tool_confirm_execution → Executed.

## Các điểm đã hoàn thành (so với đề xuất ban đầu)
- Inject user context thật (`current_user.id` + `role`).
- Confirmation flow qua tool `tool_confirm_execution`.
- RBAC trong tools.
- Error handling cơ bản khi tool fail.

## Ghi chú deploy
Hệ thống đã test local ổn với data giả định và sẵn sàng deploy lên Vercel + Render + Supabase để demo.