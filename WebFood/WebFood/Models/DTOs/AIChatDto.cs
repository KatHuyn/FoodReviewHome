namespace WebFood.Models.DTOs;

public class AIChatRequestDto
{
    public string Message { get; set; } = string.Empty;
}

public class AIChatResponseDto
{
    public bool Success { get; set; }
    public string Response { get; set; } = string.Empty;
    public List<PostSummaryDto>? RelatedRecipes { get; set; }
}
