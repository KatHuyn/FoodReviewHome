using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models.DTOs;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly FoodDbContext _context;

    public AdminController(FoodDbContext context)
    {
        _context = context;
    }

    // GET: api/admin/stats
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        try
        {
            var stats = new
            {
                TotalUsers = await _context.Users.CountAsync(),
                TotalPosts = await _context.Posts.CountAsync(),
                PendingPosts = await _context.Posts.CountAsync(p => p.Status == "pending"),
                TotalCategories = await _context.Categories.CountAsync(),
                TotalComments = await _context.Comments.CountAsync(),
                BlockedUsers = await _context.Users.CountAsync(u => u.IsBlocked)
            };

            return Ok(ApiResponseDto<object>.SuccessResponse(stats));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }

    // GET: api/admin/users
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] bool includeBlocked = true)
    {
        try
        {
            var query = _context.Users.Include(u => u.Role).AsQueryable();

            if (!includeBlocked)
            {
                query = query.Where(u => !u.IsBlocked);
            }

            var total = await query.CountAsync();

            var users = await query
                .OrderByDescending(u => u.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Email = u.Email,
                    Bio = u.Bio,
                    Avatar = u.Avatar,
                    IsActive = u.IsActive,
                    IsBlocked = u.IsBlocked,
                    BlockReason = u.BlockReason,
                    CreatedAt = u.CreatedAt,
                    RoleName = u.Role != null ? u.Role.Name : null
                })
                .ToListAsync();

            var response = new PaginatedResponseDto<UserDto>
            {
                Items = users,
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

    // GET: api/admin/posts
    [HttpGet("posts")]
    public async Task<IActionResult> GetAllPosts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? status = null)
    {
        try
        {
            var query = _context.Posts
                .Include(p => p.User)
                .Include(p => p.Category)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(p => p.Status == status);
            }

            var total = await query.CountAsync();

            var posts = await query
                .OrderByDescending(p => p.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(p => new PostSummaryDto
                {
                    Id = p.Id,
                    Title = p.Title,
                    Description = p.Description,
                    CoverImage = p.CoverImage,
                    Status = p.Status,
                    CreatedAt = p.CreatedAt,
                    User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username },
                    CategoryName = p.Category != null ? p.Category.Name : null
                })
                .ToListAsync();

            var response = new PaginatedResponseDto<PostSummaryDto>
            {
                Items = posts,
                TotalCount = total,
                PageNumber = page,
                PageSize = pageSize
            };

            return Ok(ApiResponseDto<PaginatedResponseDto<PostSummaryDto>>.SuccessResponse(response));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }

    // GET: api/admin/comments
    [HttpGet("comments")]
    public async Task<IActionResult> GetAllComments(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        try
        {
            var query = _context.Comments
                .Include(c => c.User)
                .Include(c => c.Post)
                .AsQueryable();

            var total = await query.CountAsync();

            var comments = await query
                .OrderByDescending(c => c.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(c => new 
                {
                    Id = c.Id,
                    Content = c.Content,
                    CreatedAt = c.CreatedAt,
                    User = new { Id = c.User!.Id, Username = c.User.Username },
                    Post = new { Id = c.Post!.Id, Title = c.Post.Title }
                })
                .ToListAsync();

            var response = new
            {
                Items = comments,
                TotalCount = total,
                PageNumber = page,
                PageSize = pageSize
            };

            return Ok(ApiResponseDto<object>.SuccessResponse(response));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }
}
