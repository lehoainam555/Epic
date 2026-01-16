using Microsoft.AspNetCore.Http;

namespace Application.Interfaces;

/// <summary>
/// Cloudinary image upload service interface
/// </summary>
public interface ICloudinaryService
{
    /// <summary>
    /// Upload an image to Cloudinary
    /// </summary>
    /// <param name="file">The image file to upload</param>
    /// <param name="folder">Optional subfolder in Cloudinary</param>
    /// <returns>Upload result with URL and public ID</returns>
    Task<CloudinaryUploadResult> UploadImageAsync(IFormFile file, string? folder = null);

    /// <summary>
    /// Upload an image from URL to Cloudinary
    /// </summary>
    Task<CloudinaryUploadResult> UploadImageFromUrlAsync(string imageUrl, string? folder = null);

    /// <summary>
    /// Delete an image from Cloudinary
    /// </summary>
    /// <param name="publicId">The public ID of the image to delete</param>
    Task<bool> DeleteImageAsync(string publicId);

    /// <summary>
    /// Get optimized image URL with transformations
    /// </summary>
    string GetOptimizedUrl(string publicId, int? width = null, int? height = null, string? format = null);
}

/// <summary>
/// Result of Cloudinary upload operation
/// </summary>
public class CloudinaryUploadResult
{
    public bool Success { get; set; }
    public string? Url { get; set; }
    public string? SecureUrl { get; set; }
    public string? PublicId { get; set; }
    public string? Format { get; set; }
    public long? Bytes { get; set; }
    public int? Width { get; set; }
    public int? Height { get; set; }
    public string? Error { get; set; }
}
