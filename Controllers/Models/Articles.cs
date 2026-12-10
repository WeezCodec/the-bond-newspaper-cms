
using NewspaperApi.Identity;

namespace NewspaperApi.Models;

public class Article
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public required string Content { get; set; }
    public string? Summary { get; set; }
    public required string Author { get; set; }
    public required string Category { get; set; }
    public required string Status { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Article ownership
    public string? UserId {get; set;}
    public ApplicationUser? User {get; set;}

    // Cover image metadata
    public string? CoverImagePath { get; set; }
    public string? CoverImageContentType { get; set; }
    public long? CoverImageSizeBytes { get; set; }

    // Article document metadata
    public string? DocumentPath { get; set; }
    public string? DocumentFileName { get; set; }
    public string? DocumentContentType { get; set; }
    public long? DocumentSizeBytes { get; set; }
    public ICollection<ArticleFeedback> Feedbacks {get; set;} = new List<ArticleFeedback>();
}