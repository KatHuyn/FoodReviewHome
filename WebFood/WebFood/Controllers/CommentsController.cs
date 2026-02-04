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
public class CommentsController : ControllerBase
{
    private readonly FoodDbContext _context;

    public CommentsController(FoodDbContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    // GET: api/comments/post/{postId}
    [HttpGet("post/{postId}")]
    public async Task<IActionResult> GetPostComments(int postId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        // Get all comments for the post
        var allComments = await _context.Comments
            .Where(c => c.PostId == postId)
            .Include(c => c.User)
            .OrderBy(c => c.CreatedAt)
            .Select(c => new CommentDto
            {
                Id = c.Id,
                Content = c.Content,
                CreatedAt = c.CreatedAt,
                UpdatedAt = c.UpdatedAt,
                PostId = c.PostId,
                UserId = c.UserId,
                ParentId = c.ParentId,
                User = new UserSummaryDto { Id = c.User!.Id, Username = c.User.Username, Avatar = c.User.Avatar }
            })
            .ToListAsync();

        // Lọc bỏ bình luận từ users bị chặn
        var currentUserId = GetCurrentUserId();
        if (currentUserId > 0)
        {
            var blockedUserIds = await _context.UserBlocks
                .Where(ub => ub.BlockerId == currentUserId || ub.BlockedUserId == currentUserId)
                .Select(ub => ub.BlockerId == currentUserId ? ub.BlockedUserId : ub.BlockerId)
                .ToListAsync();

            if (blockedUserIds.Any())
            {
                allComments = allComments.Where(c => !blockedUserIds.Contains(c.UserId)).ToList();
            }
        }

        // Build hierarchical structure - only top-level comments with their replies
        var topLevelComments = allComments.Where(c => c.ParentId == null).ToList();
        var commentDict = allComments.ToDictionary(c => c.Id);

        foreach (var comment in topLevelComments)
        {
            BuildReplies(comment, allComments);
        }

        // Apply pagination to top-level comments only
        var pagedComments = topLevelComments
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        return Ok(ApiResponseDto<List<CommentDto>>.SuccessResponse(pagedComments));
    }

    private void BuildReplies(CommentDto parent, List<CommentDto> allComments)
    {
        parent.Replies = allComments
            .Where(c => c.ParentId == parent.Id)
            .OrderBy(c => c.CreatedAt)
            .ToList();

        foreach (var reply in parent.Replies)
        {
            BuildReplies(reply, allComments);
        }
    }

    // POST: api/comments
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateComment([FromBody] CreateCommentDto request)
    {
        try
        {
            var userId = GetCurrentUserId();
            if (userId == 0)
                return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

            var post = await _context.Posts.FindAsync(request.PostId);
            if (post == null)
                return NotFound(ApiResponseDto.ErrorResponse("Post not found"));

            // Validate parent comment if replying
            if (request.ParentId.HasValue)
            {
                var parentComment = await _context.Comments.FindAsync(request.ParentId.Value);
                if (parentComment == null || parentComment.PostId != request.PostId)
                    return BadRequest(ApiResponseDto.ErrorResponse("Invalid parent comment"));
            }

            var comment = new Comment
            {
                Content = request.Content,
                PostId = request.PostId,
                UserId = userId,
                ParentId = request.ParentId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Comments.Add(comment);
            // Cập nhật số lượng bình luận
            post.CommentCount++;
            await _context.SaveChangesAsync();

            // Load user for response
            var user = await _context.Users.FindAsync(userId);

            var commentDto = new CommentDto
            {
                Id = comment.Id,
                Content = comment.Content,
                CreatedAt = comment.CreatedAt,
                PostId = comment.PostId,
                UserId = comment.UserId,
                ParentId = comment.ParentId,
                User = new UserSummaryDto { Id = user!.Id, Username = user.Username, Avatar = user.Avatar }
            };

            return Created($"/api/comments/{comment.Id}", ApiResponseDto<CommentDto>.SuccessResponse(commentDto));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }

    // PUT: api/comments/{id}
    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> UpdateComment(int id, [FromBody] UpdateCommentDto request)
    {
        try
        {
            var userId = GetCurrentUserId();
            if (userId == 0)
                return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

            var comment = await _context.Comments.FindAsync(id);
            if (comment == null)
                return NotFound(ApiResponseDto.ErrorResponse("Comment not found"));

            if (comment.UserId != userId)
                return Forbid();

            comment.Content = request.Content;
            comment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(ApiResponseDto.SuccessResponse("Comment updated"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }

    // DELETE: api/comments/{id}
    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteComment(int id)
    {
        try
        {
            var userId = GetCurrentUserId();
            if (userId == 0)
                return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

            var comment = await _context.Comments
                .Include(c => c.Post)
                .FirstOrDefaultAsync(c => c.Id == id);
            if (comment == null)
                return NotFound(ApiResponseDto.ErrorResponse("Comment not found"));

            // Allow delete if user is owner OR admin
            var isAdmin = User.IsInRole("Admin");
            if (comment.UserId != userId && !isAdmin)
                return Forbid();

            _context.Comments.Remove(comment);
            // Update comment count
            if (comment.Post != null && comment.Post.CommentCount > 0)
                comment.Post.CommentCount--;
            await _context.SaveChangesAsync();

            return Ok(ApiResponseDto.SuccessResponse("Comment deleted"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponseDto.ErrorResponse(ex.Message));
        }
    }
}

// Request DTOs đã được chuyển sang Models/DTOs
