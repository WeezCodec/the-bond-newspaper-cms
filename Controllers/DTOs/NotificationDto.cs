
namespace NewspaperApi.DTOs;

public class NotificationDto
{
    public int Id { get; set; }

    public int ArticleId { get; set; }

    public required string ArticleTitle { get; set; }

    public required string Type { get; set; }

    public required string Message { get; set; }

    public bool IsRead { get; set; }

    public DateTime CreatedAt { get; set; }
}
