using Microsoft.AspNetCore.Mvc;
using NewspaperApi.DTOs;
using NewspaperApi.Service;
using NewspaperApi.Services;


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

    public async Task<IActionResult> GetArticles(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 6,
        [FromQuery] string? search = null,
        [FromQuery] string? category = null,
        [FromQuery] string? status = null
    )
    {
        if (pageNumber < 1)
        {
            return BadRequest("Page number must be greater than 0.");
        }

        if (pageSize < 1 || pageSize > 100)
        {
            return BadRequest("Page size must be between 1 and 100.");
        }

        var articles = await _articleService.GetAllAsync(pageNumber, pageSize, search, category, status);
        return Ok(articles);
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

        return Ok(article);
    }

    // Post(create) Article operation end-point.
    [HttpPost]
    public async Task<IActionResult> CreateArticle([FromBody] CreateArticleDto request)
    {
        var article = await _articleService.CreateAsync(request);

        return CreatedAtAction(
         nameof(GetArticleById),
         new { id = article.Id },
         article
        );
    }

    // Put(update) operation end-point
    [HttpPut("{id}")]

    public async Task<IActionResult> UpdateArticle(int id, [FromBody] UpdateArticleDto request)
    {
        var article = await _articleService.UpdateAsync(id, request);

        if (article == null)
        {
            return NotFound();
        }

        return Ok(article);
    }

    // Delete(delete) operation end-point
    [HttpDelete("{id}")]

    public async Task<IActionResult> DeleteArticle(int id)
    {
        var deleteArticle = await _articleService.DeleteAsync(id);

        if (!deleteArticle)
        {
            return NotFound();
        }
        return NoContent();
    }

    // Post(create) operation end-point for cover images.
    [HttpPost("{id}/cover-image")]
    public async Task<IActionResult> UploadCoverImage(int id, IFormFile image)
    {
        var uploadImage = await _articleService.UploadCoverImageAsync(id, image);

        if (uploadImage == null)
        {
            return NotFound();
        }

        return Ok(uploadImage);
    }

    //  Get(retrieve) operation end-point for cover images.

    [HttpGet("{id}/cover-image")]
    public async Task<IActionResult> GetCoverImage(int id)
    {
        var article = await _articleService.GetArticleForCoverImageAsync(id);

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

    [HttpPost("{id}/document")]
    public async Task<IActionResult> UploadDocument(int id, IFormFile document)
    {
        try
        {

            if (document == null || document.Length == 0)
            {
                return BadRequest("Document is missing or empty.");
            }

            var uploadDocument = await _articleService.UploadDocumentAsync(id, document);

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
        var article = await _articleService.GetArticleDocumentAsync(id);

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
}
