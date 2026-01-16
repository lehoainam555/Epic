using Application.Common;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EpicGameWebAppStore.Controllers;

[Authorize(Roles = "Admin")]
[Route("[controller]")]
[ApiController]
public class CacheController : _BaseController
{
    private readonly ICacheService _cacheService;

    public CacheController(
        ICacheService cacheService,
        IAuthorizationServices authorizationServices) : base(authorizationServices)
    {
        _cacheService = cacheService;
    }

    /// <summary>
    /// Clear all game-related caches
    /// </summary>
    [HttpPost("ClearGames")]
    public async Task<ActionResult<ApiResponse<object>>> ClearGameCaches()
    {
        await _cacheService.RemoveByPatternAsync("games:");
        return Ok(ApiResponse<object>.Ok("Game caches cleared successfully"));
    }

    /// <summary>
    /// Clear all user-related caches
    /// </summary>
    [HttpPost("ClearUsers")]
    public async Task<ActionResult<ApiResponse<object>>> ClearUserCaches()
    {
        await _cacheService.RemoveByPatternAsync("user:");
        return Ok(ApiResponse<object>.Ok("User caches cleared successfully"));
    }

    /// <summary>
    /// Clear all caches
    /// </summary>
    [HttpPost("ClearAll")]
    public async Task<ActionResult<ApiResponse<object>>> ClearAllCaches()
    {
        await _cacheService.RemoveByPatternAsync("*");
        return Ok(ApiResponse<object>.Ok("All caches cleared successfully"));
    }

    /// <summary>
    /// Clear specific cache key
    /// </summary>
    [HttpDelete("Clear")]
    public async Task<ActionResult<ApiResponse<object>>> ClearCache([FromQuery] string key)
    {
        if (string.IsNullOrEmpty(key))
            return BadRequest(ApiResponse<object>.Fail("Cache key is required"));

        await _cacheService.RemoveAsync(key);
        return Ok(ApiResponse<object>.Ok($"Cache key '{key}' cleared successfully"));
    }

    /// <summary>
    /// Check if cache key exists
    /// </summary>
    [HttpGet("Exists")]
    public async Task<ActionResult<ApiResponse<bool>>> CacheExists([FromQuery] string key)
    {
        if (string.IsNullOrEmpty(key))
            return BadRequest(ApiResponse<bool>.Fail("Cache key is required"));

        var exists = await _cacheService.ExistsAsync(key);
        return Ok(ApiResponse<bool>.Ok(exists, exists ? "Cache key exists" : "Cache key not found"));
    }
}
