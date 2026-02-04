using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class FavoriteService : IFavoriteService
{
    private readonly FoodDbContext _context;

    public FavoriteService(FoodDbContext context)
    {
        _context = context;
    }

    public async Task<PaginatedResponseDto<PostSummaryDto>> GetMyFavoritesAsync(int userId, int page, int pageSize)
    {
        var query = _context.Favorites
            .Where(f => f.UserId == userId)
            .Include(f => f.Post)
            .ThenInclude(p => p!.User);

        var total = await query.CountAsync();

        var favorites = await query
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new PostSummaryDto
            {
                Id = f.Post!.Id,
                Title = f.Post.Title,
                Description = f.Post.Description,
                CoverImage = f.Post.CoverImage,
                LikeCount = f.Post.LikeCount,
                CommentCount = f.Post.CommentCount,
                CreatedAt = f.Post.CreatedAt,
                User = new UserSummaryDto { Id = f.Post.User!.Id, Username = f.Post.User.Username, Avatar = f.Post.User.Avatar }
            })
            .ToListAsync();

        return new PaginatedResponseDto<PostSummaryDto>
        {
            Items = favorites,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<List<FavoriteDto>> GetUserFavoritesAsync(int userId, int page, int pageSize)
    {
        return await _context.Favorites
            .Where(f => f.UserId == userId)
            .Include(f => f.Post)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FavoriteDto
            {
                Id = f.Id,
                PostId = f.PostId,
                UserId = f.UserId,
                CreatedAt = f.CreatedAt,
                PostTitle = f.Post!.Title
            })
            .ToListAsync();
    }

    public async Task<bool> AddFavoriteAsync(int userId, int postId)
    {
        if (await IsFavoritedAsync(userId, postId))
            return false;

        var post = await _context.Posts.FindAsync(postId);
        if (post == null)
            return false;

        var favorite = new Favorite
        {
            UserId = userId,
            PostId = postId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Favorites.Add(favorite);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> RemoveFavoriteAsync(int userId, int postId)
    {
        var favorite = await _context.Favorites
            .FirstOrDefaultAsync(f => f.UserId == userId && f.PostId == postId);

        if (favorite == null)
            return false;

        _context.Favorites.Remove(favorite);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> IsFavoritedAsync(int userId, int postId)
    {
        return await _context.Favorites
            .AnyAsync(f => f.UserId == userId && f.PostId == postId);
    }
}
