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
public class LikesController : ControllerBase
{
    private readonly FoodDbContext _context;

    public LikesController(FoodDbContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    // POST: api/likes
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> AddLike([FromBody] CreateLikeDto request)
    {
        try
        {
            var userId = GetCurrentUserId();
            if (userId == 0)
                return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

            var exists = await _context.Likes.AnyAsync(l => l.UserId == userId && l.PostId == request.PostId);
            if (exists)
                return BadRequest(ApiResponseDto.ErrorResponse("Already liked"));

            var post = await _context.Posts.FindAsync(request.PostId);
            if (post == null)
                return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

            var like = new Like 
            { 
                UserId = userId, 
                PostId = request.PostId,
                CreatedAt = DateTime.UtcNow
            };
            _context.Likes.Add(like);
            
            // Cập nhật số lượng like
            post.LikeCount++;
            await _context.SaveChangesAsync();

            return Created("", ApiResponseDto.SuccessResponse("Liked"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }

    // DELETE: api/likes/post/{postId}
    [HttpDelete("post/{postId}")]
    [Authorize]
    public async Task<IActionResult> RemoveLike(int postId)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        var like = await _context.Likes.FirstOrDefaultAsync(l => l.UserId == userId && l.PostId == postId);
        if (like == null)
            return NotFound(ApiResponseDto.ErrorResponse("Like not found"));

        _context.Likes.Remove(like);
        
        // Update like count
        var post = await _context.Posts.FindAsync(postId);
        if (post != null && post.LikeCount > 0)
            post.LikeCount--;
        
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Unliked"));
    }

    // GET: api/likes/check/{postId}
    [HttpGet("check/{postId}")]
    public async Task<IActionResult> CheckLike(int postId)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Ok(ApiResponseDto<object>.SuccessResponse(new { isLiked = false }));

        var isLiked = await _context.Likes.AnyAsync(l => l.UserId == userId && l.PostId == postId);
        return Ok(ApiResponseDto<object>.SuccessResponse(new { isLiked }));
    }

    // GET: api/likes/post/{postId}/count
    [HttpGet("post/{postId}/count")]
    public async Task<IActionResult> GetLikeCount(int postId)
    {
        var count = await _context.Likes.CountAsync(l => l.PostId == postId);
        return Ok(ApiResponseDto<object>.SuccessResponse(new { count }));
    }
}
