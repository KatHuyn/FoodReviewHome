using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebFood.Models;

public class User
{
    [Key]
    public int Id { get; set; }

    [Required, StringLength(100)]
    public string Username { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [StringLength(255)]
    public string? Bio { get; set; }

    [StringLength(255)]
    public string? Avatar { get; set; }

    public bool IsActive { get; set; } = true;
    public bool IsBlocked { get; set; } = false;

    [StringLength(500)]
    public string? BlockReason { get; set; }

    public int FollowerCount { get; set; } = 0;
    public int FollowingCount { get; set; } = 0;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Key
    [ForeignKey("Role")]
    public int? RoleId { get; set; }

    // Navigation Properties
    public virtual Role? Role { get; set; }
    public virtual ICollection<Post> Posts { get; set; } = [];
    public virtual ICollection<Comment> Comments { get; set; } = [];
    public virtual ICollection<Follow> Followers { get; set; } = [];
    public virtual ICollection<Follow> Following { get; set; } = [];
    public virtual ICollection<Favorite> Favorites { get; set; } = [];
    public virtual ICollection<Like> Likes { get; set; } = [];
    public virtual ICollection<Notification> Notifications { get; set; } = [];
}
