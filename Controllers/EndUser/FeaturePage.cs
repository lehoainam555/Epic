using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using Microsoft.AspNetCore.Mvc;

namespace EpicGameWebAppStore.Controllers.EndUser;

[ApiController]
[Route("Store/[controller]")]
public class FeaturePage : _BaseController
{
	private readonly IAuthenticationServices _authenticationServices;
	private readonly IAuthorizationServices _authorizationServices;
	private readonly IGameService _gameServices;
    private readonly IGenreService _genreService;
    
    public FeaturePage(
		IAuthenticationServices authenticationServices,
		IAuthorizationServices authorizationServices,
		IGameService gameServices, 
		IGenreService genreService)
		: base(authorizationServices)
	{
		_authenticationServices = authenticationServices;
		_authorizationServices = authorizationServices;
		_gameServices = gameServices;
        _genreService = genreService;
    }

	// GET: Game/Index with pagination
	[HttpGet("GetAll")]
	public async Task<ActionResult<PaginatedResponse<Game>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
	{
		// Limit page size to prevent abuse
		pageSize = Math.Min(pageSize, 50);
		
		var (games, totalCount) = await _gameServices.GetAllGamePaginated(page, pageSize);
		return Ok(PaginatedResponse<Game>.Create(games, page, pageSize, totalCount));
	}

	// GET: Game/GetTrendingGames
	[HttpGet("GetTrendingGames")]
	public async Task<ActionResult<ApiResponse<IEnumerable<Game>>>> GetTrendingGames([FromQuery] int count = 5)
	{
		count = Math.Min(count, 20); // Limit to 20 max
		var trendingGames = await _gameServices.GetTopTrendingGames(count);

		if (!trendingGames.Any())
			return NotFound(ApiResponse<IEnumerable<Game>>.NotFound("No trending games available"));

		return Ok(ApiResponse<IEnumerable<Game>>.Ok(trendingGames, "Trending games retrieved successfully"));
	}

	// GET: Game/GetTopNewReleases
	[HttpGet("GetTopNewReleases")]
	public async Task<ActionResult<ApiResponse<IEnumerable<Game>>>> GetTopNewReleases([FromQuery] int count = 10)
	{
		count = Math.Min(count, 20); // Limit to 20 max
		var topNewReleases = await _gameServices.GetTopNewReleases(count);
		return Ok(ApiResponse<IEnumerable<Game>>.Ok(topNewReleases, "New releases retrieved successfully"));
	}

    [HttpGet("GetGameId/{gameId}")]
    public async Task<ActionResult<ApiResponse<Game>>> GetGameById(int gameId)
    {
        var game = await _gameServices.GetGameById(gameId);
        if (game == null) 
			return NotFound(ApiResponse<Game>.NotFound("Game not found"));

        return Ok(ApiResponse<Game>.Ok(game, "Game found"));
    }
    
    // GET: Genre/GetAllGenre
    [HttpGet("GetAllGenre")]
    public async Task<ActionResult<ApiResponse<IEnumerable<Genre>>>> GetAllGenre()
    {
        var genres = await _genreService.GetAllGenres();
        return Ok(ApiResponse<IEnumerable<Genre>>.Ok(genres, "Genres retrieved successfully"));
    }
    
    // GET: Search games by genre
    [HttpGet("GetByGenre/{genreId}")]
    public async Task<ActionResult<ApiResponse<IEnumerable<Game>>>> GetByGenre(int genreId)
    {
        var games = await _gameServices.GetGameByGenreId(genreId);
        return Ok(ApiResponse<IEnumerable<Game>>.Ok(games, "Games retrieved successfully"));
    }
    
    // GET: Search games by title
    [HttpGet("Search")]
    public async Task<ActionResult<ApiResponse<IEnumerable<Game>>>> SearchGames([FromQuery] string? title)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            var allGames = await _gameServices.GetAllGame();
            return Ok(ApiResponse<IEnumerable<Game>>.Ok(allGames, "All games retrieved"));
        }
        
        var games = await _gameServices.GetGameByTitle(title);
        return Ok(ApiResponse<IEnumerable<Game>>.Ok(games, $"Found {games.Count()} games matching '{title}'"));
    }
}