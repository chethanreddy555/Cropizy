// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — GroupSellingScreen (Firebase-wired)
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Alert, TextInput, FlatList, ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  collection, query, where, orderBy, getDocs, addDoc,
  updateDoc, doc, onSnapshot, increment, serverTimestamp, limit,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Progress Ring ── */
function ProgressRing({ pct, size = 64, color = COLORS.primary }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', borderRadius: size / 2, backgroundColor: color + '15', borderWidth: 4, borderColor: color }}>
      <Text style={{ fontSize: size * 0.23, fontFamily: FONTS.bold, color }}>{pct}%</Text>
    </View>
  );
}

/* ─── Pool Card ── */
function PoolCard({ item, joined, onJoin, myQty }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pct   = item.targetTons > 0 ? Math.min(Math.round((item.pooledTons / item.targetTons) * 100), 100) : 0;
  const statusColor = item.status === 'ready' ? COLORS.primary : item.status === 'filling' ? '#F59E0B' : '#6B7280';

  const press = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.97, duration: 70, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  return (
    <Animated.View style={[styles.poolCard, { transform: [{ scale }] }]}>
      <TouchableOpacity onPress={press} activeOpacity={0.9}>
        <View style={styles.poolHeader}>
          <Text style={styles.poolEmoji}>{item.cropEmoji || '🌾'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.poolCrop}>{item.cropName}</Text>
            <Text style={styles.poolBuyer}>🏢 {item.buyerName}</Text>
          </View>
          <ProgressRing pct={pct} size={56} color={statusColor} />
        </View>

        <View style={styles.pbTrack}>
          <View style={[styles.pbFill, { width: `${pct}%`, backgroundColor: pct >= 100 ? COLORS.primary : '#F59E0B' }]} />
        </View>

        <View style={styles.poolStats}>
          {[
            { val: `${item.pooledTons} T`, lbl: 'Pooled' },
            { val: `${item.targetTons} T`, lbl: 'Target' },
            { val: `${item.farmerCount || 0}`, lbl: 'Farmers' },
            { val: `₹${item.pricePerKg}/kg`, lbl: 'Rate' },
          ].map((s, i, arr) => (
            <React.Fragment key={s.lbl}>
              <View style={styles.psItem}>
                <Text style={styles.psVal}>{s.val}</Text>
                <Text style={styles.psLbl}>{s.lbl}</Text>
              </View>
              {i < arr.length - 1 && <View style={styles.psDivider} />}
            </React.Fragment>
          ))}
        </View>

        <View style={styles.deadlineRow}>
          <Text style={styles.deadlineTxt}>
            ⏰ {item.daysLeft != null ? `${item.daysLeft} days left` : 'Open'}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '18' }]}>
            <Text style={[styles.statusTxt, { color: statusColor }]}>{item.status?.toUpperCase() || 'FILLING'}</Text>
          </View>
        </View>
      </TouchableOpacity>

      {joined ? (
        <View style={styles.joinedBanner}>
          <Ionicons name="checkmark-circle" size={16} color={COLORS.primary} />
          <Text style={styles.joinedTxt}>You contributed {myQty} Tons</Text>
        </View>
      ) : item.status !== 'ready' ? (
        <TouchableOpacity style={styles.joinBtn} onPress={() => onJoin(item)}>
          <Text style={styles.joinBtnText}>Join Pool →</Text>
        </TouchableOpacity>
      ) : (
        <View style={[styles.joinBtn, { backgroundColor: COLORS.bg }]}>
          <Text style={[styles.joinBtnText, { color: COLORS.textFaint }]}>Pool Full — Selling Soon</Text>
        </View>
      )}
    </Animated.View>
  );
}

export default function GroupSellingScreen() {
  const navigation            = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab]         = useState('open');
  const [openPools, setOpenPools]     = useState([]);
  const [myPools, setMyPools]         = useState([]);
  const [isLoading, setIsLoading]     = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [joinModal, setJoinModal]     = useState(null);
  const [offerQty, setOfferQty]       = useState('');
  const [submitting, setSubmitting]   = useState(false);

  // Load open pools
  const loadOpenPools = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'groupPools'),
        where('status', 'in', ['filling', 'open']),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      const snap = await getDocs(q);
      setOpenPools(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch {
      setOpenPools([]);
    }
    setIsLoading(false);
  }, []);

  // Subscribe to my pools
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'groupPoolMembers'),
      where('farmerId', '==', user.uid),
      orderBy('joinedAt', 'desc'),
      limit(20)
    );
    const unsub = onSnapshot(q, snap => {
      setMyPools(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});
    return unsub;
  }, [user]);

  useEffect(() => { loadOpenPools(); }, [loadOpenPools]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOpenPools();
    setRefreshing(false);
  };

  const handleJoin = async () => {
    if (!offerQty || !joinModal || !user) return;
    const qty = parseFloat(offerQty);
    if (isNaN(qty) || qty <= 0) { Alert.alert('Invalid quantity'); return; }

    setSubmitting(true);
    try {
      // Add member record
      await addDoc(collection(db, 'groupPoolMembers'), {
        farmerId:    user.uid,
        farmerName:  userProfile?.name || '',
        farmerState: userProfile?.state || '',
        poolId:      joinModal.id,
        poolName:    joinModal.cropName,
        qtyTons:     qty,
        joinedAt:    serverTimestamp(),
      });
      // Increment pool totals
      await updateDoc(doc(db, 'groupPools', joinModal.id), {
        pooledTons:  increment(qty),
        farmerCount: increment(1),
      });

      Alert.alert('Joined! 🎉', `You've added ${qty} Tons of ${joinModal.cropName} to the pool. Great teamwork!`);
      setJoinModal(null);
      setOfferQty('');
      await loadOpenPools();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const myPoolIds = new Set(myPools.map(m => m.poolId));
  const myQtyMap  = Object.fromEntries(myPools.map(m => [m.poolId, m.qtyTons]));

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#7C3AED', '#6D28D9']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>🤝 Group Selling</Text>
          <Text style={styles.headerSub}>Pool crops with farmers · Get bulk prices</Text>
        </View>
      </LinearGradient>

      {/* How It Works Banner */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.howRow} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
        {[
          { icon: '🌾', text: 'Join a pool' },
          { icon: '🤝', text: 'Pool with farmers' },
          { icon: '💰', text: 'Get bulk price' },
          { icon: '🏦', text: 'Get paid' },
        ].map((s, i) => (
          <View key={i} style={styles.howStep}>
            <Text style={styles.howIcon}>{s.icon}</Text>
            <Text style={styles.howText}>{s.text}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {[{ key: 'open', label: 'Open Pools' }, { key: 'my', label: 'My Pools' }].map(t => (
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
        <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
      ) : (
        <FlatList
          data={tab === 'open' ? openPools : openPools.filter(p => myPoolIds.has(p.id))}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 48 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>{tab === 'open' ? '🌾' : '🤝'}</Text>
              <Text style={styles.emptyTitle}>{tab === 'open' ? 'No open pools' : 'Not in any pool yet'}</Text>
              <Text style={styles.emptyText}>
                {tab === 'open'
                  ? 'New pools are created regularly. Check back soon!'
                  : 'Browse open pools and join one to get started.'}
              </Text>
              {tab === 'my' && (
                <TouchableOpacity style={styles.switchBtn} onPress={() => setTab('open')}>
                  <Text style={styles.switchBtnText}>Browse Open Pools →</Text>
                </TouchableOpacity>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <PoolCard
              item={item}
              joined={myPoolIds.has(item.id)}
              myQty={myQtyMap[item.id]}
              onJoin={p => { setJoinModal(p); setOfferQty(''); }}
            />
          )}
        />
      )}

      {/* Join Modal */}
      {joinModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Join: {joinModal.cropName}</Text>
            <Text style={styles.modalSub}>Buyer: {joinModal.buyerName} · ₹{joinModal.pricePerKg}/kg</Text>
            <Text style={styles.modalLabel}>Your Contribution (Tons)</Text>
            <TextInput
              style={styles.modalInput}
              value={offerQty}
              onChangeText={setOfferQty}
              keyboardType="decimal-pad"
              placeholder="e.g. 2.5"
              placeholderTextColor={COLORS.textFaint}
              autoFocus
            />
            {offerQty && !isNaN(parseFloat(offerQty)) && (
              <Text style={styles.costEst}>
                Estimated payout: ₹{Math.round(parseFloat(offerQty) * 1000 * (joinModal.pricePerKg || 0)).toLocaleString()}
              </Text>
            )}
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setJoinModal(null)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmit, (!offerQty || submitting) && { opacity: 0.5 }]}
                onPress={handleJoin}
                disabled={!offerQty || submitting}
              >
                {submitting
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.modalSubmitText}>Join Pool</Text>}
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
  howRow: { backgroundColor: COLORS.white, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  howStep: { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.lg, backgroundColor: COLORS.primaryFaint, borderWidth: 1, borderColor: COLORS.border },
  howIcon: { fontSize: 20, marginBottom: 4 },
  howText: { fontSize: 11, fontFamily: FONTS.medium, color: COLORS.textMid, textAlign: 'center' },
  tabRow: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  poolCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 18, ...SHADOW.md },
  poolHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  poolEmoji: { fontSize: 36 },
  poolCrop: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  poolBuyer: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 2 },
  pbTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, marginBottom: 14 },
  pbFill: { height: 6, borderRadius: 3 },
  poolStats: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 14 },
  psItem: { alignItems: 'center' },
  psVal: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark },
  psLbl: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 2 },
  psDivider: { width: 1, backgroundColor: COLORS.border },
  deadlineRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  deadlineTxt: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.medium },
  statusBadge: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  statusTxt: { fontSize: 11, fontFamily: FONTS.bold },
  joinedBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.primaryFaint, borderRadius: RADIUS.lg, paddingVertical: 12, paddingHorizontal: 16 },
  joinedTxt: { fontSize: 13, color: COLORS.primary, fontFamily: FONTS.bold },
  joinBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 13, alignItems: 'center' },
  joinBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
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
  modalInput: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontFamily: FONTS.regular, color: COLORS.textDark, marginBottom: 4 },
  costEst: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.primary, textAlign: 'center', marginBottom: 16 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalCancel: { flex: 1, paddingVertical: 13, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  modalCancelText: { fontFamily: FONTS.medium, color: COLORS.textMid, fontSize: 14 },
  modalSubmit: { flex: 2, paddingVertical: 13, borderRadius: RADIUS.lg, backgroundColor: COLORS.primary, alignItems: 'center' },
  modalSubmitText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
});
