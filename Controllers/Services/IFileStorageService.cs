using Microsoft.AspNetCore.Http;

namespace NewspaperApi.Services;

public interface IFileStorageService
{
    Task<string> SaveImageAsync(IFormFile image);
    Task<FileStream> GetImageAsync(string imagePath);

    Task<string> SaveDocumentAsync(IFormFile document);
    Task<FileStream> GetDocumentAsync(string documentPath);
}
