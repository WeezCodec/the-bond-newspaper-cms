

namespace NewspaperApi.Services;

public class FileStorageService : IFileStorageService
{
    private const long MaxfileSize = 5 * 1024 * 1024;

    private readonly IWebHostEnvironment _environment;

    public FileStorageService(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    private string ResolveUploadPath(string relativePath, string expectedFolder)
    {
        if (string.IsNullOrWhiteSpace(relativePath))
            throw new ArgumentException("File path is required.");

        var normalizedPath = relativePath
            .Replace('/', Path.DirectorySeparatorChar)
            .Replace('\\', Path.DirectorySeparatorChar);

        if (Path.IsPathRooted(normalizedPath))
            throw new UnauthorizedAccessException("Invalid file path.");

        var uploadDirectory = Path.GetFullPath(
            Path.Combine(
                _environment.ContentRootPath,
                "App_Data",
                "uploads",
                expectedFolder
            )
        );

        var fullPath = Path.GetFullPath(
            Path.Combine(_environment.ContentRootPath, normalizedPath)
        );

        var relativeToUploadDirectory = Path.GetRelativePath(
            uploadDirectory,
            fullPath
        );

        if (
            relativeToUploadDirectory == ".." ||
            relativeToUploadDirectory.StartsWith(
                ".." + Path.DirectorySeparatorChar
            ) ||
            Path.IsPathRooted(relativeToUploadDirectory)
        )
        {
            throw new UnauthorizedAccessException("Access to this file path is not allowed.");
        }

        return fullPath;
    }

    public async Task<string> SaveImageAsync(IFormFile image)
    {
        if (image == null || image.Length == 0)
        {
            throw new ArgumentException("No image was provided.");
        }

        if (image.Length > MaxfileSize)
        {
            throw new ArgumentException("Image size must not exceed 5MB");
        }

        var extension = Path.GetExtension(image.FileName).ToLowerInvariant();

        var allowedTypes = new Dictionary<string, string>
        {
            [".jpg"] = "image/jpeg",
            [".jpeg"] = "image/jpeg",
            [".png"] = "image/png",
            [".webp"] = "image/webp",
            [".jfif"] = "image/jpeg"
        };

        if (!allowedTypes.TryGetValue(extension, out var expectedType))
            throw new ArgumentException("Only JPG and PNG images are allowed.");

        if (image.ContentType != expectedType)
            throw new ArgumentException("Image content type does not match its extension");

        byte[] signature = new byte[12];

        await using (var input = image.OpenReadStream())
        {
            var bytesRead = await input.ReadAsync(signature.AsMemory(0, 8));

            bool isJpeg =
                bytesRead >= 3 &&
                signature[0] == 0xFF &&
                signature[1] == 0xD8 &&
                signature[2] == 0xFF;

            bool isPng =
                bytesRead == 8 &&
                signature.SequenceEqual(new byte[]
                {
                    0x89, 0x50, 0x4E, 0x47,
                    0x0D, 0x0A, 0x1A, 0x0A
                });

            bool isWebp =
                bytesRead >= 12 &&
                signature[0] == 0x52 && // R
                signature[1] == 0x49 && // I
                signature[2] == 0x46 && // F
                signature[3] == 0x46 && // F
                signature[8] == 0x57 && // W
                signature[9] == 0x45 && // E
                signature[10] == 0x42 && // B
                signature[11] == 0x50;  // P    

            if (!isJpeg && !isPng && !isWebp)
                throw new ArgumentException("The uploaded file is not a valid JPG, PNG or WEBP image.");
        }

        var filename = $"{Guid.NewGuid()}{extension}";

        var storageDirectory = Path.Combine(
            _environment.ContentRootPath,
            "App_Data",
            "uploads",
            "images"
        );

        Directory.CreateDirectory(storageDirectory);

        var filepath = Path.Combine(storageDirectory, filename);

        await using (var output = new FileStream(
            filepath,
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None
        ))
        {
            await image.CopyToAsync(output);
        }

        return Path.Combine(
            "App_Data",
            "uploads",
            "images",
            filename
        ).Replace("\\", "/");
    }



    public Task<FileStream> GetImageAsync(string imagePath)
    {
        var fullPath = ResolveUploadPath(imagePath, "images");

        if (!File.Exists(fullPath))
            throw new FileNotFoundException("Image not found.");

        return Task.FromResult(File.OpenRead(fullPath));
    }




    public async Task<string> SaveDocumentAsync(IFormFile document)
    {
        const long MaxfileSize = 10 * 1024 * 1024;

        if (document == null || document.Length == 0)
        {
            throw new ArgumentException("No document was provided.");
        }

        if (document.Length > MaxfileSize)
        {
            throw new ArgumentException("Document size must not exceed 10MB.");
        }

        var extension = Path.GetExtension(document.FileName).ToLowerInvariant();

        var allowedTypes = new Dictionary<string, string>
        {
            [".pdf"] = "application/pdf",
            [".doc"] = "application/msword",
            [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        };

        if (!allowedTypes.TryGetValue(extension, out var expectedType))
        {
            throw new ArgumentException("Only pdf, doc and DOCX formats are allowed.");
        }

        if (document.ContentType != expectedType)
        {
            throw new ArgumentException("File content type does not match its extension.");
        }

        var filename = $"{Guid.NewGuid()}{extension}";

        var storageDirectory = Path.Combine(
            _environment.ContentRootPath,
            "App_Data",
            "uploads",
            "documents"
        );

        var documentPath = Path.Combine(storageDirectory, filename);

        Directory.CreateDirectory(storageDirectory);

        await using (var output = new FileStream(
            documentPath,
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None
        ))
        {
            await document.CopyToAsync(output);
        }

        return Path.Combine(
            "App_Data",
            "uploads",
            "documents",
            filename
        ).Replace("\\", "/");
    }

    public Task<FileStream> GetDocumentAsync(string documentPath)
    {
        var fullPath = ResolveUploadPath(documentPath, "documents");

        if (!File.Exists(fullPath))
            throw new FileNotFoundException("Document not found.");

        return Task.FromResult(File.OpenRead(fullPath));
    }
}