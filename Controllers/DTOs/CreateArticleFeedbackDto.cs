using System.ComponentModel.DataAnnotations;

namespace NewspaperApi.DTOs;

public class CreateArticleFeedbackDto
{
    [Required]
    [MinLength(1)]
    [MaxLength(2000)]
    public required string Message { get; set; }

    
}