using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebFood.Models.DTOs;
using WebFood.Services;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AIChatController : ControllerBase
{
    private readonly IAIChatService _aiChatService;

    public AIChatController(IAIChatService aiChatService)
    {
        _aiChatService = aiChatService;
    }

    // POST: api/ai-chat
    [HttpPost]
    public async Task<IActionResult> Chat([FromBody] AIChatRequestDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Message))
            return BadRequest(new { success = false, message = "Message is required" });

        var response = await _aiChatService.GetRecipeHelpAsync(dto.Message);
        return Ok(response);
    }
}
