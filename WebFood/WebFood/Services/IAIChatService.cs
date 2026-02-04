using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface IAIChatService
{
    Task<AIChatResponseDto> GetRecipeHelpAsync(string message);
}
