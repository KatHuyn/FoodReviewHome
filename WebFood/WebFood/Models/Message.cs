using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Message
{
    [Key]
    public int Id { get; set; }

    [Required]
    public string Content { get; set; } = string.Empty;

    public bool IsRead { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    [ForeignKey("Sender")]
    public int SenderId { get; set; }

    [ForeignKey("Receiver")]
    public int ReceiverId { get; set; }

    [ForeignKey("Conversation")]
    public int ConversationId { get; set; }

    // Navigation Properties
    public virtual User? Sender { get; set; }
    public virtual User? Receiver { get; set; }
    public virtual Conversation? Conversation { get; set; }
}
