using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;
using WebFood.Models.Requests;

namespace WebFood.Services.Implementations;

public class UserService : IUserService
{
    private readonly FoodDbContext _context;
    private readonly IConfiguration _configuration;

    public UserService(FoodDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    // Auth
    public async Task<AuthResponseDto?> LoginAsync(LoginRequest credentials)
    {
        if (string.IsNullOrEmpty(credentials.Email) || string.IsNullOrEmpty(credentials.Password))
            return null;

        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == credentials.Email);

        if (user == null || !VerifyPassword(credentials.Password, user.PasswordHash))
            return null;

        if (user.IsBlocked)
            return null;

        var token = GenerateJwtToken(user);
        return new AuthResponseDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            Avatar = user.Avatar,
            RoleName = user.Role?.Name,
            Token = token
        };
    }

    public async Task<UserDto?> RegisterAsync(RegisterRequest input)
    {
        if (await _context.Users.AnyAsync(u => u.Email == input.Email))
            return null;

        var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "User");

        var user = new User
        {
            Username = input.Username,
            Email = input.Email,
            PasswordHash = HashPassword(input.Password),
            Bio = input.Bio,
            Avatar = input.Avatar,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
            IsActive = true,
            IsBlocked = false,
            RoleId = userRole?.Id
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            RoleName = userRole?.Name ?? "User"
        };
    }

    // CRUD
    public async Task<PaginatedResponseDto<UserSummaryDto>> GetUsersAsync(int page, int pageSize)
    {
        var total = await _context.Users.Where(u => !u.IsBlocked).CountAsync();
        var users = await _context.Users
            .Where(u => !u.IsBlocked)
            .Include(u => u.Role)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UserSummaryDto
            {
                Id = u.Id,
                Username = u.Username,
                Avatar = u.Avatar
            })
            .ToListAsync();

        return new PaginatedResponseDto<UserSummaryDto>
        {
            Items = users,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<UserDto?> GetUserByIdAsync(int id)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == id);

        if (user == null)
            return null;

        return new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            Bio = user.Bio,
            Avatar = user.Avatar,
            IsActive = user.IsActive,
            IsBlocked = user.IsBlocked,
            BlockReason = user.BlockReason,
            FollowerCount = user.FollowerCount,
            FollowingCount = user.FollowingCount,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt,
            RoleId = user.RoleId,
            RoleName = user.Role?.Name
        };
    }

    public async Task<UserDto?> UpdateUserAsync(int id, UpdateUserDto dto)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
            return null;

        user.Username = dto.Username ?? user.Username;
        user.Email = dto.Email ?? user.Email;
        user.Bio = dto.Bio ?? user.Bio;
        user.Avatar = dto.Avatar ?? user.Avatar;
        user.RoleId = dto.RoleId ?? user.RoleId;
        user.UpdatedAt = DateTime.UtcNow;

        _context.Users.Update(user);
        await _context.SaveChangesAsync();

        return await GetUserByIdAsync(id);
    }

    public async Task<bool> DeleteUserAsync(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
            return false;

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        return true;
    }

    // Các hành động Admin
    public async Task<UserDto?> BlockUserAsync(int id, string? reason)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
            return null;

        user.IsBlocked = true;
        user.BlockReason = reason ?? "No reason provided";
        _context.Users.Update(user);
        await _context.SaveChangesAsync();

        return await GetUserByIdAsync(id);
    }

    public async Task<UserDto?> UnblockUserAsync(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
            return null;

        user.IsBlocked = false;
        user.BlockReason = null;
        _context.Users.Update(user);
        await _context.SaveChangesAsync();

        return await GetUserByIdAsync(id);
    }

    public async Task<PaginatedResponseDto<UserDto>> GetBlockedUsersAsync(int page, int pageSize)
    {
        var total = await _context.Users.Where(u => u.IsBlocked).CountAsync();
        var blockedUsers = await _context.Users
            .Where(u => u.IsBlocked)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Username = u.Username,
                Email = u.Email,
                IsBlocked = u.IsBlocked,
                BlockReason = u.BlockReason,
                CreatedAt = u.CreatedAt
            })
            .ToListAsync();

        return new PaginatedResponseDto<UserDto>
        {
            Items = blockedUsers,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    // Helpers
    public async Task<bool> UserExistsAsync(int id)
    {
        return await _context.Users.AnyAsync(u => u.Id == id);
    }

    public async Task<bool> EmailExistsAsync(string email)
    {
        return await _context.Users.AnyAsync(u => u.Email == email);
    }

    private string HashPassword(string password)
    {
        using var sha256 = SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(hashedBytes);
    }

    private bool VerifyPassword(string password, string hash)
    {
        var hashOfInput = HashPassword(password);
        return hashOfInput.Equals(hash);
    }

    private string GenerateJwtToken(User user)
    {
        var issuer = _configuration["Jwt:Issuer"];
        var audience = _configuration["Jwt:Audience"];
        var key = _configuration["Jwt:Key"] ?? string.Empty;

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.Name, user.Username),
            new(ClaimTypes.NameIdentifier, user.Id.ToString())
        };

        if (!string.IsNullOrEmpty(user.Role?.Name))
        {
            claims.Add(new Claim(ClaimTypes.Role, user.Role!.Name));
        }

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
