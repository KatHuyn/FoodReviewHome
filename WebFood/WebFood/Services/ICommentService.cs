using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface ICommentService
{
    Task<List<CommentDto>> GetPostCommentsAsync(int postId, int page, int pageSize);
    Task<CommentDto?> CreateCommentAsync(int userId, CreateCommentDto dto);
    Task<bool> UpdateCommentAsync(int id, int userId, UpdateCommentDto dto);
    Task<bool> DeleteCommentAsync(int id, int userId);
}
