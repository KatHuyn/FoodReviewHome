namespace WebFood.Models.DTOs;

// DTO trả về thông tin follow
public class FollowDto
{
    public int Id { get; set; }
    public int FollowerId { get; set; }
    public int FollowingId { get; set; }
    public UserSummaryDto? Follower { get; set; }
    public UserSummaryDto? Following { get; set; }
    public DateTime CreatedAt { get; set; }
}

// DTO để follow user
public class CreateFollowDto
{
    public int FollowingId { get; set; }
}
