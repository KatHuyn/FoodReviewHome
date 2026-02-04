namespace WebFood.Models.DTOs;

// DTO trả về thông tin role
public class RoleDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public int UserCount { get; set; }
}

// DTO để tạo role mới
public class CreateRoleDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

// DTO để cập nhật role
public class UpdateRoleDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
}
