// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Dispute Service
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, updateDoc, getDocs,
  query, where, orderBy, serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config';
import { COLLECTIONS } from '../schema';

const COL = COLLECTIONS.DISPUTES;

/* ─── Generate case ID ──────────────────────────────────────────────────────── */
function generateCaseId() {
  const d   = new Date();
  const date = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DIS-${date}-${rand}`;
}

/* ─── Raise dispute ─────────────────────────────────────────────────────────── */
export async function raiseDispute(uid, data, evidenceUris = []) {
  // Upload evidence
  const evidenceUrls = [];
  for (let i = 0; i < evidenceUris.length; i++) {
    try {
      const response = await fetch(evidenceUris[i]);
      const blob     = await response.blob();
      const path     = `disputes/${uid}/${Date.now()}_${i}.jpg`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, blob);
      const url = await getDownloadURL(storageRef);
      evidenceUrls.push(url);
    } catch (err) {
      console.error('[disputeService] evidence upload:', err);
    }
  }

  const dispute = {
    caseId:        generateCaseId(),
    raisedBy:      uid,
    againstUserId: data.againstUserId,
    orderId:       data.orderId || null,
    bookingId:     data.bookingId || null,
    issueType:     data.issueType,
    description:   data.description,
    evidenceUrls,
    status:        'open',
    resolution:    null,
    refundAmount:  null,
    timeline: [{
      event: 'Dispute raised',
      date:  serverTimestamp(),
      actor: 'user',
    }],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, COL), dispute);
  return { success: true, disputeId: docRef.id, caseId: dispute.caseId };
}

/* ─── Get my disputes ───────────────────────────────────────────────────────── */
export async function getMyDisputes(uid) {
  try {
    const q = query(
      collection(db, COL),
      where('raisedBy', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return { success: true, disputes: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[disputeService] getMyDisputes:', err);
    return { success: false, disputes: [], error: err.message };
  }
}

/* ─── Update dispute status (admin/cloud function) ──────────────────────────── */
export async function updateDisputeStatus(disputeId, status, resolution = null, refundAmount = null) {
  try {
    await updateDoc(doc(db, COL, disputeId), {
      status,
      resolution,
      refundAmount,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[disputeService] updateDisputeStatus:', err);
    return { success: false, error: err.message };
  }
}
