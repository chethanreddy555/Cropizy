// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — AuthContext
//  Handles: Firebase Phone OTP login, session persistence, auth state
// ──────────────────────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithCredential,
  PhoneAuthProvider,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { COLLECTIONS } from '../firebase/schema';

/* ─── Context ──────────────────────────────────────────────────────────────── */
const AuthContext = createContext(null);

/* ─── Provider ─────────────────────────────────────────────────────────────── */
export function AuthProvider({ children }) {
  const [user, setUser]                   = useState(null);   // Firebase Auth user
  const [userProfile, setUserProfile]     = useState(null);   // Firestore profile
  const [isLoading, setIsLoading]         = useState(true);   // initial auth check
  const [verificationId, setVerificationId] = useState(null); // OTP flow

  // ── Watch Firebase auth state ──────────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        await loadUserProfile(firebaseUser.uid);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  // ── Load Firestore profile ─────────────────────────────────────────────────
  const loadUserProfile = async (uid) => {
    try {
      const ref  = doc(db, COLLECTIONS.USERS, uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setUserProfile(snap.data());
      }
    } catch (err) {
      console.error('[AuthContext] loadUserProfile:', err);
    }
  };

  // ── Step 1: Send OTP ───────────────────────────────────────────────────────
  // NOTE: Expo does NOT support recaptchaVerifier directly.
  // Use expo-firebase-recaptcha or a custom flow.
  // The verifier must be created in the screen and passed here.
  const sendOTP = useCallback(async (phoneNumber, recaptchaVerifier) => {
    try {
      const provider = new PhoneAuthProvider(auth);
      const vid = await provider.verifyPhoneNumber(phoneNumber, recaptchaVerifier);
      setVerificationId(vid);
      return { success: true };
    } catch (err) {
      console.error('[AuthContext] sendOTP:', err);
      return { success: false, error: err.message };
    }
  }, []);

  // ── Step 2: Verify OTP ─────────────────────────────────────────────────────
  const verifyOTP = useCallback(async (otp) => {
    if (!verificationId) return { success: false, error: 'No verification session' };
    try {
      const credential = PhoneAuthProvider.credential(verificationId, otp);
      const result     = await signInWithCredential(auth, credential);
      const uid        = result.user.uid;

      // Check if user has a Firestore profile already
      const ref  = doc(db, COLLECTIONS.USERS, uid);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        // New user — create basic profile shell
        await setDoc(ref, {
          uid,
          phone:          result.user.phoneNumber,
          name:           '',
          avatar:         null,
          userType:       'farmer',
          language:       'hi',
          state:          '',
          district:       '',
          village:        '',
          farmSizeAcres:  null,
          isKYCVerified:  false,
          aadhaarVerified: false,
          phoneVerified:  true,
          fcmToken:       null,
          rating:         0,
          totalRatings:   0,
          isActive:       true,
          createdAt:      serverTimestamp(),
          updatedAt:      serverTimestamp(),
        });
        return { success: true, isNewUser: true };
      } else {
        setUserProfile(snap.data());
        return { success: true, isNewUser: false };
      }
    } catch (err) {
      console.error('[AuthContext] verifyOTP:', err);
      return { success: false, error: err.message };
    }
  }, [verificationId]);

  // ── Complete profile after signup ──────────────────────────────────────────
  const completeProfile = useCallback(async (profileData) => {
    if (!user) return { success: false, error: 'Not authenticated' };
    try {
      const ref = doc(db, COLLECTIONS.USERS, user.uid);
      const updates = {
        ...profileData,
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, updates, { merge: true });
      setUserProfile(prev => ({ ...prev, ...updates }));
      return { success: true };
    } catch (err) {
      console.error('[AuthContext] completeProfile:', err);
      return { success: false, error: err.message };
    }
  }, [user]);

  // ── Update FCM token ───────────────────────────────────────────────────────
  const updateFCMToken = useCallback(async (fcmToken) => {
    if (!user) return;
    try {
      await setDoc(
        doc(db, COLLECTIONS.USERS, user.uid),
        { fcmToken, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err) {
      console.error('[AuthContext] updateFCMToken:', err);
    }
  }, [user]);

  // ── Sign out ───────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
      setVerificationId(null);
    } catch (err) {
      console.error('[AuthContext] logout:', err);
    }
  }, []);

  // ── Refresh profile ────────────────────────────────────────────────────────
  const refreshProfile = useCallback(async () => {
    if (user) await loadUserProfile(user.uid);
  }, [user]);

  const value = {
    // State
    user,
    userProfile,
    isLoading,
    isAuthenticated: !!user,
    isProfileComplete: !!(userProfile?.name && userProfile?.state),

    // Auth actions
    sendOTP,
    verifyOTP,
    completeProfile,
    updateFCMToken,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ─── Hook ──────────────────────────────────────────────────────────────────── */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
