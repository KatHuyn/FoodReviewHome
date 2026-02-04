using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.Requests;
using WebFood.Models.DTOs;
using System.Security.Claims;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PostsController : ControllerBase
{
    private readonly FoodDbContext _context;
    private readonly ILogger<PostsController> _logger;

    public PostsController(FoodDbContext context, ILogger<PostsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    // GET: api/posts
    [HttpGet]
    public async Task<IActionResult> GetPosts([FromQuery] string? search, [FromQuery] int? categoryId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var query = _context.Posts
            .Where(p => p.Status == "approved")
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Sections)
            .AsQueryable();

        // Tìm kiếm trong tiêu đề, mô tả, nội dung sections
        if (!string.IsNullOrEmpty(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(p =>
                p.Title.ToLower().Contains(searchLower) ||
                (p.Description != null && p.Description.ToLower().Contains(searchLower)) ||
                p.Sections.Any(s => s.Content != null && s.Content.ToLower().Contains(searchLower))
            );
        }

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId);

        // Lọc bỏ bài viết từ users bị chặn
        var currentUserId = GetCurrentUserId();
        if (currentUserId > 0)
        {
            var blockedUserIds = await _context.UserBlocks
                .Where(ub => ub.BlockerId == currentUserId || ub.BlockedUserId == currentUserId)
                .Select(ub => ub.BlockerId == currentUserId ? ub.BlockedUserId : ub.BlockerId)
                .ToListAsync();

            if (blockedUserIds.Any())
            {
                query = query.Where(p => !blockedUserIds.Contains(p.UserId));
            }
        }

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
                Difficulty = p.Difficulty,
                CookingTime = p.CookingTime,
                ViewCount = p.ViewCount,
                LikeCount = p.LikeCount,
                CommentCount = p.CommentCount,
                Status = p.Status,
                CreatedAt = p.CreatedAt,
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username, Avatar = p.User.Avatar },
                CategoryName = p.Category != null ? p.Category.Name : null
            })
            .ToListAsync();

        var total = await query.CountAsync();

        var response = new PaginatedResponseDto<PostSummaryDto>
        {
            Items = posts,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };

        return Ok(ApiResponseDto<PaginatedResponseDto<PostSummaryDto>>.SuccessResponse(response));
    }

    // GET: api/posts/search - Tìm kiếm nâng cao
    [HttpGet("search")]
    public async Task<IActionResult> SearchPosts(
        [FromQuery] string? keyword,
        [FromQuery] string? ingredient,
        [FromQuery] int? categoryId,
        [FromQuery] string? difficulty,
        [FromQuery] int? maxCookingTime,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _context.Posts
            .Where(p => p.Status == "approved")
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Sections)
            .AsQueryable();

        // Tìm theo từ khóa chung
        if (!string.IsNullOrEmpty(keyword))
        {
            var keywordLower = keyword.ToLower();
            query = query.Where(p =>
                p.Title.ToLower().Contains(keywordLower) ||
                (p.Description != null && p.Description.ToLower().Contains(keywordLower))
            );
        }

        // Tìm theo nguyên liệu (trong nội dung sections)
        if (!string.IsNullOrEmpty(ingredient))
        {
            var ingredientLower = ingredient.ToLower();
            query = query.Where(p =>
                p.Sections.Any(s => s.Content != null && s.Content.ToLower().Contains(ingredientLower))
            );
        }

        // Lọc theo danh mục
        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId);

        // Lọc theo độ khó
        if (!string.IsNullOrEmpty(difficulty))
            query = query.Where(p => p.Difficulty == difficulty);

        // Lọc theo thời gian nấu tối đa
        if (maxCookingTime.HasValue)
            query = query.Where(p => p.CookingTime <= maxCookingTime);

        // Filter out posts from blocked users
        var currentUserId = GetCurrentUserId();
        if (currentUserId > 0)
        {
            var blockedUserIds = await _context.UserBlocks
                .Where(ub => ub.BlockerId == currentUserId || ub.BlockedUserId == currentUserId)
                .Select(ub => ub.BlockerId == currentUserId ? ub.BlockedUserId : ub.BlockerId)
                .ToListAsync();

            if (blockedUserIds.Any())
            {
                query = query.Where(p => !blockedUserIds.Contains(p.UserId));
            }
        }

        var posts = await query
            .OrderByDescending(p => p.LikeCount)
            .ThenByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new PostSummaryDto
            {
                Id = p.Id,
                Title = p.Title,
                Description = p.Description,
                CoverImage = p.CoverImage,
                Difficulty = p.Difficulty,
                CookingTime = p.CookingTime,
                ViewCount = p.ViewCount,
                LikeCount = p.LikeCount,
                CommentCount = p.CommentCount,
                Status = p.Status,
                CreatedAt = p.CreatedAt,
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username, Avatar = p.User.Avatar },
                CategoryName = p.Category != null ? p.Category.Name : null
            })
            .ToListAsync();

        var total = await query.CountAsync();

        var response = new PaginatedResponseDto<PostSummaryDto>
        {
            Items = posts,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };

        return Ok(ApiResponseDto<PaginatedResponseDto<PostSummaryDto>>.SuccessResponse(response));
    }

    // GET: api/posts/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetPost(int id)
    {
        var post = await _context.Posts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Sections.OrderBy(s => s.Order))
            .FirstOrDefaultAsync(p => p.Id == id);

        if (post == null)
            return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

        // Kiểm tra xem user có bị chặn không
        var currentUserId = GetCurrentUserId();
        if (currentUserId > 0 && post.UserId != currentUserId)
        {
            var isBlocked = await _context.UserBlocks
                .AnyAsync(ub => (ub.BlockerId == currentUserId && ub.BlockedUserId == post.UserId) ||
                                (ub.BlockerId == post.UserId && ub.BlockedUserId == currentUserId));
            
            if (isBlocked)
                return Forbid();
        }

        post.ViewCount++;
        await _context.SaveChangesAsync();

        var postDto = new PostDto
        {
            Id = post.Id,
            Title = post.Title,
            Description = post.Description,
            CoverImage = post.CoverImage,
            VideoUrl = post.VideoUrl,
            Difficulty = post.Difficulty,
            CookingTime = post.CookingTime,
            Servings = post.Servings,
            ViewCount = post.ViewCount,
            LikeCount = post.LikeCount,
            CommentCount = post.CommentCount,
            Status = post.Status,
            CreatedAt = post.CreatedAt,
            UpdatedAt = post.UpdatedAt,
            UserId = post.UserId,
            User = new UserSummaryDto { Id = post.User!.Id, Username = post.User.Username, Avatar = post.User.Avatar },
            CategoryId = post.CategoryId,
            Category = post.Category != null ? new CategoryDto { Id = post.Category.Id, Name = post.Category.Name } : null,
            Sections = post.Sections.Select(s => new PostSectionDto
            {
                Id = s.Id,
                Type = s.Type,
                Content = s.Content,
                ImageUrl = s.ImageUrl,
                ImageCaption = s.ImageCaption,
                Order = s.Order
            }).ToList()
        };

        return Ok(ApiResponseDto<PostDto>.SuccessResponse(postDto));
    }

    // POST: api/posts
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreatePost([FromBody] CreatePostDto request)
    {
        try
        {
            var userId = GetCurrentUserId();
            if (userId == 0)
                return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                return NotFound(ApiResponseDto.ErrorResponse("User not found"));

            var post = new Post
            {
                Title = request.Title,
                Description = request.Description,
                CoverImage = request.CoverImage,
                VideoUrl = request.VideoUrl,
                Difficulty = request.Difficulty,
                CookingTime = request.CookingTime,
                Servings = request.Servings,
                UserId = userId,
                CategoryId = request.CategoryId,
                Status = "pending" // Cần admin duyệt trước khi hiển thị
            };

        _context.Posts.Add(post);
        await _context.SaveChangesAsync();

        if (request.Sections != null && request.Sections.Any())
        {
            var order = 0;
            foreach (var section in request.Sections)
            {
                _context.PostSections.Add(new PostSection
                {
                    PostId = post.Id,
                    Type = section.Type,
                    Content = section.Content,
                    ImageUrl = section.ImageUrl,
                    ImageCaption = section.ImageCaption,
                    Order = order++
                });
            }
        }

        await _context.SaveChangesAsync();

            var postSummary = new PostSummaryDto { Id = post.Id, Title = post.Title };
            return Created($"/api/posts/{post.Id}", ApiResponseDto<PostSummaryDto>.SuccessResponse(postSummary, "Post created"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }

    // PUT: api/posts/{id}
    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> UpdatePost(int id, [FromBody] UpdatePostDto request)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var post = await _context.Posts
            .Include(p => p.Sections)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (post == null)
            return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

        if (post.UserId != userId)
            return Forbid();

        // Cập nhật thông tin cơ bản
        post.Title = request.Title ?? post.Title;
        post.Description = request.Description ?? post.Description;
        post.CoverImage = request.CoverImage ?? post.CoverImage;
        post.VideoUrl = request.VideoUrl ?? post.VideoUrl;
        post.Difficulty = request.Difficulty ?? post.Difficulty;
        post.CookingTime = request.CookingTime ?? post.CookingTime;
        post.Servings = request.Servings ?? post.Servings;
        post.CategoryId = request.CategoryId ?? post.CategoryId;
        post.UpdatedAt = DateTime.UtcNow;
        post.Status = "pending"; // Cần admin duyệt lại

        // Cập nhật sections nếu có
        if (request.Sections != null)
        {
            // Remove old sections
            _context.PostSections.RemoveRange(post.Sections);

            // Add new sections
            var order = 0;
            foreach (var section in request.Sections)
            {
                _context.PostSections.Add(new PostSection
                {
                    PostId = post.Id,
                    Type = section.Type,
                    Content = section.Content,
                    ImageUrl = section.ImageUrl,
                    ImageCaption = section.ImageCaption,
                    VideoUrl = section.VideoUrl,
                    Order = order++
                });
            }
        }

        await _context.SaveChangesAsync();

        // Send notification to user
        _context.Notifications.Add(new Notification
        {
            UserId = post.UserId,
            Type = "post_updated",
            Content = $"Bài viết '{post.Title}' đã được cập nhật và đang chờ duyệt lại.",
            TargetId = post.Id
        });
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Bài viết đã được cập nhật và đang chờ duyệt lại"));
    }

    // DELETE: api/posts/{id}
    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeletePost(int id)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

        if (post.UserId != userId)
            return Forbid();

        _context.Posts.Remove(post);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Post deleted"));
    }

    // GET: api/posts/user/{userId}
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserPosts(int userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var query = _context.Posts
            .Where(p => p.UserId == userId && p.Status == "approved")
            .Include(p => p.User)
            .Include(p => p.Category);
        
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
                Difficulty = p.Difficulty,
                CookingTime = p.CookingTime,
                ViewCount = p.ViewCount,
                LikeCount = p.LikeCount,
                CommentCount = p.CommentCount,
                Status = p.Status,
                CreatedAt = p.CreatedAt,
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username, Avatar = p.User.Avatar },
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

    // GET: api/posts/my-posts - Lấy tất cả bài viết của user hiện tại (bao gồm pending, rejected)
    [HttpGet("my-posts")]
    [Authorize]
    public async Task<IActionResult> GetMyPosts([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var query = _context.Posts
            .Where(p => p.UserId == userId)
            .Include(p => p.User)
            .Include(p => p.Category);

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
                Difficulty = p.Difficulty,
                CookingTime = p.CookingTime,
                ViewCount = p.ViewCount,
                LikeCount = p.LikeCount,
                CommentCount = p.CommentCount,
                Status = p.Status,
                CreatedAt = p.CreatedAt,
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username, Avatar = p.User.Avatar },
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

    // GET: api/posts/feed/{userId}
    [HttpGet("feed/{userId}")]
    public async Task<IActionResult> GetFeed(int userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var followingIds = await _context.Follows
            .Where(f => f.FollowerId == userId)
            .Select(f => f.FollowingId)
            .ToListAsync();

        var posts = await _context.Posts
            .Where(p => followingIds.Contains(p.UserId) && p.Status == "approved")
            .Include(p => p.User)
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new PostSummaryDto
            {
                Id = p.Id,
                Title = p.Title,
                CoverImage = p.CoverImage,
                LikeCount = p.LikeCount,
                CommentCount = p.CommentCount,
                CreatedAt = p.CreatedAt,
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username, Avatar = p.User.Avatar }
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<PostSummaryDto>>.SuccessResponse(posts));
    }

    // ADMIN: GET: api/posts/admin/pending
    [HttpGet("admin/pending")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetPendingPosts([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var posts = await _context.Posts
            .Where(p => p.Status == "pending")
            .Include(p => p.User)
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new PostSummaryDto
            {
                Id = p.Id,
                Title = p.Title,
                Description = p.Description,
                CoverImage = p.CoverImage,
                CreatedAt = p.CreatedAt,
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username }
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<PostSummaryDto>>.SuccessResponse(posts));
    }

    // ADMIN: POST: api/posts/{id}/approve
    [HttpPost("{id}/approve")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ApprovePost(int id)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

        post.Status = "approved";
        await _context.SaveChangesAsync();

        _context.Notifications.Add(new Notification
        {
            UserId = post.UserId,
            Type = "post_approved",
            Content = $"Bài viết '{post.Title}' đã được duyệt!",
            TargetId = post.Id
        });
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Post approved"));
    }

    // ADMIN: POST: api/posts/{id}/reject
    [HttpPost("{id}/reject")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RejectPost(int id, [FromBody] RejectPostRequest request)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

        post.Status = "rejected";
        await _context.SaveChangesAsync();

        _context.Notifications.Add(new Notification
        {
            UserId = post.UserId,
            Type = "post_rejected",
            Content = $"Bài viết '{post.Title}' bị từ chối. Lý do: {request.Reason ?? "Không có lý do"}",
            TargetId = post.Id
        });
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Post rejected"));
    }

    // ADMIN: DELETE: api/posts/admin/{id}
    [HttpDelete("admin/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeletePostAdmin(int id)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

        _context.Posts.Remove(post);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Post deleted by admin"));
    }
}

// Request DTOs đã được chuyển sang Models/DTOs
