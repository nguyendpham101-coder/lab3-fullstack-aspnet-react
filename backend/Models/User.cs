namespace backend.Models
{
    public class User
    {
        public int Id { get; set; }

        // Email luôn được lưu dạng chữ thường để so sánh không phân biệt hoa/thường
        public string Email { get; set; } = string.Empty;

        // Chỉ lưu mật khẩu đã băm (PBKDF2 + salt), tuyệt đối không lưu mật khẩu gốc
        public string PasswordHash { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
