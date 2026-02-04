using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly FoodDbContext _context;

    public CategoriesController(FoodDbContext context)
    {
        _context = context;
    }

    // GET: api/categories
    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _context.Categories
            .Where(c => c.ParentCategoryId == null)
            .Include(c => c.SubCategories)
            .Select(c => new CategoryTreeDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                IconUrl = c.IconUrl,
                Slug = c.Slug,
                PostCount = _context.Posts.Count(p => p.CategoryId == c.Id),
                Children = c.SubCategories.Select(sc => new CategoryTreeDto
                {
                    Id = sc.Id,
                    Name = sc.Name,
                    Slug = sc.Slug,
                    PostCount = _context.Posts.Count(p => p.CategoryId == sc.Id)
                }).ToList()
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<CategoryTreeDto>>.SuccessResponse(categories));
    }

    // GET: api/categories/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetCategory(int id)
    {
        var category = await _context.Categories
            .Include(c => c.SubCategories)
            .Include(c => c.ParentCategory)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
            return NotFound(ApiResponseDto.ErrorResponse("Category not found"));

        var categoryDto = new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IconUrl = category.IconUrl,
            Slug = category.Slug,
            CreatedAt = category.CreatedAt,
            ParentCategoryId = category.ParentCategoryId,
            ParentCategoryName = category.ParentCategory?.Name,
            PostCount = await _context.Posts.CountAsync(p => p.CategoryId == id)
        };

        return Ok(ApiResponseDto<CategoryDto>.SuccessResponse(categoryDto));
    }

    // GET: api/categories/{id}/posts
    [HttpGet("{id}/posts")]
    public async Task<IActionResult> GetCategoryPosts(int id, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var posts = await _context.Posts
            .Where(p => p.CategoryId == id && p.Status == "approved")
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
                User = new UserSummaryDto { Id = p.User!.Id, Username = p.User.Username }
            })
            .ToListAsync();

        return Ok(ApiResponseDto<List<PostSummaryDto>>.SuccessResponse(posts));
    }

    // POST: api/categories
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryDto request)
    {
        var category = new Category
        {
            Name = request.Name,
            Description = request.Description,
            IconUrl = request.IconUrl,
            Slug = request.Slug ?? request.Name.ToLower().Replace(" ", "-"),
            ParentCategoryId = request.ParentCategoryId
        };

        _context.Categories.Add(category);
        await _context.SaveChangesAsync();

        var categoryDto = new CategorySummaryDto
        {
            Id = category.Id,
            Name = category.Name,
            Slug = category.Slug
        };

        return Created($"/api/categories/{category.Id}", ApiResponseDto<CategorySummaryDto>.SuccessResponse(categoryDto));
    }

    // PUT: api/categories/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateCategory(int id, [FromBody] UpdateCategoryDto request)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null)
            return NotFound(ApiResponseDto.ErrorResponse("Category not found"));

        category.Name = request.Name ?? category.Name;
        category.Description = request.Description ?? category.Description;
        category.IconUrl = request.IconUrl ?? category.IconUrl;
        category.Slug = request.Slug ?? category.Slug;
        category.ParentCategoryId = request.ParentCategoryId ?? category.ParentCategoryId;

        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Category updated"));
    }

    // DELETE: api/categories/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null)
            return NotFound(ApiResponseDto.ErrorResponse("Category not found"));

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();

        return Ok(ApiResponseDto.SuccessResponse("Category deleted"));
    }
}

// Request DTOs đã được chuyển sang Models/DTOs
