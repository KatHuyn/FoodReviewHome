using Microsoft.AspNetCore.Mvc;
using WebFood.Models;
using WebFood.Models.Requests;
using WebFood.Models.DTOs;
using WebFood.Data;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace WebFood.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly FoodDbContext _context;

        public UsersController(FoodDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var userId) ? userId : 0;
        }

        // GET: api/users
        [HttpGet]
        public async Task<IActionResult> GetUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            try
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

                var response = new PaginatedResponseDto<UserSummaryDto>
                {
                    Items = users,
                    TotalCount = total,
                    PageNumber = page,
                    PageSize = pageSize
                };

                return Ok(ApiResponseDto<PaginatedResponseDto<UserSummaryDto>>.SuccessResponse(response));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // GET: api/users/search?q={query}
        [HttpGet("search")]
        public async Task<IActionResult> SearchUsers([FromQuery] string q, [FromQuery] int limit = 10)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(q))
                    return Ok(ApiResponseDto<List<UserSummaryDto>>.SuccessResponse(new List<UserSummaryDto>()));

                var query = _context.Users
                    .Where(u => !u.IsBlocked && u.Username.Contains(q));

                // Lọc bỏ users đã chặn user hiện tại hoặc ngược lại
                var currentUserId = GetCurrentUserId();
                if (currentUserId > 0)
                {
                    var blockedUserIds = await _context.UserBlocks
                        .Where(ub => ub.BlockerId == currentUserId || ub.BlockedUserId == currentUserId)
                        .Select(ub => ub.BlockerId == currentUserId ? ub.BlockedUserId : ub.BlockerId)
                        .ToListAsync();

                    if (blockedUserIds.Any())
                    {
                        query = query.Where(u => !blockedUserIds.Contains(u.Id));
                    }
                }

                var users = await query
                    .Take(limit)
                    .Select(u => new UserSummaryDto
                    {
                        Id = u.Id,
                        Username = u.Username,
                        Avatar = u.Avatar
                    })
                    .ToListAsync();

                return Ok(ApiResponseDto<List<UserSummaryDto>>.SuccessResponse(users));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }


        // GET: api/users/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUser(int id)
        {
            try
            {
                var user = await _context.Users
                    .Include(u => u.Role)
                    .FirstOrDefaultAsync(u => u.Id == id);

                if (user == null)
                    return NotFound(ApiResponseDto.ErrorResponse("User not found"));

                var userDto = new UserDto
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

                return Ok(ApiResponseDto<UserDto>.SuccessResponse(userDto));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // POST: api/users/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] WebFood.Models.Requests.RegisterRequest input)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(new { success = false, message = "Invalid data", errors = ModelState.Values.SelectMany(v => v.Errors) });

                if (await _context.Users.AnyAsync(u => u.Email == input.Email))
                    return BadRequest(new { success = false, message = "Email already exists" });

                // Lấy role "User" mặc định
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

                var userDto = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    RoleName = userRole?.Name ?? "User"
                };

                return Created($"/api/users/{user.Id}", ApiResponseDto<UserDto>.SuccessResponse(userDto, "User registered"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // POST: api/users/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest credentials)
        {
            try
            {
                if (string.IsNullOrEmpty(credentials.Email) || string.IsNullOrEmpty(credentials.Password))
                    return BadRequest(new { success = false, message = "Email and password are required" });

                string email = credentials.Email;
                string password = credentials.Password;

                var user = await _context.Users
                    .Include(u => u.Role)
                    .FirstOrDefaultAsync(u => u.Email == email);
                if (user == null || !VerifyPassword(password, user.PasswordHash))
                    return Unauthorized(new { success = false, message = "Invalid email or password" });

                if (user.IsBlocked)
                    return Forbid();

                var token = GenerateJwtToken(user);
                var authResponse = new AuthResponseDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    Avatar = user.Avatar,
                    RoleName = user.Role?.Name,
                    Token = token
                };

                return Ok(ApiResponseDto<AuthResponseDto>.SuccessResponse(authResponse, "Login successful"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // PUT: api/users/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserDto updateDto)
        {
            try
            {
                var user = await _context.Users.FindAsync(id);
                if (user == null)
                    return NotFound(ApiResponseDto.ErrorResponse("User not found"));

                user.Username = updateDto.Username ?? user.Username;
                user.Email = updateDto.Email ?? user.Email;
                user.Bio = updateDto.Bio ?? user.Bio;
                user.Avatar = updateDto.Avatar ?? user.Avatar;
                user.RoleId = updateDto.RoleId ?? user.RoleId;
                user.UpdatedAt = DateTime.UtcNow;

                _context.Users.Update(user);
                await _context.SaveChangesAsync();

                var userDto = new UserSummaryDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Avatar = user.Avatar
                };

                return Ok(ApiResponseDto<UserSummaryDto>.SuccessResponse(userDto, "User updated"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // DELETE: api/users/{id}
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeleteUser(int id)
        {
            try
            {
                var user = await _context.Users.FindAsync(id);
                if (user == null)
                    return NotFound(ApiResponseDto.ErrorResponse("User not found"));

                _context.Users.Remove(user);
                await _context.SaveChangesAsync();

                return Ok(ApiResponseDto.SuccessResponse("User deleted"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // ADMIN: POST: api/users/{id}/block
        [HttpPost("{id}/block")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> BlockUser(int id, [FromBody] BlockUserRequest blockData)
        {
            try
            {
                var user = await _context.Users.FindAsync(id);
                if (user == null)
                    return NotFound(ApiResponseDto.ErrorResponse("User not found"));

                user.IsBlocked = true;
                user.BlockReason = blockData.Reason ?? "No reason provided";
                _context.Users.Update(user);
                await _context.SaveChangesAsync();

                var userDto = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    IsBlocked = user.IsBlocked,
                    BlockReason = user.BlockReason
                };

                return Ok(ApiResponseDto<UserDto>.SuccessResponse(userDto, "User blocked"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // ADMIN: POST: api/users/{id}/unblock
        [HttpPost("{id}/unblock")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UnblockUser(int id)
        {
            try
            {
                var user = await _context.Users.FindAsync(id);
                if (user == null)
                    return NotFound(ApiResponseDto.ErrorResponse("User not found"));

                user.IsBlocked = false;
                user.BlockReason = null;
                _context.Users.Update(user);
                await _context.SaveChangesAsync();

                var userDto = new UserSummaryDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Avatar = user.Avatar
                };

                return Ok(ApiResponseDto<UserSummaryDto>.SuccessResponse(userDto, "User unblocked"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // ADMIN: GET: api/users/admin/blocked
        [HttpGet("admin/blocked")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetBlockedUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            try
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

                var response = new PaginatedResponseDto<UserDto>
                {
                    Items = blockedUsers,
                    TotalCount = total,
                    PageNumber = page,
                    PageSize = pageSize
                };

                return Ok(ApiResponseDto<PaginatedResponseDto<UserDto>>.SuccessResponse(response));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
            }
        }

        // Các phương thức hỗ trợ
        private string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }

        private bool VerifyPassword(string password, string hash)
        {
            var hashOfInput = HashPassword(password);
            return hashOfInput.Equals(hash);
        }

        private string GenerateJwtToken(User user)
        {
            var config = HttpContext.RequestServices.GetRequiredService<IConfiguration>();
            var issuer = config["Jwt:Issuer"];
            var audience = config["Jwt:Audience"];
            var key = config["Jwt:Key"] ?? string.Empty;

            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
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
}
 
