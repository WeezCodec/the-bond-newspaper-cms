namespace NewspaperApi.DTOs;

public class ArticleFeedbackDto
{
    public int Id { get; set; }
    public int ArticleId { get; set; }
    public required string Message { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsClosed { get; set; }
}