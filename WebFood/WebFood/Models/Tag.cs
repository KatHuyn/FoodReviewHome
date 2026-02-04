using System.ComponentModel.DataAnnotations;

namespace WebFood.Models;

public class Tag
{
    [Key]
    public int Id { get; set; }

    [Required, StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(50)]
    public string? Slug { get; set; }

    public int UsageCount { get; set; } = 0;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public virtual ICollection<PostTag> PostTags { get; set; } = [];
}
