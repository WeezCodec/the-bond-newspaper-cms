using NewspaperApi.Models;

namespace NewspaperApi.DTOs;

public class ArticlePaginationDto
{
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public List<Article> Articles { get; set; } = [];
}