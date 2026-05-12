// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — useEarnings hook
// ──────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react';
import {
  getMonthlyEarnings, getTransactions, getEarningsByCategory
} from '../firebase/services/earningsService';
import { useAuth } from '../context/AuthContext';

export function useEarnings(externalPeriod) {
  const { user } = useAuth();
  const [monthlyData, setMonthlyData]   = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [breakdown, setBreakdown]       = useState({});
  const [isLoading, setIsLoading]       = useState(true);
  const [internalPeriod, setPeriod]     = useState('month');

  const period = externalPeriod || internalPeriod;

  const load = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    const months = period === 'month' ? 1 : period === 'quarter' ? 3 : 12;
    const [monthly, txns, bdown] = await Promise.all([
      getMonthlyEarnings(user.uid, months + 2),
      getTransactions(user.uid, 30),
      getEarningsByCategory(user.uid),
    ]);
    if (monthly.success)    setMonthlyData(monthly.data);
    if (txns.success)       setTransactions(txns.transactions);
    if (bdown.success)      setBreakdown(bdown.breakdown);
    setIsLoading(false);
  }, [user, period]);

  useEffect(() => { load(); }, [load]);

  const totalGross = monthlyData.reduce((s, m) => s + (m.gross || m.net || 0), 0);
  const totalFees  = monthlyData.reduce((s, m) => s + (m.fee || 0), 0);
  const totalNet   = monthlyData.reduce((s, m) => s + m.net, 0);
  const sorted     = [...monthlyData].sort((a, b) => b.net - a.net);
  const bestMonthObj = sorted[0] || null;
  const avgMonthly   = monthlyData.length > 0 ? Math.round(totalNet / monthlyData.length) : 0;

  return {
    monthlyData, transactions, breakdown,
    isLoading, period, setPeriod,
    summary: { totalNet, totalGross, totalFees },
    bestMonth: bestMonthObj,
    stats: { totalNet, bestMonth: bestMonthObj?.net || 0, avgMonthly },
    refresh: load,
  };
}
