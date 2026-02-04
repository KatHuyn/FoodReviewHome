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
public class FollowsController : ControllerBase
{
    private readonly FoodDbContext _context;

    public FollowsController(FoodDbContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    // POST: api/follows - Follow một user
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Follow([FromBody] CreateFollowDto request)
    {
        try
        {
            var followerId = GetCurrentUserId();
            if (followerId == 0)
                return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

            var followingId = request.FollowingId;

            // Không thể tự follow chính mình
            if (followerId == followingId)
                return BadRequest(ApiResponseDto.ErrorResponse("Cannot follow yourself"));

            // Kiểm tra user tồn tại
            var follower = await _context.Users.FindAsync(followerId);
            var following = await _context.Users.FindAsync(followingId);

            if (follower == null || following == null)
                return NotFound(ApiResponseDto.ErrorResponse("User not found"));

            // Kiểm tra đã follow chưa
            var exists = await _context.Follows.AnyAsync(f => f.FollowerId == followerId && f.FollowingId == followingId);
            if (exists)
                return BadRequest(ApiResponseDto.ErrorResponse("Already following this user"));

            // Tạo follow relationship
            var follow = new Follow
            {
                FollowerId = followerId,
                FollowingId = followingId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Follows.Add(follow);
            
            // Cập nhật số lượng follower/following
            follower.FollowingCount++;
            following.FollowerCount++;
            
            await _context.SaveChangesAsync();

            return Created("", ApiResponseDto.SuccessResponse("Followed successfully"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }

    // DELETE: api/follows/user/{followingId} - Unfollow một user
    [HttpDelete("user/{followingId}")]
    [Authorize]
    public async Task<IActionResult> Unfollow(int followingId)
    {
        var followerId = GetCurrentUserId();
        if (followerId == 0)
            return Unauthorized(new { success = false, message = "User not authenticated" });

        var follow = await _context.Follows
            .FirstOrDefaultAsync(f => f.FollowerId == followerId && f.FollowingId == followingId);

        if (follow == null)
            return NotFound(new { success = false, message = "Follow relationship not found" });

        _context.Follows.Remove(follow);
        
        // Update follower/following counts
        var follower = await _context.Users.FindAsync(followerId);
        var following = await _context.Users.FindAsync(followingId);
        if (follower != null && follower.FollowingCount > 0) follower.FollowingCount--;
        if (following != null && following.FollowerCount > 0) following.FollowerCount--;
        
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Unfollowed successfully"));
    }

    // GET: api/follows/followers/{userId} - Danh sách người theo dõi
    [HttpGet("followers/{userId}")]
    public async Task<IActionResult> GetFollowers(int userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        var followers = await _context.Follows
            .Where(f => f.FollowingId == userId)
            .Include(f => f.Follower)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FollowDto
            {
                Id = f.Id,
                FollowerId = f.FollowerId,
                FollowingId = f.FollowingId,
                CreatedAt = f.CreatedAt,
                Follower = new UserSummaryDto
                {
                    Id = f.Follower!.Id,
                    Username = f.Follower.Username,
                    Avatar = f.Follower.Avatar
                }
            })
            .ToListAsync();

        var total = await _context.Follows.CountAsync(f => f.FollowingId == userId);

        var response = new PaginatedResponseDto<FollowDto>
        {
            Items = followers,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };

        return Ok(ApiResponseDto<PaginatedResponseDto<FollowDto>>.SuccessResponse(response));
    }

    // GET: api/follows/following/{userId} - Danh sách đang theo dõi
    [HttpGet("following/{userId}")]
    public async Task<IActionResult> GetFollowing(int userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        var following = await _context.Follows
            .Where(f => f.FollowerId == userId)
            .Include(f => f.Following)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FollowDto
            {
                Id = f.Id,
                FollowerId = f.FollowerId,
                FollowingId = f.FollowingId,
                CreatedAt = f.CreatedAt,
                Following = new UserSummaryDto
                {
                    Id = f.Following!.Id,
                    Username = f.Following.Username,
                    Avatar = f.Following.Avatar
                }
            })
            .ToListAsync();

        var total = await _context.Follows.CountAsync(f => f.FollowerId == userId);

        var response = new PaginatedResponseDto<FollowDto>
        {
            Items = following,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };

        return Ok(ApiResponseDto<PaginatedResponseDto<FollowDto>>.SuccessResponse(response));
    }

    // GET: api/follows/check/{followingId} - Kiểm tra đã follow chưa
    [HttpGet("check/{followingId}")]
    public async Task<IActionResult> CheckFollow(int followingId)
    {
        var followerId = GetCurrentUserId();
        if (followerId == 0)
            return Ok(ApiResponseDto<object>.SuccessResponse(new { isFollowing = false }));

        var isFollowing = await _context.Follows
            .AnyAsync(f => f.FollowerId == followerId && f.FollowingId == followingId);

        return Ok(ApiResponseDto<object>.SuccessResponse(new { isFollowing }));
    }

    // GET: api/follows/stats/{userId} - Thống kê follow của user
    [HttpGet("stats/{userId}")]
    public async Task<IActionResult> GetFollowStats(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        return Ok(ApiResponseDto<object>.SuccessResponse(new
        {
            userId,
            followerCount = user.FollowerCount,
            followingCount = user.FollowingCount
        }));
    }

    // GET: api/follows/mutual/{userId} - Người theo dõi lẫn nhau
    [HttpGet("mutual/{userId}")]
    public async Task<IActionResult> GetMutualFollows(int userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        // Lấy danh sách người mà user follow
        var followingIds = await _context.Follows
            .Where(f => f.FollowerId == userId)
            .Select(f => f.FollowingId)
            .ToListAsync();

        // Lấy danh sách người follow lại user (mutual)
        var mutualFollows = await _context.Follows
            .Where(f => f.FollowingId == userId && followingIds.Contains(f.FollowerId))
            .Include(f => f.Follower)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new UserSummaryDto
            {
                Id = f.Follower!.Id,
                Username = f.Follower.Username,
                Avatar = f.Follower.Avatar
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<UserSummaryDto>>.SuccessResponse(mutualFollows));
    }
}
