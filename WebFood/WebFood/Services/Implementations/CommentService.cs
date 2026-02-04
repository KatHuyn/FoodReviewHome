using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class CommentService : ICommentService
{
    private readonly FoodDbContext _context;
    private readonly INotificationService _notificationService;

    public CommentService(FoodDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<List<CommentDto>> GetPostCommentsAsync(int postId, int page, int pageSize)
    {
        // Lấy tất cả comments và xây dựng cấu trúc cha-con trong bộ nhớ
        var allComments = await _context.Comments
            .Where(c => c.PostId == postId)
            .Include(c => c.User)
            .OrderBy(c => c.CreatedAt)
            .ToListAsync();

        // Xây dựng quan hệ cha-con
        var topLevelComments = allComments.Where(c => c.ParentId == null).ToList();
        var commentDict = allComments.ToDictionary(c => c.Id);

        var result = new List<CommentDto>();
        foreach (var comment in topLevelComments.OrderByDescending(c => c.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize))
        {
            result.Add(MapToDtoWithReplies(comment, allComments));
        }

        return result;
    }

    private CommentDto MapToDtoWithReplies(Comment comment, List<Comment> allComments)
    {
        var replies = allComments
            .Where(c => c.ParentId == comment.Id)
            .OrderBy(c => c.CreatedAt)
            .Select(r => MapToDtoWithReplies(r, allComments))
            .ToList();

        return new CommentDto
        {
            Id = comment.Id,
            Content = comment.Content,
            CreatedAt = comment.CreatedAt,
            UpdatedAt = comment.UpdatedAt,
            PostId = comment.PostId,
            UserId = comment.UserId,
            ParentId = comment.ParentId,
            User = comment.User != null ? new UserSummaryDto
            {
                Id = comment.User.Id,
                Username = comment.User.Username,
                Avatar = comment.User.Avatar
            } : null,
            Replies = replies
        };
    }

    public async Task<CommentDto?> CreateCommentAsync(int userId, CreateCommentDto dto)
    {
        var post = await _context.Posts.FindAsync(dto.PostId);
        if (post == null)
            return null;

        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return null;

        // Nếu trả lời, kiểm tra comment cha có tồn tại
        Comment? parentComment = null;
        if (dto.ParentId.HasValue)
        {
            parentComment = await _context.Comments
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.Id == dto.ParentId.Value && c.PostId == dto.PostId);
            if (parentComment == null)
                return null;
        }

        var comment = new Comment
        {
            Content = dto.Content,
            PostId = dto.PostId,
            UserId = userId,
            ParentId = dto.ParentId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Comments.Add(comment);
        post.CommentCount++;
        await _context.SaveChangesAsync();

        // Gửi thông báo cho chủ bài viết
        if (post.UserId != userId)
        {
            await _notificationService.CreateCommentNotificationAsync(post.UserId, post.Id, userId, user.Username);
        }

        // Gửi thông báo cho tác giả comment cha nếu đang trả lời
        if (parentComment != null && parentComment.UserId != userId)
        {
            await _notificationService.CreateReplyNotificationAsync(parentComment.UserId, post.Id, userId, user.Username);
        }

        return new CommentDto
        {
            Id = comment.Id,
            Content = comment.Content,
            CreatedAt = comment.CreatedAt,
            PostId = comment.PostId,
            UserId = comment.UserId,
            ParentId = comment.ParentId,
            User = new UserSummaryDto { Id = user.Id, Username = user.Username, Avatar = user.Avatar },
            Replies = new List<CommentDto>()
        };
    }

    public async Task<bool> UpdateCommentAsync(int id, int userId, UpdateCommentDto dto)
    {
        var comment = await _context.Comments.FindAsync(id);
        if (comment == null)
            return false;

        if (comment.UserId != userId)
            return false;

        comment.Content = dto.Content;
        comment.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteCommentAsync(int id, int userId)
    {
        var comment = await _context.Comments
            .Include(c => c.Post)
            .Include(c => c.Replies)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (comment == null)
            return false;

        if (comment.UserId != userId)
            return false;

        // Xóa tất cả các reply trước
        if (comment.Replies.Any())
        {
            _context.Comments.RemoveRange(comment.Replies);
            if (comment.Post != null)
                comment.Post.CommentCount -= comment.Replies.Count;
        }

        _context.Comments.Remove(comment);
        if (comment.Post != null && comment.Post.CommentCount > 0)
            comment.Post.CommentCount--;
        await _context.SaveChangesAsync();

        return true;
    }
}



