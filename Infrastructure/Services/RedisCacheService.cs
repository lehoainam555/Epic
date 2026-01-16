using System.Text.Json;
using Application.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace Infrastructure.Services;

/// <summary>
/// Redis cache service implementation
/// </summary>
public class RedisCacheService : ICacheService
{
    private readonly IDatabase _database;
    private readonly IConnectionMultiplexer _redis;
    private readonly string _instanceName;
    private readonly TimeSpan _defaultExpiration;
    private readonly ILogger<RedisCacheService> _logger;
    private readonly JsonSerializerOptions _jsonOptions;

    public RedisCacheService(
        IConnectionMultiplexer redis,
        IConfiguration configuration,
        ILogger<RedisCacheService> logger)
    {
        _redis = redis;
        _database = redis.GetDatabase();
        _logger = logger;
        _instanceName = configuration["Redis:InstanceName"] ?? "epic-";
        
        var expirationMinutes = int.TryParse(configuration["Redis:DefaultExpirationMinutes"], out var mins) 
            ? mins : 30;
        _defaultExpiration = TimeSpan.FromMinutes(expirationMinutes);
        
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = false
        };
    }

    private string GetKey(string key) => $"{_instanceName}{key}";

    public async Task<T?> GetAsync<T>(string key)
    {
        try
        {
            var value = await _database.StringGetAsync(GetKey(key));
            if (value.IsNullOrEmpty)
                return default;

            return JsonSerializer.Deserialize<T>(value!, _jsonOptions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting cache key: {Key}", key);
            return default;
        }
    }

    public async Task SetAsync<T>(string key, T value, TimeSpan? expiration = null)
    {
        try
        {
            var serialized = JsonSerializer.Serialize(value, _jsonOptions);
            await _database.StringSetAsync(
                GetKey(key), 
                serialized, 
                expiration ?? _defaultExpiration);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error setting cache key: {Key}", key);
        }
    }

    public async Task RemoveAsync(string key)
    {
        try
        {
            await _database.KeyDeleteAsync(GetKey(key));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing cache key: {Key}", key);
        }
    }

    public async Task RemoveByPatternAsync(string pattern)
    {
        try
        {
            var server = _redis.GetServer(_redis.GetEndPoints().First());
            var keys = server.Keys(pattern: $"{_instanceName}{pattern}*");
            
            foreach (var key in keys)
            {
                await _database.KeyDeleteAsync(key);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing cache keys by pattern: {Pattern}", pattern);
        }
    }

    public async Task<bool> ExistsAsync(string key)
    {
        try
        {
            return await _database.KeyExistsAsync(GetKey(key));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking cache key existence: {Key}", key);
            return false;
        }
    }

    public async Task<T?> GetOrSetAsync<T>(string key, Func<Task<T>> factory, TimeSpan? expiration = null)
    {
        var cached = await GetAsync<T>(key);
        if (cached != null)
            return cached;

        var value = await factory();
        if (value != null)
            await SetAsync(key, value, expiration);

        return value;
    }
}

/// <summary>
/// Cache key constants for consistent key naming
/// </summary>
public static class CacheKeys
{
    public const string AllGames = "games:all";
    public const string GameById = "games:id:{0}";
    public const string GamesByGenre = "games:genre:{0}";
    public const string TrendingGames = "games:trending:{0}";
    public const string NewReleases = "games:new:{0}";
    public const string AllGenres = "genres:all";
    public const string UserProfile = "user:profile:{0}";
    public const string UserCart = "user:cart:{0}";
    public const string UserOwnedGames = "user:owned:{0}";

    public static string ForGame(int gameId) => string.Format(GameById, gameId);
    public static string ForGenre(int genreId) => string.Format(GamesByGenre, genreId);
    public static string ForTrending(int count) => string.Format(TrendingGames, count);
    public static string ForNewReleases(int count) => string.Format(NewReleases, count);
    public static string ForUserProfile(int userId) => string.Format(UserProfile, userId);
    public static string ForUserCart(int userId) => string.Format(UserCart, userId);
    public static string ForUserOwnedGames(int userId) => string.Format(UserOwnedGames, userId);
}
