// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — useRequests hook
// ──────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react';
import {
  subscribeMyRequests, createRequest, getOpenRequests,
  repostRequest, cancelRequest
} from '../firebase/services/requestService';
import { useAuth } from '../context/AuthContext';

export function useMyRequests() {
  const { user, userProfile } = useAuth();
  const [requests, setRequests]   = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeMyRequests(user.uid, (data) => {
      setRequests(data);
      setIsLoading(false);
    });
    return unsub;
  }, [user]);

  const postRequest = useCallback(async (data) => {
    if (!user || !userProfile) return { success: false, error: 'Not authenticated' };
    return createRequest(user.uid, userProfile, data);
  }, [user, userProfile]);

  return {
    requests, isLoading,
    postRequest,
    repost: repostRequest,
    cancel: cancelRequest,
  };
}

export function useOpenRequests(filters = {}) {
  const [requests, setRequests]   = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]         = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    const result = await getOpenRequests(filters);
    if (result.success) setRequests(result.requests);
    else setError(result.error);
    setIsLoading(false);
  }, [JSON.stringify(filters)]);

  useEffect(() => { load(); }, [load]);

  return { requests, isLoading, error, refresh: load };
}
