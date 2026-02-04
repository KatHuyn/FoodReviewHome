using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RolesController : ControllerBase
{
    private readonly FoodDbContext _context;

    public RolesController(FoodDbContext context)
    {
        _context = context;
    }

    // GET: api/roles/seed - Tạo các role mặc định (chạy một lần)
    [HttpGet("seed")]
    public async Task<IActionResult> SeedRoles()
    {
        var existingRoles = await _context.Roles.Select(r => r.Name).ToListAsync();
        var rolesToAdd = new List<Role>();

        if (!existingRoles.Contains("Admin"))
        {
            rolesToAdd.Add(new Role { Name = "Admin", Description = "Quản trị viên hệ thống" });
        }
        if (!existingRoles.Contains("User"))
        {
            rolesToAdd.Add(new Role { Name = "User", Description = "Người dùng thông thường" });
        }

        if (rolesToAdd.Any())
        {
            _context.Roles.AddRange(rolesToAdd);
            await _context.SaveChangesAsync();
            return Ok(ApiResponseDto<object>.SuccessResponse(
                new { createdRoles = rolesToAdd.Select(r => r.Name) },
                $"Created {rolesToAdd.Count} roles"
            ));
        }

        return Ok(ApiResponseDto.SuccessResponse("Roles already exist"));
    }

    // POST: api/roles/make-admin - Gán quyền Admin cho user (dùng cho setup ban đầu)
    [HttpPost("make-admin")]
    public async Task<IActionResult> MakeAdmin([FromQuery] int userId, [FromQuery] string secretKey)
    {
        // Secret key để bảo vệ endpoint này
        if (secretKey != "FoodReviewHome2024!")
            return Unauthorized(ApiResponseDto.ErrorResponse("Invalid secret key"));

        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        var adminRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
        if (adminRole == null)
        {
            // Tạo role Admin nếu chưa có
            adminRole = new Role { Name = "Admin", Description = "Quản trị viên hệ thống" };
            _context.Roles.Add(adminRole);
            await _context.SaveChangesAsync();
        }

        user.RoleId = adminRole.Id;
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse($"User {user.Username} is now Admin"));
    }

    // GET: api/roles - Lấy danh sách roles
    [HttpGet]
    public async Task<IActionResult> GetRoles()
    {
        var roles = await _context.Roles
            .Select(r => new RoleDto
            {
                Id = r.Id,
                Name = r.Name,
                Description = r.Description,
                CreatedAt = r.CreatedAt,
                UserCount = r.Users.Count
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<RoleDto>>.SuccessResponse(roles));
    }

    // GET: api/roles/{id} - Lấy chi tiết role
    [HttpGet("{id}")]
    public async Task<IActionResult> GetRole(int id)
    {
        var role = await _context.Roles
            .Include(r => r.Users)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (role == null)
            return NotFound(ApiResponseDto.ErrorResponse("Role not found"));

        var roleDto = new RoleDto
        {
            Id = role.Id,
            Name = role.Name,
            Description = role.Description,
            CreatedAt = role.CreatedAt,
            UserCount = role.Users.Count
        };

        return Ok(ApiResponseDto<RoleDto>.SuccessResponse(roleDto));
    }

    // POST: api/roles - Tạo role mới (Admin only)
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateRole([FromBody] CreateRoleDto request)
    {
        // Kiểm tra role đã tồn tại
        var exists = await _context.Roles.AnyAsync(r => r.Name == request.Name);
        if (exists)
            return BadRequest(ApiResponseDto.ErrorResponse("Role already exists"));

        var role = new Role
        {
            Name = request.Name,
            Description = request.Description,
            CreatedAt = DateTime.UtcNow
        };

        _context.Roles.Add(role);
        await _context.SaveChangesAsync();

        var roleDto = new RoleDto { Id = role.Id, Name = role.Name };
        return Created($"/api/roles/{role.Id}", ApiResponseDto<RoleDto>.SuccessResponse(roleDto, "Role created"));
    }

    // PUT: api/roles/{id} - Cập nhật role (Admin only)
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateRole(int id, [FromBody] UpdateRoleDto request)
    {
        var role = await _context.Roles.FindAsync(id);
        if (role == null)
            return NotFound(ApiResponseDto.ErrorResponse("Role not found"));

        // Không cho phép sửa role Admin
        if (role.Name == "Admin" && request.Name != "Admin")
            return BadRequest(ApiResponseDto.ErrorResponse("Cannot rename Admin role"));

        role.Name = request.Name ?? role.Name;
        role.Description = request.Description ?? role.Description;

        await _context.SaveChangesAsync();

        var roleDto = new RoleDto { Id = role.Id, Name = role.Name };
        return Ok(ApiResponseDto<RoleDto>.SuccessResponse(roleDto, "Role updated"));
    }

    // DELETE: api/roles/{id} - Xóa role (Admin only)
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteRole(int id)
    {
        var role = await _context.Roles.Include(r => r.Users).FirstOrDefaultAsync(r => r.Id == id);
        if (role == null)
            return NotFound(ApiResponseDto.ErrorResponse("Role not found"));

        // Không cho phép xóa role Admin
        if (role.Name == "Admin")
            return BadRequest(ApiResponseDto.ErrorResponse("Cannot delete Admin role"));

        // Kiểm tra còn user nào thuộc role này không
        if (role.Users.Any())
            return BadRequest(ApiResponseDto.ErrorResponse($"Cannot delete role with {role.Users.Count} users assigned"));

        _context.Roles.Remove(role);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Role deleted"));
    }

    // POST: api/roles/assign - Gán role cho user (Admin only)
    [HttpPost("assign")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AssignRole([FromBody] AssignRoleRequest request)
    {
        var user = await _context.Users.FindAsync(request.UserId);
        if (user == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == request.RoleName);
        if (role == null)
            return NotFound(ApiResponseDto.ErrorResponse("Role not found"));

        user.RoleId = role.Id;
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse($"User {user.Username} assigned to role {role.Name}"));
    }

    // POST: api/roles/remove - Xóa role của user (Admin only)
    [HttpPost("remove")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RemoveRole([FromQuery] int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return NotFound(ApiResponseDto.ErrorResponse("User not found"));

        user.RoleId = null;
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse($"Role removed from user {user.Username}"));
    }

    // GET: api/roles/{id}/users - Lấy danh sách users của role
    [HttpGet("{id}/users")]
    public async Task<IActionResult> GetRoleUsers(int id, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var role = await _context.Roles.FindAsync(id);
        if (role == null)
            return NotFound(ApiResponseDto.ErrorResponse("Role not found"));

        var users = await _context.Users
            .Where(u => u.RoleId == id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UserSummaryDto { Id = u.Id, Username = u.Username, Avatar = u.Avatar })
            .ToListAsync();

        var total = await _context.Users.CountAsync(u => u.RoleId == id);

        var response = new PaginatedResponseDto<UserSummaryDto>
        {
            Items = users,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };

        return Ok(ApiResponseDto<PaginatedResponseDto<UserSummaryDto>>.SuccessResponse(response));
    }
}

// Request DTOs cho Roles
public class AssignRoleRequest
{
    public int UserId { get; set; }
    public required string RoleName { get; set; }
}
