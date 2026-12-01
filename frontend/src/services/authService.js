import axios from 'axios';

// Đường dẫn API xác thực của backend ASP.NET Core
const AUTH_API_URL = 'http://localhost:5192/api/auth';

export const authService = {
  // POST: Đăng ký tài khoản mới
  register: async (email, password) => {
    const response = await axios.post(`${AUTH_API_URL}/register`, { email, password });
    return response.data;
  },

  // POST: Đăng nhập, backend query DB và kiểm tra email/mật khẩu.
  // Trả về { token, expiresAt, user }: token (JWT) dùng để gọi các API cần xác thực
  login: async (email, password) => {
    const response = await axios.post(`${AUTH_API_URL}/login`, { email, password });
    return response.data;
  },
};

// Chuyển lỗi của axios thành { message, fieldErrors } để hiển thị lên form
export function parseApiError(error) {
  if (!error.response) {
    return {
      message: 'Không thể kết nối đến Backend! Hãy đảm bảo Backend ASP.NET Core đang chạy.',
      fieldErrors: {},
    };
  }

  const data = error.response.data ?? {};
  const fieldErrors = {};

  // 400 từ [ApiController]: { errors: { Email: ["..."], Password: ["..."] } }
  if (data.errors) {
    for (const [field, messages] of Object.entries(data.errors)) {
      const key = field.charAt(0).toLowerCase() + field.slice(1);
      fieldErrors[key] = Array.isArray(messages) ? messages[0] : String(messages);
    }
  }

  // 401/409: { message: "..." }
  const message =
    data.message || (Object.keys(fieldErrors).length ? '' : 'Đã có lỗi xảy ra, vui lòng thử lại.');

  return { message, fieldErrors };
}
