namespace WebFood.Models.DTOs;

// DTO trả về chi tiết post
public class PostDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? CoverImage { get; set; }
    public string? VideoUrl { get; set; }
    public string? Difficulty { get; set; }
    public int? CookingTime { get; set; }
    public int? Servings { get; set; }
    public int ViewCount { get; set; }
    public int LikeCount { get; set; }
    public int CommentCount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    // Dữ liệu liên quan
    public int UserId { get; set; }
    public UserSummaryDto? User { get; set; }
    public int? CategoryId { get; set; }
    public CategoryDto? Category { get; set; }
    public List<PostSectionDto> Sections { get; set; } = [];
    public List<TagDto> Tags { get; set; } = [];
    
    // Cờ tương tác của user
    public bool IsLiked { get; set; }
    public bool IsFavorited { get; set; }
}

// DTO ngắn gọn cho post (dùng trong danh sách)
public class PostSummaryDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? CoverImage { get; set; }
    public string? Difficulty { get; set; }
    public int? CookingTime { get; set; }
    public int ViewCount { get; set; }
    public int LikeCount { get; set; }
    public int CommentCount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public UserSummaryDto? User { get; set; }
    public string? CategoryName { get; set; }
}

// DTO để tạo post mới
public class CreatePostDto
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? CoverImage { get; set; }
    public string? VideoUrl { get; set; }
    public string? Difficulty { get; set; }
    public int? CookingTime { get; set; }
    public int? Servings { get; set; }
    public int? CategoryId { get; set; }
    public List<CreatePostSectionDto> Sections { get; set; } = [];
    public List<int> TagIds { get; set; } = [];
    public List<string> NewTags { get; set; } = [];
}

// DTO để cập nhật post
public class UpdatePostDto
{
    public string? Title { get; set; }
    public string? Description { get; set; }
    public string? CoverImage { get; set; }
    public string? VideoUrl { get; set; }
    public string? Difficulty { get; set; }
    public int? CookingTime { get; set; }
    public int? Servings { get; set; }
    public int? CategoryId { get; set; }
    public List<UpdatePostSectionDto>? Sections { get; set; }
    public List<int>? TagIds { get; set; }
    public List<string>? NewTags { get; set; }
}
