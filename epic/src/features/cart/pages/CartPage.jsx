import React, { memo, useState, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaTrash, FaShoppingBag, FaCreditCard, FaPaypal, FaUniversity, FaGift, FaBitcoin } from 'react-icons/fa';
import { useCart } from '../hooks';
import { useCartStore } from '../store';
import { cartService, PAYMENT_METHODS } from '../service';
import { useAuthStore } from '../../auth';
import { profileService } from '../../profile';
import { LoadingSpinner, Alert } from '../../../shared/components/ui';

const ICONS = {
  'credit-card': FaCreditCard,
  'paypal': FaPaypal,
  'bank-transfer': FaUniversity,
  'gift-card': FaGift,
  'cryptocurrency': FaBitcoin,
};

const CartPage = memo(() => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { getTotal, items } = useCartStore();
  const { isLoading, removeItem, isRemoving } = useCart();
  
  const [selectedMethod, setSelectedMethod] = useState(localStorage.getItem('selectedPaymentMethod') || null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [alert, setAlert] = useState(null);

  const total = useMemo(() => getTotal().toFixed(2), [getTotal]);
  const cartId = items[0]?.cartId;

  const handlePaymentSelect = useCallback((method) => {
    setSelectedMethod(method);
    localStorage.setItem('selectedPaymentMethod', method);
  }, []);

  const getCoverImage = useCallback((item) => {
    const cover = item.imageGame?.find((img) => img.imageType === 'Thumbnail' || img.imageType === 'Cover');
    return cover ? `${process.env.PUBLIC_URL}${cover.filePath}${cover.fileName}` : '/images/placeholder.png';
  }, []);

  const handleCheckout = useCallback(async () => {
    if (!items.length) return setAlert({ message: 'Your cart is empty', type: 'error' });
    if (!selectedMethod) return setAlert({ message: 'Please select a payment method', type: 'error' });

    const paymentMethod = PAYMENT_METHODS.find((m) => m.id === selectedMethod);
    if (!paymentMethod || !cartId) return setAlert({ message: 'Invalid payment information', type: 'error' });

    setIsCheckingOut(true);
    try {
      await cartService.checkout(cartId, paymentMethod.methodId);
      const { data: profileData } = await profileService.getProfile();
      await Promise.all(items.map((item) => cartService.addAccountGame({ AccountId: profileData.data.accountId, GameId: item.gameId })));
      setAlert({ message: 'Checkout complete!', type: 'success' });
      setTimeout(() => { navigate('/library'); window.location.reload(); }, 2000);
    } catch (err) {
      setAlert({ message: err.response?.data?.message || 'Checkout failed', type: 'error' });
    } finally {
      setIsCheckingOut(false);
    }
  }, [items, selectedMethod, cartId, navigate]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <FaShoppingBag className="mx-auto text-6xl text-gray-600 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Please sign in</h2>
        <Link to="/login" className="inline-block px-8 py-3 bg-epic-blue hover:bg-epic-blue-hover text-white rounded-lg">Sign In</Link>
      </div>
    );
  }

  if (isLoading) return <LoadingSpinner size="lg" className="py-20" />;

  if (!items.length) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <FaShoppingBag className="mx-auto text-6xl text-gray-600 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
        <Link to="/store" className="inline-block px-8 py-3 bg-epic-blue hover:bg-epic-blue-hover text-white rounded-lg">Browse Store</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}
      <h1 className="text-3xl font-bold text-white mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.cartDetailId} className="flex gap-4 bg-epic-gray rounded-lg p-4">
              <img src={getCoverImage(item)} alt={item.title} className="w-24 h-32 object-cover rounded" />
              <div className="flex-1">
                <h3 className="text-white font-medium">{item.title || 'Unknown Game'}</h3>
                <p className="text-gray-400 text-sm">{item.genre?.name || 'Game'}</p>
                <p className="text-white font-bold mt-2">${item.price?.toFixed(2)}</p>
              </div>
              <button onClick={() => removeItem(item.cartDetailId)} disabled={isRemoving} className="p-2 text-gray-400 hover:text-red-500 self-start"><FaTrash /></button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-epic-gray rounded-lg p-6 sticky top-24">
            <h2 className="text-xl font-bold text-white mb-4">Order Summary</h2>
            <div className="flex justify-between text-gray-400 mb-2"><span>Subtotal ({items.length} items)</span><span>${total}</span></div>
            <div className="border-t border-epic-dark pt-3 flex justify-between text-white font-bold mb-6"><span>Total</span><span>${total}</span></div>

            <h3 className="text-lg font-semibold text-white mb-3">Payment Method</h3>
            <div className="space-y-2 mb-6">
              {PAYMENT_METHODS.map((method) => {
                const Icon = ICONS[method.id];
                return (
                  <button key={method.id} onClick={() => handlePaymentSelect(method.id)} className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors ${selectedMethod === method.id ? 'border-epic-blue bg-epic-blue/10 text-white' : 'border-epic-dark text-gray-400 hover:border-gray-500'}`}>
                    <Icon /><span>{method.name}</span>
                  </button>
                );
              })}
            </div>

            <button onClick={handleCheckout} disabled={isCheckingOut || !selectedMethod} className="w-full py-3 bg-epic-blue hover:bg-epic-blue-hover disabled:bg-gray-600 text-white font-medium rounded-lg">
              {isCheckingOut ? 'Processing...' : 'Complete Purchase'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

CartPage.displayName = 'CartPage';

export default CartPage;
