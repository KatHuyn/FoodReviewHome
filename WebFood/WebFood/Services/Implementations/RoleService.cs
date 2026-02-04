using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class RoleService : IRoleService
{
    private readonly FoodDbContext _context;

    public RoleService(FoodDbContext context)
    {
        _context = context;
    }

    public async Task<List<string>> SeedRolesAsync()
    {
        var defaultRoles = new[] { "Admin", "User", "Moderator" };
        var createdRoles = new List<string>();

        foreach (var roleName in defaultRoles)
        {
            if (!await _context.Roles.AnyAsync(r => r.Name == roleName))
            {
                _context.Roles.Add(new Role { Name = roleName });
                createdRoles.Add(roleName);
            }
        }

        await _context.SaveChangesAsync();
        return createdRoles;
    }

    public async Task<bool> MakeAdminAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        var adminRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
        if (adminRole == null)
        {
            adminRole = new Role { Name = "Admin", Description = "Quản trị viên hệ thống" };
            _context.Roles.Add(adminRole);
            await _context.SaveChangesAsync();
        }

        user.RoleId = adminRole.Id;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<List<RoleDto>> GetRolesAsync()
    {
        return await _context.Roles
            .Select(r => new RoleDto { Id = r.Id, Name = r.Name, Description = r.Description, UserCount = r.Users.Count })
            .ToListAsync();
    }

    public async Task<RoleDto?> GetRoleByIdAsync(int id)
    {
        var role = await _context.Roles.Include(r => r.Users).FirstOrDefaultAsync(r => r.Id == id);
        if (role == null) return null;
        return new RoleDto { Id = role.Id, Name = role.Name, Description = role.Description, UserCount = role.Users.Count };
    }

    public async Task<RoleDto?> CreateRoleAsync(CreateRoleDto dto)
    {
        if (await _context.Roles.AnyAsync(r => r.Name == dto.Name)) return null;
        var role = new Role { Name = dto.Name, Description = dto.Description };
        _context.Roles.Add(role);
        await _context.SaveChangesAsync();
        return new RoleDto { Id = role.Id, Name = role.Name, Description = role.Description, UserCount = 0 };
    }

    public async Task<RoleDto?> UpdateRoleAsync(int id, UpdateRoleDto dto)
    {
        var role = await _context.Roles.FindAsync(id);
        if (role == null) return null;
        role.Name = dto.Name ?? role.Name;
        role.Description = dto.Description ?? role.Description;
        await _context.SaveChangesAsync();
        return await GetRoleByIdAsync(id);
    }

    public async Task<bool> DeleteRoleAsync(int id)
    {
        var role = await _context.Roles.FindAsync(id);
        if (role == null) return false;
        _context.Roles.Remove(role);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> AssignRoleAsync(int userId, string roleName)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;
        var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == roleName);
        if (role == null) return false;
        user.RoleId = role.Id;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> RemoveRoleAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;
        user.RoleId = null;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<PaginatedResponseDto<UserSummaryDto>> GetRoleUsersAsync(int roleId, int page, int pageSize)
    {
        var query = _context.Users.Where(u => u.RoleId == roleId);
        var total = await query.CountAsync();
        var users = await query.Skip((page - 1) * pageSize).Take(pageSize)
            .Select(u => new UserSummaryDto { Id = u.Id, Username = u.Username, Avatar = u.Avatar }).ToListAsync();
        return new PaginatedResponseDto<UserSummaryDto> { Items = users, TotalCount = total, PageNumber = page, PageSize = pageSize };
    }
}
