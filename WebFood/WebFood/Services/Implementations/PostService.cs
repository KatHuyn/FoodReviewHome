using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class PostService : IPostService
{
    private readonly FoodDbContext _context;
    private readonly INotificationService _notificationService;

    public PostService(FoodDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    // Read
    public async Task<PaginatedResponseDto<PostSummaryDto>> GetPostsAsync(string? search, int? categoryId, int page, int pageSize)
    {
        var query = _context.Posts
            .Where(p => p.Status == "approved")
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Sections)
            .AsQueryable();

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

        return new PaginatedResponseDto<PostSummaryDto>
        {
            Items = posts,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<PaginatedResponseDto<PostSummaryDto>> SearchPostsAsync(string? keyword, string? ingredient, int? categoryId, string? difficulty, int? maxCookingTime, int page, int pageSize)
    {
        var query = _context.Posts
            .Where(p => p.Status == "approved")
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Sections)
            .AsQueryable();

        if (!string.IsNullOrEmpty(keyword))
        {
            var keywordLower = keyword.ToLower();
            query = query.Where(p =>
                p.Title.ToLower().Contains(keywordLower) ||
                (p.Description != null && p.Description.ToLower().Contains(keywordLower))
            );
        }

        if (!string.IsNullOrEmpty(ingredient))
        {
            var ingredientLower = ingredient.ToLower();
            query = query.Where(p =>
                p.Sections.Any(s => s.Content != null && s.Content.ToLower().Contains(ingredientLower))
            );
        }

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId);

        if (!string.IsNullOrEmpty(difficulty))
            query = query.Where(p => p.Difficulty == difficulty);

        if (maxCookingTime.HasValue)
            query = query.Where(p => p.CookingTime <= maxCookingTime);

        var total = await query.CountAsync();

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

        return new PaginatedResponseDto<PostSummaryDto>
        {
            Items = posts,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };
    }

    public async Task<PostDto?> GetPostByIdAsync(int id, int? currentUserId = null)
    {
        var post = await _context.Posts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Sections.OrderBy(s => s.Order))
            .FirstOrDefaultAsync(p => p.Id == id);

        if (post == null)
            return null;

        bool isLiked = false;
        bool isFavorited = false;

        if (currentUserId.HasValue)
        {
            isLiked = await _context.Likes.AnyAsync(l => l.UserId == currentUserId && l.PostId == id);
            isFavorited = await _context.Favorites.AnyAsync(f => f.UserId == currentUserId && f.PostId == id);
        }

        return new PostDto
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
                VideoUrl = s.VideoUrl,
                Order = s.Order
            }).ToList(),
            IsLiked = isLiked,
            IsFavorited = isFavorited
        };
    }

    public async Task<List<PostSummaryDto>> GetUserPostsAsync(int userId, int page, int pageSize)
    {
        return await _context.Posts
            .Where(p => p.UserId == userId && p.Status == "approved")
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
                CreatedAt = p.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<List<PostSummaryDto>> GetFeedAsync(int userId, int page, int pageSize)
    {
        var followingIds = await _context.Follows
            .Where(f => f.FollowerId == userId)
            .Select(f => f.FollowingId)
            .ToListAsync();

        return await _context.Posts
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
    }

    public async Task<List<PostSummaryDto>> GetPendingPostsAsync(int page, int pageSize)
    {
        return await _context.Posts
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
    }

    // Write
    public async Task<PostSummaryDto?> CreatePostAsync(int userId, CreatePostDto dto)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return null;

        var post = new Post
        {
            Title = dto.Title,
            Description = dto.Description,
            CoverImage = dto.CoverImage,
            VideoUrl = dto.VideoUrl,
            Difficulty = dto.Difficulty,
            CookingTime = dto.CookingTime,
            Servings = dto.Servings,
            UserId = userId,
            CategoryId = dto.CategoryId,
            Status = "pending"
        };

        _context.Posts.Add(post);
        await _context.SaveChangesAsync();

        if (dto.Sections != null && dto.Sections.Any())
        {
            var order = 0;
            foreach (var section in dto.Sections)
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

        return new PostSummaryDto { Id = post.Id, Title = post.Title };
    }

    public async Task<bool> UpdatePostAsync(int id, int userId, UpdatePostDto dto)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return false;

        if (post.UserId != userId)
            return false;

        post.Title = dto.Title ?? post.Title;
        post.Description = dto.Description ?? post.Description;
        post.CoverImage = dto.CoverImage ?? post.CoverImage;
        post.VideoUrl = dto.VideoUrl ?? post.VideoUrl;
        post.Difficulty = dto.Difficulty ?? post.Difficulty;
        post.CookingTime = dto.CookingTime ?? post.CookingTime;
        post.Servings = dto.Servings ?? post.Servings;
        post.CategoryId = dto.CategoryId ?? post.CategoryId;
        post.UpdatedAt = DateTime.UtcNow;
        post.Status = "pending";

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeletePostAsync(int id, int userId)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return false;

        if (post.UserId != userId)
            return false;

        _context.Posts.Remove(post);
        await _context.SaveChangesAsync();
        return true;
    }

    // Admin
    public async Task<bool> ApprovePostAsync(int id)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return false;

        post.Status = "approved";
        await _context.SaveChangesAsync();

        await _notificationService.CreatePostApprovedNotificationAsync(post.UserId, post.Id, post.Title);

        return true;
    }

    public async Task<bool> RejectPostAsync(int id, string? reason)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return false;

        post.Status = "rejected";
        await _context.SaveChangesAsync();

        await _notificationService.CreatePostRejectedNotificationAsync(post.UserId, post.Id, post.Title, reason);

        return true;
    }

    public async Task<bool> AdminDeletePostAsync(int id)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return false;

        _context.Posts.Remove(post);
        await _context.SaveChangesAsync();
        return true;
    }

    // Helpers
    public async Task IncrementViewCountAsync(int id)
    {
        var post = await _context.Posts.FindAsync(id);
        if (post != null)
        {
            post.ViewCount++;
            await _context.SaveChangesAsync();
        }
    }
}
