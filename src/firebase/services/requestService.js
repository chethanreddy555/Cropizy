// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Request Service
//  Buyer buy-requests: create, list, real-time updates
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, updateDoc, getDocs, getDoc,
  query, where, orderBy, limit, onSnapshot, serverTimestamp
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../schema';

const COL = COLLECTIONS.REQUESTS;

/* ─── Create request ────────────────────────────────────────────────────────── */
export async function createRequest(uid, userProfile, data) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const request = {
    buyerId:           uid,
    buyerName:         userProfile.name,
    buyerPhone:        userProfile.phone,
    section:           data.section,
    category:          data.category,
    title:             data.title,
    quantityNeeded:    Number(data.quantityNeeded),
    unit:              data.unit || 'kg',
    maxBudgetPerUnit:  Number(data.maxBudgetPerUnit),
    deliveryState:     data.deliveryState || userProfile.state,
    deliveryDistrict:  data.deliveryDistrict || userProfile.district,
    neededBy:          data.neededBy || expiresAt,
    status:            'active',
    responseCount:     0,
    matchCount:        0,
    bestOffer:         null,
    createdAt:         serverTimestamp(),
    expiresAt,
  };

  const ref = await addDoc(collection(db, COL), request);
  return { success: true, requestId: ref.id };
}

/* ─── Subscribe my requests ─────────────────────────────────────────────────── */
export function subscribeMyRequests(uid, callback) {
  const q = query(
    collection(db, COL),
    where('buyerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, err => { console.error('[requestService] subscribeMyRequests:', err); });
}

/* ─── Get open requests (for sellers to see) ────────────────────────────────── */
export async function getOpenRequests({ section = null, state = null, category = null } = {}) {
  try {
    let q = query(
      collection(db, COL),
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    if (section)  q = query(q, where('section', '==', section));
    if (category) q = query(q, where('category', '==', category));
    if (state)    q = query(q, where('deliveryState', '==', state));

    const snap = await getDocs(q);
    return { success: true, requests: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[requestService] getOpenRequests:', err);
    return { success: false, requests: [], error: err.message };
  }
}

/* ─── Update request ────────────────────────────────────────────────────────── */
export async function updateRequest(requestId, updates) {
  try {
    await updateDoc(doc(db, COL, requestId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[requestService] updateRequest:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Repost expired request ────────────────────────────────────────────────── */
export async function repostRequest(requestId) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return updateRequest(requestId, {
    status: 'active',
    responseCount: 0,
    matchCount: 0,
    bestOffer: null,
    expiresAt,
  });
}

/* ─── Cancel request ────────────────────────────────────────────────────────── */
export async function cancelRequest(requestId) {
  return updateRequest(requestId, { status: 'cancelled' });
}
