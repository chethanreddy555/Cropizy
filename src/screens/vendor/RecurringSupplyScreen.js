import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  collection, addDoc, onSnapshot, query, where, doc, updateDoc,
  orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Static reference data ──────────────────────────── */
const SCHEDULE_TYPES = [
  { id: 'weekly', label: 'Weekly', desc: 'Every 7 days', icon: '7️⃣' },
  { id: 'biweekly', label: 'Bi-Weekly', desc: 'Every 14 days', icon: '📅' },
  { id: 'monthly', label: 'Monthly', desc: 'Once a month', icon: '🗓' },
  { id: 'custom', label: 'Custom', desc: 'Set your own', icon: '⚙️' },
];

/* ─── Supply Card ────────────────────────────────────── */
function SupplyCard({ item, onUpdateStatus }) {
  const progress = item.totalDeliveries > 0
    ? Math.round((item.deliveriesCompleted / item.totalDeliveries) * 100)
    : 0;
  const statusColor = item.status === 'Active' ? COLORS.primary : '#F59E0B';
  const relColor = (item.reliability || 90) >= 95 ? COLORS.primary : '#F59E0B';

  return (
    <View style={styles.supplyCard}>
      <View style={styles.supplyHeader}>
        <Text style={styles.supplyEmoji}>{item.emoji || '🌾'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.supplyCrop}>{item.cropName}</Text>
          <Text style={styles.supplyFarmer}>👨‍🌾 {item.farmer || 'Assigned Farmer'} • 📍 {item.farmerLocation || 'India'}</Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: statusColor + '15' }]}>
          <Text style={[styles.statusTxt, { color: statusColor }]}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.supplyGrid}>
        <View style={styles.supplyCell}><Text style={styles.supplyCellVal}>{item.qty}</Text><Text style={styles.supplyCellLbl}>Per Delivery</Text></View>
        <View style={styles.supplyCell}><Text style={styles.supplyCellVal}>{item.frequency}</Text><Text style={styles.supplyCellLbl}>Frequency</Text></View>
        <View style={styles.supplyCell}><Text style={[styles.supplyCellVal, { color: COLORS.primary }]}>₹{item.price}/kg</Text><Text style={styles.supplyCellLbl}>Rate</Text></View>
        <View style={styles.supplyCell}><Text style={[styles.supplyCellVal, { color: relColor }]}>{item.reliability || 90}%</Text><Text style={styles.supplyCellLbl}>Reliability</Text></View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>Deliveries: {item.deliveriesCompleted || 0}/{item.totalDeliveries || '—'}</Text>
          <Text style={styles.progressPct}>{progress}%</Text>
        </View>
        <View style={styles.pbTrack}><View style={[styles.pbFill, { width: `${progress}%` }]} /></View>
      </View>

      <View style={styles.nextDelivery}>
        <Text style={styles.nextDeliveryTxt}>🚚 Next Delivery: {item.nextDelivery || 'TBD'}</Text>
        {item.autoRenew && <View style={styles.autoRenewPill}><Text style={styles.autoRenewTxt}>🔄 Auto-Renew ON</Text></View>}
      </View>

      <View style={styles.supplyActions}>
        {item.status === 'Active' ? (
          <>
            <TouchableOpacity style={styles.actionBtn}
              onPress={() => onUpdateStatus(item.id, 'Paused')}>
              <Text style={styles.actionBtnTxt}>⏸ Pause</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FEF2F2' }]}
              onPress={() => onUpdateStatus(item.id, 'Cancelled', true)}>
              <Text style={[styles.actionBtnTxt, { color: '#DC2626' }]}>✕ Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { flex: 2, backgroundColor: '#EEF2FF' }]}>
              <Text style={[styles.actionBtnTxt, { color: '#4338CA' }]}>📄 View Contract</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: '#D1FAE5' }]}
            onPress={() => onUpdateStatus(item.id, 'Active')}>
            <Text style={[styles.actionBtnTxt, { color: '#065F46' }]}>▶ Resume Deliveries</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

/* ─── Main Screen ───────────────────────────────────── */
export default function RecurringSupplyScreen() {
  const navigation = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab] = useState(0);
  const [selectedFreq, setSelectedFreq] = useState('weekly');
  const [crop, setCrop] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [farmer, setFarmer] = useState('');
  const [duration, setDuration] = useState('');
  const [supplyContracts, setSupplyContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  /* ── Load my recurring supply contracts ── */
  useEffect(() => {
    if (!user?.uid) { setLoading(false); return; }
    const q = query(
      collection(db, 'recurringSupply'),
      where('buyerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setSupplyContracts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, [user?.uid]);

  /* ── Update supply contract status (pause / resume / cancel) ── */
  const updateStatus = useCallback(async (contractId, newStatus, requireConfirm = false) => {
    const doUpdate = async () => {
      try {
        await updateDoc(doc(db, 'recurringSupply', contractId), {
          status: newStatus,
          updatedAt: serverTimestamp(),
        });
        Alert.alert(
          newStatus === 'Active' ? 'Resumed ▶' : newStatus === 'Paused' ? 'Paused ⏸' : 'Cancelled',
          `Contract status updated to ${newStatus}.`
        );
      } catch (e) {
        Alert.alert('Error', 'Could not update contract status.');
      }
    };

    if (requireConfirm) {
      Alert.alert(
        'Cancel Supply Contract',
        'Are you sure? This will terminate the recurring supply arrangement.',
        [{ text: 'Keep Active' }, { text: 'Cancel Contract', style: 'destructive', onPress: doUpdate }]
      );
    } else {
      doUpdate();
    }
  }, []);

  /* ── Create new recurring supply contract ── */
  const setupRecurring = useCallback(async () => {
    if (!user?.uid) { Alert.alert('Login Required', 'Please login to setup recurring supply.'); return; }
    if (!crop || !qty || !price) {
      Alert.alert('Missing Info', 'Fill crop, quantity and price.');
      return;
    }
    setSubmitting(true);
    try {
      const deliveriesPerMonth = selectedFreq === 'weekly' ? 4 : selectedFreq === 'biweekly' ? 2 : 1;
      const totalDeliveries = duration ? parseInt(duration) * deliveriesPerMonth : null;

      await addDoc(collection(db, 'recurringSupply'), {
        buyerId: user.uid,
        buyerName: userProfile?.fullName || userProfile?.businessName || userProfile?.name || 'Buyer',
        cropName: crop,
        qty: `${qty} Tons`,
        frequency: SCHEDULE_TYPES.find(s => s.id === selectedFreq)?.label || selectedFreq,
        price: parseFloat(price),
        farmer: farmer || null,
        duration: duration ? `${duration} months` : 'Open-ended',
        totalDeliveries,
        deliveriesCompleted: 0,
        status: 'Active',
        autoRenew: !duration,
        reliability: 100,
        nextDelivery: 'Pending confirmation',
        createdAt: serverTimestamp(),
      });
      setSetupComplete(true);
      setCrop(''); setQty(''); setPrice(''); setFarmer(''); setDuration('');
    } catch (e) {
      Alert.alert('Error', 'Could not create contract. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [user, userProfile, crop, qty, price, farmer, duration, selectedFreq]);

  /* ── Stats from real data ── */
  const activeContracts = supplyContracts.filter(s => s.status === 'Active');
  const uniqueFarmers = new Set(supplyContracts.filter(s => s.farmer).map(s => s.farmer)).size;
  const totalMonthlyValue = activeContracts.reduce((a, s) => {
    const qtyNum = parseFloat(s.qty) || 0;
    const delivs = s.frequency === 'Monthly' ? 1 : s.frequency === 'Bi-Weekly' ? 2 : 4;
    return a + qtyNum * 1000 * (s.price || 0) * delivs;
  }, 0);

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#1E1B4B', '#4338CA']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recurring Supply</Text>
        <Text style={styles.headerSub}>Lock weekly/monthly supply from trusted farmers</Text>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { val: activeContracts.length, lbl: 'Active Contracts' },
          { val: uniqueFarmers || supplyContracts.length, lbl: 'Farmers Linked' },
          { val: totalMonthlyValue > 0 ? `₹${Math.round(totalMonthlyValue / 1000)}K` : '₹0', lbl: 'Monthly Value' },
          { val: '96%', lbl: 'On-Time Rate' },
        ].map((s, i) => (
          <React.Fragment key={s.lbl}>
            {i > 0 && <View style={styles.statDiv} />}
            <View style={styles.statItem}><Text style={styles.statVal}>{s.val}</Text><Text style={styles.statLbl}>{s.lbl}</Text></View>
          </React.Fragment>
        ))}
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {['Active Supplies', 'Setup New'].map((t, i) => (
          <TouchableOpacity key={t} style={[styles.tabBtn, tab === i && styles.tabBtnActive]} onPress={() => setTab(i)}>
            <Text style={[styles.tabTxt, tab === i && styles.tabTxtActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {tab === 0 && (
          <>
            {loading ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : supplyContracts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📋</Text>
                <Text style={styles.emptyTitle}>No recurring supply yet</Text>
                <Text style={styles.emptySub}>Set up your first recurring contract to ensure consistent supply.</Text>
              </View>
            ) : (
              supplyContracts.map(s => (
                <SupplyCard key={s.id} item={s} onUpdateStatus={updateStatus} />
              ))
            )}
            <TouchableOpacity onPress={() => setTab(1)}>
              <LinearGradient colors={['#4338CA', '#1E1B4B']} style={styles.addNewBtn}>
                <Text style={styles.addNewTxt}>+ Setup New Recurring Supply</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        )}

        {tab === 1 && (
          setupComplete ? (
            <LinearGradient colors={['#4338CA', '#1E1B4B']} style={styles.successCard}>
              <Text style={styles.successEmoji}>🎉</Text>
              <Text style={styles.successTitle}>Recurring Supply Setup!</Text>
              <Text style={styles.successSub}>Your contract has been created. The farmer will confirm within 24 hours.</Text>
              <TouchableOpacity onPress={() => { setSetupComplete(false); setTab(0); }} style={styles.successBtn}>
                <Text style={styles.successBtnTxt}>View Active Supplies</Text>
              </TouchableOpacity>
            </LinearGradient>
          ) : (
            <View style={styles.setupCard}>
              <Text style={styles.setupTitle}>📋 Setup Recurring Supply Contract</Text>
              <Text style={styles.setupSub}>Lock a trusted farmer for consistent weekly or monthly supply.</Text>

              {[
                { label: 'Crop Name *', val: crop, set: setCrop, placeholder: 'e.g. Wheat, Maize' },
                { label: 'Quantity per Delivery (Tons) *', val: qty, set: setQty, placeholder: 'e.g. 5', kb: 'decimal-pad' },
                { label: 'Agreed Price (₹/kg) *', val: price, set: setPrice, placeholder: 'e.g. 27', kb: 'decimal-pad' },
                { label: 'Preferred Farmer Name (optional)', val: farmer, set: setFarmer, placeholder: 'e.g. Gurpreet Singh' },
                { label: 'Contract Duration (months)', val: duration, set: setDuration, placeholder: 'e.g. 6 (leave blank for open-ended)', kb: 'numeric' },
              ].map(f => (
                <View key={f.label} style={styles.fieldWrap}>
                  <Text style={styles.fieldLabel}>{f.label}</Text>
                  <TextInput style={styles.input} placeholder={f.placeholder} value={f.val}
                    onChangeText={f.set} keyboardType={f.kb || 'default'} />
                </View>
              ))}

              <Text style={styles.fieldLabel}>Delivery Frequency *</Text>
              <View style={styles.freqGrid}>
                {SCHEDULE_TYPES.map(s => (
                  <TouchableOpacity key={s.id} style={[styles.freqCard, selectedFreq === s.id && styles.freqCardActive]}
                    onPress={() => setSelectedFreq(s.id)}>
                    <Text style={styles.freqIcon}>{s.icon}</Text>
                    <Text style={[styles.freqLabel, selectedFreq === s.id && styles.freqLabelActive]}>{s.label}</Text>
                    <Text style={styles.freqDesc}>{s.desc}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {qty && price && (
                <View style={styles.estimateBox}>
                  <Text style={styles.estimateTitle}>📊 Estimated Monthly Cost</Text>
                  <Text style={styles.estimateVal}>
                    ₹{(parseFloat(qty || 0) * 1000 * parseFloat(price || 0) * (selectedFreq === 'weekly' ? 4 : selectedFreq === 'biweekly' ? 2 : 1)).toLocaleString()}
                  </Text>
                  <Text style={styles.estimateNote}>
                    ({qty} Tons × ₹{price}/kg × {selectedFreq === 'weekly' ? '4 deliveries' : selectedFreq === 'biweekly' ? '2 deliveries' : '1 delivery'}/month)
                  </Text>
                </View>
              )}

              <TouchableOpacity onPress={setupRecurring} disabled={submitting}>
                <LinearGradient colors={['#4338CA', '#1E1B4B']} style={styles.setupBtn}>
                  {submitting
                    ? <ActivityIndicator color="#fff" style={{ paddingVertical: 7 }} />
                    : <Text style={styles.setupBtnTxt}>Create Recurring Contract</Text>
                  }
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )
        )}
      </ScrollView>
    </View>
  );
}

/* ─── Styles ─────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F5FF' },
  header: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  backTxt: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },

  statsRow: { flexDirection: 'row', backgroundColor: '#1E1B4B', paddingVertical: 12, paddingHorizontal: 8 },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 16, fontWeight: '800', color: '#fff' },
  statLbl: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  statDiv: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 4 },

  tabRow: { flexDirection: 'row', backgroundColor: '#fff', padding: 8, gap: 10 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: '#EEF2FF', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#4338CA' },
  tabTxt: { fontSize: 13, fontWeight: '700', color: '#4338CA' },
  tabTxtActive: { color: '#fff' },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.textFaint, textAlign: 'center', marginTop: 6 },

  supplyCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, ...SHADOW.sm },
  supplyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  supplyEmoji: { fontSize: 28, marginRight: 10 },
  supplyCrop: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  supplyFarmer: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusTxt: { fontSize: 11, fontWeight: '700' },

  supplyGrid: { flexDirection: 'row', backgroundColor: '#F5F5FF', borderRadius: RADIUS.md, padding: 10, marginBottom: 10 },
  supplyCell: { flex: 1, alignItems: 'center' },
  supplyCellVal: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  supplyCellLbl: { fontSize: 10, color: COLORS.textFaint, marginTop: 2 },

  progressSection: { marginBottom: 10 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  progressLabel: { fontSize: 12, color: COLORS.textFaint },
  progressPct: { fontSize: 12, fontWeight: '700', color: '#4338CA' },
  pbTrack: { height: 6, backgroundColor: '#E5E7EB', borderRadius: 3 },
  pbFill: { height: 6, borderRadius: 3, backgroundColor: '#4338CA' },

  nextDelivery: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  nextDeliveryTxt: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  autoRenewPill: { backgroundColor: '#EEF2FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  autoRenewTxt: { fontSize: 11, fontWeight: '600', color: '#4338CA' },

  supplyActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: '#F0F4F1', alignItems: 'center' },
  actionBtnTxt: { fontSize: 12, fontWeight: '700', color: COLORS.text },

  addNewBtn: { borderRadius: RADIUS.lg, overflow: 'hidden', marginTop: 4 },
  addNewTxt: { fontSize: 15, fontWeight: '800', color: '#fff', textAlign: 'center', paddingVertical: 14 },

  setupCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 20, ...SHADOW.sm },
  setupTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  setupSub: { fontSize: 13, color: COLORS.textLight, marginBottom: 20, lineHeight: 20 },
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: '#E0E7E3', borderRadius: RADIUS.md, padding: 12, fontSize: 14, color: COLORS.text },

  freqGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 14 },
  freqCard: { width: '47%', backgroundColor: '#F5F5F5', borderRadius: RADIUS.md, padding: 12, alignItems: 'center', borderWidth: 2, borderColor: 'transparent' },
  freqCardActive: { borderColor: '#4338CA', backgroundColor: '#EEF2FF' },
  freqIcon: { fontSize: 22, marginBottom: 4 },
  freqLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  freqLabelActive: { color: '#4338CA' },
  freqDesc: { fontSize: 11, color: COLORS.textFaint, marginTop: 2 },

  estimateBox: { backgroundColor: '#EEF2FF', borderRadius: RADIUS.md, padding: 14, alignItems: 'center', marginBottom: 16 },
  estimateTitle: { fontSize: 13, color: '#4338CA', fontWeight: '700' },
  estimateVal: { fontSize: 24, fontWeight: '800', color: '#4338CA', marginVertical: 4 },
  estimateNote: { fontSize: 11, color: '#6B7280' },

  setupBtn: { borderRadius: RADIUS.md, overflow: 'hidden' },
  setupBtnTxt: { fontSize: 15, fontWeight: '800', color: '#fff', textAlign: 'center', paddingVertical: 14 },

  successCard: { borderRadius: RADIUS.xl, padding: 32, alignItems: 'center', marginTop: 20 },
  successEmoji: { fontSize: 56, marginBottom: 12 },
  successTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 8 },
  successSub: { fontSize: 14, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginBottom: 24 },
  successBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.md },
  successBtnTxt: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
