using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class Follow
{
    [Key]
    public int Id { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    [ForeignKey("Follower")]
    public int FollowerId { get; set; }

    [ForeignKey("Following")]
    public int FollowingId { get; set; }

    // Navigation Properties
    public virtual User? Follower { get; set; }
    public virtual User? Following { get; set; }
}
