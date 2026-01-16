import { api } from '../../core/api';

export const cartService = {
  getCurrentCart: () => api.get('/Store/CheckoutPage/CurrentCartList'),
  removeItem: (cartDetailId) => api.delete(`/Store/CheckoutPage/RemoveCartItem/${cartDetailId}`),
  checkout: (cartId, paymentMethodId) => 
    api.post(`/Store/CheckoutPage/CompleteCheckout?cartId=${cartId}&paymentMethodId=${paymentMethodId}`),
  addAccountGame: (data) => api.post('/Store/CheckoutPage/AddAccountGame', data),
};

export const PAYMENT_METHODS = [
  { id: 'credit-card', name: 'Credit Card', methodId: 1 },
  { id: 'paypal', name: 'PayPal', methodId: 2 },
  { id: 'bank-transfer', name: 'Bank Transfer', methodId: 3 },
  { id: 'gift-card', name: 'Gift Card', methodId: 4 },
  { id: 'cryptocurrency', name: 'Cryptocurrency', methodId: 5 },
];
