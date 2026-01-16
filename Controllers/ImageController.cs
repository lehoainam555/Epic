using Application.Common;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EpicGameWebAppStore.Controllers;

[Authorize(Roles = "Admin, Moderator")]
[Route("[controller]")]
[ApiController]
public class ImageController : _BaseController
{
    private readonly ICloudinaryService _cloudinaryService;
    private readonly IImageGameService _imageGameService;
    private readonly IGameService _gameService;

    public ImageController(
        ICloudinaryService cloudinaryService,
        IImageGameService imageGameService,
        IGameService gameService,
        IAuthorizationServices authorizationServices) : base(authorizationServices)
    {
        _cloudinaryService = cloudinaryService;
        _imageGameService = imageGameService;
        _gameService = gameService;
    }

    /// <summary>
    /// Upload image to Cloudinary
    /// </summary>
    [HttpPost("Upload")]
    public async Task<ActionResult<ApiResponse<CloudinaryUploadResult>>> Upload(
        IFormFile file, 
        [FromQuery] string? folder = null)
    {
        if (file == null || file.Length == 0)
            return BadRequest(ApiResponse<CloudinaryUploadResult>.Fail("No file provided"));

        var result = await _cloudinaryService.UploadImageAsync(file, folder);

        if (!result.Success)
            return BadRequest(ApiResponse<CloudinaryUploadResult>.Fail(result.Error ?? "Upload failed"));

        return Ok(ApiResponse<CloudinaryUploadResult>.Ok(result, "Image uploaded successfully"));
    }

    /// <summary>
    /// Upload game image to Cloudinary and save to database
    /// </summary>
    [HttpPost("UploadGameImage/{gameId}")]
    public async Task<ActionResult<ApiResponse<object>>> UploadGameImage(
        int gameId,
        IFormFile file,
        [FromQuery] string imageType = "Thumbnail")
    {
        // Validate game exists
        var game = await _gameService.GetGameById(gameId);
        if (game == null)
            return NotFound(ApiResponse<object>.NotFound("Game not found"));

        // Validate image type
        var validTypes = new[] { "Banner", "Thumbnail", "Screenshot", "Background" };
        if (!validTypes.Contains(imageType))
            return BadRequest(ApiResponse<object>.Fail($"Invalid image type. Valid types: {string.Join(", ", validTypes)}"));

        // Upload to Cloudinary
        var uploadResult = await _cloudinaryService.UploadImageAsync(file, $"games/{gameId}");
        if (!uploadResult.Success)
            return BadRequest(ApiResponse<object>.Fail(uploadResult.Error ?? "Upload failed"));

        // Save to database using existing ImageGameService
        var (imageGame, flag, message) = await _imageGameService.UploadImageGame(file, gameId, imageType);

        if (!flag)
        {
            // Rollback Cloudinary upload if database save fails
            if (!string.IsNullOrEmpty(uploadResult.PublicId))
                await _cloudinaryService.DeleteImageAsync(uploadResult.PublicId);
            
            return BadRequest(ApiResponse<object>.Fail(message));
        }

        return Ok(ApiResponse<object>.Ok(new
        {
            imageGame,
            cloudinary = new
            {
                uploadResult.SecureUrl,
                uploadResult.PublicId,
                uploadResult.Width,
                uploadResult.Height
            }
        }, "Game image uploaded successfully"));
    }

    /// <summary>
    /// Delete image from Cloudinary
    /// </summary>
    [HttpDelete("Delete")]
    public async Task<ActionResult<ApiResponse<object>>> Delete([FromQuery] string publicId)
    {
        if (string.IsNullOrEmpty(publicId))
            return BadRequest(ApiResponse<object>.Fail("Public ID is required"));

        var success = await _cloudinaryService.DeleteImageAsync(publicId);

        if (!success)
            return BadRequest(ApiResponse<object>.Fail("Failed to delete image"));

        return Ok(ApiResponse<object>.Ok("Image deleted successfully"));
    }

    /// <summary>
    /// Get optimized image URL
    /// </summary>
    [AllowAnonymous]
    [HttpGet("Optimize")]
    public ActionResult<ApiResponse<string>> GetOptimizedUrl(
        [FromQuery] string publicId,
        [FromQuery] int? width = null,
        [FromQuery] int? height = null,
        [FromQuery] string? format = null)
    {
        if (string.IsNullOrEmpty(publicId))
            return BadRequest(ApiResponse<string>.Fail("Public ID is required"));

        var url = _cloudinaryService.GetOptimizedUrl(publicId, width, height, format);
        return Ok(ApiResponse<string>.Ok(url, "Optimized URL generated"));
    }
}
