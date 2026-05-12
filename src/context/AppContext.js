// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — AppContext
//  Handles: cart, active filters, app-wide UI state, language, offline status
// ──────────────────────────────────────────────────────────────────────────────

import React, {
  createContext, useContext, useReducer, useCallback, useState, useEffect
} from 'react';
import NetInfo from '@react-native-community/netinfo';

/* ─── Cart Reducer ──────────────────────────────────────────────────────────── */
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.findIndex(i => i.id === action.item.id);
      if (existing >= 0) {
        const updated = [...state];
        updated[existing] = { ...updated[existing], qty: updated[existing].qty + (action.item.qty || 1) };
        return updated;
      }
      return [...state, { ...action.item, qty: action.item.qty || 1 }];
    }
    case 'REMOVE_ITEM':
      return state.filter(i => i.id !== action.id);
    case 'UPDATE_QTY': {
      if (action.qty <= 0) return state.filter(i => i.id !== action.id);
      return state.map(i => i.id === action.id ? { ...i, qty: action.qty } : i);
    }
    case 'CLEAR_CART':
      return [];
    default:
      return state;
  }
};

/* ─── Context ──────────────────────────────────────────────────────────────── */
const AppContext = createContext(null);

/* ─── Provider ─────────────────────────────────────────────────────────────── */
export function AppProvider({ children }) {
  const [cart, dispatch]     = useReducer(cartReducer, []);
  const [language, setLang]  = useState('hi');
  const [isOnline, setIsOnline] = useState(true);

  // Network status listener
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? true);
    });
    return unsubscribe;
  }, []);

  // ── Cart actions ───────────────────────────────────────────────────────────
  const addToCart    = useCallback((item) => dispatch({ type: 'ADD_ITEM', item }), []);
  const removeFromCart = useCallback((id) => dispatch({ type: 'REMOVE_ITEM', id }), []);
  const updateQty    = useCallback((id, qty) => dispatch({ type: 'UPDATE_QTY', id, qty }), []);
  const clearCart    = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);

  const cartTotal    = cart.reduce((sum, i) => sum + (i.pricePerKg || i.price || 0) * i.qty, 0);
  const cartCount    = cart.reduce((sum, i) => sum + i.qty, 0);

  const value = {
    // Cart
    cart,
    cartTotal,
    cartCount,
    addToCart,
    removeFromCart,
    updateQty,
    clearCart,

    // Language
    language,
    setLanguage: setLang,

    // Network
    isOnline,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/* ─── Hook ──────────────────────────────────────────────────────────────────── */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
