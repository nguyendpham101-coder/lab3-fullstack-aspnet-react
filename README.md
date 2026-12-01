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
│   │   ├── PollsController.cs     # GET, POST, PUT, DELETE (Lab 2) + [Lab 3] bỏ phiếu 1 lần/user, yêu cầu JWT
│   │   └── AuthController.cs      # [Lab 3] POST /api/auth/register, /api/auth/login (trả JWT)
│   ├── Data/
│   │   └── AppDbContext.cs        # Entity Framework Core DbContext (Polls + [Lab 3] Users, Votes)
│   ├── Migrations/                # EF Core Migrations (InitialCreate - Lab 2, AddUsers + AddVotes - [Lab 3])
│   ├── Models/
│   │   ├── Poll.cs                # Entity Model (Lab 2)
│   │   ├── User.cs                # [Lab 3] Entity user (email duy nhất, mật khẩu đã băm)
│   │   ├── Vote.cs                # [Lab 3] Phiếu bầu (unique theo cặp user + cuộc bình chọn)
│   │   ├── AuthDtos.cs            # [Lab 3] Request/Response + quy tắc validate
│   │   └── VoteDtos.cs            # [Lab 3] Request bỏ phiếu, danh sách phiếu đã bỏ
│   ├── Services/
│   │   ├── PasswordHasher.cs      # [Lab 3] Băm mật khẩu PBKDF2 + salt
│   │   └── TokenService.cs        # [Lab 3] Phát JWT sau khi đăng nhập
│   ├── appsettings.json           # Connection String SQLite + cấu hình JWT (Jwt:Key, thời hạn token)
│   └── Program.cs                 # Đăng ký DbContext, CORS, JWT, Controllers, tự áp dụng migration
│
├── frontend/                      # React + Vite (giao diện từ Lab 1, kết nối API từ Lab 2)
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # [Lab 3] React Context lưu user + localStorage
│   │   ├── services/
│   │   │   ├── pollService.js     # Gọi API bình chọn qua Axios (Lab 2) + [Lab 3] bỏ phiếu, phiếu đã bỏ
│   │   │   ├── apiClient.js       # [Lab 3] Axios tự gắn JWT vào header, tự đăng xuất khi token bị từ chối
│   │   │   └── authService.js     # [Lab 3] Gọi API đăng ký / đăng nhập
│   │   ├── utils/
│   │   │   ├── validators.js      # [Lab 3] Validate email / mật khẩu ở client
│   │   │   └── authStorage.js     # [Lab 3] Đọc / ghi user + token trong localStorage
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
*Database `polls.db` (SQLite) được tự động tạo/cập nhật khi khởi động: bảng `Polls` kèm dữ liệu mẫu (Lab 2) và các bảng `Users`, `Votes` (Lab 3).*

*Khóa ký JWT dùng khi phát triển nằm ở `Jwt:Key` trong `backend/appsettings.json`. Khi triển khai thật hãy ghi đè bằng biến môi trường `Jwt__Key`.*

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
| **Dùng Context + localStorage sau khi đăng nhập** | `AuthContext.jsx` giữ user và token trong React Context, đồng thời lưu vào `localStorage` (key `auth_user` và `auth_token`), nên refresh trang vẫn còn đăng nhập; Navbar hiển thị email và nút Đăng xuất |

| Chức năng | Phương thức HTTP | Endpoint API | Kết quả |
| :--- | :---: | :--- | :--- |
| **Đăng ký** | `POST` | `/api/auth/register` | `201` tạo thành công, `400` dữ liệu không hợp lệ, `409` email đã tồn tại |
| **Đăng nhập** | `POST` | `/api/auth/login` | `200` trả `{ token, expiresAt, user }`, `400` dữ liệu không hợp lệ, `401` sai email hoặc mật khẩu |

### Chỉ người đã đăng nhập mới được bỏ phiếu, thêm, xóa; mỗi tài khoản chỉ bỏ phiếu 1 lần

Việc này được **backend kiểm soát bằng JWT**, giao diện chỉ phản ánh lại (không thể vượt qua bằng cách gọi thẳng API):

| Chức năng | Phương thức HTTP | Endpoint API | Yêu cầu / Kết quả |
| :--- | :---: | :--- | :--- |
| **Bỏ phiếu** | `POST` | `/api/polls/{id}/vote` | Cần token. Body `{ "option": 1 }` hoặc `2`. `200` trả cuộc bình chọn với số phiếu mới, `409` đã bỏ phiếu rồi, `400` phương án sai, `404` không có cuộc bình chọn |
| **Phiếu tôi đã bỏ** | `GET` | `/api/polls/my-votes` | Cần token. Trả `[{ pollId, option }]` để giao diện khóa nút bỏ phiếu, kể cả sau khi refresh |
| **Thêm / Sửa / Xóa bình chọn** | `POST` / `PUT` / `DELETE` | `/api/polls`, `/api/polls/{id}` | Cần token, không có token trả `401` |
| **Xem danh sách / chi tiết** | `GET` | `/api/polls`, `/api/polls/{id}` | Công khai |

- **Mỗi user chỉ bỏ phiếu 1 lần cho mỗi cuộc bình chọn:** bảng `Votes` có unique index trên cặp (`UserId`, `PollId`), nên kể cả gửi nhiều request cùng lúc cũng chỉ có đúng 1 request thành công. Bỏ phiếu lại hoặc đổi sang phương án khác đều trả `409`.
- **Số phiếu do server tính:** server cộng phiếu bằng câu `UPDATE` nguyên tử, bỏ qua số phiếu do client gửi lên khi tạo hoặc sửa bình chọn (`PUT` chỉ sửa phần mô tả).
- **Xóa một cuộc bình chọn** thì các phiếu của nó cũng bị xóa theo.
- **Giao diện (`Home.jsx` dùng `useAuth()`):** khách chỉ được xem; các nút bỏ phiếu và thêm được thay bằng nút dẫn tới trang đăng nhập, nút "Xóa" bị ẩn. Cuộc bình chọn đã bỏ phiếu hiện "Đã ghi nhận phiếu" và không chọn lại được.
- **Token hết hạn hoặc bị từ chối:** `apiClient.js` nhận `401` thì `AuthContext` tự đăng xuất. Token có hiệu lực 24 giờ (`Jwt:ExpiresMinutes`).
- Mọi tài khoản đăng nhập đều xóa hoặc sửa được mọi cuộc bình chọn (chưa phân quyền theo người tạo).

---

## 📌 Các tính năng kế thừa từ Lab 2: Phương thức API tương ứng (Axios)

| Chức năng | Phương thức HTTP | Endpoint API | Mô tả trong Code |
| :--- | :---: | :--- | :--- |
| **Lấy danh sách bình chọn** | `GET` | `/api/polls` | `pollService.getAll()` trong `useEffect` |
| **Xem chi tiết 1 bình chọn** | `GET` | `/api/polls/{id}` | `pollService.getById(id)` |
| **Tạo cuộc bình chọn mới** | `POST` | `/api/polls` | `pollService.create(newPoll)` khi bấm "Thêm bình chọn mới" |
| **Cập nhật mô tả bình chọn** | `PUT` | `/api/polls/{id}` | `pollService.update(id, poll)`. Từ Lab 3, việc bỏ phiếu chuyển sang `POST /api/polls/{id}/vote` (xem phần trên) |
| **Xóa cuộc bình chọn** | `DELETE` | `/api/polls/{id}` | `pollService.delete(id)` khi bấm nút "Xóa (DELETE)" |
