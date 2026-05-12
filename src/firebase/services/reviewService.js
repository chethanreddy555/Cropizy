// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Review Service
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, updateDoc, getDocs,
  query, where, orderBy, limit, serverTimestamp, increment, runTransaction
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../schema';

const COL = COLLECTIONS.REVIEWS;

/* ─── Submit review ─────────────────────────────────────────────────────────── */
export async function submitReview(reviewerId, reviewerName, data) {
  try {
    await runTransaction(db, async (txn) => {
      // Add review doc
      const reviewRef = doc(collection(db, COL));
      txn.set(reviewRef, {
        reviewerId,
        reviewerName,
        revieweeId: data.revieweeId,
        orderId:    data.orderId || null,
        bookingId:  data.bookingId || null,
        section:    data.section,
        stars:      data.stars,
        tags:       data.tags || [],
        comment:    data.comment || '',
        createdAt:  serverTimestamp(),
      });

      // Update reviewee's aggregate rating
      const userRef = doc(db, COLLECTIONS.USERS, data.revieweeId);
      txn.update(userRef, {
        totalRatings: increment(1),
        // NOTE: rating average must be computed via Cloud Function for accuracy
      });
    });
    return { success: true };
  } catch (err) {
    console.error('[reviewService] submitReview:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Get reviews for a user ────────────────────────────────────────────────── */
export async function getUserReviews(uid, pageSize = 20) {
  try {
    const q = query(
      collection(db, COL),
      where('revieweeId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );
    const snap = await getDocs(q);
    const reviews = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return { success: true, reviews };
  } catch (err) {
    console.error('[reviewService] getUserReviews:', err);
    return { success: false, reviews: [], error: err.message };
  }
}

/* ─── Get reviews I've given ────────────────────────────────────────────────── */
export async function getMyGivenReviews(uid) {
  try {
    const q = query(
      collection(db, COL),
      where('reviewerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return { success: true, reviews: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[reviewService] getMyGivenReviews:', err);
    return { success: false, reviews: [], error: err.message };
  }
}

/* ─── Get pending reviews for user ─────────────────────────────────────────── */
// Finds delivered orders where the user hasn't reviewed yet
export async function getPendingReviews(uid, role = 'buyer') {
  try {
    const field = role === 'buyer' ? 'buyerId' : 'sellerId';
    const q = query(
      collection(db, COLLECTIONS.ORDERS),
      where(field, '==', uid),
      where('status', '==', 'delivered'),
      orderBy('updatedAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    const orders = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    // Filter out already-reviewed
    const reviewedQ = query(
      collection(db, COL),
      where('reviewerId', '==', uid),
    );
    const reviewedSnap = await getDocs(reviewedQ);
    const reviewedOrderIds = new Set(reviewedSnap.docs.map(d => d.data().orderId));

    const pending = orders.filter(o => !reviewedOrderIds.has(o.id));
    return { success: true, pending };
  } catch (err) {
    console.error('[reviewService] getPendingReviews:', err);
    return { success: false, pending: [], error: err.message };
  }
}
