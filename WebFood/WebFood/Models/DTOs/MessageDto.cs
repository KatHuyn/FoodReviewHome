namespace WebFood.Models.DTOs;

public class MessageDto
{
    public int Id { get; set; }
    public int SenderId { get; set; }
    public string? SenderUsername { get; set; }
    public string? SenderAvatar { get; set; }
    public int ReceiverId { get; set; }
    public string? ReceiverUsername { get; set; }
    public string Content { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class SendMessageDto
{
    public int ReceiverId { get; set; }
    public string Content { get; set; } = string.Empty;
}

public class ConversationDto
{
    public int Id { get; set; }
    public int OtherUserId { get; set; }
    public string? OtherUserUsername { get; set; }
    public string? OtherUserAvatar { get; set; }
    public string? LastMessage { get; set; }
    public DateTime LastMessageAt { get; set; }
    public int UnreadCount { get; set; }
}

public class ConversationDetailDto
{
    public int ConversationId { get; set; }
    public int OtherUserId { get; set; }
    public string? OtherUserUsername { get; set; }
    public string? OtherUserAvatar { get; set; }
    public List<MessageDto> Messages { get; set; } = [];
}
