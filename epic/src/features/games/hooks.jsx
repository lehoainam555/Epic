import { useQuery } from '@tanstack/react-query';
import { gameService, genreService, FALLBACK_GENRES } from './service';

// Helper to process game images
const processGameImages = (game) => {
  const thumbnailImage = game.imageGame?.find(
    (img) => img.imageType?.toLowerCase() === 'thumbnail'
  );
  const bannerImage = game.imageGame?.find(
    (img) => img.imageType?.toLowerCase() === 'banner'
  );
  
  return {
    ...game,
    thumbnailPath: thumbnailImage
      ? `${process.env.PUBLIC_URL}${thumbnailImage.filePath}${thumbnailImage.fileName}`
      : '',
    bannerPath: bannerImage
      ? `${process.env.PUBLIC_URL}${bannerImage.filePath}${bannerImage.fileName}`
      : '',
  };
};

export const useGames = (options = {}) => {
  return useQuery({
    queryKey: ['games'],
    queryFn: async () => {
      const { data } = await gameService.getAll();
      return data.map(processGameImages);
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};

export const useGame = (id, options = {}) => {
  return useQuery({
    queryKey: ['game', id],
    queryFn: async () => {
      const { data } = await gameService.getById(id);
      return processGameImages(data);
    },
    enabled: !!id,
    ...options,
  });
};

export const useGameDetails = (id, options = {}) => {
  return useQuery({
    queryKey: ['game-details', id],
    queryFn: async () => {
      const { data } = await gameService.getGameDetails(id);
      return processGameImages(data);
    },
    enabled: !!id,
    ...options,
  });
};

export const useTopNewReleases = (options = {}) => {
  return useQuery({
    queryKey: ['games', 'top-new'],
    queryFn: async () => {
      const { data } = await gameService.getTopNewReleases();
      const processed = data.map(processGameImages);
      return processed
        .sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn))
        .slice(0, 5);
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};

export const useTrendingGames = (options = {}) => {
  return useQuery({
    queryKey: ['games', 'trending'],
    queryFn: async () => {
      const { data } = await gameService.getTrending();
      return data.map(processGameImages).slice(0, 5);
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};

export const useGenres = (options = {}) => {
  return useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      const { data } = await genreService.getAll();
      return data;
    },
    staleTime: 30 * 60 * 1000,
    placeholderData: FALLBACK_GENRES,
    ...options,
  });
};
