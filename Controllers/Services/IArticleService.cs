using NewspaperApi.DTOs;
using NewspaperApi.Models;
using Microsoft.AspNetCore.Http;

namespace NewspaperApi.Service;

public interface IArticleService
{
    // Task<List<Article>> GetAllAsync();
    Task<ArticlePaginationDto> GetAllAsync(
      int pageNumber,
      int pageSize,
      string? search,
      string? category,
      string? status,
      string? userId,
      bool isAdmin
  );
    Task<Article?> GetByIdAsync(int id);
    Task<Article> CreateAsync(CreateArticleDto request, string userId);
    Task<Article?> UpdateAsync(int id, UpdateArticleDto request);
    Task<bool> DeleteAsync(int id);
    Task<Article?> UploadCoverImageAsync(int id, IFormFile image);

    Task<Article?> GetArticleForCoverImageAsync(int id);

    Task<Article?> UploadDocumentAsync(int id, IFormFile document);
    Task<Article?> GetArticleDocumentAsync(int id);

    Task<Article?> UpdateStatusAsync(int id , string status);
}