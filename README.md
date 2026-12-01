# BÀI LAB 3: FULLSTACK WEB APPLICATION — ĐĂNG KÝ / ĐĂNG NHẬP (REACT + ASP.NET CORE WEB API)

Hệ thống quản lý và bình chọn trực tuyến (*Online Polling System*) kết nối giữa Frontend (ReactJS) và Backend (ASP.NET Core Web API với Entity Framework Core).

> **Đây là bài Lab 3, được xây dựng tiếp trên kết quả của Lab 1 và Lab 2.** Lab 3 bổ sung luồng **đăng ký / đăng nhập hoàn chỉnh** (validate dữ liệu, lưu user vào DB, kiểm tra khi đăng nhập, lưu phiên bằng React Context + `localStorage`).

---

## 🧬 Quá trình kế thừa Lab 1 → Lab 2 → Lab 3

| Bài | Nội dung chính | Phần còn dùng trong dự án này |
| :---: | :--- | :--- |
| **Lab 1** | Giao diện Frontend bằng ReactJS (Vite, React Router): Trang chủ với danh sách cuộc bình chọn, trang Giới thiệu (About Us) | `frontend/` (giao diện `Home.jsx`, `AboutUs.jsx`, `Style.css`, định tuyến trong `App.jsx`) và dữ liệu mẫu ban đầu của các cuộc bình chọn |
| **Lab 2** | Xây dựng Backend ASP.NET Core Web API + Entity Framework Core + SQLite; nối Frontend với Backend bằng Axios; CRUD cuộc bình chọn (GET, POST, PUT, DELETE) | `backend/` (`PollsController`, `Poll`, `AppDbContext`), `pollService.js` |
| **Lab 3** *(bài này)* | **Đăng ký / đăng nhập**: validate, lưu user vào DB, query DB khi đăng nhập, lưu phiên bằng React Context + `localStorage` | `AuthController`, `User`, `PasswordHasher`, migration `AddUsers`, `AuthContext`, trang `Login` / `Register` |

---

## 📁 Cấu trúc thư mục dự án
Các file có đánh dấu **[Lab 3]** là phần mới của bài này, các file còn lại được kế thừa từ Lab 1 và Lab 2.

```text
lab3-fullstack-aspnet-react/
├── backend/                       # ASP.NET Core Web API (.NET 10)
│   ├── Controllers/
│   │   ├── PollsController.cs     # Đầy đủ GET, POST, PUT, DELETE (Lab 2)
│   │   └── AuthController.cs      # [Lab 3] POST /api/auth/register, /api/auth/login
│   ├── Data/
│   │   └── AppDbContext.cs        # Entity Framework Core DbContext (Polls + [Lab 3] Users)
│   ├── Migrations/                # EF Core Migrations (InitialCreate - Lab 2, AddUsers - [Lab 3])
│   ├── Models/
│   │   ├── Poll.cs                # Entity Model (Lab 2)
│   │   ├── User.cs                # [Lab 3] Entity user (email duy nhất, mật khẩu đã băm)
│   │   └── AuthDtos.cs            # [Lab 3] Request/Response + quy tắc validate
│   ├── Services/
│   │   └── PasswordHasher.cs      # [Lab 3] Băm mật khẩu PBKDF2 + salt
│   ├── appsettings.json           # Connection String cấu hình Database SQLite
│   └── Program.cs                 # Đăng ký DbContext, CORS, Controllers, tự áp dụng migration
│
├── frontend/                      # React + Vite (giao diện từ Lab 1, kết nối API từ Lab 2)
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # [Lab 3] React Context lưu user + localStorage
│   │   ├── services/
│   │   │   ├── pollService.js     # Gọi API bình chọn qua Axios (Lab 2)
│   │   │   └── authService.js     # [Lab 3] Gọi API đăng ký / đăng nhập
│   │   ├── utils/
│   │   │   └── validators.js      # [Lab 3] Validate email / mật khẩu ở client
│   │   ├── pages/
│   │   │   ├── Home.jsx           # Giao diện chính kết nối API trực tiếp (Lab 1 + Lab 2)
│   │   │   ├── AboutUs.jsx        # Trang giới thiệu (Lab 1)
│   │   │   ├── Login.jsx          # [Lab 3] Trang đăng nhập
│   │   │   ├── Register.jsx       # [Lab 3] Trang đăng ký
│   │   │   └── Style.css
│   │   └── App.jsx                # Định tuyến + thanh điều hướng theo trạng thái đăng nhập
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Hướng dẫn chạy dự án

### 1. Khởi động Backend (ASP.NET Core API)
Từ thư mục gốc của dự án, mở một cửa sổ Terminal:
```bash
cd backend
dotnet run
```
Backend sẽ khởi chạy tại: `http://localhost:5192` (hoặc `https://localhost:7111`).
*Database `polls.db` (SQLite) được tự động tạo/cập nhật khi khởi động: bảng `Polls` kèm dữ liệu mẫu (Lab 2) và bảng `Users` (Lab 3).*

### 2. Khởi động Frontend (React)
Từ thư mục gốc của dự án, mở một cửa sổ Terminal thứ 2:
```bash
cd frontend
npm install   # chỉ cần chạy ở lần đầu
npm run dev
```
Truy cập trình duyệt tại địa chỉ: `http://localhost:5173`.

---

## 🔐 Chức năng mới của Lab 3: Luồng Đăng ký / Đăng nhập

| Yêu cầu | Cách thực hiện |
| :--- | :--- |
| **Nhập thông tin đăng ký (email, password)** | Trang `/register` (email, mật khẩu, nhập lại mật khẩu) |
| **Validate dữ liệu** | Ở client (`validators.js`) và ở server (`AuthDtos.cs`): email đúng định dạng; mật khẩu 8–100 ký tự, có ít nhất 1 chữ cái và 1 chữ số; email không được trùng |
| **Lưu thông tin user vào DB** | Bảng `Users` (SQLite); email duy nhất, mật khẩu được băm bằng PBKDF2 + salt, không lưu mật khẩu gốc |
| **Query DB để kiểm tra khi đăng nhập** | `AuthController.Login` tìm user theo email rồi so khớp mật khẩu; sai email hoặc sai mật khẩu đều trả cùng một thông báo lỗi |
| **Dùng Context + localStorage sau khi đăng nhập** | `AuthContext.jsx` giữ user trong React Context và lưu vào `localStorage` (key `auth_user`), nên refresh trang vẫn còn đăng nhập; Navbar hiển thị email và nút Đăng xuất |

| Chức năng | Phương thức HTTP | Endpoint API | Kết quả |
| :--- | :---: | :--- | :--- |
| **Đăng ký** | `POST` | `/api/auth/register` | `201` tạo thành công, `400` dữ liệu không hợp lệ, `409` email đã tồn tại |
| **Đăng nhập** | `POST` | `/api/auth/login` | `200` trả thông tin user, `400` dữ liệu không hợp lệ, `401` sai email hoặc mật khẩu |

---

## 📌 Các tính năng kế thừa từ Lab 2: Phương thức API tương ứng (Axios)

| Chức năng | Phương thức HTTP | Endpoint API | Mô tả trong Code |
| :--- | :---: | :--- | :--- |
| **Lấy danh sách bình chọn** | `GET` | `/api/polls` | `pollService.getAll()` trong `useEffect` |
| **Xem chi tiết 1 bình chọn** | `GET` | `/api/polls/{id}` | `pollService.getById(id)` |
| **Tạo cuộc bình chọn mới** | `POST` | `/api/polls` | `pollService.create(newPoll)` khi bấm "Thêm bình chọn mới" |
| **Bỏ phiếu / Cập nhật** | `PUT` | `/api/polls/{id}` | `pollService.update(id, poll)` khi bấm "Bỏ phiếu ngay" |
| **Xóa cuộc bình chọn** | `DELETE` | `/api/polls/{id}` | `pollService.delete(id)` khi bấm nút "Xóa (DELETE)" |

---

## 📤 Hướng dẫn đẩy toàn bộ thư mục lên GitHub để nộp bài
Mở Terminal tại thư mục gốc của dự án:
```bash
git init
git add .
git commit -m "Hoan thanh Bai Lab 3: Dang ky/Dang nhap voi ASP.NET Core API va React Context"
git branch -M main
git remote add origin <LINK_REPO_GITHUB_CUA_BAN>
git push -u origin main
```
