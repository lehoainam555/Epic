import React, { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTopNewReleases, useTrendingGames } from '../hooks';
import { GameGrid } from '../../../shared/components';

const HomePage = memo(() => {
  const {
    data: topNewReleases,
    isLoading: loadingNew,
    error: errorNew,
    refetch: refetchNew,
  } = useTopNewReleases();

  const {
    data: trendingGames,
    isLoading: loadingTrending,
    error: errorTrending,
    refetch: refetchTrending,
  } = useTrendingGames();

  const bannerImages = useMemo(() => {
    if (!topNewReleases?.length) return [];
    return topNewReleases
      .slice(0, 3)
      .map((game) => game.bannerPath)
      .filter(Boolean);
  }, [topNewReleases]);

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      {bannerImages.length > 0 && (
        <section className="relative h-[70vh] overflow-hidden">
          <div className="flex">
            {bannerImages.map((image, index) => (
              <Link
                to="/store"
                key={index}
                className="min-w-full h-[70vh] relative"
              >
                <img
                  src={image}
                  alt={`Banner ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-epic-dark via-transparent to-transparent" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top New Releases */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Top New Releases</h2>
          <Link to="/store" className="text-epic-blue hover:text-epic-blue-hover text-sm">
            View All →
          </Link>
        </div>
        <GameGrid
          games={topNewReleases}
          isLoading={loadingNew}
          error={errorNew}
          onRetry={refetchNew}
          emptyMessage="No new releases available"
        />
      </section>

      {/* Trending */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Trending</h2>
          <Link to="/store" className="text-epic-blue hover:text-epic-blue-hover text-sm">
            View All →
          </Link>
        </div>
        <GameGrid
          games={trendingGames}
          isLoading={loadingTrending}
          error={errorTrending}
          onRetry={refetchTrending}
          emptyMessage="No trending games available"
        />
      </section>
    </div>
  );
});

HomePage.displayName = 'HomePage';

export default HomePage;
