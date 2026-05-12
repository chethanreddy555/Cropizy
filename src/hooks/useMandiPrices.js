import { useState, useEffect } from 'react';
import { getTopCropPrices, subscribeMandiPrices } from '../firebase/services/mandiService';

/**
 * useMandiPrices — subscribes to live mandi prices from Firestore
 * Returns top 8 crop prices with change indicators
 */
export function useMandiPrices(limit = 8) {
  const [prices, setPrices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    const unsub = subscribeMandiPrices((data) => {
      setPrices(data.slice(0, limit));
      setIsLoading(false);
    }, (err) => {
      console.error('useMandiPrices error:', err);
      setError(err);
      setIsLoading(false);
    });
    return () => unsub && unsub();
  }, [limit]);

  return { prices, isLoading, error };
}
