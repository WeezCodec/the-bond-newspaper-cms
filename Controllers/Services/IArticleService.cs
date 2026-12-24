using NewspaperApi.DTOs;
using NewspaperApi.Models;
using Microsoft.AspNetCore.Http;

namespace NewspaperApi.Services;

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
  Task<Article?> UploadCoverImageAsync(int id, IFormFile image, string userId, bool isAdmin);

  Task<Article?> GetArticleForCoverImageAsync(int id, string? userId, bool isAdmin);

  Task<Article?> UploadDocumentAsync(int id, IFormFile document, string userId, bool isAdmin);

  Task<Article?> GetArticleDocumentAsync(int id, string? userId, bool isAdmin);

  Task<Article?> UpdateStatusAsync(int id, string status);
  Task<List<string>> GetPublishedCategoriesAsync();
  Task<ArticleFeedbackDto> CreateFeedbackAsync(
    int articleId, string adminUserId, CreateArticleFeedbackDto request
  );
  Task<List<ArticleFeedbackDto>> GetFeedbackAsync(int articleId);
  Task<List<FeedbackMessageDto>> GetConversationAsync(
    int feedbackId,
    string userId,
    bool isAdmin
);

  Task<FeedbackMessageDto?> SendFeedbackMessageAsync(
      int feedbackId,
      string senderId,
      bool isAdmin,
      CreateArticleFeedbackDto request
  );

  Task<bool> CloseFeedbackAsync(int feedbackId);
}