using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class AdminService : IAdminService
{
    private readonly FoodDbContext _context;

    public AdminService(FoodDbContext context)
    {
        _context = context;
    }

    public async Task<object> GetStatsAsync()
    {
        return new
        {
            TotalUsers = await _context.Users.CountAsync(),
            ActiveUsers = await _context.Users.CountAsync(u => u.IsActive && !u.IsBlocked),
            BlockedUsers = await _context.Users.CountAsync(u => u.IsBlocked),
            TotalPosts = await _context.Posts.CountAsync(),
            ApprovedPosts = await _context.Posts.CountAsync(p => p.Status == "approved"),
            PendingPosts = await _context.Posts.CountAsync(p => p.Status == "pending"),
            RejectedPosts = await _context.Posts.CountAsync(p => p.Status == "rejected"),
            TotalComments = await _context.Comments.CountAsync(),
            TotalLikes = await _context.Likes.CountAsync(),
            TotalCategories = await _context.Categories.CountAsync()
        };
    }

    public async Task<PaginatedResponseDto<UserDto>> GetAllUsersAsync(int page, int pageSize, bool includeBlocked)
    {
        var query = _context.Users.Include(u => u.Role).AsQueryable();
        if (!includeBlocked) query = query.Where(u => !u.IsBlocked);

        var total = await query.CountAsync();
        var users = await query.Skip((page - 1) * pageSize).Take(pageSize)
            .Select(u => new UserDto
            {
                Id = u.Id, Username = u.Username, Email = u.Email, Bio = u.Bio, Avatar = u.Avatar,
                IsActive = u.IsActive, IsBlocked = u.IsBlocked, BlockReason = u.BlockReason,
                FollowerCount = u.FollowerCount, FollowingCount = u.FollowingCount,
                CreatedAt = u.CreatedAt, UpdatedAt = u.UpdatedAt, RoleId = u.RoleId, RoleName = u.Role != null ? u.Role.Name : null
            }).ToListAsync();

        return new PaginatedResponseDto<UserDto> { Items = users, TotalCount = total, PageNumber = page, PageSize = pageSize };
    }

    public async Task<PaginatedResponseDto<PostSummaryDto>> GetAllPostsAsync(int page, int pageSize, string? status)
    {
        var query = _context.Posts.Include(p => p.User).AsQueryable();
        if (!string.IsNullOrEmpty(status)) query = query.Where(p => p.Status == status);

        var total = await query.CountAsync();
        var posts = await query.OrderByDescending(p => p.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize)
            .Select(p => new PostSummaryDto
            {
                Id = p.Id, Title = p.Title, Description = p.Description, CoverImage = p.CoverImage,
                Difficulty = p.Difficulty, CookingTime = p.CookingTime, ViewCount = p.ViewCount,
                LikeCount = p.LikeCount, CommentCount = p.CommentCount, Status = p.Status, CreatedAt = p.CreatedAt,
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username, Avatar = p.User.Avatar }
            }).ToListAsync();

        return new PaginatedResponseDto<PostSummaryDto> { Items = posts, TotalCount = total, PageNumber = page, PageSize = pageSize };
    }

    public async Task<PaginatedResponseDto<CommentDto>> GetAllCommentsAsync(int page, int pageSize)
    {
        var total = await _context.Comments.CountAsync();
        var comments = await _context.Comments.Include(c => c.User).OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(c => new CommentDto
            {
                Id = c.Id, Content = c.Content, CreatedAt = c.CreatedAt, UpdatedAt = c.UpdatedAt,
                PostId = c.PostId, UserId = c.UserId,
                User = new UserSummaryDto { Id = c.User!.Id, Username = c.User.Username, Avatar = c.User.Avatar }
            }).ToListAsync();

        return new PaginatedResponseDto<CommentDto> { Items = comments, TotalCount = total, PageNumber = page, PageSize = pageSize };
    }
}
