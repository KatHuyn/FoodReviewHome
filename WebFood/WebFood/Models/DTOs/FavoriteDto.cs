namespace WebFood.Models.DTOs;

// DTO trả về thông tin favorite
public class FavoriteDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int PostId { get; set; }
    public PostSummaryDto? Post { get; set; }
    public string? PostTitle { get; set; }
    public DateTime CreatedAt { get; set; }
}

// DTO để favorite post
public class CreateFavoriteDto
{
    public int PostId { get; set; }
}
