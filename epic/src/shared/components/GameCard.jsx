import React, { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';

const GameCard = memo(({ game }) => {
  const imageUrl = useMemo(() => {
    if (game.thumbnailPath) return game.thumbnailPath;
    const thumbnail = game.imageGame?.find((img) => img.imageType?.toLowerCase() === 'thumbnail');
    return thumbnail ? `${process.env.PUBLIC_URL}${thumbnail.filePath}${thumbnail.fileName}` : '/images/placeholder.png';
  }, [game]);

  const price = useMemo(() => {
    return typeof game.price === 'number' ? `$${game.price.toFixed(2)}` : 'Free';
  }, [game.price]);

  return (
    <Link to={`/game/${game.gameId}`} className="group block">
      <div className="bg-epic-gray rounded-lg overflow-hidden transition-transform duration-300 group-hover:scale-105 group-hover:shadow-xl">
        <div className="aspect-[3/4] overflow-hidden">
          <img
            src={imageUrl}
            alt={game.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
            onError={(e) => { e.target.src = '/images/placeholder.png'; }}
          />
        </div>
        <div className="p-4">
          <h3 className="text-white font-medium truncate group-hover:text-epic-blue transition-colors">{game.title}</h3>
          <p className="text-gray-400 text-sm mt-1">{price}</p>
        </div>
      </div>
    </Link>
  );
});

GameCard.displayName = 'GameCard';
export default GameCard;
