using Microsoft.AspNetCore.Mvc;
using NewspaperApi.DTOs;
// using NewspaperApi.Service;
using NewspaperApi.Services;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using NewspaperApi.Models;

namespace NewspaperApi.Controllers;

[ApiController]
[Route("api/[controller]")]

public class ArticlesController : ControllerBase
{
    private readonly IArticleService _articleService;

    private readonly IFileStorageService _fileStorage;


    public ArticlesController(IArticleService articleService, IFileStorageService fileStorage)
    {
        _articleService = articleService;
        _fileStorage = fileStorage;
    }




    // GetAll(read) operation end-point 
    [HttpGet]

    // public async Task<IActionResult> GetArticles(
    //     [FromQuery] int pageNumber = 1,
    //     [FromQuery] int pageSize = 6,
    //     [FromQuery] string? search = null,
    //     [FromQuery] string? category = null,
    //     [FromQuery] string? status = null
    // )
    // {
    //     if (pageNumber < 1)
    //     {
    //         return BadRequest("Page number must be greater than 0.");
    //     }

    //     if (pageSize < 1 || pageSize > 100)
    //     {
    //         return BadRequest("Page size must be between 1 and 100.");
    //     }

    //     var articles = await _articleService.GetAllAsync(pageNumber, pageSize, search, category, status);
    //     return Ok(articles);
    // }

    public async Task<IActionResult> GetArticles(
        int pageNumber = 1,
        int pageSize = 6,
        string? search = null,
        string? category = null,
        string? status = null
    )
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        var result = await _articleService.GetAllAsync(
            pageNumber,
            pageSize,
            search,
            category,
            status,
            userId,
            isAdmin
        );

        return Ok(result);
    }

    // GetbyId(read) operation end-point    
    [HttpGet("{id}")]

    public async Task<IActionResult> GetArticleById(int id)
    {
        var article = await _articleService.GetByIdAsync(id);

        if (article == null)
        {
            return NotFound();
        }

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        if (article.Status != "Published")
        {
            if (userId == null)
                return NotFound();

            if (!isAdmin && article.UserId != userId)
                return NotFound();
        }

        return Ok(article);
    }




    // Post(create) Article operation end-point.
    [HttpPost]
    public async Task<IActionResult> CreateArticle([FromBody] CreateArticleDto request)
    {

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null)
            return Unauthorized();



        var article = await _articleService.CreateAsync(request, userId);

        return CreatedAtAction(
         nameof(GetArticleById),
         new { id = article.Id },
         article
        );
    }

    // Put(update) operation end-point
    [HttpPut("{id}")]
    [Authorize]

    public async Task<IActionResult> UpdateArticle(int id, [FromBody] UpdateArticleDto request)
    {
        var article = await _articleService.GetByIdAsync(id);

        if (article == null)
            return NotFound();

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        if (userId == null)
            return Unauthorized();

        if (!isAdmin && article.UserId != userId)
            return NotFound();


        var updateArticle = await _articleService.UpdateAsync(id, request);

        if (updateArticle == null)
        {
            return NotFound();
        }

        return Ok(updateArticle);
    }

    // Delete(delete) operation end-point
    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteArticle(int id)
    {

        var article = await _articleService.GetByIdAsync(id);

        if (article == null)
            return NotFound();

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var isAdmin = User.IsInRole("Admin");

        if (userId == null)
            return Unauthorized();

        if (!isAdmin && article.UserId != userId)
            return NotFound();

        var deleteArticle = await _articleService.DeleteAsync(id);

        if (!deleteArticle)
        {
            return NotFound();
        }
        return NoContent();
    }


    private string? GetCurrentUserId()
    {
        return User.FindFirst(
            System.Security.Claims.ClaimTypes.NameIdentifier
        )?.Value;
    }

    private bool IsAdmin()
    {
        return User.IsInRole("Admin");
    }


    // Post(create) operation end-point for cover images.



    [Authorize]
    [HttpPost("{id}/cover-image")]
    public async Task<IActionResult> UploadCoverImage(int id, IFormFile image)
    {
        try
        {
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var uploadImage = await _articleService.UploadCoverImageAsync(
                id,
                image,
                userId,
                IsAdmin()
            );

            if (uploadImage == null)
                return NotFound();

            return Ok(uploadImage);
        }
        catch (ArgumentException error)
        {
            return BadRequest(error.Message);
        }
    }


    //  Get(retrieve) operation end-point for cover images.

    [HttpGet("{id}/cover-image")]
    public async Task<IActionResult> GetCoverImage(int id)
    {
        var article = await _articleService.GetArticleForCoverImageAsync(id, GetCurrentUserId(), IsAdmin());

        if (article == null)
        {
            return NotFound();
        }

        if (string.IsNullOrWhiteSpace(article.CoverImagePath) || string.IsNullOrWhiteSpace(article.CoverImageContentType))
        {
            return NotFound();
        }
        else
        {
            var coverImage = await _fileStorage.GetImageAsync(article.CoverImagePath);
            return File(coverImage, article.CoverImageContentType);
        }
    }

    //  Post(create) operation end-point for article documents.

    [Authorize]
    [HttpPost("{id}/document")]
    public async Task<IActionResult> UploadDocument(int id, IFormFile document)
    {
        try
        {

            if (document == null || document.Length == 0)
            {
                return BadRequest("Document is missing or empty.");
            }
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var uploadDocument = await _articleService.UploadDocumentAsync(id, document, userId, IsAdmin());

            if (uploadDocument == null)
            {
                return NotFound();
            }

            return Ok(uploadDocument);
        }
        catch (ArgumentException error)
        {
            return BadRequest(error.Message);
        }

    }

    [HttpGet("{id}/document")]

    public async Task<IActionResult> GetArticleDocument(int id)
    {
        var article = await _articleService.GetArticleDocumentAsync(id, GetCurrentUserId(), IsAdmin());

        if (article == null)
        {
            return NotFound("Article not found.");
        }
        if (string.IsNullOrWhiteSpace(article.DocumentPath) || string.IsNullOrWhiteSpace(article.DocumentContentType))
        {
            return NotFound("This article has no attached document.");
        }
        else
        {
            var document = await _fileStorage.GetDocumentAsync(article.DocumentPath);
            return File(document, article.DocumentContentType, article.DocumentFileName);
        }
    }


    [HttpPut("{id}/publish")]
    [Authorize(Roles = "Admin")]

    public async Task<IActionResult> PublishArticle(int id)
    {
        var article = await _articleService.UpdateStatusAsync(id, "Published");

        if (article == null)
            return NotFound();

        return Ok(article);
    }


    [HttpPut("{id}/reject")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RejectArticle(int id)
    {
        var article = await _articleService.UpdateStatusAsync(id, "Rejected");

        if (article == null)
            return NotFound();

        return Ok(article);
    }

    [HttpGet("categories")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _articleService.GetPublishedCategoriesAsync();

        return Ok(categories);
    }



    [HttpPost("{id}/feedback")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateFeedback(
    int id,
    CreateArticleFeedbackDto request)
    {
        var article = await _articleService.GetByIdAsync(id);

        if (article == null)
            return NotFound("Article not found.");

        var adminUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (adminUserId == null)
            return Unauthorized();

        var feedback = await _articleService.CreateFeedbackAsync(
            id,
            adminUserId,
            request
        );

        return CreatedAtAction(
            nameof(GetFeedback),
            new { id },
            feedback
        );
    }

    [HttpGet("{id}/feedback")]
    [Authorize]
    public async Task<IActionResult> GetFeedback(int id)
    {
        var article = await _articleService.GetByIdAsync(id);

        if (article == null)
            return NotFound("Article not found.");

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        if (!isAdmin && article.UserId != userId)
            return Forbid();

        var feedback = await _articleService.GetFeedbackAsync(id);

        return Ok(feedback);
    }

    [HttpGet("feedback/{feedbackId}/messages")]
    [Authorize]
    public async Task<IActionResult> GetFeedbackConversation(int feedbackId)
    {
        var userId = GetCurrentUserId();
        var isAdmin = IsAdmin();

        try
        {
            var messages = await _articleService.GetConversationAsync(
                feedbackId,
                userId!,
                isAdmin
            );

            return Ok(messages);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException)
        {
            return NotFound();
        }
    }

    [HttpPost("feedback/{feedbackId}/messages")]
    [Authorize]
    public async Task<IActionResult> SendFeedbackMessage(
    int feedbackId,
    [FromBody] CreateArticleFeedbackDto request)
    {
        var userId = GetCurrentUserId();
        var isAdmin = IsAdmin();

        try
        {
            var message = await _articleService.SendFeedbackMessageAsync(
                feedbackId,
                userId!,
                isAdmin,
                request
            );

            if (message == null)
                return NotFound();

            return Ok(message);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPut("feedback/{feedbackId}/close")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CloseFeedback(int feedbackId)
    {
        var closed = await _articleService.CloseFeedbackAsync(feedbackId);

        if (!closed)
            return NotFound();

        return NoContent();
    }
}
