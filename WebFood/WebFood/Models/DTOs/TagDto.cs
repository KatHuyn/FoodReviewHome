namespace WebFood.Models.DTOs;

// DTO trả về thông tin tag
public class TagDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public int UsageCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

// DTO ngắn gọn cho tag
public class TagSummaryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
}

// DTO để tạo tag mới
public class CreateTagDto
{
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
}

// DTO để cập nhật tag
public class UpdateTagDto
{
    public string? Name { get; set; }
    public string? Slug { get; set; }
}
