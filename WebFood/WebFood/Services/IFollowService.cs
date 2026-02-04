using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface IFollowService
{
    Task<bool> FollowAsync(int followerId, int followingId);
    Task<bool> UnfollowAsync(int followerId, int followingId);
    Task<PaginatedResponseDto<FollowDto>> GetFollowersAsync(int userId, int page, int pageSize);
    Task<PaginatedResponseDto<FollowDto>> GetFollowingAsync(int userId, int page, int pageSize);
    Task<bool> IsFollowingAsync(int followerId, int followingId);
    Task<object> GetFollowStatsAsync(int userId);
    Task<List<UserSummaryDto>> GetMutualFollowsAsync(int userId, int page, int pageSize);
}
