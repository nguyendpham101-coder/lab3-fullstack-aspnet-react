namespace backend.Models
{
    // Mỗi dòng là một lá phiếu của một user cho một cuộc bình chọn.
    // Cặp (UserId, PollId) là duy nhất nên mỗi user chỉ bỏ phiếu được một lần cho mỗi cuộc bình chọn.
    public class Vote
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int PollId { get; set; }

        // Phương án đã chọn: 1 hoặc 2
        public int Option { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
