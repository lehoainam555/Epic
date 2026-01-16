import { create } from 'zustand';
import { api } from '../../core/api';

export const useCartStore = create((set, get) => ({
  items: [],
  cartId: null,
  isLoading: false,
  error: null,

  // Computed
  get itemCount() {
    return get().items.length;
  },

  setCart: (items, cartId = null) => set({ items, cartId, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  clearCart: () => set({ items: [], cartId: null, error: null }),
  
  removeItem: (cartDetailId) => {
    set({ items: get().items.filter((item) => item.cartDetailId !== cartDetailId) });
  },
  
  getTotal: () => get().items.reduce((sum, item) => sum + (item.price || 0), 0),
  getItemCount: () => get().items.length,

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const response = await api.get('/Store/CheckoutPage/CurrentCartList');
      const data = response.data;
      set({ 
        items: data.cartdetails || [], 
        cartId: data.cartId || null,
        isLoading: false,
        error: null 
      });
    } catch (error) {
      // Don't set error for 401 - user just not logged in
      if (error.response?.status !== 401) {
        set({ error: error.message, isLoading: false });
      } else {
        set({ items: [], isLoading: false });
      }
    }
  },
}));
