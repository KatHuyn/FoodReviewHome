using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface IFavoriteService
{
    Task<PaginatedResponseDto<PostSummaryDto>> GetMyFavoritesAsync(int userId, int page, int pageSize);
    Task<List<FavoriteDto>> GetUserFavoritesAsync(int userId, int page, int pageSize);
    Task<bool> AddFavoriteAsync(int userId, int postId);
    Task<bool> RemoveFavoriteAsync(int userId, int postId);
    Task<bool> IsFavoritedAsync(int userId, int postId);
}
