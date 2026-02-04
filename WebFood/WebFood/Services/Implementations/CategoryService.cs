using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class CategoryService : ICategoryService
{
    private readonly FoodDbContext _context;

    public CategoryService(FoodDbContext context)
    {
        _context = context;
    }

    public async Task<List<CategoryTreeDto>> GetCategoriesAsync()
    {
        return await _context.Categories
            .Where(c => c.ParentCategoryId == null)
            .Include(c => c.SubCategories)
            .Select(c => new CategoryTreeDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                IconUrl = c.IconUrl,
                Slug = c.Slug,
                Children = c.SubCategories.Select(sc => new CategoryTreeDto
                {
                    Id = sc.Id,
                    Name = sc.Name,
                    Slug = sc.Slug
                }).ToList()
            })
            .ToListAsync();
    }

    public async Task<CategoryDto?> GetCategoryByIdAsync(int id)
    {
        var category = await _context.Categories
            .Include(c => c.SubCategories)
            .Include(c => c.ParentCategory)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
            return null;

        return new CategoryDto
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
    }

    public async Task<List<PostSummaryDto>> GetCategoryPostsAsync(int categoryId, int page, int pageSize)
    {
        return await _context.Posts
            .Where(p => p.CategoryId == categoryId && p.Status == "approved")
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
    }

    public async Task<CategorySummaryDto?> CreateCategoryAsync(CreateCategoryDto dto)
    {
        var category = new Category
        {
            Name = dto.Name,
            Description = dto.Description,
            IconUrl = dto.IconUrl,
            Slug = dto.Slug ?? dto.Name.ToLower().Replace(" ", "-"),
            ParentCategoryId = dto.ParentCategoryId
        };

        _context.Categories.Add(category);
        await _context.SaveChangesAsync();

        return new CategorySummaryDto
        {
            Id = category.Id,
            Name = category.Name,
            Slug = category.Slug
        };
    }

    public async Task<bool> UpdateCategoryAsync(int id, UpdateCategoryDto dto)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null)
            return false;

        category.Name = dto.Name ?? category.Name;
        category.Description = dto.Description ?? category.Description;
        category.IconUrl = dto.IconUrl ?? category.IconUrl;
        category.Slug = dto.Slug ?? category.Slug;
        category.ParentCategoryId = dto.ParentCategoryId ?? category.ParentCategoryId;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteCategoryAsync(int id)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null)
            return false;

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();
        return true;
    }
}
