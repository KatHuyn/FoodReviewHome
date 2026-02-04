using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface IAdminService
{
    Task<object> GetStatsAsync();
    Task<PaginatedResponseDto<UserDto>> GetAllUsersAsync(int page, int pageSize, bool includeBlocked);
    Task<PaginatedResponseDto<PostSummaryDto>> GetAllPostsAsync(int page, int pageSize, string? status);
    Task<PaginatedResponseDto<CommentDto>> GetAllCommentsAsync(int page, int pageSize);
}
