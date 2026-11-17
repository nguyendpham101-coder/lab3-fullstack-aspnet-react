import axios from 'axios';

// Đường dẫn API của backend ASP.NET Core
const API_BASE_URL = 'http://localhost:5192/api/polls';

export const pollService = {
  // 1. GET: Lấy toàn bộ danh sách cuộc bình chọn
  getAll: async () => {
    const response = await axios.get(API_BASE_URL);
    return response.data;
  },

  // 2. GET: Lấy chi tiết 1 bình chọn theo ID
  getById: async (id) => {
    const response = await axios.get(`${API_BASE_URL}/${id}`);
    return response.data;
  },

  // 3. POST: Thêm mới 1 bình chọn
  create: async (newPoll) => {
    const response = await axios.post(API_BASE_URL, newPoll);
    return response.data;
  },

  // 4. PUT: Cập nhật thông tin bình chọn (hoặc cập nhật lượt vote)
  update: async (id, updatedPoll) => {
    const response = await axios.put(`${API_BASE_URL}/${id}`, updatedPoll);
    return response.data;
  },

  // 5. DELETE: Xóa 1 bình chọn theo ID
  delete: async (id) => {
    const response = await axios.delete(`${API_BASE_URL}/${id}`);
    return response.data;
  }
};
