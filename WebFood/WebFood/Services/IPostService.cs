using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface IPostService
{
    // Read
    Task<PaginatedResponseDto<PostSummaryDto>> GetPostsAsync(string? search, int? categoryId, int page, int pageSize);
    Task<PaginatedResponseDto<PostSummaryDto>> SearchPostsAsync(string? keyword, string? ingredient, int? categoryId, string? difficulty, int? maxCookingTime, int page, int pageSize);
    Task<PostDto?> GetPostByIdAsync(int id, int? currentUserId = null);
    Task<List<PostSummaryDto>> GetUserPostsAsync(int userId, int page, int pageSize);
    Task<List<PostSummaryDto>> GetFeedAsync(int userId, int page, int pageSize);
    Task<List<PostSummaryDto>> GetPendingPostsAsync(int page, int pageSize);
    
    // Write
    Task<PostSummaryDto?> CreatePostAsync(int userId, CreatePostDto dto);
    Task<bool> UpdatePostAsync(int id, int userId, UpdatePostDto dto);
    Task<bool> DeletePostAsync(int id, int userId);
    
    // Admin
    Task<bool> ApprovePostAsync(int id);
    Task<bool> RejectPostAsync(int id, string? reason);
    Task<bool> AdminDeletePostAsync(int id);
    
    // Helpers
    Task IncrementViewCountAsync(int id);
}
