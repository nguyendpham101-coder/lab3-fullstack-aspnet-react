using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Polls",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Category = table.Column<string>(type: "TEXT", nullable: false),
                    Status = table.Column<string>(type: "TEXT", nullable: false),
                    IsEnding = table.Column<bool>(type: "INTEGER", nullable: false),
                    Title = table.Column<string>(type: "TEXT", nullable: false),
                    Desc = table.Column<string>(type: "TEXT", nullable: false),
                    Opt1 = table.Column<string>(type: "TEXT", nullable: false),
                    Votes1 = table.Column<int>(type: "INTEGER", nullable: false),
                    Opt2 = table.Column<string>(type: "TEXT", nullable: false),
                    Votes2 = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Polls", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "Polls",
                columns: new[] { "Id", "Category", "Desc", "IsEnding", "Opt1", "Opt2", "Status", "Title", "Votes1", "Votes2" },
                values: new object[,]
                {
                    { 1, "Học thuật & Công nghệ", "Đánh giá các dự án ứng dụng AI, An toàn thông tin và Phát triển Web của sinh viên.", false, "Hệ thống phát hiện mã độc AI", "Ứng dụng bình chọn bảo mật", "Đang diễn ra", "Bình chọn Đồ án Xuất sắc nhất Học kỳ I - 2026", 600, 648 },
                    { 2, "Hoạt động Sinh viên", "Lấy ý kiến sinh viên toàn trường về không gian tổ chức ngày hội công nghệ thường niên.", true, "Hội trường lớn khu A", "Sân vận động ngoài trời", "Sắp kết thúc", "Khảo sát địa điểm tổ chức Tech Fest 2026", 580, 312 },
                    { 3, "Câu lạc bộ", "Bỏ phiếu tín nhiệm cho các ứng viên vị trí Chủ nhiệm và Phó chủ nhiệm nhiệm kỳ mới.", false, "Liên danh Ứng viên số 01", "Liên danh Ứng viên số 02", "Đang diễn ra", "Bầu chọn Ban Chủ nhiệm CLB An toàn thông tin", 313, 227 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Polls");
        }
    }
}
