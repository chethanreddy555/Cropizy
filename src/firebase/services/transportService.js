// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Transport Service
//  Bookings, transporter registration, real-time tracking
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, updateDoc, getDoc, getDocs, setDoc,
  query, where, orderBy, limit, onSnapshot, serverTimestamp
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../schema';

const BOOKINGS_COL    = COLLECTIONS.TRANSPORT_BOOKINGS;
const TRANSPORTER_COL = COLLECTIONS.TRANSPORTERS;

/* ─── Create transport booking ──────────────────────────────────────────────── */
export async function createTransportBooking(uid, data) {
  const booking = {
    farmerId:          uid,
    transporterId:     null,
    fromLocation:      data.fromLocation,
    toLocation:        data.toLocation,
    fromState:         data.fromState,
    toState:           data.toState,
    cargo:             data.cargo,
    weightTons:        Number(data.weightTons),
    vehicleType:       data.vehicleType,
    pickupDate:        data.pickupDate,
    estimatedDelivery: null,
    totalCost:         Number(data.totalCost || 0),
    platformFee:       Math.round(Number(data.totalCost || 0) * 0.03),
    status:            'searching',
    driverName:        null,
    driverPhone:       null,
    vehiclePlate:      null,
    trackingPercent:   0,
    createdAt:         serverTimestamp(),
    updatedAt:         serverTimestamp(),
  };

  const ref = await addDoc(collection(db, BOOKINGS_COL), booking);
  return { success: true, bookingId: ref.id };
}

/* ─── Subscribe my bookings (farmer) ───────────────────────────────────────── */
export function subscribeMyBookings(uid, callback) {
  const q = query(
    collection(db, BOOKINGS_COL),
    where('farmerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(30)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, err => { console.error('[transportService] subscribeMyBookings:', err); });
}

/* ─── Subscribe available jobs (transporter) ────────────────────────────────── */
export function subscribeAvailableJobs(callback) {
  const q = query(
    collection(db, BOOKINGS_COL),
    where('status', '==', 'searching'),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, err => { console.error('[transportService] subscribeAvailableJobs:', err); });
}

/* ─── Accept booking (transporter) ─────────────────────────────────────────── */
export async function acceptBooking(bookingId, transporterProfile) {
  try {
    await updateDoc(doc(db, BOOKINGS_COL, bookingId), {
      transporterId: transporterProfile.uid,
      driverName:    transporterProfile.name,
      driverPhone:   transporterProfile.phone,
      vehiclePlate:  transporterProfile.vehiclePlate || 'PB-XX-XXXX',
      status:        'confirmed',
      updatedAt:     serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[transportService] acceptBooking:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Update booking status ─────────────────────────────────────────────────── */
export async function updateBookingStatus(bookingId, status, extra = {}) {
  try {
    await updateDoc(doc(db, BOOKINGS_COL, bookingId), {
      status,
      ...extra,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[transportService] updateBookingStatus:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Update tracking percent ───────────────────────────────────────────────── */
export async function updateTracking(bookingId, percent) {
  return updateBookingStatus(bookingId, 'in_transit', { trackingPercent: percent });
}

/* ─── Register transporter ──────────────────────────────────────────────────── */
export async function registerTransporter(uid, data) {
  try {
    await setDoc(doc(db, TRANSPORTER_COL, uid), {
      uid,
      name:             data.name,
      phone:            data.phone,
      transporterType:  data.transporterType || 'individual',
      vehicleTypes:     data.vehicleTypes || [],
      licenseNumber:    data.licenseNumber || '',
      rcNumber:         data.rcNumber || '',
      operatingRoutes:  data.routes || [],
      isVerified:       false,
      isAvailable:      true,
      totalTrips:       0,
      rating:           0,
      createdAt:        serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[transportService] registerTransporter:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Get transporter profile ───────────────────────────────────────────────── */
export async function getTransporterProfile(uid) {
  try {
    const snap = await getDoc(doc(db, TRANSPORTER_COL, uid));
    if (!snap.exists()) return { success: false, isRegistered: false };
    return { success: true, isRegistered: true, profile: snap.data() };
  } catch (err) {
    console.error('[transportService] getTransporterProfile:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Estimate cost ─────────────────────────────────────────────────────────── */
export function estimateTransportCost({ weightTons, distanceKm, vehicleType }) {
  const BASE_RATE = {
    'Mini Truck':   25,
    'Pickup':       20,
    'Tractor':      15,
    'Medium Truck': 30,
    'Large Truck':  35,
    'Refrigerated': 55,
  };
  const rate = BASE_RATE[vehicleType] || 28;
  const cost = Math.round(weightTons * distanceKm * rate);
  return cost;
}
