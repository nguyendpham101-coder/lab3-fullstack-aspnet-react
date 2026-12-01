import apiClient from './apiClient';

// Đường dẫn API của backend ASP.NET Core
const API_BASE_URL = 'http://localhost:5192/api/polls';

export const pollService = {
  // 1. GET: Lấy toàn bộ danh sách cuộc bình chọn (công khai)
  getAll: async () => {
    const response = await apiClient.get(API_BASE_URL);
    return response.data;
  },

  // 2. GET: Lấy chi tiết 1 bình chọn theo ID (công khai)
  getById: async (id) => {
    const response = await apiClient.get(`${API_BASE_URL}/${id}`);
    return response.data;
  },

  // 3. POST: Thêm mới 1 bình chọn (cần đăng nhập)
  create: async (newPoll) => {
    const response = await apiClient.post(API_BASE_URL, newPoll);
    return response.data;
  },

  // 4. PUT: Cập nhật thông tin mô tả của bình chọn (cần đăng nhập; không đổi được số phiếu)
  update: async (id, updatedPoll) => {
    const response = await apiClient.put(`${API_BASE_URL}/${id}`, updatedPoll);
    return response.data;
  },

  // 5. DELETE: Xóa 1 bình chọn theo ID (cần đăng nhập)
  delete: async (id) => {
    const response = await apiClient.delete(`${API_BASE_URL}/${id}`);
    return response.data;
  },

  // 6. POST: Bỏ phiếu cho phương án 1 hoặc 2 (cần đăng nhập, mỗi user chỉ 1 lần / bình chọn)
  vote: async (id, option) => {
    const response = await apiClient.post(`${API_BASE_URL}/${id}/vote`, { option });
    return response.data;
  },

  // 7. GET: Các cuộc bình chọn user hiện tại đã bỏ phiếu [{ pollId, option }] (cần đăng nhập)
  getMyVotes: async () => {
    const response = await apiClient.get(`${API_BASE_URL}/my-votes`);
    return response.data;
  },
};
