namespace WebFood.Models.DTOs;

// DTO trả về thông tin category
public class CategoryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
    public string? Slug { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? ParentCategoryId { get; set; }
    public string? ParentCategoryName { get; set; }
    public int PostCount { get; set; }
}

// DTO ngắn gọn cho category
public class CategorySummaryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string? IconUrl { get; set; }
}

// DTO để tạo category mới
public class CreateCategoryDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
    public string? Slug { get; set; }
    public int? ParentCategoryId { get; set; }
}

// DTO để cập nhật category
public class UpdateCategoryDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
    public string? Slug { get; set; }
    public int? ParentCategoryId { get; set; }
}

// DTO cho category tree (có children)
public class CategoryTreeDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
    public string? Slug { get; set; }
    public int PostCount { get; set; }
    public List<CategoryTreeDto> Children { get; set; } = [];
}
