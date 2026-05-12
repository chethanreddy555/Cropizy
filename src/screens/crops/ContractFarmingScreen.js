// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — ContractFarmingScreen (Firebase-wired)
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, FlatList, ActivityIndicator,
  Alert, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, serverTimestamp, getDocs, limit,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Progress Bar ── */
function ProgressBar({ value, color = COLORS.primary }) {
  return (
    <View style={styles.pbTrack}>
      <View style={[styles.pbFill, { width: `${Math.min(value, 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

/* ─── Contract Card ── */
function ContractCard({ item }) {
  const scale = useRef(new Animated.Value(1)).current;
  const statusColor = item.status === 'active' ? COLORS.primary : '#F59E0B';
  const press = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  return (
    <Animated.View style={[styles.contractCard, { transform: [{ scale }] }]}>
      <TouchableOpacity onPress={press} activeOpacity={0.9}>
        <View style={styles.contractHeader}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status?.toUpperCase()}</Text>
          </View>
          <Text style={styles.contractId}>#{(item.id || '').slice(0, 8).toUpperCase()}</Text>
        </View>
        <Text style={styles.contractCrop}>{item.cropName || item.crop}</Text>
        <Text style={styles.contractBuyer}>🏢 {item.buyerName}</Text>
        <View style={styles.contractStats}>
          <View style={styles.cStatItem}>
            <Text style={styles.cStatVal}>₹{item.pricePerKg}/kg</Text>
            <Text style={styles.cStatLbl}>Rate</Text>
          </View>
          <View style={styles.cDivider} />
          <View style={styles.cStatItem}>
            <Text style={styles.cStatVal}>{item.quantity}</Text>
            <Text style={styles.cStatLbl}>Quantity</Text>
          </View>
          <View style={styles.cDivider} />
          <View style={styles.cStatItem}>
            <Text style={styles.cStatVal}>₹{item.advance || 0}</Text>
            <Text style={styles.cStatLbl}>Advance</Text>
          </View>
        </View>
        <ProgressBar value={item.progress || 0} />
        <View style={styles.progressRow}>
          <Text style={styles.progressTxt}>{item.progress || 0}% complete</Text>
          <Text style={styles.deliveryDate}>📅 {item.deliveryDate}</Text>
        </View>
        <View style={styles.checkRow}>
          {[
            { label: 'MOU Signed', done: item.mouSigned },
            { label: 'Advance Paid', done: item.advancePaid },
          ].map(c => (
            <View key={c.label} style={styles.checkItem}>
              <Ionicons
                name={c.done ? 'checkmark-circle' : 'ellipse-outline'}
                size={16}
                color={c.done ? COLORS.primary : COLORS.textFaint}
              />
              <Text style={[styles.checkLabel, c.done && { color: COLORS.primary }]}>{c.label}</Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

/* ─── Demand Card ── */
function DemandCard({ item, onApply }) {
  const badgeColor = { Bulk: COLORS.primary, Premium: COLORS.gold, Urgent: COLORS.accent }[item.badge] || COLORS.primary;
  return (
    <View style={styles.demandCard}>
      <View style={styles.demandHeader}>
        <Text style={styles.demandCrop}>{item.cropName}</Text>
        <View style={[styles.demandBadge, { backgroundColor: badgeColor }]}>
          <Text style={styles.demandBadgeText}>{item.badge}</Text>
        </View>
      </View>
      <Text style={styles.demandBuyer}>🏢 {item.buyerName}</Text>
      <View style={styles.demandStats}>
        <Text style={styles.dStat}>📦 {item.qty}</Text>
        <Text style={styles.dStat}>₹{item.pricePerKg}/kg</Text>
        <Text style={styles.dStat}>💰 {item.advance}% advance</Text>
        <Text style={styles.dStat}>📅 {item.deadline}</Text>
      </View>
      <TouchableOpacity style={styles.applyBtn} onPress={() => onApply(item)}>
        <Text style={styles.applyBtnText}>Apply Now →</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function ContractFarmingScreen() {
  const navigation       = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab]    = useState('active');
  const [myContracts, setMyContracts]   = useState([]);
  const [openDemands, setOpenDemands]   = useState([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [applyModal, setApplyModal]     = useState(null);
  const [offerQty, setOfferQty]         = useState('');
  const [submitting, setSubmitting]     = useState(false);

  // Subscribe to user's contracts
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'contracts'),
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const unsub = onSnapshot(q, snap => {
      setMyContracts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setIsLoading(false);
    }, () => setIsLoading(false));
    return unsub;
  }, [user]);

  // Load open demands
  const loadDemands = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'contractDemands'),
        where('status', '==', 'open'),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      const snap = await getDocs(q);
      setOpenDemands(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch {
      // Silently fail — collection may not exist yet
      setOpenDemands([]);
    }
  }, []);

  useEffect(() => { loadDemands(); }, [loadDemands]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDemands();
    setRefreshing(false);
  };

  const handleApply = async () => {
    if (!offerQty || !applyModal) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contractApplications'), {
        farmerId:    user.uid,
        farmerName:  userProfile?.name || '',
        farmerState: userProfile?.state || '',
        demandId:    applyModal.id,
        cropName:    applyModal.cropName,
        offeredQty:  parseFloat(offerQty),
        status:      'pending',
        createdAt:   serverTimestamp(),
      });
      Alert.alert('Applied! 🎉', 'Your application has been sent to the buyer. You\'ll hear back within 24 hours.');
      setApplyModal(null);
      setOfferQty('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { key: 'active', label: 'My Contracts' },
    { key: 'open',   label: 'Open Demands' },
  ];

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>📋 Contract Farming</Text>
          <Text style={styles.headerSub}>Secure advance + guaranteed price</Text>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {tabs.map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={tab === 'active' ? myContracts : openDemands}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>{tab === 'active' ? '📋' : '🏢'}</Text>
              <Text style={styles.emptyTitle}>
                {tab === 'active' ? 'No contracts yet' : 'No open demands'}
              </Text>
              <Text style={styles.emptyText}>
                {tab === 'active'
                  ? 'Browse open demands and apply to start a contract with a guaranteed buyer.'
                  : 'Check back soon — buyers post new demands regularly.'}
              </Text>
              {tab === 'active' && (
                <TouchableOpacity style={styles.switchBtn} onPress={() => setTab('open')}>
                  <Text style={styles.switchBtnText}>Browse Open Demands →</Text>
                </TouchableOpacity>
              )}
            </View>
          }
          renderItem={({ item }) =>
            tab === 'active'
              ? <ContractCard item={item} />
              : <DemandCard item={item} onApply={d => { setApplyModal(d); setOfferQty(''); }} />
          }
        />
      )}

      {/* Apply Modal */}
      {applyModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Apply: {applyModal.cropName}</Text>
            <Text style={styles.modalSub}>Buyer: {applyModal.buyerName} · Rate: ₹{applyModal.pricePerKg}/kg</Text>
            <Text style={styles.modalLabel}>Your Available Quantity (Tons)</Text>
            <TextInput
              style={styles.modalInput}
              value={offerQty}
              onChangeText={setOfferQty}
              keyboardType="decimal-pad"
              placeholder={`Max: ${applyModal.qty}`}
              placeholderTextColor={COLORS.textFaint}
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setApplyModal(null)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmit, submitting && { opacity: 0.6 }]}
                onPress={handleApply}
                disabled={submitting}
              >
                {submitting
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.modalSubmitText}>Submit Application</Text>}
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
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  contractCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  contractHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  statusBadge: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontFamily: FONTS.bold },
  contractId: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.medium },
  contractCrop: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 4 },
  contractBuyer: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, marginBottom: 14 },
  contractStats: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 14 },
  cStatItem: { alignItems: 'center' },
  cStatVal: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark },
  cStatLbl: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 2 },
  cDivider: { width: 1, backgroundColor: COLORS.border },
  pbTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, marginBottom: 6 },
  pbFill: { height: 6, borderRadius: 3 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  progressTxt: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.medium },
  deliveryDate: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.regular },
  checkRow: { flexDirection: 'row', gap: 16 },
  checkItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  checkLabel: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.medium },
  demandCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  demandHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  demandCrop: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  demandBadge: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3 },
  demandBadgeText: { color: '#fff', fontSize: 11, fontFamily: FONTS.bold },
  demandBuyer: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, marginBottom: 10 },
  demandStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  dStat: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.medium, backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.full },
  applyBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center' },
  applyBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  emptyBox: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 24 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.textLight, fontFamily: FONTS.regular, textAlign: 'center', marginBottom: 20 },
  switchBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingHorizontal: 24, paddingVertical: 12 },
  switchBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  modalOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modal: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 24, width: '100%' },
  modalTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 4 },
  modalSub: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, marginBottom: 16 },
  modalLabel: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 8 },
  modalInput: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontFamily: FONTS.regular, color: COLORS.textDark, marginBottom: 20 },
  modalBtns: { flexDirection: 'row', gap: 12 },
  modalCancel: { flex: 1, paddingVertical: 13, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  modalCancelText: { fontFamily: FONTS.medium, color: COLORS.textMid, fontSize: 14 },
  modalSubmit: { flex: 2, paddingVertical: 13, borderRadius: RADIUS.lg, backgroundColor: COLORS.primary, alignItems: 'center' },
  modalSubmitText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
});
