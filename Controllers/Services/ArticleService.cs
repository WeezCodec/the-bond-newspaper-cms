
using Microsoft.EntityFrameworkCore;
using NewspaperApi.Data;
using NewspaperApi.DTOs;
using NewspaperApi.Models;

namespace NewspaperApi.Services;

public class ArticleService : IArticleService
{
    private readonly AppDbContext _context;
    private readonly IFileStorageService _fileStorage;
    private readonly INotificationService _notificationService;

    public ArticleService(
        AppDbContext context,
        IFileStorageService fileStorage,
        INotificationService notificationService)
    {
        _context = context;
        _fileStorage = fileStorage;
        _notificationService = notificationService;
    }

    public async Task<ArticlePaginationDto> GetAllAsync(
        int pageNumber,
        int pageSize,
        string? search,
        string? category,
        string? status,
        string? userId,
        bool isAdmin)
    {
        pageNumber = Math.Max(pageNumber, 1);
        pageSize = Math.Clamp(pageSize, 1, 50);

        var query = _context.Articles.AsQueryable();

        if (userId == null)
            query = query.Where(a => a.Status == "Published");
        else if (!isAdmin)
            query = query.Where(a => a.UserId == userId);

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(a =>
                a.Title.Contains(search) ||
                a.Author.Contains(search) ||
                (a.Summary != null && a.Summary.Contains(search)) ||
                a.Content.Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(a =>
                a.Category.ToLower() == category.ToLower());
        }

        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(a =>
                a.Status.ToLower() == status.ToLower());
        }

        var totalCount = await query.CountAsync();

        var articles = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new ArticlePaginationDto
        {
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling(
                (double)totalCount / pageSize),
            Articles = articles
        };
    }

    public async Task<Article?> GetByIdAsync(int id)
    {
        return await _context.Articles
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    public async Task<Article> CreateAsync(
        CreateArticleDto request,
        string userId)
    {
        var article = new Article
        {
            Title = request.Title,
            Content = request.Content,
            Summary = request.Summary,
            Author = request.Author,
            Category = request.Category,
            Status = "Draft",
            UserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Articles.Add(article);

        await _context.SaveChangesAsync();

        return article;
    }

    public async Task<Article?> UpdateAsync(
        int id,
        UpdateArticleDto request)
    {
        var article = await _context.Articles
            .FirstOrDefaultAsync(a => a.Id == id);

        if (article == null)
            return null;

        article.Title = request.Title;
        article.Content = request.Content;
        article.Summary = request.Summary;
        article.Author = request.Author;
        article.Category = request.Category;
        article.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return article;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var article = await _context.Articles
            .FirstOrDefaultAsync(a => a.Id == id);

        if (article == null)
            return false;

        _context.Articles.Remove(article);

        await _context.SaveChangesAsync();

        return true;
    }

    private static bool CanAccessArticle(
        Article article,
        string? userId,
        bool isAdmin)
    {
        return article.Status == "Published" ||
               isAdmin ||
               (!string.IsNullOrEmpty(userId) &&
                article.UserId == userId);
    }

    public async Task<Article?> UploadCoverImageAsync(
        int id,
        IFormFile image,
        string userId,
        bool isAdmin)
    {
        var article = await _context.Articles
            .FirstOrDefaultAsync(a => a.Id == id);

        if (article == null ||
            (!isAdmin && article.UserId != userId))
            return null;

        var imagePath = await _fileStorage.SaveImageAsync(image);

        article.CoverImagePath = imagePath;

        article.CoverImageContentType =
            Path.GetExtension(image.FileName).ToLowerInvariant() == ".jpg" ||
            Path.GetExtension(image.FileName).ToLowerInvariant() == ".jpeg"
                ? "image/jpeg"
                : image.ContentType;

        article.CoverImageSizeBytes = image.Length;

        await _context.SaveChangesAsync();

        return article;
    }

    public async Task<Article?> GetArticleForCoverImageAsync(
        int id,
        string? userId,
        bool isAdmin)
    {
        var article = await _context.Articles.FindAsync(id);

        if (article == null ||
            !CanAccessArticle(article, userId, isAdmin))
            return null;

        return article;
    }

    public async Task<Article?> UploadDocumentAsync(
        int id,
        IFormFile document,
        string userId,
        bool isAdmin)
    {
        var article = await _context.Articles.FindAsync(id);

        if (article == null ||
            (!isAdmin && article.UserId != userId))
            return null;

        var documentPath =
            await _fileStorage.SaveDocumentAsync(document);

        article.DocumentContentType = document.ContentType;
        article.DocumentFileName =
            Path.GetFileName(document.FileName);
        article.DocumentPath = documentPath;
        article.DocumentSizeBytes = document.Length;

        await _context.SaveChangesAsync();

        return article;
    }

    public async Task<Article?> GetArticleDocumentAsync(
        int id,
        string? userId,
        bool isAdmin)
    {
        var article = await _context.Articles.FindAsync(id);

        if (article == null ||
            !CanAccessArticle(article, userId, isAdmin))
            return null;

        return article;
    }

    public async Task<Article?> UpdateStatusAsync(
        int id,
        string status)
    {
        var article = await _context.Articles.FindAsync(id);

        if (article == null)
            return null;

        var normalizedStatus = status.Trim();

        if (normalizedStatus != "Published" &&
            normalizedStatus != "Rejected")
        {
            throw new ArgumentException(
                "Only Published and Rejected status changes are supported here.",
                nameof(status));
        }

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        article.Status = normalizedStatus;
        article.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var notification = new Notification
        {
            UserId = article.UserId!,
            ArticleId = article.Id,
            Type = normalizedStatus == "Published"
                ? NotificationType.Published
                : NotificationType.Rejected,
            Message = normalizedStatus == "Published"
                ? "Your article has been published."
                : "Your article has been rejected."
        };

        await _notificationService.CreateAsync(notification);

        await transaction.CommitAsync();

        return article;
    }

    public async Task<List<string>> GetPublishedCategoriesAsync()
    {
        return await _context.Articles
            .Where(a =>
                a.Status == "Published" &&
                a.Category != null &&
                a.Category != "")
            .Select(a => a.Category.Trim().ToLower())
            .Distinct()
            .OrderBy(category => category)
            .ToListAsync();
    }

    public async Task<ArticleFeedbackDto> CreateFeedbackAsync(
        int articleId,
        string adminUserId,
        CreateArticleFeedbackDto request)
    {
        var article = await _context.Articles
            .FirstOrDefaultAsync(a => a.Id == articleId);

        if (article == null)
            throw new InvalidOperationException("Article not found.");

        if (string.IsNullOrWhiteSpace(article.UserId))
            throw new InvalidOperationException(
                "Article has no assigned owner.");

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var feedback = new ArticleFeedback
        {
            ArticleId = articleId,
            AdminUserId = adminUserId,
            Message = request.Message
        };

        _context.ArticleFeedbacks.Add(feedback);

        // Save first so the feedback receives its database ID.
        await _context.SaveChangesAsync();

        var notification = new Notification
        {
            UserId = article.UserId,
            ArticleId = article.Id,
            FeedbackId = feedback.Id,
            Type = NotificationType.Feedback,
            Message = feedback.Message
        };

        await _notificationService.CreateAsync(notification);

        await transaction.CommitAsync();

        return new ArticleFeedbackDto
        {
            Id = feedback.Id,
            ArticleId = feedback.ArticleId,
            Message = feedback.Message,
            CreatedAt = feedback.CreatedAt
        };
    }

    public async Task<List<ArticleFeedbackDto>> GetFeedbackAsync(
        int articleId)
    {
        return await _context.ArticleFeedbacks
            .Where(feedback => feedback.ArticleId == articleId)
            .OrderByDescending(feedback => feedback.CreatedAt)
            .Select(feedback => new ArticleFeedbackDto
            {
                Id = feedback.Id,
                ArticleId = feedback.ArticleId,
                Message = feedback.Message,
                CreatedAt = feedback.CreatedAt
            })
            .ToListAsync();
    }
}
