// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — useDairy hook
// ──────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react';
import {
  logMilk, getMilkHistory, getMyAnimals, addAnimal, updateAnimal, scheduleAI
} from '../firebase/services/dairyService';
import { useAuth } from '../context/AuthContext';

export function useDairy() {
  const { user } = useAuth();
  const [milkLogs, setMilkLogs]   = useState([]);
  const [animals, setAnimals]     = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    const [logs, anims] = await Promise.all([
      getMilkHistory(user.uid, 7),
      getMyAnimals(user.uid),
    ]);
    if (logs.success)  setMilkLogs(logs.logs);
    if (anims.success) setAnimals(anims.animals);
    setIsLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addLog = useCallback(async (data) => {
    if (!user) return { success: false };
    const result = await logMilk(user.uid, data);
    if (result.success) load(); // refresh
    return result;
  }, [user, load]);

  const addNewAnimal = useCallback(async (data) => {
    if (!user) return { success: false };
    const result = await addAnimal(user.uid, data);
    if (result.success) load();
    return result;
  }, [user, load]);

  // Weekly totals for chart — group by day with litres field
  const weeklyTotals = milkLogs.map(log => ({
    day: new Date(log.date?.toDate?.() || log.date).toLocaleDateString('en', { weekday: 'short' }),
    litres: log.litres || (log.amLiters || 0) + (log.pmLiters || 0),
    total: (log.amLiters || 0) + (log.pmLiters || 0),
    earnings: log.totalEarnings || 0,
  }));

  const totalThisWeek    = weeklyTotals.reduce((s, d) => s + d.litres, 0);
  const earningsThisWeek = weeklyTotals.reduce((s, d) => s + d.earnings, 0);

  // Action wrappers that throw on failure (for use with try/catch in screens)
  const logMilkAction = useCallback(async (data) => {
    const result = await addLog(data);
    if (!result.success) throw new Error(result.error || 'Failed to log milk');
  }, [addLog]);

  const addAnimalAction = useCallback(async (data) => {
    const result = await addNewAnimal(data);
    if (!result.success) throw new Error(result.error || 'Failed to add animal');
  }, [addNewAnimal]);

  return {
    milkLogs, animals, isLoading,
    weeklyTotals, totalThisWeek, earningsThisWeek,
    addLog, addNewAnimal,
    // Aliases expected by DairySupportScreen
    logMilk: logMilkAction,
    addAnimal: addAnimalAction,
    updateAnimal, scheduleAI,
    refresh: load,
  };
}
