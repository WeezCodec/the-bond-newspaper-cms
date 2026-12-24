
using NewspaperApi.Identity;

namespace NewspaperApi.Models;

public class ArticleFeedback
{
    public int Id { get; set; }

    public int ArticleId { get; set; }
    public Article Article { get; set; } = null!;

    public string AdminUserId { get; set; } = null!;
    public ApplicationUser AdminUser { get; set; } = null!;

    public required string Message { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public bool IsClosed { get; set; } = false;

    public ICollection<FeedbackMessage> Messages { get; set; }
        = new List<FeedbackMessage>();
}
