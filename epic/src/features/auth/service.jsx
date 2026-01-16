import { api } from '../../core/api';

export const authService = {
  login: (credentials) => api.post('/Auth/LoginConfirm', {
    Username: credentials.username,
    Password: credentials.password,
  }),
  register: (userData) => api.post('/Auth/RegisterConfirm', userData),
  forgotPassword: (data) => api.post('/Authenticate/ForgotPassword', data),
  resetPassword: (data) => api.post('/Auth/ResetPassword', data),
};
