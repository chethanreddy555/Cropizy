// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Mandi Price Service
//  Real-time market prices from Firestore (populated by Cloud Functions / AGMARKNET)
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, getDocs, query, where, orderBy, limit, onSnapshot
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../schema';

const COL = COLLECTIONS.MANDI_PRICES;

/* ─── Get prices for a crop ─────────────────────────────────────────────────── */
export async function getCropPrices(crop, state = null) {
  try {
    let q = query(
      collection(db, COL),
      where('crop', '==', crop),
      orderBy('date', 'desc'),
      limit(20)
    );
    if (state) q = query(q, where('state', '==', state));

    const snap = await getDocs(q);
    return { success: true, prices: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[mandiService] getCropPrices:', err);
    return { success: false, prices: [], error: err.message };
  }
}

/* ─── Subscribe to live prices ──────────────────────────────────────────────── */
export function subscribeMandiPrices(crop, callback) {
  const q = query(
    collection(db, COL),
    where('crop', '==', crop),
    orderBy('date', 'desc'),
    limit(10)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, err => { console.error('[mandiService] subscribeMandiPrices:', err); });
}

/* ─── Get top crops for a state ─────────────────────────────────────────────── */
export async function getTopCropPrices(state, count = 10) {
  try {
    const q = query(
      collection(db, COL),
      where('state', '==', state),
      orderBy('date', 'desc'),
      limit(count)
    );
    const snap = await getDocs(q);
    return { success: true, prices: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[mandiService] getTopCropPrices:', err);
    return { success: false, prices: [], error: err.message };
  }
}
