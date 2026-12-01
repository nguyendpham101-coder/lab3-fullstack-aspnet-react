using System.ComponentModel.DataAnnotations;

namespace backend.Models
{
    public class VoteRequest
    {
        [Range(1, 2, ErrorMessage = "Phương án phải là 1 hoặc 2.")]
        public int Option { get; set; }
    }

    // Cuộc bình chọn mà user hiện tại đã bỏ phiếu và phương án đã chọn
    public class MyVoteResponse
    {
        public int PollId { get; set; }
        public int Option { get; set; }
    }
}
