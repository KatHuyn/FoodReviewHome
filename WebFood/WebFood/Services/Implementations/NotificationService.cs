using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class NotificationService : INotificationService
{
    private readonly FoodDbContext _context;

    public NotificationService(FoodDbContext context)
    {
        _context = context;
    }

    public async Task<List<NotificationDto>> GetUserNotificationsAsync(int userId, bool unreadOnly, int page, int pageSize)
    {
        var query = _context.Notifications
            .Where(n => n.UserId == userId);

        if (unreadOnly)
            query = query.Where(n => !n.IsRead);

        return await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                Type = n.Type,
                Content = n.Content,
                IsRead = n.IsRead,
                TargetId = n.TargetId,
                CreatedAt = n.CreatedAt,
                UserId = n.UserId
            })
            .ToListAsync();
    }

    public async Task<bool> MarkAsReadAsync(int id)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
            return false;

        notification.IsRead = true;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> MarkAllAsReadAsync(int userId)
    {
        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ToListAsync();

        foreach (var notification in notifications)
        {
            notification.IsRead = true;
        }

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteNotificationAsync(int id)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
            return false;

        _context.Notifications.Remove(notification);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<int> GetUnreadCountAsync(int userId)
    {
        return await _context.Notifications
            .CountAsync(n => n.UserId == userId && !n.IsRead);
    }

    // Tạo thông báo
    public async Task CreateNotificationAsync(CreateNotificationDto dto)
    {
        var notification = new Notification
        {
            UserId = dto.UserId,
            Type = dto.Type,
            Content = dto.Content,
            TargetId = dto.TargetId,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();
    }

    public async Task CreatePostApprovedNotificationAsync(int userId, int postId, string postTitle)
    {
        await CreateNotificationAsync(new CreateNotificationDto
        {
            UserId = userId,
            Type = "post_approved",
            Content = $"Bài viết '{postTitle}' đã được duyệt!",
            TargetId = postId
        });
    }

    public async Task CreatePostRejectedNotificationAsync(int userId, int postId, string postTitle, string? reason)
    {
        await CreateNotificationAsync(new CreateNotificationDto
        {
            UserId = userId,
            Type = "post_rejected",
            Content = $"Bài viết '{postTitle}' bị từ chối. Lý do: {reason ?? "Không có lý do"}",
            TargetId = postId
        });
    }

    public async Task CreateNewFollowerNotificationAsync(int userId, int followerId, string followerName)
    {
        await CreateNotificationAsync(new CreateNotificationDto
        {
            UserId = userId,
            Type = "new_follower",
            Content = $"{followerName} đã theo dõi bạn!",
            TargetId = followerId
        });
    }

    public async Task CreatePostLikedNotificationAsync(int postOwnerId, int postId, int likerId, string likerName)
    {
        await CreateNotificationAsync(new CreateNotificationDto
        {
            UserId = postOwnerId,
            Type = "post_liked",
            Content = $"{likerName} đã thích bài viết của bạn!",
            TargetId = postId
        });
    }

    public async Task CreateCommentNotificationAsync(int postOwnerId, int postId, int commenterId, string commenterName)
    {
        await CreateNotificationAsync(new CreateNotificationDto
        {
            UserId = postOwnerId,
            Type = "new_comment",
            Content = $"{commenterName} đã bình luận bài viết của bạn!",
            TargetId = postId
        });
    }

    public async Task CreateReplyNotificationAsync(int parentCommentOwnerId, int postId, int replierId, string replierName)
    {
        await CreateNotificationAsync(new CreateNotificationDto
        {
            UserId = parentCommentOwnerId,
            Type = "comment_reply",
            Content = $"{replierName} đã trả lời bình luận của bạn!",
            TargetId = postId
        });
    }
}

