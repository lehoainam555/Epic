export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5084';

export const config = {
  api: {
    baseUrl: API_BASE_URL,
    timeout: 15000,
  },
  storage: {
    tokenKey: 'authToken',
    usernameKey: 'username',
    cartPrefix: 'cart_',
    paymentMethodKey: 'selectedPaymentMethod',
  },
  auth: {
    tokenExpiry: 30 * 60 * 1000, // 30 minutes
  },
};
