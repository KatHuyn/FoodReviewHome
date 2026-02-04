using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Notification
{
    [Key]
    public int Id { get; set; }

    [Required, StringLength(50)]
    public string Type { get; set; } = string.Empty;

    [Required, StringLength(500)]
    public string Content { get; set; } = string.Empty;

    public int? TargetId { get; set; }
    public int? ActorId { get; set; }

    public bool IsRead { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Key
    [ForeignKey("User")]
    public int UserId { get; set; }

    // Navigation Properties
    public virtual User? User { get; set; }
}
