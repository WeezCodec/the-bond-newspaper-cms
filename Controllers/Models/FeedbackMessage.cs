
using NewspaperApi.Identity;

namespace NewspaperApi.Models;

public class FeedbackMessage
{
    public int Id { get; set; }

    public int FeedbackId { get; set; }
    public ArticleFeedback Feedback { get; set; } = null!;

    public string SenderId { get; set; } = null!;
    public ApplicationUser Sender { get; set; } = null!;

    public string SenderRole { get; set; } = string.Empty;

    public required string Message { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
