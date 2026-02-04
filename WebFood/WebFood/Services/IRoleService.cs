using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface IRoleService
{
    Task<List<string>> SeedRolesAsync();
    Task<bool> MakeAdminAsync(int userId);
    Task<List<RoleDto>> GetRolesAsync();
    Task<RoleDto?> GetRoleByIdAsync(int id);
    Task<RoleDto?> CreateRoleAsync(CreateRoleDto dto);
    Task<RoleDto?> UpdateRoleAsync(int id, UpdateRoleDto dto);
    Task<bool> DeleteRoleAsync(int id);
    Task<bool> AssignRoleAsync(int userId, string roleName);
    Task<bool> RemoveRoleAsync(int userId);
    Task<PaginatedResponseDto<UserSummaryDto>> GetRoleUsersAsync(int roleId, int page, int pageSize);
}
