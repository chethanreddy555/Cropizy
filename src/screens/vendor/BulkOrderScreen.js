import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Reference data ─────────────────────────────────── */
const BULK_CROPS = [
  { id: 'BC01', crop: '🌾', name: 'Wheat (Grade A)', available: '200+ Tons', price: 27, bulkPrice: 25.5, minBulk: 10, minBulkLabel: '10 Tons', seller: 'Multi-farmer Pool', sellers: 8, location: 'Ludhiana' },
  { id: 'BC02', crop: '🌽', name: 'Yellow Maize', available: '150+ Tons', price: 24, bulkPrice: 22, minBulk: 10, minBulkLabel: '10 Tons', seller: 'Agro Alliance', sellers: 5, location: 'Karnal' },
  { id: 'BC03', crop: '🫘', name: 'Soybean (FAQ)', available: '80 Tons', price: 44, bulkPrice: 41, minBulk: 5, minBulkLabel: '5 Tons', seller: 'Soya Cooperative', sellers: 12, location: 'Indore' },
  { id: 'BC04', crop: '🌻', name: 'Sunflower Seeds', available: '40 Tons', price: 62, bulkPrice: 58, minBulk: 5, minBulkLabel: '5 Tons', seller: 'Rajasthan Farmers', sellers: 3, location: 'Jodhpur' },
];

const BULK_LIVESTOCK = [
  { id: 'BL01', type: '🐄', name: 'HF Cows – Lot of 10', qty: '10 animals', price: 65000, bulkPrice: 58000, yield: '18-22L/day', location: 'Karnal, Haryana' },
  { id: 'BL02', type: '🦬', name: 'Murrah Buffaloes – Lot of 5', qty: '5 animals', price: 90000, bulkPrice: 80000, yield: '15-18L/day', location: 'Rohtak, Haryana' },
];

/* ─── Crop Bulk Card ─────────────────────────────────── */
function CropBulkCard({ item, onOrder }) {
  const [qty, setQty] = useState('');
  const saving = item.price - item.bulkPrice;
  const totalSaving = qty ? (saving * parseFloat(qty) * 1000).toLocaleString() : null;

  return (
    <View style={styles.bulkCard}>
      <View style={styles.bulkHeader}>
        <Text style={styles.bulkEmoji}>{item.crop}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.bulkName}>{item.name}</Text>
          <Text style={styles.bulkMeta}>📍 {item.location} • {item.sellers} farmers pooled</Text>
        </View>
        <View style={styles.savingBadge}>
          <Text style={styles.savingTxt}>Save ₹{saving}/kg</Text>
        </View>
      </View>

      <View style={styles.priceCompare}>
        <View style={styles.priceBox}>
          <Text style={styles.priceBoxLabel}>Regular Price</Text>
          <Text style={[styles.priceBoxVal, { textDecorationLine: 'line-through', color: COLORS.textFaint }]}>₹{item.price}/kg</Text>
        </View>
        <Text style={styles.priceSep}>→</Text>
        <View style={[styles.priceBox, { backgroundColor: '#D1FAE5' }]}>
          <Text style={[styles.priceBoxLabel, { color: '#065F46' }]}>Bulk Price</Text>
          <Text style={[styles.priceBoxVal, { color: '#065F46' }]}>₹{item.bulkPrice}/kg</Text>
        </View>
      </View>

      <View style={styles.bulkInfo}>
        <Text style={styles.bulkInfoTxt}>📦 Available: {item.available}</Text>
        <Text style={styles.bulkInfoTxt}>📏 Min Order: {item.minBulkLabel}</Text>
        <Text style={styles.bulkInfoTxt}>🤝 {item.seller}</Text>
      </View>

      <View style={styles.qtyRow}>
        <TextInput style={styles.qtyInput} placeholder="Enter Tons" keyboardType="decimal-pad"
          value={qty} onChangeText={setQty} />
        {totalSaving && (
          <View style={styles.savingPreview}>
            <Text style={styles.savingPreviewTxt}>💰 Save ₹{totalSaving}</Text>
          </View>
        )}
      </View>

      <TouchableOpacity onPress={() => {
        const qtyNum = parseFloat(qty);
        if (!qty || isNaN(qtyNum) || qtyNum < item.minBulk) {
          Alert.alert('Invalid Quantity', `Minimum bulk order is ${item.minBulkLabel}`);
          return;
        }
        onOrder(item, qty);
      }}>
        <LinearGradient colors={['#4338CA', '#1E1B4B']} style={styles.orderBtn}>
          <Text style={styles.orderBtnTxt}>Place Bulk Order</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

/* ─── Livestock Bulk Card ────────────────────────────── */
function LivestockBulkCard({ item, onInquiry }) {
  const count = parseInt(item.qty) || 1;
  const saving = (item.price - item.bulkPrice) * count;
  return (
    <View style={styles.bulkCard}>
      <View style={styles.bulkHeader}>
        <Text style={styles.bulkEmoji}>{item.type}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.bulkName}>{item.name}</Text>
          <Text style={styles.bulkMeta}>📍 {item.location}</Text>
        </View>
        <View style={styles.savingBadge}>
          <Text style={styles.savingTxt}>Lot Deal</Text>
        </View>
      </View>
      <View style={styles.priceCompare}>
        <View style={styles.priceBox}>
          <Text style={styles.priceBoxLabel}>Individual Price</Text>
          <Text style={[styles.priceBoxVal, { textDecorationLine: 'line-through', color: COLORS.textFaint }]}>₹{(item.price / 1000).toFixed(0)}K each</Text>
        </View>
        <Text style={styles.priceSep}>→</Text>
        <View style={[styles.priceBox, { backgroundColor: '#D1FAE5' }]}>
          <Text style={[styles.priceBoxLabel, { color: '#065F46' }]}>Lot Price</Text>
          <Text style={[styles.priceBoxVal, { color: '#065F46' }]}>₹{(item.bulkPrice / 1000).toFixed(0)}K each</Text>
        </View>
      </View>
      <View style={styles.bulkInfo}>
        <Text style={styles.bulkInfoTxt}>🐄 {item.qty}</Text>
        <Text style={styles.bulkInfoTxt}>🍼 Yield: {item.yield}</Text>
        <Text style={styles.bulkInfoTxt}>💰 Total Saving: ₹{saving.toLocaleString()}</Text>
      </View>
      <TouchableOpacity onPress={() => onInquiry(item)}>
        <LinearGradient colors={['#D97706', '#92400E']} style={styles.orderBtn}>
          <Text style={styles.orderBtnTxt}>Send Bulk Inquiry</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

/* ─── Main Screen ───────────────────────────────────── */
export default function BulkOrderScreen() {
  const navigation = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  /* ── Place bulk crop order ── */
  const handleOrder = useCallback(async (item, qty) => {
    if (!user?.uid) { Alert.alert('Login Required', 'Please login to place bulk orders.'); return; }
    const total = (parseFloat(qty) * 1000 * item.bulkPrice).toLocaleString();
    Alert.alert(
      'Confirm Bulk Order 📦',
      `${qty} Tons of ${item.name}\n₹${item.bulkPrice}/kg\nTotal: ₹${total}`,
      [
        { text: 'Cancel' },
        {
          text: 'Confirm Order', onPress: async () => {
            setSubmitting(true);
            try {
              await addDoc(collection(db, 'bulkOrders'), {
                buyerId: user.uid,
                buyerName: userProfile?.fullName || userProfile?.businessName || userProfile?.name || 'Buyer',
                cropId: item.id,
                cropName: item.name,
                location: item.location,
                seller: item.seller,
                qtyTons: parseFloat(qty),
                pricePerKg: item.bulkPrice,
                totalAmount: parseFloat(qty) * 1000 * item.bulkPrice,
                status: 'pending',
                type: 'crop',
                createdAt: serverTimestamp(),
              });
              Alert.alert('Order Placed! 🎉', 'Your bulk order has been placed. You will be connected with the supplier pool within 2 hours.');
            } catch (e) {
              Alert.alert('Error', 'Could not place order. Please try again.');
            } finally {
              setSubmitting(false);
            }
          }
        },
      ]
    );
  }, [user, userProfile]);

  /* ── Livestock inquiry ── */
  const handleInquiry = useCallback(async (item) => {
    if (!user?.uid) { Alert.alert('Login Required', 'Please login to send inquiries.'); return; }
    Alert.alert(
      'Send Bulk Inquiry',
      `Send inquiry for ${item.name}?`,
      [
        { text: 'Cancel' },
        {
          text: 'Send Inquiry', onPress: async () => {
            setSubmitting(true);
            try {
              await addDoc(collection(db, 'bulkOrders'), {
                buyerId: user.uid,
                buyerName: userProfile?.fullName || userProfile?.businessName || userProfile?.name || 'Buyer',
                itemId: item.id,
                itemName: item.name,
                location: item.location,
                bulkPrice: item.bulkPrice,
                qty: item.qty,
                yieldInfo: item.yield,
                status: 'inquiry',
                type: 'livestock',
                createdAt: serverTimestamp(),
              });
              Alert.alert('Inquiry Sent! 🎉', 'Our team will contact you within 4 hours to arrange viewing and payment.');
            } catch (e) {
              Alert.alert('Error', 'Could not send inquiry. Please try again.');
            } finally {
              setSubmitting(false);
            }
          }
        },
      ]
    );
  }, [user, userProfile]);

  /* ── Custom bulk order request ── */
  const requestCustomOrder = useCallback(async () => {
    if (!user?.uid) { Alert.alert('Login Required', 'Please login to request custom orders.'); return; }
    Alert.alert(
      'Custom Bulk Order',
      "Our team will help you source the exact quantity you need. We'll connect within 4 hours.",
      [
        { text: 'Cancel' },
        {
          text: 'Submit Request', onPress: async () => {
            setSubmitting(true);
            try {
              await addDoc(collection(db, 'bulkOrders'), {
                buyerId: user.uid,
                buyerName: userProfile?.fullName || userProfile?.businessName || 'Buyer',
                type: 'custom_request',
                status: 'pending',
                createdAt: serverTimestamp(),
              });
              Alert.alert('Request Sent ✅', "Our procurement team will contact you within 4 hours.");
            } catch (e) {
              Alert.alert('Error', 'Could not submit request. Please try again.');
            } finally {
              setSubmitting(false);
            }
          }
        },
      ]
    );
  }, [user, userProfile]);

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#1E1B4B', '#4338CA']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bulk Orders</Text>
        <Text style={styles.headerSub}>10+ Ton crop orders & 10+ animal lots at best prices</Text>
      </LinearGradient>

      {/* Banner */}
      <LinearGradient colors={['#FEF3C7', '#FDE68A']} style={styles.banner}>
        <Text style={styles.bannerEmoji}>💡</Text>
        <Text style={styles.bannerTxt}>Bulk orders save 5-15% vs retail. Minimum 5 Tons for crops, 5 animals for livestock.</Text>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {['Crops', 'Livestock'].map((t, i) => (
          <TouchableOpacity key={t} style={[styles.tabBtn, tab === i && styles.tabBtnActive]} onPress={() => setTab(i)}>
            <Text style={[styles.tabTxt, tab === i && styles.tabTxtActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {tab === 0 && BULK_CROPS.map(c => <CropBulkCard key={c.id} item={c} onOrder={handleOrder} />)}
        {tab === 1 && BULK_LIVESTOCK.map(l => <LivestockBulkCard key={l.id} item={l} onInquiry={handleInquiry} />)}

        {submitting && <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 10 }} />}

        <TouchableOpacity style={styles.customOrderCard} onPress={requestCustomOrder}>
          <LinearGradient colors={['#F5F3FF', '#EDE9FE']} style={styles.customOrderGrad}>
            <Text style={styles.customOrderEmoji}>📋</Text>
            <Text style={styles.customOrderTitle}>Need a Custom Bulk Order?</Text>
            <Text style={styles.customOrderSub}>Tell us what you need — quantity, grade, location — and we'll source it from our farmer network.</Text>
            <View style={styles.customOrderBtn}><Text style={styles.customOrderBtnTxt}>Request Custom Order →</Text></View>
          </LinearGradient>
        </TouchableOpacity>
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

  banner: { padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  bannerEmoji: { fontSize: 22 },
  bannerTxt: { fontSize: 13, color: '#78350F', flex: 1 },

  tabRow: { flexDirection: 'row', backgroundColor: '#fff', padding: 8, gap: 10 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: '#EEF2FF', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#4338CA' },
  tabTxt: { fontSize: 14, fontWeight: '700', color: '#4338CA' },
  tabTxtActive: { color: '#fff' },

  bulkCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, ...SHADOW.sm },
  bulkHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  bulkEmoji: { fontSize: 30, marginRight: 10 },
  bulkName: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  bulkMeta: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  savingBadge: { backgroundColor: '#D1FAE5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  savingTxt: { fontSize: 11, fontWeight: '700', color: '#065F46' },

  priceCompare: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  priceBox: { flex: 1, backgroundColor: '#F5F5F5', borderRadius: RADIUS.md, padding: 10, alignItems: 'center' },
  priceBoxLabel: { fontSize: 11, color: COLORS.textFaint },
  priceBoxVal: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  priceSep: { fontSize: 18, color: COLORS.textFaint },

  bulkInfo: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  bulkInfoTxt: { fontSize: 12, color: COLORS.textLight },

  qtyRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 12 },
  qtyInput: { flex: 1, borderWidth: 1.5, borderColor: '#E0E0E0', borderRadius: RADIUS.md, padding: 12, fontSize: 15 },
  savingPreview: { backgroundColor: '#D1FAE5', borderRadius: RADIUS.md, padding: 10, flex: 1 },
  savingPreviewTxt: { fontSize: 13, fontWeight: '700', color: '#065F46' },

  orderBtn: { borderRadius: RADIUS.md, overflow: 'hidden' },
  orderBtnTxt: { fontSize: 15, fontWeight: '800', color: '#fff', textAlign: 'center', paddingVertical: 13 },

  customOrderCard: { marginTop: 4, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.sm },
  customOrderGrad: { padding: 20, alignItems: 'center' },
  customOrderEmoji: { fontSize: 36, marginBottom: 8 },
  customOrderTitle: { fontSize: 17, fontWeight: '800', color: '#4338CA', marginBottom: 8 },
  customOrderSub: { fontSize: 13, color: COLORS.textLight, textAlign: 'center', marginBottom: 14 },
  customOrderBtn: { backgroundColor: '#4338CA', paddingHorizontal: 20, paddingVertical: 10, borderRadius: RADIUS.md },
  customOrderBtnTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
