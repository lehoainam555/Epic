// Games feature exports
export { gameService, genreService, FALLBACK_GENRES } from './service';
export { 
  useGames, 
  useGame, 
  useGameDetails, 
  useTopNewReleases, 
  useTrendingGames,
  useGenres 
} from './hooks';
export { default as HomePage } from './pages/HomePage';
export { default as StorePage } from './pages/StorePage';
export { default as GamePage } from './pages/GamePage';
