using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly FoodDbContext _context;

    public NotificationsController(FoodDbContext context)
    {
        _context = context;
    }

    private int? GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (int.TryParse(userIdClaim, out int userId))
            return userId;
        return null;
    }

    // GET: api/notifications
    [HttpGet]
    public async Task<IActionResult> GetMyNotifications([FromQuery] bool unreadOnly = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var query = _context.Notifications.Where(n => n.UserId == userId.Value);

        if (unreadOnly)
            query = query.Where(n => !n.IsRead);

        var notifications = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                Type = n.Type,
                Content = n.Content,
                TargetId = n.TargetId,
                ActorId = n.ActorId,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<NotificationDto>>.SuccessResponse(notifications));
    }

    // GET: api/notifications/user/{userId} - Keep for backward compatibility but verify ownership
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserNotifications(int userId, [FromQuery] bool unreadOnly = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        // Chỉ cho phép xem thông báo của chính mình
        if (currentUserId.Value != userId)
            return Forbid();

        var query = _context.Notifications.Where(n => n.UserId == userId);

        if (unreadOnly)
            query = query.Where(n => !n.IsRead);

        var notifications = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                Type = n.Type,
                Content = n.Content,
                TargetId = n.TargetId,
                ActorId = n.ActorId,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<NotificationDto>>.SuccessResponse(notifications));
    }

    // PUT: api/notifications/{id}/read
    [HttpPut("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
            return NotFound(ApiResponseDto.ErrorResponse("Notification not found"));

        // Kiểm tra notification có thuộc về user hiện tại không
        if (notification.UserId != currentUserId.Value)
            return Forbid();

        notification.IsRead = true;
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Marked as read"));
    }

    // PUT: api/notifications/read-all
    [HttpPut("read-all")]
    public async Task<IActionResult> MarkAllMyNotificationsAsRead()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        await _context.Notifications
            .Where(n => n.UserId == userId.Value && !n.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true));

        return Ok(ApiResponseDto.SuccessResponse("All marked as read"));
    }

    // PUT: api/notifications/user/{userId}/read-all - Keep for backward compatibility
    [HttpPut("user/{userId}/read-all")]
    public async Task<IActionResult> MarkAllAsRead(int userId)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        // Chỉ cho phép đánh dấu thông báo của chính mình
        if (currentUserId.Value != userId)
            return Forbid();

        await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true));

        return Ok(ApiResponseDto.SuccessResponse("All marked as read"));
    }

    // DELETE: api/notifications/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteNotification(int id)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
            return NotFound(ApiResponseDto.ErrorResponse("Notification not found"));

        // Kiểm tra notification có thuộc về user hiện tại không
        if (notification.UserId != currentUserId.Value)
            return Forbid();

        _context.Notifications.Remove(notification);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Notification deleted"));
    }

    // GET: api/notifications/unread-count
    [HttpGet("unread-count")]
    public async Task<IActionResult> GetMyUnreadCount()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var count = await _context.Notifications.CountAsync(n => n.UserId == userId.Value && !n.IsRead);
        return Ok(ApiResponseDto<object>.SuccessResponse(new { count }));
    }

    // GET: api/notifications/user/{userId}/unread-count - Keep for backward compatibility
    [HttpGet("user/{userId}/unread-count")]
    public async Task<IActionResult> GetUnreadCount(int userId)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == null)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        // Chỉ cho phép xem số thông báo của chính mình
        if (currentUserId.Value != userId)
            return Forbid();

        var count = await _context.Notifications.CountAsync(n => n.UserId == userId && !n.IsRead);
        return Ok(ApiResponseDto<object>.SuccessResponse(new { count }));
    }
}
