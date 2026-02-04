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
public class ReportsController : ControllerBase
{
    private readonly FoodDbContext _context;

    public ReportsController(FoodDbContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    // POST: api/reports
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateReport([FromBody] CreateReportDto request)
    {
        var userId = GetCurrentUserId();
        if (userId == 0)
            return Unauthorized(ApiResponseDto.ErrorResponse("User not authenticated"));

        // Validate target exists
        if (request.Type == "post")
        {
            var post = await _context.Posts.FindAsync(request.TargetId);
            if (post == null)
                return NotFound(ApiResponseDto.ErrorResponse("Post not found"));
        }
        else if (request.Type == "comment")
        {
            var comment = await _context.Comments.FindAsync(request.TargetId);
            if (comment == null)
                return NotFound(ApiResponseDto.ErrorResponse("Comment not found"));
        }
        else
        {
            return BadRequest(ApiResponseDto.ErrorResponse("Invalid report type"));
        }

        // Kiểm tra xem user đã báo cáo chưa
        var existingReport = await _context.Reports
            .FirstOrDefaultAsync(r => r.ReporterId == userId && r.Type == request.Type && r.TargetId == request.TargetId);
        if (existingReport != null)
            return BadRequest(ApiResponseDto.ErrorResponse("Bạn đã báo cáo nội dung này rồi"));

        var report = new Report
        {
            Type = request.Type,
            TargetId = request.TargetId,
            ReporterId = userId,
            Reason = request.Reason,
            Description = request.Description,
            Status = "pending",
            CreatedAt = DateTime.UtcNow
        };

        _context.Reports.Add(report);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Cảm ơn bạn đã báo cáo. Chúng tôi sẽ xem xét và xử lý."));
    }

    // GET: api/reports (Admin only)
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetReports([FromQuery] string? status, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var query = _context.Reports
            .Include(r => r.Reporter)
            .AsQueryable();

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(r => r.Status == status);
        }

        var total = await query.CountAsync();

        var reports = await query
            .OrderByDescending(r => r.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(r => new
            {
                r.Id,
                r.Type,
                r.TargetId,
                r.Reason,
                r.Description,
                r.Status,
                r.CreatedAt,
                r.ResolvedAt,
                Reporter = new { r.Reporter!.Id, r.Reporter.Username, r.Reporter.Avatar }
            })
            .ToListAsync();

        return Ok(ApiResponseDto<object>.SuccessResponse(new
        {
            items = reports,
            totalCount = total,
            pageNumber = page,
            pageSize
        }));
    }

    // PUT: api/reports/{id}/resolve (Admin only)
    [HttpPut("{id}/resolve")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ResolveReport(int id, [FromBody] ResolveReportDto request)
    {
        var report = await _context.Reports.FindAsync(id);
        if (report == null)
            return NotFound(ApiResponseDto.ErrorResponse("Report not found"));

        report.Status = request.Status; // reviewed, resolved
        report.ResolvedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Report status updated"));
    }

    // GET: api/reports/stats (Admin only)
    [HttpGet("stats")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetReportStats()
    {
        var stats = new
        {
            pending = await _context.Reports.CountAsync(r => r.Status == "pending"),
            reviewed = await _context.Reports.CountAsync(r => r.Status == "reviewed"),
            resolved = await _context.Reports.CountAsync(r => r.Status == "resolved"),
            total = await _context.Reports.CountAsync()
        };

        return Ok(ApiResponseDto<object>.SuccessResponse(stats));
    }
}

// DTOs
public class CreateReportDto
{
    public string Type { get; set; } = "post"; // post, comment
    public int TargetId { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class ResolveReportDto
{
    public string Status { get; set; } = "resolved"; // reviewed, resolved
}
