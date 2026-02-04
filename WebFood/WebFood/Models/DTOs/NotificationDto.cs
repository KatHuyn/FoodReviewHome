namespace WebFood.Models.DTOs;

// DTO trả về thông tin notification
public class NotificationDto
{
    public int Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int? TargetId { get; set; }
    public int? ActorId { get; set; }
    public UserSummaryDto? Actor { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
    public int UserId { get; set; }
}

// DTO để tạo notification mới
public class CreateNotificationDto
{
    public string Type { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int? TargetId { get; set; }
    public int? ActorId { get; set; }
    public int UserId { get; set; }
}

// DTO để đánh dấu đã đọc
public class MarkNotificationReadDto
{
    public List<int> NotificationIds { get; set; } = [];
}
