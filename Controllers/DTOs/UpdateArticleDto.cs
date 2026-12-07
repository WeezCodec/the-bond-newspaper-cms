namespace NewspaperApi.DTOs;

public class UpdateArticleDto
{
    public required string Title { set; get; }
    public required string Content { set; get; }
    public string? Summary { set; get; }
    public required string Author { set; get; }
    public required string Category { set; get; }
    // public required string Status { set; get; }
}