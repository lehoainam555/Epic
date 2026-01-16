import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { profileService } from './service';
import { useAuthStore } from '../auth';
import { gameService } from '../games';

export const useProfile = (options = {}) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await profileService.getProfile();
      return data.data;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => profileService.updateProfile(data),
    onSuccess: () => queryClient.invalidateQueries(['profile']),
  });
};

export const useOwnedGames = (options = {}) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ['owned-games'],
    queryFn: async () => {
      const { data } = await profileService.getOwnedGames();
      
      if (!data.success || !data.data?.length) return [];

      const gamesWithDetails = await Promise.all(
        data.data.map(async (ownedGame) => {
          try {
            const { data: gameData } = await gameService.adminGetById(ownedGame.gameId);
            const thumbnail = gameData.imageGame?.find((img) => img.imageType === 'Thumbnail');
            return {
              ...ownedGame,
              title: gameData.title,
              genre: gameData.genre?.name,
              publisher: gameData.publisher?.name,
              description: gameData.description,
              coverImage: thumbnail ? `${thumbnail.filePath}${thumbnail.fileName}` : '',
            };
          } catch {
            return ownedGame;
          }
        })
      );

      return gamesWithDetails;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};
