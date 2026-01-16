using Application.Interfaces;
using Domain.Entities;
using Domain.Repository;

namespace Application.Services;

public class GameService : IGameService
{
	private readonly IGameRepository _gameRepository;
	private readonly ICacheService _cacheService;

	public GameService(IGameRepository gameRepository, ICacheService cacheService)
	{
		_gameRepository = gameRepository;
		_cacheService = cacheService;
	}

	// Cache key constants
	private const string AllGamesKey = "games:all";
	private const string TrendingGamesKey = "games:trending:{0}";
	private const string NewReleasesKey = "games:new:{0}";
	private const string GameByIdKey = "games:id:{0}";
	private const string GamesByGenreKey = "games:genre:{0}";

	// == Basic CRUD Function ==
	public async Task<IEnumerable<Game>> GetAllGame()
	{
		return await _cacheService.GetOrSetAsync(
			AllGamesKey,
			async () => await _gameRepository.GetAll(),
			TimeSpan.FromMinutes(10)) ?? Enumerable.Empty<Game>();
	}

	// Paginated version
	public async Task<(IEnumerable<Game> Games, int TotalCount)> GetAllGamePaginated(int page = 1, int pageSize = 10)
	{
		var allGames = await GetAllGame();
		var totalCount = allGames.Count();
		var games = allGames
			.Skip((page - 1) * pageSize)
			.Take(pageSize);
		return (games, totalCount);
	}

	public async Task<Game> AddGame(Game game)
	{
		await _gameRepository.Add(game);
		// Invalidate cache
		await InvalidateGameCaches();
		return game;
	}

	public async Task<Game> UpdateGame(Game game)
	{
		var existingGame = await _gameRepository.GetById(game.GameId);
		if (existingGame == null) throw new Exception("Game not found.");

		existingGame.GameId = game.GameId;
		existingGame.PublisherId = game.PublisherId;
		existingGame.GenreId = game.GenreId;
		existingGame.Title = game.Title;
		existingGame.Price = game.Price;
		existingGame.Author = game.Author;
		existingGame.Rating = game.Rating;
		existingGame.Description = game.Description;
		existingGame.Release = game.Release;
		existingGame.Publisher = game.Publisher;
		existingGame.Genre = game.Genre;

		await _gameRepository.Update(existingGame);
		// Invalidate cache
		await InvalidateGameCaches();
		await _cacheService.RemoveAsync(string.Format(GameByIdKey, game.GameId));
		return existingGame;
	}

	public async Task<Game> DeleteGame(int id)
	{
		var existingGame = await _gameRepository.GetById(id);
		if (existingGame == null) throw new Exception("Game not found.");
		await _gameRepository.Delete(id);
		// Invalidate cache
		await InvalidateGameCaches();
		await _cacheService.RemoveAsync(string.Format(GameByIdKey, id));
		return existingGame;
	}

	// == Feature Function ==
	public async Task<Game> GetGameById(int id)
	{
		var cacheKey = string.Format(GameByIdKey, id);
		return await _cacheService.GetOrSetAsync(
			cacheKey,
			async () => await _gameRepository.GetById(id),
			TimeSpan.FromMinutes(15)) ?? null!;
	}

	public async Task<IEnumerable<Game>> GetGameByPublisherId(int publisherId)
	{
		var gameList = await GetAllGame();
		return gameList.Where(f => f.PublisherId == publisherId);
	}

	public async Task<IEnumerable<Game>> GetGameByGenreId(int genreId)
	{
		var cacheKey = string.Format(GamesByGenreKey, genreId);
		return await _cacheService.GetOrSetAsync(
			cacheKey,
			async () =>
			{
				var gameList = await _gameRepository.GetAll();
				return gameList.Where(f => f.GenreId == genreId);
			},
			TimeSpan.FromMinutes(10)) ?? Enumerable.Empty<Game>();
	}

	public async Task<IEnumerable<Game>> GetGameByTitle(string title)
	{
		var gameList = await GetAllGame();
		return gameList.Where(f => f.Title != null && 
			f.Title.Contains(title, StringComparison.OrdinalIgnoreCase));
	}

	public async Task<IEnumerable<Game>> GetGameByPublisher(string publisher)
	{
		var gameList = await GetAllGame();
		return gameList.Where(f => f.Publisher?.Name == publisher);
	}

	public async Task<IEnumerable<Game>> GetGameByRating(int rating)
	{
		var gameList = await GetAllGame();
		return gameList.Where(f => f.Rating == rating);
	}

	public async Task<IEnumerable<Game>> GetTopTrendingGames(int count)
	{
		var cacheKey = string.Format(TrendingGamesKey, count);
		return await _cacheService.GetOrSetAsync(
			cacheKey,
			async () =>
			{
				var games = await _gameRepository.GetAll();
				return games
					.OrderByDescending(g => g.Rating)
					.Take(count);
			},
			TimeSpan.FromMinutes(5)) ?? Enumerable.Empty<Game>();
	}

	public async Task<IEnumerable<Game>> GetTopNewReleases(int count)
	{
		var cacheKey = string.Format(NewReleasesKey, count);
		return await _cacheService.GetOrSetAsync(
			cacheKey,
			async () =>
			{
				var games = await _gameRepository.GetAll();
				return games
					.OrderByDescending(g => g.Release)
					.Take(count);
			},
			TimeSpan.FromMinutes(5)) ?? Enumerable.Empty<Game>();
	}

	private async Task InvalidateGameCaches()
	{
		await _cacheService.RemoveAsync(AllGamesKey);
		await _cacheService.RemoveByPatternAsync("games:trending:");
		await _cacheService.RemoveByPatternAsync("games:new:");
		await _cacheService.RemoveByPatternAsync("games:genre:");
	}
}