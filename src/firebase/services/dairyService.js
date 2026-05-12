// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Dairy Service
//  Milk logs, animal records, breeding management
// ──────────────────────────────────────────────────────────────────────────────

import {
  collection, doc, addDoc, updateDoc, setDoc, getDocs, getDoc,
  query, where, orderBy, limit, serverTimestamp
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../schema';

const DAIRY_COL   = COLLECTIONS.DAIRY_LOGS;
const ANIMALS_COL = COLLECTIONS.ANIMALS;

/* ─── Log milk collection ───────────────────────────────────────────────────── */
export async function logMilk(uid, data) {
  const totalLiters   = Number(data.amLiters) + Number(data.pmLiters);
  const ratePerLiter  = Number(data.ratePerLiter || 38);
  const totalEarnings = Math.round(totalLiters * ratePerLiter);

  const log = {
    farmerId:      uid,
    date:          data.date || serverTimestamp(),
    amLiters:      Number(data.amLiters),
    pmLiters:      Number(data.pmLiters),
    fatPercent:    Number(data.fatPercent || 0),
    snfPercent:    Number(data.snfPercent || 0),
    ratePerLiter,
    totalEarnings,
    createdAt:     serverTimestamp(),
  };

  const ref = await addDoc(collection(db, DAIRY_COL), log);
  return { success: true, logId: ref.id, totalLiters, totalEarnings };
}

/* ─── Get milk history ──────────────────────────────────────────────────────── */
export async function getMilkHistory(uid, days = 7) {
  try {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const q = query(
      collection(db, DAIRY_COL),
      where('farmerId', '==', uid),
      where('date', '>=', since),
      orderBy('date', 'desc'),
      limit(days)
    );
    const snap = await getDocs(q);
    return { success: true, logs: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[dairyService] getMilkHistory:', err);
    return { success: false, logs: [], error: err.message };
  }
}

/* ─── Add animal ────────────────────────────────────────────────────────────── */
export async function addAnimal(uid, data) {
  const animal = {
    farmerId:    uid,
    name:        data.name,
    species:     data.species || 'cow',
    breed:       data.breed || '',
    age:         data.age || '',
    isPregnant:  data.isPregnant || false,
    gestationDays: data.gestationDays || null,
    lastHeatDate:  data.lastHeatDate || null,
    nextHeatDate:  data.nextHeatDate || null,
    lastAIDate:    data.lastAIDate || null,
    vaccinations:  data.vaccinations || [],
    healthCard:    null,
    createdAt:     serverTimestamp(),
  };
  const ref = await addDoc(collection(db, ANIMALS_COL), animal);
  return { success: true, animalId: ref.id };
}

/* ─── Get my animals ────────────────────────────────────────────────────────── */
export async function getMyAnimals(uid) {
  try {
    const q = query(
      collection(db, ANIMALS_COL),
      where('farmerId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return { success: true, animals: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    console.error('[dairyService] getMyAnimals:', err);
    return { success: false, animals: [], error: err.message };
  }
}

/* ─── Update animal ─────────────────────────────────────────────────────────── */
export async function updateAnimal(animalId, updates) {
  try {
    await updateDoc(doc(db, ANIMALS_COL, animalId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error('[dairyService] updateAnimal:', err);
    return { success: false, error: err.message };
  }
}

/* ─── Schedule AI (record next heat/AI booking) ─────────────────────────────── */
export async function scheduleAI(animalId, aiDate, breedName) {
  return updateAnimal(animalId, {
    lastAIDate:   aiDate,
    nextHeatDate: null, // clear after booking
    aiBreed:      breedName,
  });
}
