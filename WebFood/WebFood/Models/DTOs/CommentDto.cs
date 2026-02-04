namespace WebFood.Models.DTOs;

// DTO trả về thông tin comment
public class CommentDto
{
    public int Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int PostId { get; set; }
    public int UserId { get; set; }
    public int? ParentId { get; set; }
    public UserSummaryDto? User { get; set; }
    public List<CommentDto> Replies { get; set; } = new();
}

// DTO để tạo comment mới
public class CreateCommentDto
{
    public string Content { get; set; } = string.Empty;
    public int PostId { get; set; }
    public int? ParentId { get; set; }
}

// DTO để cập nhật comment
public class UpdateCommentDto
{
    public string Content { get; set; } = string.Empty;
}
