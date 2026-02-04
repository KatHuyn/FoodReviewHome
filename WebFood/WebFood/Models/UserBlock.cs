using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class UserBlock
{
    [Key]
    public int Id { get; set; }

    [ForeignKey("Blocker")]
    public int BlockerId { get; set; }  // Người chặn

    [ForeignKey("BlockedUser")]
    public int BlockedUserId { get; set; }  // Người bị chặn

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public virtual User? Blocker { get; set; }
    public virtual User? BlockedUser { get; set; }
}
