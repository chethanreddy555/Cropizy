// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — useTransport hook
// ──────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react';
import {
  subscribeMyBookings, subscribeAvailableJobs,
  createTransportBooking, acceptBooking,
  updateBookingStatus, updateTracking,
  registerTransporter, getTransporterProfile,
  estimateTransportCost
} from '../firebase/services/transportService';
import { useAuth } from '../context/AuthContext';

export function useMyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings]           = useState([]);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [isLoading, setIsLoading]         = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeMyBookings(user.uid, (data) => {
      setBookings(data);
      setIsLoading(false);
    });
    // Also subscribe to available jobs for transporter view
    const unsubJobs = subscribeAvailableJobs((jobs) => {
      setAvailableJobs(jobs);
    });
    return () => { unsub(); unsubJobs(); };
  }, [user]);

  const bookTransport = useCallback(async (data) => {
    if (!user) return { success: false, error: 'Not authenticated' };
    return createTransportBooking(user.uid, data);
  }, [user]);

  const refresh = useCallback(() => {
    // Real-time listeners handle refresh automatically; this is a no-op placeholder
  }, []);

  return { bookings, availableJobs, isLoading, bookTransport, refresh };
}

export function useTransporterDashboard() {
  const { user } = useAuth();
  const [availableJobs, setAvailableJobs] = useState([]);
  const [isLoading, setIsLoading]         = useState(true);
  const [profile, setProfile]             = useState(null);
  const [isRegistered, setIsRegistered]   = useState(false);

  useEffect(() => {
    if (!user) return;
    // Load profile
    getTransporterProfile(user.uid).then(result => {
      if (result.isRegistered) {
        setProfile(result.profile);
        setIsRegistered(true);
      }
    });
    // Subscribe jobs
    const unsub = subscribeAvailableJobs((jobs) => {
      setAvailableJobs(jobs);
      setIsLoading(false);
    });
    return unsub;
  }, [user]);

  const register = useCallback(async (data) => {
    if (!user) return { success: false };
    const result = await registerTransporter(user.uid, data);
    if (result.success) setIsRegistered(true);
    return result;
  }, [user]);

  const acceptJob = useCallback(async (bookingId, transporterProfile) => {
    return acceptBooking(bookingId, transporterProfile);
  }, []);

  return {
    availableJobs, isLoading, profile, isRegistered,
    register, acceptJob,
    updateStatus: updateBookingStatus,
    updateTracking,
    estimateCost: estimateTransportCost,
  };
}
