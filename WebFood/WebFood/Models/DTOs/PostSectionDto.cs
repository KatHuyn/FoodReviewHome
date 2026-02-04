namespace WebFood.Models.DTOs;

// DTO trả về thông tin section
public class PostSectionDto
{
    public int Id { get; set; }
    public string Type { get; set; } = "text";
    public string? Content { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageCaption { get; set; }
    public string? VideoUrl { get; set; }
    public int Order { get; set; }
}

// DTO để tạo section mới
public class CreatePostSectionDto
{
    public string Type { get; set; } = "text";
    public string? Content { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageCaption { get; set; }
    public string? VideoUrl { get; set; }
    public int Order { get; set; }
}

// DTO để cập nhật section
public class UpdatePostSectionDto
{
    public int? Id { get; set; } // null nếu là section mới
    public string Type { get; set; } = "text";
    public string? Content { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageCaption { get; set; }
    public string? VideoUrl { get; set; }
    public int Order { get; set; }
}

