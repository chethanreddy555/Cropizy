// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Listing Service
//  CRUD + real-time for crop/livestock/organic listings
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, where, orderBy, limit, onSnapshot, serverTimestamp,
  increment, startAfter, getCountFromServer
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config';
import { COLLECTIONS, LISTING_STATUS } from '../schema';

const COL = COLLECTIONS.LISTINGS;

/* ─── Create listing ────────────────────────────────────────────────────────── */
export async function createListing(uid, userProfile, data, imageUris = []) {
  // Upload images first
  const imageUrls = await uploadListingImages(uid, imageUris);

  const listing = {
    sellerId:       uid,
    sellerName:     userProfile.name,
    sellerPhone:    userProfile.phone,
    sellerState:    userProfile.state,
    section:        data.section,
    category:       data.category,
    title:          data.title,
    description:    data.description || '',
    images:         imageUrls,
    pricePerUnit:   Number(data.pricePerUnit),
    unit:           data.unit || 'kg',
    availableQty:   Number(data.availableQty),
    minOrderQty:    Number(data.minOrderQty || 1),
    isBoosted:      false,
    boostExpiresAt: null,
    status:         LISTING_STATUS.ACTIVE,
    viewCount:      0,
    inquiryCount:   0,
    matchCount:     0,
    isOrganic:      data.isOrganic || false,
    certifications: data.certifications || [],
    location:       data.location || { lat: 0, lng: 0 },
    createdAt:      serverTimestamp(),
    updatedAt:      serverTimestamp(),
    expiresAt:      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  };

  const ref = await addDoc(collection(db, COL), listing);
  return { success: true, listingId: ref.id };
}

/* ─── Upload listing images ─────────────────────────────────────────────────── */
async function uploadListingImages(uid, imageUris) {
  const urls = [];
  for (let i = 0; i < imageUris.length; i++) {
    try {
      const response = await fetch(imageUris[i]);
      const blob     = await response.blob();
      const path     = `listings/${uid}/${Date.now()}_${i}.jpg`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, blob);
      const url = await getDownloadURL(storageRef);
      urls.push(url);
    } catch (err) {
      console.error('[listingService] image upload error:', err);
    }
  }
  return urls;
}

/* ─── Get listings (paginated) ──────────────────────────────────────────────── */
export async function getListings({
  section = null,
  category = null,
  state = null,
  isOrganic = null,
  maxPrice = null,
  pageSize = 20,
  lastDoc = null,
} = {}) {
  try {
    let q = query(
      collection(db, COL),
      where('status', '==', LISTING_STATUS.ACTIVE),
      orderBy('isBoosted', 'desc'),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );

    if (section)   q = query(q, where('section', '==', section));
    if (category)  q = query(q, where('category', '==', category));
    if (state)     q = query(q, where('sellerState', '==', state));
    if (isOrganic) q = query(q, where('isOrganic', '==', true));
    if (lastDoc)   q = query(q, startAfter(lastDoc));

    const snap = await getDocs(q);
    const listings = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const hasMore  = snap.docs.length === pageSize;
    const lastVisible = snap.docs[snap.docs.length - 1] || null;

    return { success: true, listings, hasMore, lastVisible };
  } catch (err) {
    console.error('[listingService] getListings:', err);
    return { success: false, listings: [], error: err.message };
  }
}

/* ─── Get my listings (real-time) ──────────────────────────────────────────── */
export function subscribeMyListings(uid, callback) {
  const q = query(
    collection(db, COL),
    where('sellerId', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, snap => {
    const listings = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(listings);
  }, err => {
    console.error('[listingService] subscribeMyListings:', err);
    callback([]);
  });
}

/* ─── Get single listing ────────────────────────────────────────────────────── */
export async function getListing(listingId) {
  try {
    const snap = await getDoc(doc(db, COL, listingId));
    if (!snap.exists()) return { success: false, error: 'Not found' };
    // Increment view count
    updateDoc(doc(db, COL, listingId), { viewCount: increment(1) });
    return { success: true, listing: { id: snap.id, ...snap.data() } };
  } catch (err) {
    console.error('[listingService] getListing:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Update listing ────────────────────────────────────────────────────────── */
export async function updateListing(listingId, updates) {
  try {
    await updateDoc(doc(db, COL, listingId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[listingService] updateListing:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Toggle listing status ─────────────────────────────────────────────────── */
export async function toggleListingStatus(listingId, currentStatus) {
  const newStatus = currentStatus === LISTING_STATUS.ACTIVE
    ? LISTING_STATUS.PAUSED
    : LISTING_STATUS.ACTIVE;
  return updateListing(listingId, { status: newStatus });
}

/* ─── Mark listing as sold ──────────────────────────────────────────────────── */
export async function markListingSold(listingId) {
  return updateListing(listingId, { status: LISTING_STATUS.SOLD });
}

/* ─── Boost listing ─────────────────────────────────────────────────────────── */
export async function boostListing(listingId, days = 7) {
  const boostExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return updateListing(listingId, { isBoosted: true, boostExpiresAt });
}

/* ─── Delete listing ────────────────────────────────────────────────────────── */
export async function deleteListing(listingId) {
  try {
    await deleteDoc(doc(db, COL, listingId));
    return { success: true };
  } catch (err) {
    console.error('[listingService] deleteListing:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Search listings ───────────────────────────────────────────────────────── */
// Firestore doesn't support full-text search natively.
// For production, integrate Algolia or Typesense.
// This does a simple startsWith query on title field.
export async function searchListings(searchText, section = null) {
  try {
    const end = searchText + '';
    let q = query(
      collection(db, COL),
      where('status', '==', LISTING_STATUS.ACTIVE),
      where('title', '>=', searchText),
      where('title', '<=', end),
      limit(30)
    );
    if (section) q = query(q, where('section', '==', section));

    const snap = await getDocs(q);
    const listings = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return { success: true, listings };
  } catch (err) {
    console.error('[listingService] searchListings:', err);
    return { success: false, listings: [], error: err.message };
  }
}
