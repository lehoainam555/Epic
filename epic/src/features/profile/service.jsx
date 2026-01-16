import { api } from '../../core/api';

export const profileService = {
  getProfile: () => api.get('/Profile/ProfileUser/GetProfile'),
  updateProfile: (data) => api.put('/Profile/ProfileUser/UpdateProfile', data),
  getOwnedGames: () => api.get('/Profile/ProfileUser/GetOwnedGames'),
  getCartList: () => api.get('/Profile/ProfileUser/GetCartList'),
};
