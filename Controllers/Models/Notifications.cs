
using NewspaperApi.Identity;

namespace NewspaperApi.Models;

public class Notification
{
    public int Id { get; set; }

    public string UserId { get; set; } = null!;
    public ApplicationUser User { get; set; } = null!;

    public int ArticleId { get; set; }
    public Article Article { get; set; } = null!;

    public NotificationType Type { get; set; }

    public int? FeedbackId { get; set; }
    public ArticleFeedback? Feedback { get; set; }

    public required string Message { get; set; }

    public bool IsRead { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
