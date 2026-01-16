import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from './service';
import { useCartStore } from './store';
import { useAuthStore } from '../auth';
import { gameService } from '../games';

export const useCart = () => {
  const queryClient = useQueryClient();
  const { setCart, setError, removeItem: removeFromStore } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const { data } = await cartService.getCurrentCart();
      
      if (!data.cartdetails?.length) {
        setCart([], data.cartId);
        return { items: [], cartId: data.cartId };
      }

      const itemsWithDetails = await Promise.all(
        data.cartdetails.map(async (item) => {
          try {
            const { data: gameData } = await gameService.getById(item.gameId);
            return { ...item, ...gameData };
          } catch {
            return item;
          }
        })
      );

      setCart(itemsWithDetails, data.cartId);
      return { items: itemsWithDetails, cartId: data.cartId };
    },
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    onError: (error) => setError(error.message),
  });

  const removeItemMutation = useMutation({
    mutationFn: (cartDetailId) => cartService.removeItem(cartDetailId),
    onSuccess: (_, cartDetailId) => {
      removeFromStore(cartDetailId);
      queryClient.invalidateQueries(['cart']);
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: ({ cartId, paymentMethodId }) => 
      cartService.checkout(cartId, paymentMethodId),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      queryClient.invalidateQueries(['owned-games']);
    },
  });

  return {
    ...cartQuery,
    removeItem: removeItemMutation.mutate,
    isRemoving: removeItemMutation.isPending,
    checkout: checkoutMutation.mutate,
    isCheckingOut: checkoutMutation.isPending,
  };
};
