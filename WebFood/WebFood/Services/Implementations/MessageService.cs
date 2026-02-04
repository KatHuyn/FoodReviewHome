using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class MessageService : IMessageService
{
    private readonly FoodDbContext _context;

    public MessageService(FoodDbContext context)
    {
        _context = context;
    }

    public async Task<List<ConversationDto>> GetConversationsAsync(int userId)
    {
        var conversations = await _context.Conversations
            .Where(c => c.User1Id == userId || c.User2Id == userId)
            .Include(c => c.User1)
            .Include(c => c.User2)
            .OrderByDescending(c => c.LastMessageAt)
            .ToListAsync();

        var result = new List<ConversationDto>();

        foreach (var conv in conversations)
        {
            var otherUser = conv.User1Id == userId ? conv.User2 : conv.User1;
            var unreadCount = await _context.Messages
                .CountAsync(m => m.ConversationId == conv.Id && m.ReceiverId == userId && !m.IsRead);

            result.Add(new ConversationDto
            {
                Id = conv.Id,
                OtherUserId = otherUser!.Id,
                OtherUserUsername = otherUser.Username,
                OtherUserAvatar = otherUser.Avatar,
                LastMessage = conv.LastMessage,
                LastMessageAt = conv.LastMessageAt,
                UnreadCount = unreadCount
            });
        }

        return result;
    }

    public async Task<ConversationDetailDto?> GetConversationAsync(int userId, int otherUserId)
    {
        var otherUser = await _context.Users.FindAsync(otherUserId);
        if (otherUser == null) return null;

        // Tìm hoặc tạo conversation
        var conversation = await _context.Conversations
            .FirstOrDefaultAsync(c =>
                (c.User1Id == userId && c.User2Id == otherUserId) ||
                (c.User1Id == otherUserId && c.User2Id == userId));

        if (conversation == null)
        {
            // Trả về conversation rỗng
            return new ConversationDetailDto
            {
                ConversationId = 0,
                OtherUserId = otherUserId,
                OtherUserUsername = otherUser.Username,
                OtherUserAvatar = otherUser.Avatar,
                Messages = []
            };
        }

        var messages = await _context.Messages
            .Where(m => m.ConversationId == conversation.Id)
            .Include(m => m.Sender)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new MessageDto
            {
                Id = m.Id,
                SenderId = m.SenderId,
                SenderUsername = m.Sender!.Username,
                SenderAvatar = m.Sender.Avatar,
                ReceiverId = m.ReceiverId,
                Content = m.Content,
                IsRead = m.IsRead,
                CreatedAt = m.CreatedAt
            })
            .ToListAsync();

        return new ConversationDetailDto
        {
            ConversationId = conversation.Id,
            OtherUserId = otherUserId,
            OtherUserUsername = otherUser.Username,
            OtherUserAvatar = otherUser.Avatar,
            Messages = messages
        };
    }

    public async Task<MessageDto?> SendMessageAsync(int senderId, int receiverId, string content)
    {
        if (senderId == receiverId) return null;

        var sender = await _context.Users.FindAsync(senderId);
        var receiver = await _context.Users.FindAsync(receiverId);
        if (sender == null || receiver == null) return null;

        // Find or create conversation
        var conversation = await _context.Conversations
            .FirstOrDefaultAsync(c =>
                (c.User1Id == senderId && c.User2Id == receiverId) ||
                (c.User1Id == receiverId && c.User2Id == senderId));

        if (conversation == null)
        {
            conversation = new Conversation
            {
                User1Id = senderId,
                User2Id = receiverId,
                LastMessage = content,
                LastMessageAt = DateTime.UtcNow
            };
            _context.Conversations.Add(conversation);
            await _context.SaveChangesAsync();
        }
        else
        {
            conversation.LastMessage = content;
            conversation.LastMessageAt = DateTime.UtcNow;
        }

        var message = new Message
        {
            SenderId = senderId,
            ReceiverId = receiverId,
            ConversationId = conversation.Id,
            Content = content,
            IsRead = false
        };

        _context.Messages.Add(message);
        await _context.SaveChangesAsync();

        return new MessageDto
        {
            Id = message.Id,
            SenderId = senderId,
            SenderUsername = sender.Username,
            SenderAvatar = sender.Avatar,
            ReceiverId = receiverId,
            ReceiverUsername = receiver.Username,
            Content = content,
            IsRead = false,
            CreatedAt = message.CreatedAt
        };
    }

    public async Task<bool> MarkAsReadAsync(int userId, int conversationId)
    {
        var messages = await _context.Messages
            .Where(m => m.ConversationId == conversationId && m.ReceiverId == userId && !m.IsRead)
            .ToListAsync();

        foreach (var message in messages)
        {
            message.IsRead = true;
        }

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<int> GetUnreadCountAsync(int userId)
    {
        return await _context.Messages
            .CountAsync(m => m.ReceiverId == userId && !m.IsRead);
    }
}
