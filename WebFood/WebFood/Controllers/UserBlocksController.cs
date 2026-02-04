using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;
using System.Security.Claims;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UserBlocksController : ControllerBase
{
    private readonly FoodDbContext _context;

    public UserBlocksController(FoodDbContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    // POST: api/user-blocks/{userId} - Block a user
    [HttpPost("{userId}")]
    public async Task<IActionResult> BlockUser(int userId)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        if (currentUserId == userId)
            return BadRequest(ApiResponseDto.ErrorResponse("Không thể chặn chính mình"));

        var targetUser = await _context.Users.FindAsync(userId);
        if (targetUser == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        // Kiểm tra xem đã chặn chưa
        var existingBlock = await _context.UserBlocks
            .FirstOrDefaultAsync(ub => ub.BlockerId == currentUserId && ub.BlockedUserId == userId);
        if (existingBlock != null)
            return BadRequest(ApiResponseDto.ErrorResponse("Bạn đã chặn người dùng này rồi"));

        var block = new UserBlock
        {
            BlockerId = currentUserId,
            BlockedUserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _context.UserBlocks.Add(block);

        // Đồng thời hủy follow lẫn nhau nếu đang follow
        var follow1 = await _context.Follows
            .FirstOrDefaultAsync(f => f.FollowerId == currentUserId && f.FollowingId == userId);
        if (follow1 != null)
        {
            _context.Follows.Remove(follow1);
            var blockedUser = await _context.Users.FindAsync(userId);
            if (blockedUser != null) blockedUser.FollowerCount = Math.Max(0, blockedUser.FollowerCount - 1);
            
            var currentUser = await _context.Users.FindAsync(currentUserId);
            if (currentUser != null) currentUser.FollowingCount = Math.Max(0, currentUser.FollowingCount - 1);
        }

        var follow2 = await _context.Follows
            .FirstOrDefaultAsync(f => f.FollowerId == userId && f.FollowingId == currentUserId);
        if (follow2 != null)
        {
            _context.Follows.Remove(follow2);
            var currentUser = await _context.Users.FindAsync(currentUserId);
            if (currentUser != null) currentUser.FollowerCount = Math.Max(0, currentUser.FollowerCount - 1);
            
            var blockedUser = await _context.Users.FindAsync(userId);
            if (blockedUser != null) blockedUser.FollowingCount = Math.Max(0, blockedUser.FollowingCount - 1);
        }

        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Đã chặn người dùng"));
    }

    // DELETE: api/user-blocks/{userId} - Unblock a user
    [HttpDelete("{userId}")]
    public async Task<IActionResult> UnblockUser(int userId)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var block = await _context.UserBlocks
            .FirstOrDefaultAsync(ub => ub.BlockerId == currentUserId && ub.BlockedUserId == userId);
        if (block == null)
            return NotFound(ApiResponseDto.ErrorResponse("Block not found"));

        _context.UserBlocks.Remove(block);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Đã bỏ chặn người dùng"));
    }

    // GET: api/user-blocks - Get list of blocked users
    [HttpGet]
    public async Task<IActionResult> GetBlockedUsers()
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var blockedUsers = await _context.UserBlocks
            .Where(ub => ub.BlockerId == currentUserId)
            .Include(ub => ub.BlockedUser)
            .OrderByDescending(ub => ub.CreatedAt)
            .Select(ub => new
            {
                ub.Id,
                ub.CreatedAt,
                User = new { ub.BlockedUser!.Id, ub.BlockedUser.Username, ub.BlockedUser.Avatar }
            })
            .ToListAsync();

        return Ok(ApiResponseDto<object>.SuccessResponse(blockedUsers));
    }

    // GET: api/user-blocks/status/{userId} - Check if user is blocked
    [HttpGet("status/{userId}")]
    public async Task<IActionResult> CheckBlockStatus(int userId)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var isBlocked = await _context.UserBlocks
            .AnyAsync(ub => ub.BlockerId == currentUserId && ub.BlockedUserId == userId);

        var isBlockedBy = await _context.UserBlocks
            .AnyAsync(ub => ub.BlockerId == userId && ub.BlockedUserId == currentUserId);

        return Ok(ApiResponseDto<object>.SuccessResponse(new
        {
            isBlocked,      // Bạn đã chặn họ
            isBlockedBy     // Họ đã chặn bạn
        }));
    }

    // GET: api/user-blocks/ids - Get list of blocked user IDs (for filtering)
    [HttpGet("ids")]
    public async Task<IActionResult> GetBlockedUserIds()
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == 0)
            return Ok(ApiResponseDto<object>.SuccessResponse(new { blockedIds = Array.Empty<int>(), blockedByIds = Array.Empty<int>() }));

        var blockedIds = await _context.UserBlocks
            .Where(ub => ub.BlockerId == currentUserId)
            .Select(ub => ub.BlockedUserId)
            .ToListAsync();

        var blockedByIds = await _context.UserBlocks
            .Where(ub => ub.BlockedUserId == currentUserId)
            .Select(ub => ub.BlockerId)
            .ToListAsync();

        return Ok(ApiResponseDto<object>.SuccessResponse(new { blockedIds, blockedByIds }));
    }
}
