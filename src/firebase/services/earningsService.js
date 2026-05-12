// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Earnings Service
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, getDocs,
  query, where, orderBy, limit, serverTimestamp
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../schema';

const COL = COLLECTIONS.EARNINGS_LEDGER;

/* ─── Add earning entry ─────────────────────────────────────────────────────── */
// Typically called from Cloud Functions, but exposed for direct writes too
export async function addEarningEntry(userId, data) {
  const PLATFORM_FEE_PERCENT = 0.02;
  const platformFee = Math.round(data.grossAmount * PLATFORM_FEE_PERCENT);
  const netAmount   = data.grossAmount - platformFee;
  const month       = new Date().toISOString().slice(0, 7);

  const entry = {
    userId,
    orderId:    data.orderId || null,
    bookingId:  data.bookingId || null,
    type:       data.type || 'sale',
    grossAmount: data.grossAmount,
    platformFee,
    netAmount,
    status:     'pending',
    paidAt:     null,
    month,
    createdAt:  serverTimestamp(),
  };

  const ref = await addDoc(collection(db, COL), entry);
  return { success: true, entryId: ref.id, netAmount };
}

/* ─── Get monthly earnings ──────────────────────────────────────────────────── */
export async function getMonthlyEarnings(userId, monthsBack = 6) {
  try {
    const months = [];
    for (let i = 0; i < monthsBack; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      months.push(d.toISOString().slice(0, 7));
    }

    const q = query(
      collection(db, COL),
      where('userId', '==', userId),
      where('month', 'in', months),
      orderBy('month', 'desc')
    );
    const snap = await getDocs(q);

    // Aggregate by month
    const byMonth = {};
    snap.docs.forEach(d => {
      const e = d.data();
      if (!byMonth[e.month]) byMonth[e.month] = { gross: 0, net: 0, count: 0 };
      byMonth[e.month].gross += e.grossAmount;
      byMonth[e.month].net   += e.netAmount;
      byMonth[e.month].count += 1;
    });

    const result = months.map(m => ({
      month: m,
      label: new Date(m + '-01').toLocaleString('default', { month: 'short' }),
      gross: byMonth[m]?.gross || 0,
      net:   byMonth[m]?.net   || 0,
      count: byMonth[m]?.count || 0,
    })).reverse();

    return { success: true, data: result };
  } catch (err) {
    console.error('[earningsService] getMonthlyEarnings:', err);
    return { success: false, data: [], error: err.message };
  }
}

/* ─── Get transactions ──────────────────────────────────────────────────────── */
export async function getTransactions(userId, count = 30) {
  try {
    const q = query(
      collection(db, COL),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(count)
    );
    const snap = await getDocs(q);
    return { success: true, transactions: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[earningsService] getTransactions:', err);
    return { success: false, transactions: [], error: err.message };
  }
}

/* ─── Get earnings by category ──────────────────────────────────────────────── */
export async function getEarningsByCategory(userId, month = null) {
  try {
    const currentMonth = month || new Date().toISOString().slice(0, 7);
    const q = query(
      collection(db, COL),
      where('userId', '==', userId),
      where('month', '==', currentMonth)
    );
    const snap = await getDocs(q);
    const byType = {};
    snap.docs.forEach(d => {
      const e = d.data();
      if (!byType[e.type]) byType[e.type] = { gross: 0, net: 0, count: 0 };
      byType[e.type].gross += e.grossAmount;
      byType[e.type].net   += e.netAmount;
      byType[e.type].count += 1;
    });
    return { success: true, breakdown: byType };
  } catch (err) {
    console.error('[earningsService] getEarningsByCategory:', err);
    return { success: false, breakdown: {}, error: err.message };
  }
}
