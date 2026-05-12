// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Firebase Cloud Functions
//  Deploy with: firebase deploy --only functions
//  Node 18+, Firebase Functions v2
// ──────────────────────────────────────────────────────────────────────────────

const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { onSchedule }    = require('firebase-functions/v2/scheduler');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();
const db  = getFirestore();
const fcm = getMessaging();

// ── Security helpers ──────────────────────────────────────────────────────────

/**
 * Verify the caller is authenticated. Throws unauthenticated if not.
 * Call at the start of every onCall handler.
 */
function requireAuth(request) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'You must be signed in to call this function.');
  }
}

/**
 * Verify the caller is an admin (has adminUsers/{uid} doc with role:'admin').
 * Used for privileged callable functions.
 */
async function requireAdmin(request) {
  requireAuth(request);
  const adminDoc = await db.collection('adminUsers').doc(request.auth.uid).get();
  if (!adminDoc.exists() || adminDoc.data()?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admin access required.');
  }
}

/**
 * Simple in-memory rate limiter per UID.
 * Limits a given callable to maxCalls per windowMs.
 * For production, use Firestore-backed rate limiting instead.
 */
const rateLimitStore = {};
function checkRateLimit(uid, action, maxCalls = 10, windowMs = 60_000) {
  const key = `${uid}:${action}`;
  const now = Date.now();
  if (!rateLimitStore[key]) rateLimitStore[key] = [];
  rateLimitStore[key] = rateLimitStore[key].filter(t => now - t < windowMs);
  if (rateLimitStore[key].length >= maxCalls) {
    throw new HttpsError('resource-exhausted', 'Too many requests. Please wait and try again.');
  }
  rateLimitStore[key].push(now);
}

/**
 * Sanitise a string — strip HTML tags and limit length.
 */
function sanitizeString(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

/**
 * Validate a positive number within a range.
 */
function requirePositiveNumber(value, name, min = 0, max = Infinity) {
  const n = Number(value);
  if (!isFinite(n) || n < min || n > max) {
    throw new HttpsError('invalid-argument', `${name} must be a number between ${min} and ${max}.`);
  }
  return n;
}

/* ──────────────────────────────────────────────────────────────────────────────
   MATCHING ALGORITHM
   Triggered when a new listing or request is created.
   Scores compatibility 0-100 based on crop/section/price/location.
────────────────────────────────────────────────────────────────────────────── */

exports.onNewListing = onDocumentCreated('listings/{listingId}', async (event) => {
  const listing   = event.data.data();
  const listingId = event.params.listingId;

  // Find matching active requests
  const requestsSnap = await db.collection('requests')
    .where('status', '==', 'active')
    .where('section', '==', listing.section)
    .where('category', '==', listing.category)
    .get();

  const batch = db.batch();

  for (const reqDoc of requestsSnap.docs) {
    const req = reqDoc.data();

    // Skip own requests
    if (req.buyerId === listing.sellerId) continue;

    // ── Score calculation ──────────────────────────────────────────────
    let score = 0;

    // Section + category match (already filtered) = 40 pts
    score += 40;

    // Price match: listing price <= buyer budget = 30 pts
    if (listing.pricePerUnit <= req.maxBudgetPerUnit) {
      const ratio = listing.pricePerUnit / req.maxBudgetPerUnit;
      score += Math.round(30 * (1 - ratio * 0.3));
    }

    // Quantity match: listing qty >= request qty = 20 pts
    if (listing.availableQty >= req.quantityNeeded) score += 20;
    else if (listing.availableQty >= req.quantityNeeded * 0.7) score += 10;

    // State match = 10 pts
    if (listing.sellerState === req.deliveryState) score += 10;

    if (score < 50) continue; // below threshold — skip

    // Create match document
    const matchRef = db.collection('matches').doc();
    batch.set(matchRef, {
      listingId,
      requestId:         reqDoc.id,
      sellerId:          listing.sellerId,
      buyerId:           req.buyerId,
      matchScore:        score,
      pricePerUnit:      listing.pricePerUnit,
      quantityAvailable: listing.availableQty,
      quantityRequested: req.quantityNeeded,
      status:            'pending',
      sellerAccepted:    false,
      buyerAccepted:     false,
      createdAt:         FieldValue.serverTimestamp(),
      updatedAt:         FieldValue.serverTimestamp(),
    });

    // Update counters
    batch.update(reqDoc.ref, { matchCount: FieldValue.increment(1) });
    batch.update(db.collection('listings').doc(listingId), {
      matchCount: FieldValue.increment(1),
    });

    // Send push notification to buyer
    const buyerSnap = await db.collection('users').doc(req.buyerId).get();
    const fcmToken  = buyerSnap.data()?.fcmToken;
    if (fcmToken) {
      await sendPushNotification(fcmToken, {
        title: `🎯 New Match Found!`,
        body:  `${listing.title} from ${listing.sellerName} matches your request`,
        data:  { screen: 'Matches', matchId: matchRef.id },
      });
    }

    // Notify seller too
    const sellerSnap = await db.collection('users').doc(listing.sellerId).get();
    const sellerToken = sellerSnap.data()?.fcmToken;
    if (sellerToken) {
      await sendPushNotification(sellerToken, {
        title: `🎯 Buyer Found!`,
        body:  `${req.buyerName} is looking for ${listing.title}`,
        data:  { screen: 'Matches', matchId: matchRef.id },
      });
    }
  }

  await batch.commit();
});

/* ──────────────────────────────────────────────────────────────────────────────
   MATCH ON NEW REQUEST (symmetric to above)
────────────────────────────────────────────────────────────────────────────── */

exports.onNewRequest = onDocumentCreated('requests/{requestId}', async (event) => {
  const req       = event.data.data();
  const requestId = event.params.requestId;

  const listingsSnap = await db.collection('listings')
    .where('status', '==', 'active')
    .where('section', '==', req.section)
    .where('category', '==', req.category)
    .get();

  const batch = db.batch();

  for (const listDoc of listingsSnap.docs) {
    const listing = listDoc.data();
    if (listing.sellerId === req.buyerId) continue;

    let score = 40;
    if (listing.pricePerUnit <= req.maxBudgetPerUnit) {
      score += Math.round(30 * (1 - (listing.pricePerUnit / req.maxBudgetPerUnit) * 0.3));
    }
    if (listing.availableQty >= req.quantityNeeded) score += 20;
    else if (listing.availableQty >= req.quantityNeeded * 0.7) score += 10;
    if (listing.sellerState === req.deliveryState) score += 10;

    if (score < 50) continue;

    const matchRef = db.collection('matches').doc();
    batch.set(matchRef, {
      listingId:         listDoc.id,
      requestId,
      sellerId:          listing.sellerId,
      buyerId:           req.buyerId,
      matchScore:        score,
      pricePerUnit:      listing.pricePerUnit,
      quantityAvailable: listing.availableQty,
      quantityRequested: req.quantityNeeded,
      status:            'pending',
      sellerAccepted:    false,
      buyerAccepted:     false,
      createdAt:         FieldValue.serverTimestamp(),
      updatedAt:         FieldValue.serverTimestamp(),
    });

    batch.update(db.collection('requests').doc(requestId), {
      matchCount: FieldValue.increment(1),
    });
    batch.update(listDoc.ref, { matchCount: FieldValue.increment(1) });
  }

  await batch.commit();
});

/* ──────────────────────────────────────────────────────────────────────────────
   ORDER PLACED — notify seller + add earnings ledger entry
────────────────────────────────────────────────────────────────────────────── */

exports.onOrderCreated = onDocumentCreated('orders/{orderId}', async (event) => {
  const order   = event.data.data();
  const orderId = event.params.orderId;

  // Notify seller
  const sellerSnap = await db.collection('users').doc(order.sellerId).get();
  const fcmToken   = sellerSnap.data()?.fcmToken;
  if (fcmToken) {
    await sendPushNotification(fcmToken, {
      title: `📦 New Order Received!`,
      body:  `${order.quantityKg} kg of ${order.title} • ₹${order.totalAmount.toLocaleString()}`,
      data:  { screen: 'OrderDetail', orderId },
    });
  }

  // Add notification to seller's subcollection
  await db.collection('users').doc(order.sellerId)
    .collection('notifications').add({
      type:      'order',
      title:     'New Order Received!',
      body:      `${order.quantityKg} kg • ₹${order.totalAmount}`,
      data:      { orderId },
      isRead:    false,
      createdAt: FieldValue.serverTimestamp(),
    });
});

/* ──────────────────────────────────────────────────────────────────────────────
   ORDER DELIVERED — add to earnings ledger, prompt review
────────────────────────────────────────────────────────────────────────────── */

exports.onOrderDelivered = onDocumentUpdated('orders/{orderId}', async (event) => {
  const before = event.data.before.data();
  const after  = event.data.after.data();
  const orderId = event.params.orderId;

  if (before.status === after.status) return;
  if (after.status !== 'delivered') return;

  const PLATFORM_FEE = 0.02;
  const gross        = after.totalAmount;
  const platformFee  = Math.round(gross * PLATFORM_FEE);
  const net          = gross - platformFee;
  const month        = new Date().toISOString().slice(0, 7);

  // Add seller earning
  await db.collection('earningsLedger').add({
    userId:      after.sellerId,
    orderId,
    type:        'sale',
    grossAmount: gross,
    platformFee,
    netAmount:   net,
    status:      'pending',
    paidAt:      null,
    month,
    createdAt:   FieldValue.serverTimestamp(),
  });

  // Notify seller
  const sellerSnap = await db.collection('users').doc(after.sellerId).get();
  const token      = sellerSnap.data()?.fcmToken;
  if (token) {
    await sendPushNotification(token, {
      title: '✅ Payment Confirmed!',
      body:  `₹${net} earned from ${after.title} delivery`,
      data:  { screen: 'Earnings', orderId },
    });
  }

  // Prompt buyer to review
  const buyerSnap = await db.collection('users').doc(after.buyerId).get();
  const buyerToken = buyerSnap.data()?.fcmToken;
  if (buyerToken) {
    await sendPushNotification(buyerToken, {
      title: '⭐ Rate Your Experience',
      body:  `How was your purchase of ${after.title}?`,
      data:  { screen: 'RateReview', orderId },
    });
  }

  // Add review notification to buyer
  await db.collection('users').doc(after.buyerId)
    .collection('notifications').add({
      type:      'reminder',
      title:     'Rate your purchase',
      body:      `Share your experience for ${after.title}`,
      data:      { orderId, screen: 'RateReview' },
      isRead:    false,
      createdAt: FieldValue.serverTimestamp(),
    });
});

/* ──────────────────────────────────────────────────────────────────────────────
   RATING AGGREGATION — update user's average rating when a review is created
────────────────────────────────────────────────────────────────────────────── */

exports.onReviewCreated = onDocumentCreated('reviews/{reviewId}', async (event) => {
  const review     = event.data.data();
  const revieweeId = review.revieweeId;

  // Recalculate average
  const reviewsSnap = await db.collection('reviews')
    .where('revieweeId', '==', revieweeId)
    .get();

  let total = 0;
  reviewsSnap.docs.forEach(d => { total += d.data().stars; });
  const avg = reviewsSnap.size > 0 ? (total / reviewsSnap.size).toFixed(1) : 0;

  await db.collection('users').doc(revieweeId).update({
    rating:       parseFloat(avg),
    totalRatings: reviewsSnap.size,
  });
});

/* ──────────────────────────────────────────────────────────────────────────────
   SCHEDULED — expire old listings & requests daily at 1am IST
────────────────────────────────────────────────────────────────────────────── */

exports.expireOldItems = onSchedule('0 1 * * *', async () => {
  const now = new Date();

  // Expire listings
  const listingsSnap = await db.collection('listings')
    .where('status', '==', 'active')
    .where('expiresAt', '<', now)
    .get();

  const batch1 = db.batch();
  listingsSnap.docs.forEach(d => {
    batch1.update(d.ref, { status: 'expired' });
  });
  await batch1.commit();

  // Expire requests
  const requestsSnap = await db.collection('requests')
    .where('status', '==', 'active')
    .where('expiresAt', '<', now)
    .get();

  const batch2 = db.batch();
  requestsSnap.docs.forEach(d => {
    batch2.update(d.ref, { status: 'expired' });
  });
  await batch2.commit();

  console.log(`[CRON] Expired ${listingsSnap.size} listings, ${requestsSnap.size} requests`);
});

/* ──────────────────────────────────────────────────────────────────────────────
   SCHEDULED — mark earnings as "ready_for_payout" (weekly on Monday)
   ⚠️  SECURITY NOTE: This does NOT auto-mark as 'paid'.
   Actual disbursement must go through Razorpay Payout API (manual or via admin).
   This scheduler only flags entries that are eligible so the admin panel can
   batch-initiate Razorpay transfers. This prevents accidental double-payment.
────────────────────────────────────────────────────────────────────────────── */

exports.processPendingPayouts = onSchedule('0 9 * * 1', async () => {
  // Only flag entries older than 7 days (gives dispute window time to close)
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);

  const snap = await db.collection('earningsLedger')
    .where('status', '==', 'pending')
    .where('createdAt', '<', cutoff)
    .get();

  const batch = db.batch();

  snap.docs.forEach(d => {
    batch.update(d.ref, { status: 'ready_for_payout', flaggedAt: FieldValue.serverTimestamp() });
  });

  await batch.commit();
  console.log(`[CRON] Flagged ${snap.size} ledger entries as ready_for_payout`);
});

/* ──────────────────────────────────────────────────────────────────────────────
   SCHEDULED — heat cycle reminders for livestock (daily at 7am IST)
────────────────────────────────────────────────────────────────────────────── */

exports.sendHeatReminders = onSchedule('0 7 * * *', async () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);

  const animalsSnap = await db.collection('animals')
    .where('nextHeatDate', '>=', tomorrow)
    .where('nextHeatDate', '<=', dayAfter)
    .get();

  for (const animalDoc of animalsSnap.docs) {
    const animal  = animalDoc.data();
    const userSnap = await db.collection('users').doc(animal.farmerId).get();
    const token   = userSnap.data()?.fcmToken;
    if (!token) continue;

    await sendPushNotification(token, {
      title: `🐄 Heat Alert: ${animal.name}`,
      body:  `${animal.name} is expected to be in heat tomorrow. Schedule AI now!`,
      data:  { screen: 'BreedingServices', animalId: animalDoc.id },
    });

    await db.collection('users').doc(animal.farmerId)
      .collection('notifications').add({
        type:      'reminder',
        title:     `Heat Alert: ${animal.name}`,
        body:      'Expected heat cycle tomorrow — schedule AI insemination',
        data:      { animalId: animalDoc.id, screen: 'BreedingServices' },
        isRead:    false,
        createdAt: FieldValue.serverTimestamp(),
      });
  }
});

/* ──────────────────────────────────────────────────────────────────────────────
   CALLABLE — boost expiry cleanup (called from app)
   Security: requires auth + rate-limited to 5 calls/min per user
────────────────────────────────────────────────────────────────────────────── */

exports.removeExpiredBoosts = onCall(async (request) => {
  // Only authenticated users can trigger this
  requireAuth(request);
  checkRateLimit(request.auth.uid, 'removeExpiredBoosts', 5, 60_000);

  const now = new Date();
  const snap = await db.collection('listings')
    .where('isBoosted', '==', true)
    .where('boostExpiresAt', '<', now)
    .get();

  // Only remove boosts on listings the caller owns (not all listings)
  const batch = db.batch();
  let removed = 0;
  snap.docs.forEach(d => {
    if (d.data().sellerId === request.auth.uid) {
      batch.update(d.ref, { isBoosted: false, boostExpiresAt: null });
      removed++;
    }
  });
  await batch.commit();

  return { removed };
});

/* ──────────────────────────────────────────────────────────────────────────────
   CALLABLE — get mandi prices (fetches from AGMARKNET-compatible API)
   Security: requires auth + input validation + rate-limited
────────────────────────────────────────────────────────────────────────────── */

exports.fetchMandiPrices = onCall(async (request) => {
  requireAuth(request);
  checkRateLimit(request.auth.uid, 'fetchMandiPrices', 20, 60_000);

  // Validate + sanitize inputs
  const crop  = sanitizeString(request.data?.crop, 100);
  const state = sanitizeString(request.data?.state, 100);

  if (!crop || !state) {
    throw new HttpsError('invalid-argument', 'crop and state are required.');
  }

  // TODO: Replace with real AGMARKNET API integration
  // API: https://enam.gov.in/web/  or  data.gov.in commodity prices
  // Example: const res = await fetch(`https://api.data.gov.in/resource/...?api-key=${MANDI_API_KEY}&filters[commodity]=${crop}&filters[state]=${state}`);
  return {
    success: true,
    message: 'Connect AGMARKNET API key in Firebase env config',
    crop,
    state,
  };
});

/* ──────────────────────────────────────────────────────────────────────────────
   CALLABLE — admin: manually trigger payout disbursement for a single entry
   Security: admin only — checks adminUsers collection before acting
────────────────────────────────────────────────────────────────────────────── */

exports.adminDisburse = onCall(async (request) => {
  await requireAdmin(request); // throws if not admin

  const ledgerEntryId = sanitizeString(request.data?.ledgerEntryId, 64);
  if (!ledgerEntryId) {
    throw new HttpsError('invalid-argument', 'ledgerEntryId is required.');
  }

  const entryRef  = db.collection('earningsLedger').doc(ledgerEntryId);
  const entrySnap = await entryRef.get();

  if (!entrySnap.exists()) {
    throw new HttpsError('not-found', 'Ledger entry not found.');
  }

  const entry = entrySnap.data();
  if (entry.status !== 'ready_for_payout') {
    throw new HttpsError('failed-precondition', `Entry status is '${entry.status}', expected 'ready_for_payout'.`);
  }

  // TODO: Call Razorpay Payout API here with entry.netAmount + user bank details
  // For now, mark as paid in Firestore (replace with real Razorpay integration)
  await entryRef.update({
    status:       'paid',
    paidAt:       FieldValue.serverTimestamp(),
    disbursedBy:  request.auth.uid,
  });

  return { success: true, ledgerEntryId };
});

/* ──────────────────────────────────────────────────────────────────────────────
   HELPER — send FCM push notification
────────────────────────────────────────────────────────────────────────────── */

async function sendPushNotification(token, { title, body, data = {} }) {
  try {
    await fcm.send({
      token,
      notification: { title, body },
      data:         Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
      android: {
        priority:     'high',
        notification: { sound: 'default', channelId: 'cropizy_default' },
      },
      apns: {
        payload: { aps: { sound: 'default', badge: 1 } },
      },
    });
  } catch (err) {
    console.error('[FCM] send failed:', err.message);
  }
}
