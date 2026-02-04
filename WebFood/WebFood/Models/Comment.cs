using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Comment
{
    [Key]
    public int Id { get; set; }

    [Required, StringLength(1000)]
    public string Content { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    [ForeignKey("Post")]
    public int PostId { get; set; }

    [ForeignKey("User")]
    public int UserId { get; set; }

    // Comment cha cho các reply
    public int? ParentId { get; set; }

    [ForeignKey("ParentId")]
    public virtual Comment? Parent { get; set; }

    // Navigation Properties
    public virtual Post? Post { get; set; }
    public virtual User? User { get; set; }
    public virtual ICollection<Comment> Replies { get; set; } = new List<Comment>();
}
