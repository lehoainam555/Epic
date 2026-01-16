using Application.Interfaces;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Services;

/// <summary>
/// Cloudinary image upload service implementation
/// </summary>
public class CloudinaryService : ICloudinaryService
{
    private readonly Cloudinary _cloudinary;
    private readonly string _defaultFolder;
    private readonly ILogger<CloudinaryService> _logger;

    public CloudinaryService(IConfiguration configuration, ILogger<CloudinaryService> logger)
    {
        _logger = logger;
        
        var cloudName = configuration["Cloudinary:CloudName"];
        var apiKey = configuration["Cloudinary:ApiKey"];
        var apiSecret = configuration["Cloudinary:ApiSecret"];
        _defaultFolder = configuration["Cloudinary:Folder"] ?? "epic-game-store";

        if (string.IsNullOrEmpty(cloudName) || string.IsNullOrEmpty(apiKey) || string.IsNullOrEmpty(apiSecret))
        {
            _logger.LogWarning("Cloudinary configuration is incomplete. Image uploads will fail.");
            _cloudinary = new Cloudinary();
            return;
        }

        var account = new Account(cloudName, apiKey, apiSecret);
        _cloudinary = new Cloudinary(account);
        _cloudinary.Api.Secure = true;
    }

    public async Task<CloudinaryUploadResult> UploadImageAsync(IFormFile file, string? folder = null)
    {
        if (file == null || file.Length == 0)
        {
            return new CloudinaryUploadResult
            {
                Success = false,
                Error = "No file provided"
            };
        }

        // Validate file type
        var allowedTypes = new[] { "image/jpeg", "image/png", "image/gif", "image/webp" };
        if (!allowedTypes.Contains(file.ContentType.ToLower()))
        {
            return new CloudinaryUploadResult
            {
                Success = false,
                Error = "Invalid file type. Allowed: JPEG, PNG, GIF, WebP"
            };
        }

        // Validate file size (max 10MB)
        if (file.Length > 10 * 1024 * 1024)
        {
            return new CloudinaryUploadResult
            {
                Success = false,
                Error = "File size exceeds 10MB limit"
            };
        }

        try
        {
            await using var stream = file.OpenReadStream();
            
            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(file.FileName, stream),
                Folder = $"{_defaultFolder}/{folder ?? "images"}",
                Transformation = new Transformation()
                    .Quality("auto")
                    .FetchFormat("auto"),
                UseFilename = true,
                UniqueFilename = true,
                Overwrite = false
            };

            var result = await _cloudinary.UploadAsync(uploadParams);

            if (result.Error != null)
            {
                _logger.LogError("Cloudinary upload error: {Error}", result.Error.Message);
                return new CloudinaryUploadResult
                {
                    Success = false,
                    Error = result.Error.Message
                };
            }

            return new CloudinaryUploadResult
            {
                Success = true,
                Url = result.Url?.ToString(),
                SecureUrl = result.SecureUrl?.ToString(),
                PublicId = result.PublicId,
                Format = result.Format,
                Bytes = result.Bytes,
                Width = result.Width,
                Height = result.Height
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading image to Cloudinary");
            return new CloudinaryUploadResult
            {
                Success = false,
                Error = "Upload failed: " + ex.Message
            };
        }
    }

    public async Task<CloudinaryUploadResult> UploadImageFromUrlAsync(string imageUrl, string? folder = null)
    {
        if (string.IsNullOrEmpty(imageUrl))
        {
            return new CloudinaryUploadResult
            {
                Success = false,
                Error = "No URL provided"
            };
        }

        try
        {
            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(imageUrl),
                Folder = $"{_defaultFolder}/{folder ?? "images"}",
                Transformation = new Transformation()
                    .Quality("auto")
                    .FetchFormat("auto"),
                UniqueFilename = true
            };

            var result = await _cloudinary.UploadAsync(uploadParams);

            if (result.Error != null)
            {
                return new CloudinaryUploadResult
                {
                    Success = false,
                    Error = result.Error.Message
                };
            }

            return new CloudinaryUploadResult
            {
                Success = true,
                Url = result.Url?.ToString(),
                SecureUrl = result.SecureUrl?.ToString(),
                PublicId = result.PublicId,
                Format = result.Format,
                Bytes = result.Bytes,
                Width = result.Width,
                Height = result.Height
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading image from URL to Cloudinary");
            return new CloudinaryUploadResult
            {
                Success = false,
                Error = "Upload failed: " + ex.Message
            };
        }
    }

    public async Task<bool> DeleteImageAsync(string publicId)
    {
        if (string.IsNullOrEmpty(publicId))
            return false;

        try
        {
            var deleteParams = new DeletionParams(publicId);
            var result = await _cloudinary.DestroyAsync(deleteParams);
            return result.Result == "ok";
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting image from Cloudinary: {PublicId}", publicId);
            return false;
        }
    }

    public string GetOptimizedUrl(string publicId, int? width = null, int? height = null, string? format = null)
    {
        var transformation = new Transformation()
            .Quality("auto")
            .FetchFormat(format ?? "auto");

        if (width.HasValue)
            transformation = transformation.Width(width.Value);
        
        if (height.HasValue)
            transformation = transformation.Height(height.Value);

        if (width.HasValue || height.HasValue)
            transformation = transformation.Crop("fill");

        return _cloudinary.Api.UrlImgUp
            .Transform(transformation)
            .BuildUrl(publicId);
    }
}
