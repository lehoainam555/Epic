import { api } from '../../core/api';

export const gameService = {
  // Store/FeaturePage endpoints
  getAll: () => api.get('/Store/FeaturePage/GetAll'),
  getById: (id) => api.get(`/Store/FeaturePage/GetGameId/${id}`),
  getTopNewReleases: () => api.get('/Store/FeaturePage/GetTopNewReleases'),
  getTrending: () => api.get('/Store/FeaturePage/GetTrendingGames'),
  
  // Store/GamePage endpoints
  getGameDetails: (id) => api.get(`/Store/GamePage/${id}`),
  addToCart: (gameId) => api.post(`/Store/GamePage/AddToCart?gameid=${gameId}`),
  
  // Admin Game endpoints
  adminGetAll: () => api.get('/Game/GetAll'),
  adminGetById: (id) => api.get(`/Game/GetGameId/${id}`),
  adminCreate: (data) => api.post('/Game/Create', data),
  adminUpdate: (id, data) => api.put(`/Game/Update/${id}`, data),
  adminDelete: (id) => api.delete(`/Game/Delete/${id}`),
};

export const genreService = {
  getAll: async () => {
    try {
      return await api.get('/Store/FeaturePage/GetAllGenre');
    } catch {
      return { data: FALLBACK_GENRES };
    }
  },
};

export const FALLBACK_GENRES = [
  { genreId: 1, name: 'Action' },
  { genreId: 2, name: 'Adventure' },
  { genreId: 3, name: 'Role-Playing' },
  { genreId: 4, name: 'Simulation' },
  { genreId: 5, name: 'Strategy' },
  { genreId: 6, name: 'Sports' },
  { genreId: 7, name: 'Shooter' },
  { genreId: 8, name: 'Platformer' },
  { genreId: 9, name: 'Horror' },
  { genreId: 10, name: 'Fighting' },
];
