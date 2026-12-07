namespace NewspaperApi.DTOs;

public class CreateArticleDto
{
    public required string Title { get; set; }
    public required string Content { get; set; }
    public string? Summary { get; set; }
    public required string Author { get; set; }
    public required string Category { get; set; }

    // public required string Status = "Draft";
}