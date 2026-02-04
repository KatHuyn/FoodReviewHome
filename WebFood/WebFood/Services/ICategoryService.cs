using WebFood.Models.DTOs;

namespace WebFood.Services;

public interface ICategoryService
{
    Task<List<CategoryTreeDto>> GetCategoriesAsync();
    Task<CategoryDto?> GetCategoryByIdAsync(int id);
    Task<List<PostSummaryDto>> GetCategoryPostsAsync(int categoryId, int page, int pageSize);
    Task<CategorySummaryDto?> CreateCategoryAsync(CreateCategoryDto dto);
    Task<bool> UpdateCategoryAsync(int id, UpdateCategoryDto dto);
    Task<bool> DeleteCategoryAsync(int id);
}
