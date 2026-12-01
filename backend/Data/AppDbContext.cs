using Microsoft.EntityFrameworkCore;
using backend.Models;

namespace backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Poll> Polls => Set<Poll>();
        public DbSet<User> Users => Set<User>();
        public DbSet<Vote> Votes => Set<Vote>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Email là duy nhất trong toàn hệ thống
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasIndex(u => u.Email).IsUnique();
                entity.Property(u => u.Email).IsRequired().HasMaxLength(254);
                entity.Property(u => u.PasswordHash).IsRequired();
            });

            // Mỗi user chỉ được bỏ phiếu một lần cho mỗi cuộc bình chọn (unique trên cặp UserId, PollId).
            // Xóa poll hoặc user thì các phiếu liên quan bị xóa theo.
            modelBuilder.Entity<Vote>(entity =>
            {
                entity.HasIndex(v => new { v.UserId, v.PollId }).IsUnique();
                entity.HasOne<User>().WithMany().HasForeignKey(v => v.UserId).OnDelete(DeleteBehavior.Cascade);
                entity.HasOne<Poll>().WithMany().HasForeignKey(v => v.PollId).OnDelete(DeleteBehavior.Cascade);
                entity.ToTable(t => t.HasCheckConstraint("CK_Votes_Option", "\"Option\" IN (1, 2)"));
            });

            // Seed initial data giống dữ liệu Lab 1
            modelBuilder.Entity<Poll>().HasData(
                new Poll
                {
                    Id = 1,
                    Category = "Học thuật & Công nghệ",
                    Status = "Đang diễn ra",
                    IsEnding = false,
                    Title = "Bình chọn Đồ án Xuất sắc nhất Học kỳ I - 2026",
                    Desc = "Đánh giá các dự án ứng dụng AI, An toàn thông tin và Phát triển Web của sinh viên.",
                    Opt1 = "Hệ thống phát hiện mã độc AI",
                    Votes1 = 600,
                    Opt2 = "Ứng dụng bình chọn bảo mật",
                    Votes2 = 648
                },
                new Poll
                {
                    Id = 2,
                    Category = "Hoạt động Sinh viên",
                    Status = "Sắp kết thúc",
                    IsEnding = true,
                    Title = "Khảo sát địa điểm tổ chức Tech Fest 2026",
                    Desc = "Lấy ý kiến sinh viên toàn trường về không gian tổ chức ngày hội công nghệ thường niên.",
                    Opt1 = "Hội trường lớn khu A",
                    Votes1 = 580,
                    Opt2 = "Sân vận động ngoài trời",
                    Votes2 = 312
                },
                new Poll
                {
                    Id = 3,
                    Category = "Câu lạc bộ",
                    Status = "Đang diễn ra",
                    IsEnding = false,
                    Title = "Bầu chọn Ban Chủ nhiệm CLB An toàn thông tin",
                    Desc = "Bỏ phiếu tín nhiệm cho các ứng viên vị trí Chủ nhiệm và Phó chủ nhiệm nhiệm kỳ mới.",
                    Opt1 = "Liên danh Ứng viên số 01",
                    Votes1 = 313,
                    Opt2 = "Liên danh Ứng viên số 02",
                    Votes2 = 227
                }
            );
        }
    }
}
