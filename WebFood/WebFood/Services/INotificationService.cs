using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface INotificationService
{
    Task<List<NotificationDto>> GetUserNotificationsAsync(int userId, bool unreadOnly, int page, int pageSize);
    Task<bool> MarkAsReadAsync(int id);
    Task<bool> MarkAllAsReadAsync(int userId);
    Task<bool> DeleteNotificationAsync(int id);
    Task<int> GetUnreadCountAsync(int userId);
    
    // Tạo thông báo
    Task CreateNotificationAsync(CreateNotificationDto dto);
    Task CreatePostApprovedNotificationAsync(int userId, int postId, string postTitle);
    Task CreatePostRejectedNotificationAsync(int userId, int postId, string postTitle, string? reason);
    Task CreateNewFollowerNotificationAsync(int userId, int followerId, string followerName);
    Task CreatePostLikedNotificationAsync(int postOwnerId, int postId, int likerId, string likerName);
    Task CreateCommentNotificationAsync(int postOwnerId, int postId, int commenterId, string commenterName);
    Task CreateReplyNotificationAsync(int commentOwnerId, int postId, int replierId, string replierName);
}
