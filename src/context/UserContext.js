// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — UserContext
//  Handles: profile updates, earnings summary, notification count, real-time data
// ──────────────────────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  doc, updateDoc, onSnapshot, collection,
  query, where, orderBy, limit, serverTimestamp, getDocs
} from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { COLLECTIONS } from '../firebase/schema';
import { useAuth } from './AuthContext';

/* ─── Context ──────────────────────────────────────────────────────────────── */
const UserContext = createContext(null);

/* ─── Provider ─────────────────────────────────────────────────────────────── */
export function UserProvider({ children }) {
  const { user, userProfile, refreshProfile } = useAuth();

  const [notifications, setNotifications]         = useState([]);
  const [unreadCount, setUnreadCount]             = useState(0);
  const [earningsSummary, setEarningsSummary]     = useState(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // ── Real-time notifications listener ──────────────────────────────────────
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    const q = query(
      collection(db, COLLECTIONS.USERS, user.uid, 'notifications'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsub = onSnapshot(q, (snap) => {
      const notifs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.isRead).length);
    }, (err) => {
      console.error('[UserContext] notifications listener:', err);
    });

    return unsub;
  }, [user]);

  // ── Load earnings summary ──────────────────────────────────────────────────
  const loadEarningsSummary = useCallback(async () => {
    if (!user) return;
    try {
      const currentMonth = new Date().toISOString().slice(0, 7); // "2025-01"
      const q = query(
        collection(db, COLLECTIONS.EARNINGS_LEDGER),
        where('userId', '==', user.uid),
        where('month', '==', currentMonth)
      );
      const snap = await getDocs(q);
      let gross = 0, net = 0, pending = 0;
      snap.docs.forEach(d => {
        const entry = d.data();
        gross   += entry.grossAmount   || 0;
        net     += entry.netAmount     || 0;
        if (entry.status === 'pending') pending += entry.netAmount || 0;
      });
      setEarningsSummary({ gross, net, pending, month: currentMonth });
    } catch (err) {
      console.error('[UserContext] loadEarningsSummary:', err);
    }
  }, [user]);

  useEffect(() => { loadEarningsSummary(); }, [loadEarningsSummary]);

  // ── Update profile fields ──────────────────────────────────────────────────
  const updateProfile = useCallback(async (updates) => {
    if (!user) return { success: false, error: 'Not authenticated' };
    try {
      await updateDoc(doc(db, COLLECTIONS.USERS, user.uid), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
      return { success: true };
    } catch (err) {
      console.error('[UserContext] updateProfile:', err);
      return { success: false, error: err.message };
    }
  }, [user, refreshProfile]);

  // ── Upload avatar ──────────────────────────────────────────────────────────
  const uploadAvatar = useCallback(async (imageUri) => {
    if (!user) return { success: false, error: 'Not authenticated' };
    setIsUploadingAvatar(true);
    try {
      const response = await fetch(imageUri);
      const blob     = await response.blob();
      const path     = `avatars/${user.uid}.jpg`;
      const ref      = storageRef(storage, path);
      await uploadBytes(ref, blob);
      const url = await getDownloadURL(ref);
      await updateDoc(doc(db, COLLECTIONS.USERS, user.uid), {
        avatar:    url,
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
      return { success: true, url };
    } catch (err) {
      console.error('[UserContext] uploadAvatar:', err);
      return { success: false, error: err.message };
    } finally {
      setIsUploadingAvatar(false);
    }
  }, [user, refreshProfile]);

  // ── Mark notification as read ──────────────────────────────────────────────
  const markNotificationRead = useCallback(async (notifId) => {
    if (!user) return;
    try {
      await updateDoc(
        doc(db, COLLECTIONS.USERS, user.uid, 'notifications', notifId),
        { isRead: true }
      );
    } catch (err) {
      console.error('[UserContext] markNotificationRead:', err);
    }
  }, [user]);

  // ── Mark all notifications read ────────────────────────────────────────────
  const markAllNotificationsRead = useCallback(async () => {
    if (!user) return;
    try {
      const updates = notifications
        .filter(n => !n.isRead)
        .map(n => updateDoc(
          doc(db, COLLECTIONS.USERS, user.uid, 'notifications', n.id),
          { isRead: true }
        ));
      await Promise.all(updates);
    } catch (err) {
      console.error('[UserContext] markAllNotificationsRead:', err);
    }
  }, [user, notifications]);

  const value = {
    // State
    notifications,
    unreadCount,
    earningsSummary,
    isUploadingAvatar,

    // Actions
    updateProfile,
    uploadAvatar,
    markNotificationRead,
    markAllNotificationsRead,
    refreshEarnings: loadEarningsSummary,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

/* ─── Hook ──────────────────────────────────────────────────────────────────── */
export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
