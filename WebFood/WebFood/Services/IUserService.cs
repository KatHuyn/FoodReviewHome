using WebFood.Models.DTOs;
using WebFood.Models.Requests;

namespace WebFood.Services;

public interface IUserService
{
    // Auth
    Task<AuthResponseDto?> LoginAsync(LoginRequest credentials);
    Task<UserDto?> RegisterAsync(RegisterRequest input);
    
    // CRUD
    Task<PaginatedResponseDto<UserSummaryDto>> GetUsersAsync(int page, int pageSize);
    Task<UserDto?> GetUserByIdAsync(int id);
    Task<UserDto?> UpdateUserAsync(int id, UpdateUserDto dto);
    Task<bool> DeleteUserAsync(int id);
    
    // Các hành động Admin
    Task<UserDto?> BlockUserAsync(int id, string? reason);
    Task<UserDto?> UnblockUserAsync(int id);
    Task<PaginatedResponseDto<UserDto>> GetBlockedUsersAsync(int page, int pageSize);
    
    // Helpers
    Task<bool> UserExistsAsync(int id);
    Task<bool> EmailExistsAsync(string email);
}
