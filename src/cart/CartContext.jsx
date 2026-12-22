import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { cartReducer, emptyCart } from './cart';

const STORAGE_KEY = 'bookameal.cart';
const CartContext = createContext(null);

// Menus are per weekday, so a cart only makes sense for the day it was filled.
const localDay = () => new Date().toLocaleDateString('en-CA');

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.day === localDay() && Array.isArray(saved.lines)) return saved;
  } catch {
    /* corrupted storage: start fresh */
  }
  return emptyCart(localDay());
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const value = useMemo(() => ({
    cart,
    add: item => dispatch({ type: 'add', item }),
    setQty: (menuItemId, quantity) => dispatch({ type: 'setQty', menuItemId, quantity }),
    remove: menuItemId => dispatch({ type: 'remove', menuItemId }),
    clear: () => dispatch({ type: 'clear', day: localDay() })
  }), [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
