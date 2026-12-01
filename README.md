# BÀI LAB 2: FULLSTACK WEB APPLICATION (REACT + ASP.NET CORE WEB API)

Hệ thống quản lý và bình chọn trực tuyến (*Online Polling System*) kết nối giữa Frontend (ReactJS) và Backend (ASP.NET Core Web API với Entity Framework Core).

---

## 📁 Cấu trúc thư mục dự án
```text
D:\lab2\
├── backend/                  # ASP.NET Core Web API (.NET 10)
│   ├── Controllers/
│   │   └── PollsController.cs# Đầy đủ GET, POST, PUT, DELETE
│   ├── Data/
│   │   └── AppDbContext.cs   # Entity Framework Core DbContext
│   ├── Migrations/           # EF Core Migrations
│   ├── Models/
│   │   └── Poll.cs           # Entity Model
│   ├── appsettings.json      # Connection String cấu hình Database SQLite
│   └── Program.cs            # Đăng ký DbContext, CORS, Controllers
│
├── frontend/                 # React + Vite (Kế thừa từ Lab 1)
│   ├── src/
│   │   ├── services/
│   │   │   └── pollService.js# Gọi API qua thư viện Axios (GET, POST, PUT, DELETE)
│   │   ├── pages/
│   │   │   ├── Home.jsx      # Giao diện chính kết nối API trực tiếp
│   │   │   └── Style.css
│   │   └── App.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Hướng dẫn chạy dự án

### 1. Khởi động Backend (ASP.NET Core API)
Mở một cửa sổ Terminal:
```bash
cd D:\lab2\backend
dotnet run
```
Backend sẽ khởi chạy tại: `http://localhost:5192` (hoặc `https://localhost:7111`).
*Database `polls.db` (SQLite) và bảng dữ liệu đã được tự động tạo kèm dữ liệu mẫu ban đầu.*

### 2. Khởi động Frontend (React)
Mở một cửa sổ Terminal thứ 2:
```bash
cd D:\lab2\frontend
npm run dev
```
Truy cập trình duyệt tại địa chỉ: `http://localhost:5173`.

---

## 📌 Các tính năng & Phương thức API tương ứng (Axios)

| Chức năng | Phương thức HTTP | Endpoint API | Mô tả trong Code |
| :--- | :---: | :--- | :--- |
| **Lấy danh sách bình chọn** | `GET` | `/api/polls` | `pollService.getAll()` trong `useEffect` |
| **Xem chi tiết 1 bình chọn** | `GET` | `/api/polls/{id}` | `pollService.getById(id)` |
| **Tạo cuộc bình chọn mới** | `POST` | `/api/polls` | `pollService.create(newPoll)` khi bấm "Thêm bình chọn mới" |
| **Bỏ phiếu / Cập nhật** | `PUT` | `/api/polls/{id}` | `pollService.update(id, poll)` khi bấm "Bỏ phiếu ngay" |
| **Xóa cuộc bình chọn** | `DELETE` | `/api/polls/{id}` | `pollService.delete(id)` khi bấm nút "Xóa (DELETE)" |

---

## 🔐 Luồng Đăng ký / Đăng nhập

| Chức năng | Phương thức HTTP | Endpoint API | Mô tả |
| :--- | :---: | :--- | :--- |
| **Đăng ký** | `POST` | `/api/auth/register` | Validate email + mật khẩu (≥ 8 ký tự, có chữ và số), lưu user vào bảng `Users` (mật khẩu băm PBKDF2 + salt) |
| **Đăng nhập** | `POST` | `/api/auth/login` | Query DB theo email, kiểm tra mật khẩu, trả về thông tin user |

- **Frontend:** trang `/register` và `/login` (validate ở client và hiển thị lỗi từ server).
- **Lưu phiên đăng nhập:** `src/context/AuthContext.jsx` giữ user trong React Context và lưu vào `localStorage` (key `auth_user`), nên refresh trang vẫn còn đăng nhập. Navbar hiển thị email và nút Đăng xuất.
- **Database:** backend tự áp dụng migration khi khởi động nên bảng `Users` sẽ được tạo trong `polls.db` ở lần chạy đầu tiên.

---

## 📤 Hướng dẫn đẩy toàn bộ thư mục lên GitHub để nộp bài
Mở Terminal tại thư mục gốc `D:\lab2`:
```bash
cd D:\lab2
git init
git add .
git commit -m "Hoan thanh Bai Lab 2: Fullstack ASP.NET Core API va React Axios"
git branch -M main
git remote add origin <LINK_REPO_GITHUB_CUA_BAN>
git push -u origin main
```
