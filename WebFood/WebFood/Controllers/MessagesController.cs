using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using WebFood.Hubs;
using WebFood.Models.DTOs;
using WebFood.Services;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MessagesController : ControllerBase
{
    private readonly IMessageService _messageService;
    private readonly IHubContext<ChatHub> _hubContext;

    public MessagesController(IMessageService messageService, IHubContext<ChatHub> hubContext)
    {
        _messageService = messageService;
        _hubContext = hubContext;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // GET: api/messages/conversations
    [HttpGet("conversations")]
    public async Task<IActionResult> GetConversations()
    {
        var userId = GetUserId();
        var conversations = await _messageService.GetConversationsAsync(userId);
        return Ok(new { success = true, data = conversations });
    }

    // GET: api/messages/conversation/{userId}
    [HttpGet("conversation/{otherUserId}")]
    public async Task<IActionResult> GetConversation(int otherUserId)
    {
        var userId = GetUserId();
        var conversation = await _messageService.GetConversationAsync(userId, otherUserId);
        
        if (conversation == null)
            return NotFound(new { success = false, message = "User not found" });

        // Mark messages as read
        if (conversation.ConversationId > 0)
        {
            await _messageService.MarkAsReadAsync(userId, conversation.ConversationId);
        }

        return Ok(new { success = true, data = conversation });
    }

    // POST: api/messages
    [HttpPost]
    public async Task<IActionResult> SendMessage([FromBody] SendMessageDto dto)
    {
        var senderId = GetUserId();
        var message = await _messageService.SendMessageAsync(senderId, dto.ReceiverId, dto.Content);

        if (message == null)
            return BadRequest(new { success = false, message = "Cannot send message" });

        // Send real-time notification via SignalR
        await _hubContext.Clients.User(dto.ReceiverId.ToString())
            .SendAsync("ReceiveMessage", message);

        return Ok(new { success = true, data = message });
    }

    // GET: api/messages/unread-count
    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var userId = GetUserId();
        var count = await _messageService.GetUnreadCountAsync(userId);
        return Ok(new { success = true, data = count });
    }

    // POST: api/messages/mark-read/{conversationId}
    [HttpPost("mark-read/{conversationId}")]
    public async Task<IActionResult> MarkAsRead(int conversationId)
    {
        var userId = GetUserId();
        await _messageService.MarkAsReadAsync(userId, conversationId);
        return Ok(new { success = true });
    }
}
