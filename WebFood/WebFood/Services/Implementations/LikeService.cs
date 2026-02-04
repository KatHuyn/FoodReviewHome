using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;

namespace WebFood.Services.Implementations;

public class LikeService : ILikeService
{
    private readonly FoodDbContext _context;
    private readonly INotificationService _notificationService;

    public LikeService(FoodDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<bool> AddLikeAsync(int userId, int postId)
    {
        if (await IsLikedAsync(userId, postId))
            return false;

        var post = await _context.Posts.FindAsync(postId);
        if (post == null)
            return false;

        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return false;

        var like = new Like
        {
            UserId = userId,
            PostId = postId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Likes.Add(like);
        post.LikeCount++;
        await _context.SaveChangesAsync();

        // Gửi thông báo cho chủ bài viết
        if (post.UserId != userId)
        {
            await _notificationService.CreatePostLikedNotificationAsync(post.UserId, postId, userId, user.Username);
        }

        return true;
    }

    public async Task<bool> RemoveLikeAsync(int userId, int postId)
    {
        var like = await _context.Likes
            .FirstOrDefaultAsync(l => l.UserId == userId && l.PostId == postId);

        if (like == null)
            return false;

        var post = await _context.Posts.FindAsync(postId);

        _context.Likes.Remove(like);
        if (post != null && post.LikeCount > 0)
            post.LikeCount--;
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> IsLikedAsync(int userId, int postId)
    {
        return await _context.Likes
            .AnyAsync(l => l.UserId == userId && l.PostId == postId);
    }

    public async Task<int> GetLikeCountAsync(int postId)
    {
        return await _context.Likes.CountAsync(l => l.PostId == postId);
    }
}
