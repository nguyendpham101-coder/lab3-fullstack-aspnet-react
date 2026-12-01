using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using backend.Services;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        // Hash giả để vẫn tốn thời gian băm khi email không tồn tại,
        // tránh lộ việc email nào đã đăng ký qua thời gian phản hồi.
        private static readonly string DummyHash = PasswordHasher.Hash("dummy-password-1");

        private readonly AppDbContext _context;
        private readonly TokenService _tokenService;

        public AuthController(AppDbContext context, TokenService tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }

        // POST: api/auth/register
        // Dữ liệu đã được validate tự động nhờ [ApiController] (sai -> 400 kèm chi tiết từng field)
        [HttpPost("register")]
        public async Task<ActionResult<UserResponse>> Register(RegisterRequest request)
        {
            var email = NormalizeEmail(request.Email);

            if (await _context.Users.AnyAsync(u => u.Email == email))
            {
                return Conflict(new { message = "Email này đã được đăng ký." });
            }

            var user = new User
            {
                Email = email,
                PasswordHash = PasswordHasher.Hash(request.Password),
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Hai request đăng ký cùng email chạy song song: unique index sẽ chặn request thứ hai
                return Conflict(new { message = "Email này đã được đăng ký." });
            }

            return StatusCode(StatusCodes.Status201Created, ToResponse(user));
        }

        // POST: api/auth/login
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
        {
            var email = NormalizeEmail(request.Email);

            // Query DB lấy user theo email
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

            var passwordOk = PasswordHasher.Verify(request.Password, user?.PasswordHash ?? DummyHash);

            if (user == null || !passwordOk)
            {
                // Dùng chung một thông báo để không lộ email có tồn tại hay không
                return Unauthorized(new { message = "Email hoặc mật khẩu không đúng." });
            }

            var (token, expiresAt) = _tokenService.CreateToken(user);

            return new LoginResponse
            {
                Token = token,
                ExpiresAt = expiresAt,
                User = ToResponse(user)
            };
        }

        private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

        private static UserResponse ToResponse(User user) => new()
        {
            Id = user.Id,
            Email = user.Email,
            // SQLite trả DateTime không kèm Kind, nên đánh dấu rõ là UTC để JSON luôn có hậu tố "Z"
            CreatedAt = DateTime.SpecifyKind(user.CreatedAt, DateTimeKind.Utc)
        };
    }
}
