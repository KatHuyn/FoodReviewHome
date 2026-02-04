namespace WebFood.Models.DTOs;

// DTO trả về thông tin like
public class LikeDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int PostId { get; set; }
    public UserSummaryDto? User { get; set; }
    public DateTime CreatedAt { get; set; }
}

// DTO để like post
public class CreateLikeDto
{
    public int PostId { get; set; }
}
