using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class FollowService : IFollowService
{
    private readonly FoodDbContext _context;
    private readonly INotificationService _notificationService;

    public FollowService(FoodDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<bool> FollowAsync(int followerId, int followingId)
    {
        if (followerId == followingId)
            return false;

        if (await IsFollowingAsync(followerId, followingId))
            return false;

        var follower = await _context.Users.FindAsync(followerId);
        var following = await _context.Users.FindAsync(followingId);

        if (follower == null || following == null)
            return false;

        var follow = new Follow
        {
            FollowerId = followerId,
            FollowingId = followingId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Follows.Add(follow);
        follower.FollowingCount++;
        following.FollowerCount++;
        await _context.SaveChangesAsync();

        await _notificationService.CreateNewFollowerNotificationAsync(followingId, followerId, follower.Username);

        return true;
    }

    public async Task<bool> UnfollowAsync(int followerId, int followingId)
    {
        var follow = await _context.Follows
            .FirstOrDefaultAsync(f => f.FollowerId == followerId && f.FollowingId == followingId);

        if (follow == null)
            return false;

        var follower = await _context.Users.FindAsync(followerId);
        var following = await _context.Users.FindAsync(followingId);

        _context.Follows.Remove(follow);

        if (follower != null && follower.FollowingCount > 0)
            follower.FollowingCount--;
        if (following != null && following.FollowerCount > 0)
            following.FollowerCount--;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<PaginatedResponseDto<FollowDto>> GetFollowersAsync(int userId, int page, int pageSize)
    {
        var query = _context.Follows
            .Where(f => f.FollowingId == userId)
            .Include(f => f.Follower);

        var total = await query.CountAsync();

        var followers = await query
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FollowDto
            {
                Id = f.Id,
                FollowerId = f.FollowerId,
                FollowingId = f.FollowingId,
                CreatedAt = f.CreatedAt,
                Follower = new UserSummaryDto { Id = f.Follower!.Id, Username = f.Follower.Username, Avatar = f.Follower.Avatar }
            })
            .ToListAsync();

        return new PaginatedResponseDto<FollowDto>
        {
            Items = followers,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<PaginatedResponseDto<FollowDto>> GetFollowingAsync(int userId, int page, int pageSize)
    {
        var query = _context.Follows
            .Where(f => f.FollowerId == userId)
            .Include(f => f.Following);

        var total = await query.CountAsync();

        var following = await query
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FollowDto
            {
                Id = f.Id,
                FollowerId = f.FollowerId,
                FollowingId = f.FollowingId,
                CreatedAt = f.CreatedAt,
                Following = new UserSummaryDto { Id = f.Following!.Id, Username = f.Following.Username, Avatar = f.Following.Avatar }
            })
            .ToListAsync();

        return new PaginatedResponseDto<FollowDto>
        {
            Items = following,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<bool> IsFollowingAsync(int followerId, int followingId)
    {
        return await _context.Follows
            .AnyAsync(f => f.FollowerId == followerId && f.FollowingId == followingId);
    }

    public async Task<object> GetFollowStatsAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return new { FollowerCount = 0, FollowingCount = 0 };

        return new
        {
            user.FollowerCount,
            user.FollowingCount
        };
    }

    public async Task<List<UserSummaryDto>> GetMutualFollowsAsync(int userId, int page, int pageSize)
    {
        var followingIds = await _context.Follows
            .Where(f => f.FollowerId == userId)
            .Select(f => f.FollowingId)
            .ToListAsync();

        var mutualIds = await _context.Follows
            .Where(f => f.FollowingId == userId && followingIds.Contains(f.FollowerId))
            .Select(f => f.FollowerId)
            .ToListAsync();

        return await _context.Users
            .Where(u => mutualIds.Contains(u.Id))
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UserSummaryDto
            {
                Id = u.Id,
                Username = u.Username,
                Avatar = u.Avatar
            })
            .ToListAsync();
    }
}
