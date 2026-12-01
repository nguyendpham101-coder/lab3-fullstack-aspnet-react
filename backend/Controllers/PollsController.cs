using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using backend.Data;
using backend.Models;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PollsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PollsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/polls (công khai: ai cũng xem được)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Poll>>> GetPolls()
        {
            return await _context.Polls.ToListAsync();
        }

        // GET: api/polls/my-votes
        // Các cuộc bình chọn mà user đang đăng nhập đã bỏ phiếu (để giao diện khóa nút bỏ phiếu)
        [HttpGet("my-votes")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<MyVoteResponse>>> GetMyVotes()
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Unauthorized();
            }

            return await _context.Votes
                .AsNoTracking()
                .Where(v => v.UserId == userId)
                .Select(v => new MyVoteResponse { PollId = v.PollId, Option = v.Option })
                .ToListAsync();
        }

        // GET: api/polls/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Poll>> GetPoll(int id)
        {
            var poll = await _context.Polls.FindAsync(id);

            if (poll == null)
            {
                return NotFound();
            }

            return poll;
        }

        // POST: api/polls (cần đăng nhập)
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<Poll>> PostPoll(Poll poll)
        {
            // Id và số phiếu do server quản lý, không tin dữ liệu client gửi lên
            poll.Id = 0;
            poll.Votes1 = 0;
            poll.Votes2 = 0;

            _context.Polls.Add(poll);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetPoll), new { id = poll.Id }, poll);
        }

        // PUT: api/polls/5 (cần đăng nhập)
        // Chỉ cập nhật thông tin mô tả. Số phiếu chỉ thay đổi qua POST api/polls/5/vote.
        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> PutPoll(int id, Poll poll)
        {
            if (id != poll.Id)
            {
                return BadRequest();
            }

            var existing = await _context.Polls.FindAsync(id);
            if (existing == null)
            {
                return NotFound();
            }

            existing.Category = poll.Category;
            existing.Status = poll.Status;
            existing.IsEnding = poll.IsEnding;
            existing.Title = poll.Title;
            existing.Desc = poll.Desc;
            existing.Opt1 = poll.Opt1;
            existing.Opt2 = poll.Opt2;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // POST: api/polls/5/vote (cần đăng nhập, mỗi user chỉ bỏ phiếu 1 lần cho mỗi cuộc bình chọn)
        [HttpPost("{id:int}/vote")]
        [Authorize]
        public async Task<ActionResult<Poll>> CastVote(int id, VoteRequest request)
        {
            var userId = GetCurrentUserId();
            if (userId == null || !await _context.Users.AnyAsync(u => u.Id == userId))
            {
                return Unauthorized();
            }

            if (!await _context.Polls.AnyAsync(p => p.Id == id))
            {
                return NotFound();
            }

            if (await HasVotedAsync(userId.Value, id))
            {
                return AlreadyVoted();
            }

            await using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // Ghi phiếu: unique index (UserId, PollId) chặn các request trùng gửi song song
                _context.Votes.Add(new Vote { UserId = userId.Value, PollId = id, Option = request.Option });
                await _context.SaveChangesAsync();

                // Tăng số phiếu bằng một câu UPDATE nguyên tử để không bị mất lượt khi nhiều người bỏ phiếu cùng lúc
                var updated = request.Option == 1
                    ? await _context.Polls.Where(p => p.Id == id)
                        .ExecuteUpdateAsync(s => s.SetProperty(p => p.Votes1, p => p.Votes1 + 1))
                    : await _context.Polls.Where(p => p.Id == id)
                        .ExecuteUpdateAsync(s => s.SetProperty(p => p.Votes2, p => p.Votes2 + 1));

                if (updated == 0)
                {
                    await transaction.RollbackAsync();
                    return NotFound();
                }

                await transaction.CommitAsync();
            }
            catch (DbUpdateException)
            {
                await transaction.RollbackAsync();

                if (await HasVotedAsync(userId.Value, id))
                {
                    return AlreadyVoted();
                }

                if (!await _context.Polls.AnyAsync(p => p.Id == id))
                {
                    return NotFound();
                }

                throw;
            }

            return await _context.Polls.AsNoTracking().FirstAsync(p => p.Id == id);
        }

        // DELETE: api/polls/5 (cần đăng nhập)
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeletePoll(int id)
        {
            var poll = await _context.Polls.FindAsync(id);
            if (poll == null)
            {
                return NotFound();
            }

            _context.Polls.Remove(poll);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private int? GetCurrentUserId()
        {
            var value = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
                        ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            return int.TryParse(value, out var id) ? id : null;
        }

        private Task<bool> HasVotedAsync(int userId, int pollId) =>
            _context.Votes.AsNoTracking().AnyAsync(v => v.UserId == userId && v.PollId == pollId);

        private ActionResult AlreadyVoted() =>
            Conflict(new { message = "Bạn đã bỏ phiếu cho cuộc bình chọn này rồi." });
    }
}
