using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface ILikeService
{
    Task<bool> AddLikeAsync(int userId, int postId);
    Task<bool> RemoveLikeAsync(int userId, int postId);
    Task<bool> IsLikedAsync(int userId, int postId);
    Task<int> GetLikeCountAsync(int postId);
}
