import React, { memo, useState, useMemo, useCallback } from 'react';
import { FaSearch, FaGamepad } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useOwnedGames } from '../hooks';
import { useAuthStore } from '../../auth';
import { LoadingSpinner, ErrorMessage } from '../../../shared/components/ui';

const GAMES_PER_PAGE = 15;

const LibraryPage = memo(() => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { isAuthenticated } = useAuthStore();
  const { data: ownedGames, isLoading, error, refetch } = useOwnedGames();

  const filteredGames = useMemo(() => {
    if (!ownedGames) return [];
    return ownedGames.filter((game) => game.title?.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [ownedGames, searchTerm]);

  const paginatedGames = useMemo(() => {
    const start = (currentPage - 1) * GAMES_PER_PAGE;
    return filteredGames.slice(start, start + GAMES_PER_PAGE);
  }, [filteredGames, currentPage]);

  const totalPages = Math.ceil(filteredGames.length / GAMES_PER_PAGE);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <FaGamepad className="mx-auto text-6xl text-gray-600 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Please sign in</h2>
        <Link to="/login" className="inline-block px-8 py-3 bg-epic-blue hover:bg-epic-blue-hover text-white rounded-lg">Sign In</Link>
      </div>
    );
  }

  if (isLoading) return <LoadingSpinner size="lg" className="py-20" />;
  if (error) return <div className="max-w-7xl mx-auto px-4 py-8"><ErrorMessage message={error.message} onRetry={refetch} /></div>;

  if (!ownedGames?.length) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <FaGamepad className="mx-auto text-6xl text-gray-600 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Your library is empty</h2>
        <Link to="/store" className="inline-block px-8 py-3 bg-epic-blue hover:bg-epic-blue-hover text-white rounded-lg">Browse Store</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-8">Your Library</h1>

      <div className="relative max-w-md mb-8">
        <input type="text" placeholder="Search your library..." value={searchTerm} onChange={handleSearchChange} className="w-full bg-epic-gray text-white px-4 py-3 pl-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-epic-blue" />
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      </div>

      {paginatedGames.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {paginatedGames.map((game) => (
            <div key={game.accountGameId} className="group bg-epic-gray rounded-lg overflow-hidden">
              <div className="aspect-[3/4] overflow-hidden">
                <img src={game.coverImage} alt={game.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" onError={(e) => { e.target.src = '/images/placeholder.png'; }} />
              </div>
              <div className="p-4">
                <h3 className="text-white font-medium truncate group-hover:text-epic-blue">{game.title}</h3>
                <p className="text-gray-400 text-sm mt-1">{game.genre}</p>
                <button className="mt-3 w-full py-2 bg-epic-blue hover:bg-epic-blue-hover text-white text-sm rounded">Play</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400">No games found matching "{searchTerm}"</div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i + 1} onClick={() => setCurrentPage(i + 1)} className={`w-10 h-10 rounded-lg ${currentPage === i + 1 ? 'bg-epic-blue text-white' : 'bg-epic-gray text-gray-400'}`}>{i + 1}</button>
          ))}
        </div>
      )}
    </div>
  );
});

LibraryPage.displayName = 'LibraryPage';

export default LibraryPage;
