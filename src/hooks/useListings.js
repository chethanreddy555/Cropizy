// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — useListings hook
//  Provides: paginated listing feed, my listings real-time, create/update/delete
// ──────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getListings, subscribeMyListings, getListing,
  createListing, updateListing, toggleListingStatus,
  markListingSold, boostListing, deleteListing, searchListings
} from '../firebase/services/listingService';
import { useAuth } from '../context/AuthContext';

/* ─── Feed hook (paginated, filterable) ─────────────────────────────────────── */
export function useListingsFeed(filters = {}) {
  const [listings, setListings]   = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasMore, setHasMore]     = useState(false);
  const [error, setError]         = useState(null);
  const lastDocRef                = useRef(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
      lastDocRef.current = null;
    } else {
      setIsLoading(true);
    }
    setError(null);

    const result = await getListings({
      ...filters,
      lastDoc: refresh ? null : lastDocRef.current,
    });

    if (result.success) {
      setListings(prev => refresh ? result.listings : [...prev, ...result.listings]);
      setHasMore(result.hasMore);
      lastDocRef.current = result.lastVisible;
    } else {
      setError(result.error);
    }

    setIsLoading(false);
    setIsRefreshing(false);
  }, [JSON.stringify(filters)]);

  useEffect(() => { load(true); }, [load]);

  return {
    listings,
    isLoading,
    isRefreshing,
    hasMore,
    error,
    refresh:  () => load(true),
    loadMore: () => { if (hasMore && !isLoading) load(false); },
  };
}

/* ─── My listings (real-time) ───────────────────────────────────────────────── */
export function useMyListings() {
  const { user } = useAuth();
  const [listings, setListings]   = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeMyListings(user.uid, (data) => {
      setListings(data);
      setIsLoading(false);
    });
    return unsub;
  }, [user]);

  return { listings, isLoading };
}

/* ─── Single listing ────────────────────────────────────────────────────────── */
export function useListing(listingId) {
  const [listing, setListing]     = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    if (!listingId) return;
    setIsLoading(true);
    getListing(listingId).then(result => {
      if (result.success) setListing(result.listing);
      else setError(result.error);
      setIsLoading(false);
    });
  }, [listingId]);

  return { listing, isLoading, error };
}

/* ─── Listing actions ───────────────────────────────────────────────────────── */
export function useListingActions() {
  const { user, userProfile } = useAuth();
  const [isCreating, setIsCreating] = useState(false);

  const create = useCallback(async (data, imageUris = []) => {
    if (!user || !userProfile) throw new Error('Not authenticated');
    setIsCreating(true);
    try {
      const result = await createListing(user.uid, userProfile, data, imageUris);
      if (!result.success) throw new Error(result.error);
      return result;
    } finally {
      setIsCreating(false);
    }
  }, [user, userProfile]);

  const update = useCallback((listingId, updates) =>
    updateListing(listingId, updates), []);

  const toggleStatus = useCallback((listingId, currentStatus) =>
    toggleListingStatus(listingId, currentStatus), []);

  const markSold = useCallback((listingId) =>
    markListingSold(listingId), []);

  const boost = useCallback((listingId, days) =>
    boostListing(listingId, days), []);

  const remove = useCallback((listingId) =>
    deleteListing(listingId), []);

  // Aliases for simpler screen usage
  const toggle = useCallback((listingId, currentStatus) =>
    toggleListingStatus(listingId, currentStatus), []);

  const del = useCallback((listingId) =>
    deleteListing(listingId), []);

  return {
    create, update, toggleStatus, markSold, boost, remove, isCreating,
    // Aliases
    toggle, del, isLoading: isCreating,
  };
}

/* ─── Search ────────────────────────────────────────────────────────────────── */
export function useSearch() {
  const [results, setResults]     = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const search = useCallback(async (text, section = null) => {
    if (!text.trim()) { setResults([]); return; }
    setIsSearching(true);
    const result = await searchListings(text.trim(), section);
    if (result.success) setResults(result.listings);
    setIsSearching(false);
  }, []);

  return { results, isSearching, search, clearResults: () => setResults([]) };
}
