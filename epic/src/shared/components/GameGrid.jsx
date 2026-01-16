import React, { memo } from 'react';
import GameCard from './GameCard';
import { GameCardSkeleton, ErrorMessage } from './ui';

const GameGrid = memo(({ games, isLoading, error, onRetry, emptyMessage = 'No games found' }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <GameCardSkeleton count={5} />
      </div>
    );
  }

  if (error) return <ErrorMessage message={error.message} onRetry={onRetry} />;

  if (!games?.length) {
    return <div className="text-center py-12 text-gray-400">{emptyMessage}</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {games.map((game) => <GameCard key={game.gameId} game={game} />)}
    </div>
  );
});

GameGrid.displayName = 'GameGrid';
export default GameGrid;
