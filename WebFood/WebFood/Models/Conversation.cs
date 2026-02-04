using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Conversation
{
    [Key]
    public int Id { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastMessageAt { get; set; } = DateTime.UtcNow;

    [StringLength(500)]
    public string? LastMessage { get; set; }

    // Foreign Keys - Two users in conversation
    [ForeignKey("User1")]
    public int User1Id { get; set; }

    [ForeignKey("User2")]
    public int User2Id { get; set; }

    // Navigation Properties
    public virtual User? User1 { get; set; }
    public virtual User? User2 { get; set; }
    public virtual ICollection<Message> Messages { get; set; } = [];
}
