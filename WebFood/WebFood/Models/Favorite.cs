using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Favorite
{
    [Key]
    public int Id { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    [ForeignKey("User")]
    public int UserId { get; set; }

    [ForeignKey("Post")]
    public int PostId { get; set; }

    // Navigation Properties
    public virtual User? User { get; set; }
    public virtual Post? Post { get; set; }
}
