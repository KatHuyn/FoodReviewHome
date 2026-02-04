using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class PostSection
{
    [Key]
    public int Id { get; set; }

    [Required, StringLength(20)]
    public string Type { get; set; } = "text";

    public string? Content { get; set; }

    [StringLength(255)]
    public string? ImageUrl { get; set; }

    [StringLength(200)]
    public string? ImageCaption { get; set; }

    [StringLength(255)]
    public string? VideoUrl { get; set; }

    public int Order { get; set; } = 0;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Key
    [ForeignKey("Post")]
    public int PostId { get; set; }

    // Navigation Properties
    public virtual Post? Post { get; set; }
}
