using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class PostTag
{
    [Key]
    public int Id { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    [ForeignKey("Post")]
    public int PostId { get; set; }

    [ForeignKey("Tag")]
    public int TagId { get; set; }

    // Navigation Properties
    public virtual Post? Post { get; set; }
    public virtual Tag? Tag { get; set; }
}
