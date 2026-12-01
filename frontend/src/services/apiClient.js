import axios from 'axios';
import { getToken } from '../utils/authStorage';

// Sự kiện báo token bị backend từ chối (hết hạn / không hợp lệ) để AuthContext tự đăng xuất
export const UNAUTHORIZED_EVENT = 'auth:unauthorized';

// Axios dùng cho các API cần xác thực (polls)
const apiClient = axios.create();

// Tự gắn JWT vào header Authorization nếu đang đăng nhập
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Request có gửi token mà bị 401 nghĩa là token hết hạn hoặc không hợp lệ
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentAuthHeader = error.config?.headers?.Authorization;
    if (error.response?.status === 401 && sentAuthHeader) {
      const token = String(sentAuthHeader).replace(/^Bearer\s+/i, '');
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT, { detail: { token } }));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
