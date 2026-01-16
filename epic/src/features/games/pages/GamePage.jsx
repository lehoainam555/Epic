import React, { memo, useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaChevronLeft, FaChevronRight, FaStar } from 'react-icons/fa';
import { useGameDetails } from '../hooks';
import { gameService } from '../service';
import { useAuthStore } from '../../auth';
import { useOwnedGames } from '../../profile';
import { LoadingSpinner, ErrorMessage, Alert } from '../../../shared/components/ui';

const GamePage = memo(() => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [reviews, setReviews] = useState([]);
  const [alert, setAlert] = useState(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const { data: game, isLoading, error, refetch } = useGameDetails(id);
  const { isAuthenticated } = useAuthStore();
  const { data: ownedGames } = useOwnedGames();

  const alreadyOwned = useMemo(() => {
    return ownedGames?.some((g) => g.gameId === parseInt(id));
  }, [ownedGames, id]);

  const gameplayImages = useMemo(() => {
    return game?.imageGame?.filter((img) => img.imageType === 'Screenshot') || [];
  }, [game]);

  const coverImage = useMemo(() => {
    if (!game?.imageGame?.length) return null;
    const cover = game.imageGame.find((img) => 
      img.imageType === 'Thumbnail' || img.imageType === 'Cover'
    );
    return cover || game.imageGame[0];
  }, [game]);

  const handleAddToCart = useCallback(async () => {
    if (!isAuthenticated) {
      setAlert({ message: 'Please login to add items to cart', type: 'error' });
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    if (alreadyOwned) {
      setAlert({ message: 'You already own this game!', type: 'error' });
      return;
    }

    setIsAddingToCart(true);
    try {
      const { data } = await gameService.addToCart(id);
      setAlert({ message: data.message || 'Added to cart!', type: 'success' });
    } catch (err) {
      setAlert({ 
        message: err.response?.data?.message || 'Failed to add to cart', 
        type: 'error' 
      });
    } finally {
      setIsAddingToCart(false);
    }
  }, [isAuthenticated, alreadyOwned, id, navigate]);

  const handleNextImage = useCallback(() => {
    if (gameplayImages.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % gameplayImages.length);
    }
  }, [gameplayImages.length]);

  const handlePrevImage = useCallback(() => {
    if (gameplayImages.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + gameplayImages.length) % gameplayImages.length);
    }
  }, [gameplayImages.length]);

  const handleReviewSubmit = useCallback((e) => {
    e.preventDefault();
    if (rating > 0 && review.trim()) {
      setReviews((prev) => [...prev, { rating, review }]);
      setRating(0);
      setReview('');
    }
  }, [rating, review]);

  if (isLoading) return <LoadingSpinner size="lg" className="py-20" />;
  if (error) return <div className="max-w-7xl mx-auto px-4 py-8"><ErrorMessage message={error.message} onRetry={refetch} /></div>;
  if (!game) return <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-400">Game not found</div>;

  const price = typeof game.price === 'number' ? `$${game.price.toFixed(2)}` : 'Free';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}

      <h1 className="text-4xl font-bold text-white mb-8">{game.title}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          {coverImage && (
            <img
              src={`${process.env.PUBLIC_URL}${coverImage.filePath}${coverImage.fileName}`}
              alt={game.title}
              className="w-full rounded-lg shadow-xl"
            />
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-white mb-2">Description</h2>
            <p className="text-gray-400">{game.description || 'No description available.'}</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-white">{price}</span>
            {game.rating && (
              <div className="flex items-center gap-1 text-yellow-400">
                <FaStar />
                <span>{game.rating}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart || alreadyOwned}
            className={`flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-colors ${
              alreadyOwned
                ? 'bg-green-600 text-white cursor-not-allowed'
                : isAddingToCart
                ? 'bg-gray-600 text-gray-400 cursor-wait'
                : 'bg-epic-blue hover:bg-epic-blue-hover text-white'
            }`}
          >
            <FaShoppingCart />
            {alreadyOwned ? 'Already Owned' : isAddingToCart ? 'Adding...' : 'Add to Cart'}
          </button>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-epic-gray">
            <div><span className="text-gray-500 text-sm">Author</span><p className="text-white">{game.author || 'N/A'}</p></div>
            <div><span className="text-gray-500 text-sm">Publisher</span><p className="text-white">{game.publisher?.name || 'N/A'}</p></div>
            <div><span className="text-gray-500 text-sm">Genre</span><p className="text-white">{game.genre?.name || 'N/A'}</p></div>
            <div><span className="text-gray-500 text-sm">Release Date</span><p className="text-white">{game.release || 'N/A'}</p></div>
          </div>
        </div>
      </div>

      {gameplayImages.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">Gameplay</h2>
          <div className="relative">
            <img
              src={`${process.env.PUBLIC_URL}${gameplayImages[currentImageIndex]?.filePath}${gameplayImages[currentImageIndex]?.fileName}`}
              alt={`Gameplay ${currentImageIndex + 1}`}
              className="w-full rounded-lg"
              onError={(e) => { e.target.src = '/images/placeholder.png'; }}
            />
            {gameplayImages.length > 1 && (
              <>
                <button onClick={handlePrevImage} className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 rounded-full text-white"><FaChevronLeft /></button>
                <button onClick={handleNextImage} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 rounded-full text-white"><FaChevronRight /></button>
              </>
            )}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-white mb-6">User Reviews</h2>
        <form onSubmit={handleReviewSubmit} className="bg-epic-gray rounded-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-gray-400">Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)} className={`text-2xl transition-colors ${star <= rating ? 'text-yellow-400' : 'text-gray-600'}`}>★</button>
            ))}
          </div>
          <textarea placeholder="Write your review..." value={review} onChange={(e) => setReview(e.target.value)} className="w-full bg-epic-dark text-white p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-epic-blue" rows={4} />
          <button type="submit" className="mt-4 px-6 py-2 bg-epic-blue hover:bg-epic-blue-hover text-white rounded-lg transition-colors">Submit Review</button>
        </form>
        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((r, index) => (
              <div key={index} className="bg-epic-gray rounded-lg p-4">
                <div className="flex items-center gap-1 text-yellow-400 mb-2">{[...Array(r.rating)].map((_, i) => <FaStar key={i} />)}</div>
                <p className="text-gray-300">{r.review}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No reviews yet. Be the first to review!</p>
        )}
      </section>
    </div>
  );
});

GamePage.displayName = 'GamePage';

export default GamePage;
