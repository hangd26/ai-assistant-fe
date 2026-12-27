# AI Trợ lý nội bộ – Hệ thống Agentic hỗ trợ vận hành cty IT Outsource

Dự án AI Trợ lý nội bộ độc lập, hỗ trợ xử lý ticket vận hành nội bộ (cấp thiết bị, cấp quyền ứng dụng/phần mềm AI, hỗ trợ phần mềm).  
**Hiện tại chưa kết nối API với ERP/CRM** – toàn bộ dữ liệu là data giả định (seed) phục vụ demo và đo lường hiệu suất trước khi tích hợp hệ thống thật. 

## 1. Mục đích
- Giảm thời gian hành chính xử lý yêu cầu nội bộ.
- Theo dõi cấp phát thiết bị, quyền truy cập hệ thống và sử dụng phần mềm AI.
- Phân quyền rõ ràng, có lịch sử duyệt và thực thi.

## 2. Phân quyền (RBAC)
| Role     | Quyền chính |
|----------|-------------|
| Sender   | Tạo ticket, xem ticket của mình |
| Support  | Xử lý ticket được phân công, bổ sung thông tin, lập kế hoạch |
| Approver | Duyệt / từ chối ticket PendingApproval |
| Admin    | Toàn quyền + quản lý tài khoản |

## 3. Tính năng chính đã hoàn thành
- **Chat Agentic** (LangGraph + tool-calling): tạo ticket, hỏi bổ sung thông tin, lập kế hoạch, xác nhận thực thi.
- Workflow có trạng thái: New → Triage → NeedInfo / Planned → PendingApproval → Executed / Rejected → Closed.
- Approval gate với payload hash.
- Ticket Queue + Detail + Workflow Diagram.
- Màn hình Approvals (Approver/Admin).
- Quản lý user (Admin).
- RBAC đầy đủ ở cả API và Tool layer.

## 4. Tech Stack
**Backend**
- FastAPI
- LangGraph + LangChain
- PostgreSQL (Supabase khi deploy) / SQLite (local)
- OpenAI API

**Frontend**
- Vite + React + TypeScript
- React Router + Axios

## 5. Trạng thái hiện tại
- Đã test local thành công các luồng chính với data giả định.
- Sẵn sàng deploy demo:
  - Frontend → Vercel
  - Backend → Render
  - Database → Supabase

## 6. Ghi chú
Dự án sử dụng vibe-coding ở mức cao kết hợp phân tích nghiệp vụ giả định cho công ty IT outsource quy mô nhỏ.