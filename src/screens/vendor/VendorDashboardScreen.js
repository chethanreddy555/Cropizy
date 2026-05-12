import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  collection, onSnapshot, query, where, doc, updateDoc,
  orderBy, serverTimestamp, addDoc,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Supplier Card ──────────────────────────────────── */
function SupplierCard({ item, onReorder }) {
  const relColor = (item.reliability || 80) >= 95 ? COLORS.primary : (item.reliability || 80) >= 85 ? '#F59E0B' : '#DC2626';
  return (
    <View style={styles.supCard}>
      <View style={styles.supHeader}>
        <View>
          <View style={styles.supNameRow}>
            <Text style={styles.supName}>{item.supplierName || item.farmerName || 'Farmer'}</Text>
            {item.preferred && <View style={styles.prefBadge}><Text style={styles.prefTxt}>⭐ Preferred</Text></View>}
          </View>
          <Text style={styles.supMeta}>{item.crop || item.cropName || 'Mixed'} • 📍 {item.location || 'India'}</Text>
        </View>
        <Text style={styles.supRating}>⭐ {item.rating || '4.5'}</Text>
      </View>

      <View style={styles.supStats}>
        <View style={styles.supStat}><Text style={styles.supStatVal}>{item.totalOrders || 0}</Text><Text style={styles.supStatLbl}>Orders</Text></View>
        <View style={styles.supStat}><Text style={styles.supStatVal}>₹{item.totalValue ? (item.totalValue / 100000).toFixed(1) + 'L' : '0'}</Text><Text style={styles.supStatLbl}>Total Value</Text></View>
        <View style={styles.supStat}><Text style={styles.supStatVal}>{item.onTime || '—'}</Text><Text style={styles.supStatLbl}>On-Time</Text></View>
        <View style={styles.supStat}>
          <Text style={[styles.supStatVal, { color: relColor }]}>{item.reliability || 80}%</Text>
          <Text style={styles.supStatLbl}>Reliability</Text>
        </View>
      </View>

      <View style={{ marginTop: 6, marginBottom: 10 }}>
        <View style={styles.pbTrack}>
          <View style={[styles.pbFill, { width: `${item.reliability || 80}%`, backgroundColor: relColor }]} />
        </View>
      </View>

      <Text style={styles.lastOrder}>Last order: {item.lastOrderAt?.toDate?.()?.toLocaleDateString?.('en-IN') || item.lastOrder || 'N/A'}</Text>

      <View style={styles.supActions}>
        <TouchableOpacity style={styles.supBtn}>
          <Text style={styles.supBtnTxt}>💬 Message</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.supBtn, { backgroundColor: '#F0FAF4' }]} onPress={() => onReorder(item)}>
          <Text style={[styles.supBtnTxt, { color: COLORS.primary }]}>🔁 Reorder</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ─── Main Screen ───────────────────────────────────── */
export default function VendorDashboardScreen() {
  const navigation = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab] = useState(0);
  const [suppliers, setSuppliers] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  /* ── Load vendor data from Firestore ── */
  useEffect(() => {
    if (!user?.uid) { setLoading(false); return; }

    // Load bulk orders (our purchase history)
    const ordersQ = query(
      collection(db, 'bulkOrders'),
      where('buyerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubOrders = onSnapshot(ordersQ, snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(data);

      // Derive suppliers from unique sellers in order history
      const supplierMap = {};
      data.forEach(o => {
        const key = o.seller || o.farmerName || 'Unknown';
        if (!supplierMap[key]) {
          supplierMap[key] = { supplierName: key, crop: o.cropName, location: o.location, totalOrders: 0, totalValue: 0, reliability: 92, rating: 4.5, preferred: false };
        }
        supplierMap[key].totalOrders += 1;
        supplierMap[key].totalValue += o.totalAmount || 0;
      });
      setSuppliers(Object.values(supplierMap));
      setLoading(false);
    }, () => setLoading(false));

    // Load recurring supply contracts
    const contractsQ = query(
      collection(db, 'recurringSupply'),
      where('buyerId', '==', user.uid),
      where('status', '==', 'Active')
    );
    const unsubContracts = onSnapshot(contractsQ, snap => {
      setContracts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});

    // Load invoices / payment records
    const invoicesQ = query(
      collection(db, 'vendorInvoices'),
      where('vendorId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubInvoices = onSnapshot(invoicesQ, snap => {
      setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});

    return () => { unsubOrders(); unsubContracts(); unsubInvoices(); };
  }, [user?.uid]);

  /* ── Reorder from a supplier ── */
  const handleReorder = useCallback(async (supplier) => {
    if (!user?.uid) return;
    Alert.alert('Reorder', `Place a new order with ${supplier.supplierName || 'this supplier'}?`, [
      { text: 'Cancel' },
      {
        text: 'Reorder', onPress: async () => {
          setSubmitting(true);
          try {
            await addDoc(collection(db, 'bulkOrders'), {
              buyerId: user.uid,
              buyerName: userProfile?.fullName || userProfile?.businessName || 'Buyer',
              seller: supplier.supplierName,
              cropName: supplier.crop,
              location: supplier.location,
              status: 'reorder_requested',
              type: 'reorder',
              createdAt: serverTimestamp(),
            });
            Alert.alert('Reorder Requested ✅', 'Your reorder has been placed. The supplier will confirm shortly.');
          } catch (e) {
            Alert.alert('Error', 'Could not place reorder.');
          } finally {
            setSubmitting(false);
          }
        }
      },
    ]);
  }, [user, userProfile]);

  /* ── Mark invoice as paid ── */
  const payInvoice = useCallback(async (invoice) => {
    Alert.alert('Pay Now', `Pay ₹${(invoice.amount || 0).toLocaleString()} to ${invoice.supplierName || 'supplier'}?`, [
      { text: 'Cancel' },
      {
        text: 'Confirm Payment', onPress: async () => {
          setSubmitting(true);
          try {
            await updateDoc(doc(db, 'vendorInvoices', invoice.id), {
              status: 'Paid',
              paidAt: serverTimestamp(),
            });
            Alert.alert('Payment Recorded ✅', 'Invoice marked as paid.');
          } catch (e) {
            Alert.alert('Error', 'Could not update payment status.');
          } finally {
            setSubmitting(false);
          }
        }
      },
    ]);
  }, []);

  /* ── Computed metrics ── */
  const totalOrders = orders.length;
  const totalSpend = orders.reduce((a, o) => a + (o.totalAmount || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'inquiry').length;
  const pendingInvoicesValue = invoices.filter(i => i.status === 'Pending').reduce((a, i) => a + (i.amount || 0), 0);

  const METRICS = [
    { label: 'Total Orders', val: totalOrders.toString(), sub: 'All time', icon: '📦', color: '#2563EB' },
    { label: 'Total Spend', val: totalSpend > 0 ? `₹${(totalSpend / 100000).toFixed(1)}L` : '₹0', sub: 'All purchases', icon: '💰', color: '#059669' },
    { label: 'Active Suppliers', val: suppliers.length.toString(), sub: 'From order history', icon: '🤝', color: '#7C3AED' },
    { label: 'Pending Orders', val: pendingOrders.toString(), sub: pendingOrders > 0 ? 'Awaiting confirm' : 'All confirmed', icon: '⏳', color: '#F59E0B' },
  ];

  const businessName = userProfile?.businessName || userProfile?.fullName || userProfile?.name || 'Your Business';

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#1E1B4B', '#4338CA']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Vendor Dashboard</Text>
            <Text style={styles.headerSub}>{businessName} • ✓ Verified Business</Text>
          </View>
          <View style={styles.verBadge}><Text style={styles.verTxt}>B2B</Text></View>
        </View>
      </LinearGradient>

      {/* Metrics Grid */}
      <View style={styles.metricsGrid}>
        {METRICS.map(m => (
          <View key={m.label} style={[styles.metricCard, { borderTopColor: m.color, borderTopWidth: 3 }]}>
            <Text style={styles.metricIcon}>{m.icon}</Text>
            <Text style={styles.metricVal}>{m.val}</Text>
            <Text style={styles.metricLabel}>{m.label}</Text>
            <Text style={styles.metricSub}>{m.sub}</Text>
          </View>
        ))}
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {['Suppliers', 'Contracts', 'Invoices'].map((t, i) => (
          <TouchableOpacity key={t} style={[styles.tabBtn, tab === i && styles.tabBtnActive]} onPress={() => setTab(i)}>
            <Text style={[styles.tabTxt, tab === i && styles.tabTxtActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

        {/* Suppliers */}
        {tab === 0 && (
          <>
            <Text style={styles.sectionHead}>🤝 My Suppliers</Text>
            {loading ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : suppliers.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🤝</Text>
                <Text style={styles.emptyTitle}>No suppliers yet</Text>
                <Text style={styles.emptySub}>Place bulk orders to build your supplier network.</Text>
              </View>
            ) : (
              suppliers.map((s, i) => <SupplierCard key={i} item={s} onReorder={handleReorder} />)
            )}
            {submitting && <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 8 }} />}
            <TouchableOpacity style={styles.findBtn} onPress={() => navigation.navigate('Browse')}>
              <LinearGradient colors={['#4338CA', '#1E1B4B']} style={styles.findGrad}>
                <Text style={styles.findTxt}>+ Find New Suppliers</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        )}

        {/* Contracts */}
        {tab === 1 && (
          <>
            <Text style={styles.sectionHead}>📄 Active Contracts</Text>
            {loading ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : contracts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📄</Text>
                <Text style={styles.emptyTitle}>No active contracts</Text>
                <Text style={styles.emptySub}>Set up recurring supply to create long-term contracts with farmers.</Text>
              </View>
            ) : (
              contracts.map(c => (
                <View key={c.id} style={styles.contractCard}>
                  <View style={styles.contractRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.contractCrop}>{c.cropName}</Text>
                      <Text style={styles.contractSupplier}>{c.farmer || 'Assigned farmer'}</Text>
                    </View>
                    <View style={[styles.contractStatus, { backgroundColor: '#D1FAE5' }]}>
                      <Text style={[styles.contractStatusTxt, { color: '#065F46' }]}>{c.status}</Text>
                    </View>
                  </View>
                  <View style={styles.contractDetails}>
                    <Text style={styles.contractDetail}>📦 {c.qty}</Text>
                    <Text style={styles.contractDetail}>💰 ₹{c.price}/kg</Text>
                    <Text style={styles.contractDetail}>🔄 {c.frequency}</Text>
                    {c.nextDelivery && <Text style={styles.contractDetail}>🚚 Next: {c.nextDelivery}</Text>}
                  </View>
                  <View style={styles.contractActions}>
                    <TouchableOpacity style={styles.contractBtn}><Text style={styles.contractBtnTxt}>📄 View MOU</Text></TouchableOpacity>
                    <TouchableOpacity style={[styles.contractBtn, { backgroundColor: '#EEF2FF' }]}>
                      <Text style={[styles.contractBtnTxt, { color: '#4338CA' }]}>🔄 Renew</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </>
        )}

        {/* Invoices */}
        {tab === 2 && (
          <>
            {pendingInvoicesValue > 0 && (
              <View style={styles.pendingAlert}>
                <Text style={styles.pendingAlertTxt}>⚠️ ₹{pendingInvoicesValue.toLocaleString()} payment pending. Settle to maintain supplier relationships.</Text>
              </View>
            )}
            <Text style={styles.sectionHead}>🧾 Invoice History</Text>
            {loading ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : invoices.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🧾</Text>
                <Text style={styles.emptyTitle}>No invoices yet</Text>
                <Text style={styles.emptySub}>Invoices from your bulk purchases will appear here.</Text>
              </View>
            ) : (
              invoices.map(inv => (
                <View key={inv.id} style={styles.invoiceCard}>
                  <View style={styles.invoiceRow}>
                    <View>
                      <Text style={styles.invoiceId}>{inv.invoiceNumber || inv.id?.slice(0, 8).toUpperCase()}</Text>
                      <Text style={styles.invoiceSupplier}>{inv.supplierName || 'Supplier'}</Text>
                      <Text style={styles.invoiceDate}>{inv.createdAt?.toDate?.()?.toLocaleDateString?.('en-IN') || 'N/A'}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.invoiceAmount}>₹{(inv.amount || 0).toLocaleString()}</Text>
                      {inv.gst > 0 && <Text style={styles.invoiceGst}>GST: ₹{inv.gst.toLocaleString()}</Text>}
                      <View style={[styles.invoiceStatus, {
                        backgroundColor: inv.status === 'Paid' ? '#D1FAE5' : '#FEF3C7'
                      }]}>
                        <Text style={[styles.invoiceStatusTxt, {
                          color: inv.status === 'Paid' ? '#065F46' : '#92400E'
                        }]}>{inv.status}</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.invoiceActions}>
                    <TouchableOpacity style={styles.invoiceBtn}><Text style={styles.invoiceBtnTxt}>⬇️ Download</Text></TouchableOpacity>
                    {inv.status === 'Pending' && (
                      <TouchableOpacity style={[styles.invoiceBtn, { backgroundColor: '#EEF2FF' }]} onPress={() => payInvoice(inv)}>
                        <Text style={[styles.invoiceBtnTxt, { color: '#4338CA' }]}>💳 Pay Now</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </>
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  verBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.md },
  verTxt: { fontSize: 14, fontWeight: '800', color: '#fff' },

  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8, gap: 8, backgroundColor: '#fff' },
  metricCard: { width: '47%', backgroundColor: '#F9FAFB', borderRadius: RADIUS.md, padding: 12 },
  metricIcon: { fontSize: 22, marginBottom: 4 },
  metricVal: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  metricLabel: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  metricSub: { fontSize: 11, color: COLORS.primary, marginTop: 2 },

  tabRow: { flexDirection: 'row', backgroundColor: '#fff', padding: 8, gap: 8 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.md, backgroundColor: '#EEF2FF', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#4338CA' },
  tabTxt: { fontSize: 12, fontWeight: '600', color: '#4338CA' },
  tabTxtActive: { color: '#fff' },

  sectionHead: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 12 },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.textFaint, textAlign: 'center', marginTop: 6 },

  supCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, ...SHADOW.sm },
  supHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  supNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  supName: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  prefBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  prefTxt: { fontSize: 10, fontWeight: '700', color: '#92400E' },
  supMeta: { fontSize: 12, color: COLORS.textLight },
  supRating: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  supStats: { flexDirection: 'row', backgroundColor: '#F7F8FF', borderRadius: RADIUS.md, padding: 10, marginBottom: 6 },
  supStat: { flex: 1, alignItems: 'center' },
  supStatVal: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  supStatLbl: { fontSize: 10, color: COLORS.textFaint, marginTop: 2 },
  pbTrack: { height: 5, backgroundColor: '#E5E7EB', borderRadius: 3 },
  pbFill: { height: 5, borderRadius: 3 },
  lastOrder: { fontSize: 12, color: COLORS.textFaint, marginBottom: 10 },
  supActions: { flexDirection: 'row', gap: 10 },
  supBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: '#F0F4F1', alignItems: 'center' },
  supBtnTxt: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  findBtn: { borderRadius: RADIUS.lg, overflow: 'hidden', marginTop: 4 },
  findGrad: { paddingVertical: 14, alignItems: 'center' },
  findTxt: { fontSize: 15, fontWeight: '800', color: '#fff' },

  contractCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, ...SHADOW.sm },
  contractRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  contractCrop: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  contractSupplier: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  contractStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  contractStatusTxt: { fontSize: 11, fontWeight: '700' },
  contractDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  contractDetail: { fontSize: 12, color: COLORS.textLight },
  contractActions: { flexDirection: 'row', gap: 8 },
  contractBtn: { flex: 1, paddingVertical: 9, borderRadius: RADIUS.md, backgroundColor: '#F0F4F1', alignItems: 'center' },
  contractBtnTxt: { fontSize: 12, fontWeight: '700', color: COLORS.text },

  pendingAlert: { backgroundColor: '#FEF3C7', borderRadius: RADIUS.md, padding: 12, marginBottom: 12 },
  pendingAlertTxt: { fontSize: 13, fontWeight: '600', color: '#92400E' },
  invoiceCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, ...SHADOW.sm },
  invoiceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  invoiceId: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  invoiceSupplier: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  invoiceDate: { fontSize: 11, color: COLORS.textFaint, marginTop: 2 },
  invoiceAmount: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  invoiceGst: { fontSize: 11, color: COLORS.textFaint, marginTop: 2 },
  invoiceStatus: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, marginTop: 4 },
  invoiceStatusTxt: { fontSize: 11, fontWeight: '700' },
  invoiceActions: { flexDirection: 'row', gap: 10 },
  invoiceBtn: { flex: 1, paddingVertical: 9, borderRadius: RADIUS.md, backgroundColor: '#F0F4F1', alignItems: 'center' },
  invoiceBtnTxt: { fontSize: 12, fontWeight: '700', color: COLORS.text },
});
