using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Report
{
    [Key]
    public int Id { get; set; }

    [Required, StringLength(20)]
    public string Type { get; set; } = "post"; // post, comment

    [Required]
    public int TargetId { get; set; } // PostId or CommentId

    [ForeignKey("Reporter")]
    public int ReporterId { get; set; }

    [Required, StringLength(50)]
    public string Reason { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    [StringLength(20)]
    public string Status { get; set; } = "pending"; // pending, reviewed, resolved

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }

    // Navigation Properties
    public virtual User? Reporter { get; set; }
}
