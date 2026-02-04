using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;
using System.Security.Claims;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FavoritesController : ControllerBase
{
    private readonly FoodDbContext _context;

    public FavoritesController(FoodDbContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    // GET: api/favorites - Bộ sưu tập bài viết đã lưu của user hiện tại
    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetMyFavorites([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var favorites = await _context.Favorites
            .Where(f => f.UserId == userId)
            .Include(f => f.Post).ThenInclude(p => p!.User)
            .Include(f => f.Post).ThenInclude(p => p!.Category)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new PostSummaryDto
            {
                Id = f.Post!.Id,
                Title = f.Post.Title,
                Description = f.Post.Description,
                CoverImage = f.Post.CoverImage,
                Difficulty = f.Post.Difficulty,
                CookingTime = f.Post.CookingTime,
                ViewCount = f.Post.ViewCount,
                LikeCount = f.Post.LikeCount,
                CommentCount = f.Post.CommentCount,
                CreatedAt = f.Post.CreatedAt,
                User = new UserSummaryDto { Id = f.Post.User!.Id, Username = f.Post.User.Username, Avatar = f.Post.User.Avatar },
                CategoryName = f.Post.Category != null ? f.Post.Category.Name : null
            })
            .ToListAsync();

        var total = await _context.Favorites.CountAsync(f => f.UserId == userId);

        var response = new PaginatedResponseDto<PostSummaryDto>
        {
            Items = favorites,
            TotalCount = total,
            PageNumber = page,
            PageSize = pageSize
        };

        return Ok(ApiResponseDto<PaginatedResponseDto<PostSummaryDto>>.SuccessResponse(response));
    }

    // GET: api/favorites/user/{userId} - Bộ sưu tập bài viết đã lưu của user khác
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserFavorites(int userId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var favorites = await _context.Favorites
            .Where(f => f.UserId == userId)
            .Include(f => f.Post).ThenInclude(p => p!.User)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FavoriteDto
            {
                Id = f.Id,
                UserId = f.UserId,
                PostId = f.PostId,
                CreatedAt = f.CreatedAt,
                Post = new PostSummaryDto
                {
                    Id = f.Post!.Id,
                    Title = f.Post.Title,
                    CoverImage = f.Post.CoverImage,
                    LikeCount = f.Post.LikeCount,
                    User = new UserSummaryDto { Id = f.Post.User!.Id, Username = f.Post.User.Username }
                }
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<FavoriteDto>>.SuccessResponse(favorites));
    }

    // POST: api/favorites
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> AddFavorite([FromBody] CreateFavoriteDto request)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var exists = await _context.Favorites.AnyAsync(f => f.UserId == userId && f.PostId == request.PostId);
        if (exists)
            return BadRequest(ApiResponseDto.ErrorResponse("Already favorited"));

        var favorite = new Favorite { UserId = userId, PostId = request.PostId };
        _context.Favorites.Add(favorite);
        await _context.SaveChangesAsync();

        return Created("", ApiResponseDto.SuccessResponse("Added to favorites"));
    }

    // DELETE: api/favorites/post/{postId}
    [HttpDelete("post/{postId}")]
    [Authorize]
    public async Task<IActionResult> RemoveFavorite(int postId)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var favorite = await _context.Favorites.FirstOrDefaultAsync(f => f.UserId == userId && f.PostId == postId);
        if (favorite == null)
            return NotFound(ApiResponseDto.ErrorResponse("Favorite not found"));

        _context.Favorites.Remove(favorite);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Removed from favorites"));
    }

    // GET: api/favorites/check/{postId}
    [HttpGet("check/{postId}")]
    public async Task<IActionResult> CheckFavorite(int postId)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Ok(ApiResponseDto<object>.SuccessResponse(new { isFavorited = false }));

        var isFavorited = await _context.Favorites.AnyAsync(f => f.UserId == userId && f.PostId == postId);
        return Ok(ApiResponseDto<object>.SuccessResponse(new { isFavorited }));
    }
}
