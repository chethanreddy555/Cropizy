// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Order Service
//  Handles order creation, status updates, real-time tracking
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, updateDoc, getDoc, getDocs,
  query, where, orderBy, limit, onSnapshot, serverTimestamp
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS, ORDER_STATUS } from '../schema';

const COL = COLLECTIONS.ORDERS;

/* ─── Create order ──────────────────────────────────────────────────────────── */
export async function createOrder(buyerId, listing, qty, options = {}) {
  const PLATFORM_FEE_PERCENT = 0.02; // 2%
  const totalAmount = listing.pricePerUnit * qty;
  const platformFee = Math.round(totalAmount * PLATFORM_FEE_PERCENT);

  const order = {
    matchId:          options.matchId || null,
    sellerId:         listing.sellerId,
    buyerId,
    listingId:        listing.id,
    section:          listing.section,
    category:         listing.category,
    title:            listing.title,
    quantityKg:       qty,
    pricePerKg:       listing.pricePerUnit,
    totalAmount,
    platformFee,
    netPayable:       totalAmount + platformFee,
    status:           ORDER_STATUS.PENDING,
    paymentStatus:    'pending',
    paymentMethod:    options.paymentMethod || 'upi',
    transportBookingId: null,
    deliveryAddress:  options.deliveryAddress || '',
    notes:            options.notes || '',
    createdAt:        serverTimestamp(),
    updatedAt:        serverTimestamp(),
  };

  const ref = await addDoc(collection(db, COL), order);
  return { success: true, orderId: ref.id };
}

/* ─── Get order ─────────────────────────────────────────────────────────────── */
export async function getOrder(orderId) {
  try {
    const snap = await getDoc(doc(db, COL, orderId));
    if (!snap.exists()) return { success: false, error: 'Order not found' };
    return { success: true, order: { id: snap.id, ...snap.data() } };
  } catch (err) {
    console.error('[orderService] getOrder:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Real-time orders for buyer ────────────────────────────────────────────── */
export function subscribeBuyerOrders(uid, callback) {
  const q = query(
    collection(db, COL),
    where('buyerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, err => { console.error('[orderService] subscribeBuyerOrders:', err); });
}

/* ─── Real-time orders for seller ──────────────────────────────────────────── */
export function subscribeSellerOrders(uid, callback) {
  const q = query(
    collection(db, COL),
    where('sellerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, err => { console.error('[orderService] subscribeSellerOrders:', err); });
}

/* ─── Update order status ───────────────────────────────────────────────────── */
export async function updateOrderStatus(orderId, status) {
  try {
    await updateDoc(doc(db, COL, orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[orderService] updateOrderStatus:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Confirm order (seller action) ────────────────────────────────────────── */
export async function confirmOrder(orderId) {
  return updateOrderStatus(orderId, ORDER_STATUS.CONFIRMED);
}

/* ─── Mark order in transit ─────────────────────────────────────────────────── */
export async function markOrderInTransit(orderId, transportBookingId) {
  try {
    await updateDoc(doc(db, COL, orderId), {
      status: ORDER_STATUS.IN_TRANSIT,
      transportBookingId,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[orderService] markOrderInTransit:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Mark order delivered ──────────────────────────────────────────────────── */
export async function markOrderDelivered(orderId) {
  return updateOrderStatus(orderId, ORDER_STATUS.DELIVERED);
}

/* ─── Raise dispute on order ────────────────────────────────────────────────── */
export async function raiseOrderDispute(orderId) {
  return updateOrderStatus(orderId, ORDER_STATUS.DISPUTED);
}

/* ─── Cancel order ──────────────────────────────────────────────────────────── */
export async function cancelOrder(orderId) {
  return updateOrderStatus(orderId, ORDER_STATUS.CANCELLED);
}

/* ─── Get orders by status ──────────────────────────────────────────────────── */
export async function getOrdersByStatus(uid, role, status) {
  const field = role === 'buyer' ? 'buyerId' : 'sellerId';
  try {
    const q = query(
      collection(db, COL),
      where(field, '==', uid),
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return { success: true, orders: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[orderService] getOrdersByStatus:', err);
    return { success: false, orders: [], error: err.message };
  }
}
