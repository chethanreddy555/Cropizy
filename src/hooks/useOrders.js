// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — useOrders hook
// ──────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react';
import {
  subscribeBuyerOrders, subscribeSellerOrders,
  createOrder, confirmOrder, markOrderInTransit,
  markOrderDelivered, raiseOrderDispute, cancelOrder
} from '../firebase/services/orderService';
import { useAuth } from '../context/AuthContext';

export function useOrders(role = 'buyer') {
  const { user } = useAuth();
  const [orders, setOrders]       = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const subscribe = role === 'buyer' ? subscribeBuyerOrders : subscribeSellerOrders;
    const unsub = subscribe(user.uid, (data) => {
      setOrders(data);
      setIsLoading(false);
    });
    return unsub;
  }, [user, role]);

  const placeOrder = useCallback(async (listing, qty, options) => {
    if (!user) return { success: false, error: 'Not authenticated' };
    return createOrder(user.uid, listing, qty, options);
  }, [user]);

  return {
    orders,
    isLoading,
    placeOrder,
    confirmOrder,
    markInTransit: markOrderInTransit,
    markDelivered: markOrderDelivered,
    raiseDispute:  raiseOrderDispute,
    cancelOrder,
  };
}
