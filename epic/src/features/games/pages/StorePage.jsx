import React, { memo, useState, useMemo, useCallback } from 'react';
import { FaSearch } from 'react-icons/fa';
import { useGames, useGenres } from '../hooks';
import { GameGrid } from '../../../shared/components';

const GAMES_PER_PAGE = 15;

const StorePage = memo(() => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: games, isLoading, error, refetch } = useGames();
  const { data: genres } = useGenres();

  const filteredGames = useMemo(() => {
    if (!games) return [];
    return games.filter((game) => {
      const matchesTitle = game.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre = selectedGenre === 'all' || game.genreId === parseInt(selectedGenre);
      return matchesTitle && matchesGenre;
    });
  }, [games, searchTerm, selectedGenre]);

  const paginatedGames = useMemo(() => {
    const start = (currentPage - 1) * GAMES_PER_PAGE;
    return filteredGames.slice(start, start + GAMES_PER_PAGE);
  }, [filteredGames, currentPage]);

  const totalPages = Math.ceil(filteredGames.length / GAMES_PER_PAGE);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }, []);

  const handleGenreChange = useCallback((e) => {
    setSelectedGenre(e.target.value);
    setCurrentPage(1);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-8">All Games</h1>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search for a game..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full bg-epic-gray text-white px-4 py-3 pl-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-epic-blue"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>

        <select
          value={selectedGenre}
          onChange={handleGenreChange}
          className="bg-epic-gray text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-epic-blue cursor-pointer"
        >
          <option value="all">All Genres</option>
          {genres?.map((genre) => (
            <option key={genre.genreId} value={genre.genreId}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <GameGrid
        games={paginatedGames}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        emptyMessage="No games found for this filter"
      />

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => setCurrentPage(i + 1)}
              className={`w-10 h-10 rounded-lg transition-colors ${
                currentPage === i + 1
                  ? 'bg-epic-blue text-white'
                  : 'bg-epic-gray text-gray-400 hover:bg-epic-gray/80'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

StorePage.displayName = 'StorePage';

export default StorePage;
