// Lưu / đọc phiên đăng nhập trong localStorage của trình duyệt.
//  - auth_user:  thông tin user (id, email, createdAt) để hiển thị trên giao diện
//  - auth_token: JWT do backend phát khi đăng nhập, gửi kèm các API cần xác thực
export const USER_KEY = 'auth_user';
export const TOKEN_KEY = 'auth_token';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

// Trả về { user, token } nếu có phiên hợp lệ, ngược lại trả về null
// (dữ liệu hỏng, thiếu user hoặc thiếu token đều coi như chưa đăng nhập)
export function readSession() {
  try {
    const rawUser = localStorage.getItem(USER_KEY);
    const token = localStorage.getItem(TOKEN_KEY);
    if (!rawUser || !token) return null;

    const user = JSON.parse(rawUser);
    return user && typeof user === 'object' && user.id && user.email ? { user, token } : null;
  } catch {
    return null;
  }
}

export function saveSession(user, token) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // localStorage có thể bị chặn (chế độ riêng tư...): phiên chỉ còn trong bộ nhớ
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // bỏ qua
  }
}
