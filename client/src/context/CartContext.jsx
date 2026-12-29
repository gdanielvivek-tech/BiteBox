import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { getErrorMessage } from '../utils/format';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  couponCode: '',
  summary: {
    subtotal: 0,
    discount: 0,
    deliveryFee: 0,
    tax: 0,
    taxRatePercent: 5,
    freeDeliveryThreshold: 599,
    total: 0,
    coupon: null,
  },
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCart(data.cart || EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = useCallback(
    async ({ foodId, quantity = 1, selectedOptions = [], selectedAddOns = [], specialInstructions = '' }) => {
      if (!isAuthenticated) {
        showToast('Please sign in to add dishes to your cart.', 'info');
        return { ok: false, requiresAuth: true };
      }
      try {
        const { data } = await api.post('/cart/items', {
          foodId,
          quantity,
          selectedOptions,
          selectedAddOns,
          specialInstructions,
        });
        setCart(data.cart);
        showToast(data.message || 'Added to cart.');
        return { ok: true, cart: data.cart };
      } catch (err) {
        showToast(getErrorMessage(err, 'Could not add item to cart.'), 'error');
        return { ok: false };
      }
    },
    [isAuthenticated, showToast]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      try {
        const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
        setCart(data.cart);
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      }
    },
    [showToast]
  );

  const removeItem = useCallback(
    async (itemId) => {
      try {
        const { data } = await api.delete(`/cart/items/${itemId}`);
        setCart(data.cart);
        showToast('Item removed from cart.', 'info');
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      }
    },
    [showToast]
  );

  const clearCart = useCallback(async () => {
    try {
      const { data } = await api.delete('/cart');
      setCart(data.cart);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }, [showToast]);

  const applyCoupon = useCallback(
    async (code) => {
      try {
        const { data } = await api.post('/cart/coupon', { code });
        setCart(data.cart);
        showToast(data.message || 'Coupon applied.');
        return { ok: true };
      } catch (err) {
        const msg = getErrorMessage(err, 'Coupon could not be applied.');
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
    },
    [showToast]
  );

  const removeCoupon = useCallback(async () => {
    try {
      const { data } = await api.delete('/cart/coupon');
      setCart(data.cart);
      showToast('Coupon removed.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }, [showToast]);

  const resetLocalCart = useCallback(() => setCart(EMPTY_CART), []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        resetLocalCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
