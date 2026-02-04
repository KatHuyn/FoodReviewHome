using System.ComponentModel.DataAnnotations;

namespace WebFood.Models.Requests
{
    public class RegisterRequest
    {
        [Required]
        [StringLength(100)]
        public string Username { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string Password { get; set; } = string.Empty;

        [StringLength(255)]
        public string? Bio { get; set; }

        [StringLength(255)]
        public string? Avatar { get; set; }
    }
}