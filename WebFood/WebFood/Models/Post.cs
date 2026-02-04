using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Post
{
    [Key]
    public int Id { get; set; }

    [Required, StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    [StringLength(255)]
    public string? CoverImage { get; set; }

    [StringLength(255)]
    public string? VideoUrl { get; set; }

    [StringLength(50)]
    public string? Difficulty { get; set; }

    public int? CookingTime { get; set; }
    public int? Servings { get; set; }

    public int ViewCount { get; set; } = 0;
    public int LikeCount { get; set; } = 0;
    public int CommentCount { get; set; } = 0;

    [StringLength(20)]
    public string Status { get; set; } = "pending";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    [ForeignKey("User")]
    public int UserId { get; set; }

    [ForeignKey("Category")]
    public int? CategoryId { get; set; }

    // Navigation Properties
    public virtual User? User { get; set; }
    public virtual Category? Category { get; set; }
    public virtual ICollection<PostSection> Sections { get; set; } = [];
    public virtual ICollection<PostTag> PostTags { get; set; } = [];
    public virtual ICollection<Comment> Comments { get; set; } = [];
    public virtual ICollection<Like> Likes { get; set; } = [];
    public virtual ICollection<Favorite> Favorites { get; set; } = [];
}
