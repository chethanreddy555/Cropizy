// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — CropStorageScreen (Firebase-wired)
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, FlatList, ActivityIndicator, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  collection, query, where, orderBy, getDocs, addDoc,
  onSnapshot, serverTimestamp, limit,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Storage Card ── */
function StorageCard({ item, onBook }) {
  const [expanded, setExpanded] = useState(false);
  const typeColor = item.type === 'Cold Storage' ? '#2563EB' : item.type === 'Silo' ? '#7C3AED' : '#059669';
  const filled = item.filledPct || 0;

  return (
    <View style={styles.sCard}>
      <TouchableOpacity onPress={() => setExpanded(e => !e)} activeOpacity={0.9}>
        <View style={styles.sHeader}>
          <View style={[styles.sTypeBadge, { backgroundColor: typeColor + '18' }]}>
            <Text style={[styles.sTypeTxt, { color: typeColor }]}>{item.type || 'Warehouse'}</Text>
          </View>
          <Text style={styles.sDistance}>📍 {item.state || ''}</Text>
        </View>
        <Text style={styles.sName}>{item.name}</Text>
        <View style={styles.sStars}>
          <Text style={styles.star}>⭐ {item.rating || '4.5'}</Text>
          <Text style={styles.sReview}>({item.reviewCount || 0} reviews)</Text>
        </View>
        <View style={styles.sPriceRow}>
          <Text style={styles.sPrice}>₹{item.pricePerKg || '—'}/kg</Text>
          <Text style={styles.sPriceSep}>·</Text>
          <Text style={styles.sMinQty}>Min: {item.minQty || '1 Ton'}</Text>
          <Text style={styles.sPriceSep}>·</Text>
          <Text style={styles.sAvail}>{item.availableTons || '?'} T free</Text>
        </View>
        <View style={styles.capRow}>
          <Text style={styles.capLabel}>Capacity Used</Text>
          <Text style={styles.capPct}>{filled}%</Text>
        </View>
        <View style={styles.pbTrack}>
          <View style={[styles.pbFill, { width: `${filled}%`, backgroundColor: filled > 80 ? '#DC2626' : COLORS.primary }]} />
        </View>
      </TouchableOpacity>

      {expanded && item.features?.length > 0 && (
        <View style={styles.featRow}>
          {item.features.map((f, i) => (
            <View key={i} style={styles.featBadge}>
              <Text style={styles.featText}>✅ {f}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.bookBtn} onPress={() => onBook(item)}>
        <Text style={styles.bookBtnText}>Book Storage →</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function CropStorageScreen() {
  const navigation       = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab]    = useState('find');
  const [storages, setStorages]         = useState([]);
  const [myInventory, setMyInventory]   = useState([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [filter, setFilter]             = useState('All');
  const [bookModal, setBookModal]       = useState(null);
  const [bookQty, setBookQty]           = useState('');
  const [bookCrop, setBookCrop]         = useState('');
  const [bookMonths, setBookMonths]     = useState('3');
  const [submitting, setSubmitting]     = useState(false);

  const FILTERS = ['All', 'Cold Storage', 'Warehouse', 'Silo'];

  const loadStorages = useCallback(async () => {
    try {
      const q = query(collection(db, 'storages'), orderBy('rating', 'desc'), limit(20));
      const snap = await getDocs(q);
      setStorages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch {
      setStorages([]);
    }
    setIsLoading(false);
  }, []);

  // Subscribe to user's inventory
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'storageBookings'),
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsub = onSnapshot(q, snap => {
      setMyInventory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});
    return unsub;
  }, [user]);

  useEffect(() => { loadStorages(); }, [loadStorages]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStorages();
    setRefreshing(false);
  };

  const handleBook = async () => {
    if (!bookQty || !bookCrop || !bookModal) return;
    setSubmitting(true);
    try {
      const months = parseInt(bookMonths) || 1;
      const qty    = parseFloat(bookQty) || 0;
      const cost   = (bookModal.pricePerKg || 0) * qty * 1000 * months;

      await addDoc(collection(db, 'storageBookings'), {
        farmerId:    user.uid,
        farmerName:  userProfile?.name || '',
        storageId:   bookModal.id,
        storageName: bookModal.name,
        storageType: bookModal.type || 'Warehouse',
        cropName:    bookCrop.trim(),
        qtyTons:     qty,
        months,
        totalCost:   Math.round(cost),
        status:      'pending',
        createdAt:   serverTimestamp(),
      });
      Alert.alert('Booking Requested! 🎉', 'The storage facility will confirm within 24 hours.');
      setBookModal(null);
      setBookQty('');
      setBookCrop('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = filter === 'All'
    ? storages
    : storages.filter(s => s.type === filter);

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#3730A3', '#4F46E5']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>🏭 Crop Storage</Text>
          <Text style={styles.headerSub}>Find nearby cold storage & warehouses</Text>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {[{ key: 'find', label: 'Find Storage' }, { key: 'my', label: 'My Inventory' }].map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'find' ? (
        <>
          {/* Filter chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            {FILTERS.map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, filter === f && styles.filterChipActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {isLoading ? (
            <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={item => item.id}
              contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
              ListEmptyComponent={
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyEmoji}>🏭</Text>
                  <Text style={styles.emptyTitle}>No storage facilities found</Text>
                  <Text style={styles.emptyText}>Check back later — facilities are added regularly in your region.</Text>
                </View>
              }
              renderItem={({ item }) => (
                <StorageCard item={item} onBook={s => { setBookModal(s); setBookQty(''); setBookCrop(''); setBookMonths('3'); }} />
              )}
            />
          )}
        </>
      ) : (
        <FlatList
          data={myInventory}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📦</Text>
              <Text style={styles.emptyTitle}>No active storage bookings</Text>
              <Text style={styles.emptyText}>Book a storage facility to safely store your produce and get better prices.</Text>
              <TouchableOpacity style={styles.switchBtn} onPress={() => setTab('find')}>
                <Text style={styles.switchBtnText}>Find Storage →</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.invCard}>
              <View style={styles.invHeader}>
                <Text style={styles.invCrop}>{item.cropName}</Text>
                <View style={[styles.invStatus, { backgroundColor: item.status === 'active' ? '#dcfce7' : '#fef3c7' }]}>
                  <Text style={{ fontSize: 11, fontFamily: FONTS.bold, color: item.status === 'active' ? '#16a34a' : '#d97706', textTransform: 'uppercase' }}>
                    {item.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.invStorage}>🏭 {item.storageName} · {item.storageType}</Text>
              <View style={styles.invStats}>
                <Text style={styles.iStat}>📦 {item.qtyTons} Tons</Text>
                <Text style={styles.iStat}>⏰ {item.months} months</Text>
                <Text style={styles.iStat}>💰 ₹{item.totalCost?.toLocaleString()}</Text>
              </View>
              <Text style={styles.invDate}>
                Booked: {item.createdAt?.toDate?.()?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) || '—'}
              </Text>
            </View>
          )}
        />
      )}

      {/* Book Modal */}
      {bookModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Book: {bookModal.name}</Text>
            <Text style={styles.modalSub}>{bookModal.type} · ₹{bookModal.pricePerKg}/kg/month</Text>
            {[
              { label: 'Crop / Produce *', val: bookCrop, set: setBookCrop, ph: 'e.g. Potato, Wheat' },
              { label: 'Quantity (Tons) *', val: bookQty, set: setBookQty, ph: '0', kb: 'decimal-pad' },
              { label: 'Duration (Months)', val: bookMonths, set: setBookMonths, ph: '3', kb: 'number-pad' },
            ].map(f => (
              <View key={f.label} style={{ marginBottom: 12 }}>
                <Text style={styles.modalLabel}>{f.label}</Text>
                <TextInput
                  style={styles.modalInput}
                  value={f.val}
                  onChangeText={f.set}
                  placeholder={f.ph}
                  placeholderTextColor={COLORS.textFaint}
                  keyboardType={f.kb || 'default'}
                />
              </View>
            ))}
            {bookQty && bookMonths && bookModal.pricePerKg && (
              <Text style={styles.costEst}>
                Estimated cost: ₹{Math.round((bookModal.pricePerKg || 0) * parseFloat(bookQty || 0) * 1000 * parseInt(bookMonths || 1)).toLocaleString()}
              </Text>
            )}
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setBookModal(null)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmit, (!bookQty || !bookCrop || submitting) && { opacity: 0.5 }]}
                onPress={handleBook}
                disabled={!bookQty || !bookCrop || submitting}
              >
                {submitting
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.modalSubmitText}>Confirm Booking</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingTop: 52, paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontFamily: FONTS.bold, color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', fontFamily: FONTS.regular },
  tabRow: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  filterRow: { backgroundColor: COLORS.white, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.full, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  filterTextActive: { color: '#fff' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  sCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  sHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sTypeBadge: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  sTypeTxt: { fontSize: 11, fontFamily: FONTS.bold },
  sDistance: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.regular },
  sName: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 4 },
  sStars: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  star: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textDark },
  sReview: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.regular },
  sPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  sPrice: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.primary },
  sPriceSep: { color: COLORS.textFaint },
  sMinQty: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.medium },
  sAvail: { fontSize: 12, color: '#16a34a', fontFamily: FONTS.bold },
  capRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  capLabel: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.medium },
  capPct: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.medium },
  pbTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, marginBottom: 12 },
  pbFill: { height: 6, borderRadius: 3 },
  featRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  featBadge: { backgroundColor: COLORS.primaryFaint, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  featText: { fontSize: 11, color: COLORS.primary, fontFamily: FONTS.medium },
  bookBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center' },
  bookBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  invCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  invHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  invCrop: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark },
  invStatus: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  invStorage: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, marginBottom: 10 },
  invStats: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginBottom: 8 },
  iStat: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.medium, backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  invDate: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.regular },
  emptyBox: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 24 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.textLight, fontFamily: FONTS.regular, textAlign: 'center', marginBottom: 20 },
  switchBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingHorizontal: 24, paddingVertical: 12 },
  switchBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  modalOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modal: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 24, width: '100%' },
  modalTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 4 },
  modalSub: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, marginBottom: 16 },
  modalLabel: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  modalInput: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  costEst: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.primary, textAlign: 'center', marginBottom: 16 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 4 },
  modalCancel: { flex: 1, paddingVertical: 13, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  modalCancelText: { fontFamily: FONTS.medium, color: COLORS.textMid, fontSize: 14 },
  modalSubmit: { flex: 2, paddingVertical: 13, borderRadius: RADIUS.lg, backgroundColor: COLORS.primary, alignItems: 'center' },
  modalSubmitText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
});
