# Frontend Architecture - AI Internal Assistant

## 1. Tech Stack
- Vite + React + TypeScript
- React Router
- Axios
- CSS thông thường (có thể kết hợp Tailwind)

## 2. Các màn hình chính
- **Login**
- **Ticket Queue** – danh sách ticket theo role + filter
- **Ticket Detail + Workflow Diagram**
- **Approval Screen** (Approver / Admin)
- **Chat với AI** (`ChatPage.tsx`) – Agentic tạo và xử lý ticket
- **User Management** (Admin)

## 3. Phân quyền giao diện
- Approvals chỉ hiện với Approver và Admin
- User Management chỉ Admin
- Các action quản lý ticket (edit/delete/assign) chỉ Support và Admin

## 4. API chính
- `/chat` (agentic)
- `/tickets`
- `/approvals/pending` + `/approvals/{id}/decide`
- `/workflows/{id}/diagram`
- `/tools`
- `/auth/*`

## 5. Deployment
- Deploy lên **Vercel**
- Biến môi trường: `VITE_API_BASE_URL` trỏ về backend Render

