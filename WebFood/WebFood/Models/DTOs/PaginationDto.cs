namespace WebFood.Models.DTOs;

// DTO cho response phân trang
public class PaginatedResponseDto<T>
{
    public List<T> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
    public bool HasPreviousPage => PageNumber > 1;
    public bool HasNextPage => PageNumber < TotalPages;
}

// DTO cho request phân trang
public class PaginationRequestDto
{
    private int _pageNumber = 1;
    private int _pageSize = 10;
    private const int MaxPageSize = 50;

    public int PageNumber
    {
        get => _pageNumber;
        set => _pageNumber = value < 1 ? 1 : value;
    }

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value > MaxPageSize ? MaxPageSize : (value < 1 ? 1 : value);
    }
}

// DTO cho request tìm kiếm & phân trang
public class SearchRequestDto : PaginationRequestDto
{
    public string? Keyword { get; set; }
    public string? SortBy { get; set; }
    public bool SortDescending { get; set; } = true;
}

// DTO cho request lọc posts
public class PostFilterRequestDto : SearchRequestDto
{
    public int? CategoryId { get; set; }
    public int? UserId { get; set; }
    public string? Status { get; set; }
    public string? Difficulty { get; set; }
    public int? MinCookingTime { get; set; }
    public int? MaxCookingTime { get; set; }
    public List<int>? TagIds { get; set; }
}
