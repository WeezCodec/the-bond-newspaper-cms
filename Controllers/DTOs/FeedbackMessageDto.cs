
namespace NewspaperApi.DTOs;

public class FeedbackMessageDto
{
    public int Id { get; set; }
    public int FeedbackId { get; set; }
    public string SenderId { get; set; } = string.Empty;
    public string SenderName { get; set; } = string.Empty;
    public string SenderRole { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public bool IsClosed { get; set; }
}
