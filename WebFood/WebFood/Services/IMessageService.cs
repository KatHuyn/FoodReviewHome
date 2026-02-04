using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface IMessageService
{
    Task<List<ConversationDto>> GetConversationsAsync(int userId);
    Task<ConversationDetailDto?> GetConversationAsync(int userId, int otherUserId);
    Task<MessageDto?> SendMessageAsync(int senderId, int receiverId, string content);
    Task<bool> MarkAsReadAsync(int userId, int conversationId);
    Task<int> GetUnreadCountAsync(int userId);
}
