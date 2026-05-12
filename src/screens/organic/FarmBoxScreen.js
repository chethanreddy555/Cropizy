import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  collection, addDoc, onSnapshot, query, where, doc, updateDoc,
  orderBy, serverTimestamp, getDocs,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Static plan data ───────────────────────────────── */
const PLANS = [
  {
    id: 'essential', name: 'Essential Box', price: 999, frequency: 'Weekly',
    emoji: '🥦', tagline: 'Perfect for a small family of 2-4',
    items: ['Seasonal Vegetables (2 kg)', 'Organic Dal (500g)', 'Coriander & Mint Bunch', 'Seasonal Fruits (1 kg)', '2 Farmer Stories'],
    popular: false, saving: 200,
  },
  {
    id: 'premium', name: 'Premium Box', price: 1799, frequency: 'Weekly',
    emoji: '🌟', tagline: 'Best value – farm to table, curated weekly',
    items: ['Premium Seasonal Vegetables (4 kg)', 'Organic Atta (2 kg)', 'Organic Dal Mix (1 kg)', 'Seasonal Fruits (2 kg)', 'Cold-pressed Oil (500 ml)', 'Desi Ghee (100 g)', 'Farm Newsletter + Recipes'],
    popular: true, saving: 450,
  },
  {
    id: 'family', name: 'Family Box', price: 2999, frequency: 'Weekly',
    emoji: '👨‍👩‍👧‍👦', tagline: 'For large families — complete organic kitchen',
    items: ['Seasonal Vegetables (7 kg)', 'Organic Atta (5 kg)', 'Organic Pulses Pack (2 kg)', 'Seasonal Fruits (3 kg)', 'Cold-pressed Oil (1 L)', 'Desi Ghee (200 g)', 'Organic Spices Kit', 'Fresh Herbs Pack'],
    popular: false, saving: 700,
  },
];

const BOX_CONTENTS_WEEK = [
  { name: 'Spinach', qty: '250g', source: 'Organic Farm, Karnal', emoji: '🥬' },
  { name: 'Bottle Gourd', qty: '500g', source: 'Kisaan Co-op, UP', emoji: '🥒' },
  { name: 'Tomatoes', qty: '500g', source: 'Shyam Organics, Nashik', emoji: '🍅' },
  { name: 'Cauliflower', qty: '1 pc', source: 'Green Valley Farm, HP', emoji: '🥦' },
  { name: 'Coriander', qty: '1 bunch', source: 'Local farms, PB', emoji: '🌿' },
  { name: 'Apple', qty: '4 pcs', source: 'Hill Organics, Shimla', emoji: '🍎' },
];

/* ─── Plan Card ──────────────────────────────────────── */
function PlanCard({ plan, selected, onSelect }) {
  return (
    <TouchableOpacity style={[styles.planCard, selected && styles.planCardSelected,
      plan.popular && styles.planCardPopular]} onPress={() => onSelect(plan)} activeOpacity={0.9}>
      {plan.popular && (
        <View style={styles.popularBadge}><Text style={styles.popularBadgeTxt}>⭐ Most Popular</Text></View>
      )}
      <View style={styles.planHeader}>
        <Text style={styles.planEmoji}>{plan.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.planName}>{plan.name}</Text>
          <Text style={styles.planTagline}>{plan.tagline}</Text>
        </View>
        <View>
          <Text style={styles.planPrice}>₹{plan.price}</Text>
          <Text style={styles.planFreq}>/{plan.frequency.toLowerCase()}</Text>
          <Text style={styles.planSaving}>Save ₹{plan.saving}</Text>
        </View>
      </View>
      <View style={styles.planItems}>
        {plan.items.map((item, i) => (
          <View key={i} style={styles.planItem}>
            <Text style={styles.planItemDot}>✓</Text>
            <Text style={styles.planItemTxt}>{item}</Text>
          </View>
        ))}
      </View>
      {selected && (
        <View style={styles.selectedIndicator}>
          <Text style={styles.selectedTxt}>✅ Selected</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

/* ─── Main Screen ───────────────────────────────────── */
export default function FarmBoxScreen() {
  const navigation = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState(PLANS[1]);
  const [subscription, setSubscription] = useState(null);
  const [loadingSub, setLoadingSub] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  /* ── Load existing subscription ── */
  useEffect(() => {
    if (!user?.uid) { setLoadingSub(false); return; }
    const q = query(
      collection(db, 'farmboxSubscriptions'),
      where('buyerId', '==', user.uid),
      where('status', 'in', ['active', 'paused']),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      if (!snap.empty) {
        setSubscription({ id: snap.docs[0].id, ...snap.docs[0].data() });
      } else {
        setSubscription(null);
      }
      setLoadingSub(false);
    }, () => setLoadingSub(false));
    return unsub;
  }, [user?.uid]);

  /* ── Subscribe to a plan ── */
  const handleSubscribe = useCallback(() => {
    if (!user?.uid) { Alert.alert('Login Required', 'Please login to subscribe.'); return; }
    Alert.alert(
      `Subscribe to ${selectedPlan.name}`,
      `₹${selectedPlan.price}/week will be charged. Cancel anytime.\n\n• Delivery every week\n• Fresh organic produce\n• From verified farmers`,
      [
        { text: 'Cancel' },
        {
          text: 'Subscribe Now', onPress: async () => {
            setSubmitting(true);
            try {
              // Calculate next Wednesday delivery
              const next = new Date();
              next.setDate(next.getDate() + ((3 + 7 - next.getDay()) % 7 || 7));
              const nextDelivery = next.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

              await addDoc(collection(db, 'farmboxSubscriptions'), {
                buyerId: user.uid,
                buyerName: userProfile?.fullName || userProfile?.name || 'Customer',
                planId: selectedPlan.id,
                planName: selectedPlan.name,
                price: selectedPlan.price,
                frequency: selectedPlan.frequency,
                status: 'active',
                nextDelivery,
                deliveriesCompleted: 0,
                autoRenew: true,
                address: userProfile?.address || '',
                createdAt: serverTimestamp(),
              });
              Alert.alert('🎉 Subscribed!', `Your first ${selectedPlan.name} will be delivered on ${nextDelivery}.`);
              setTab(2);
            } catch (e) {
              Alert.alert('Error', 'Could not complete subscription. Please try again.');
            } finally {
              setSubmitting(false);
            }
          }
        },
      ]
    );
  }, [user, userProfile, selectedPlan]);

  /* ── Pause / Resume subscription ── */
  const updateSubStatus = useCallback(async (newStatus) => {
    if (!subscription?.id) return;
    try {
      await updateDoc(doc(db, 'farmboxSubscriptions', subscription.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      Alert.alert(newStatus === 'paused' ? 'Paused ⏸' : 'Resumed ▶', `Your subscription is now ${newStatus}.`);
    } catch (e) {
      Alert.alert('Error', 'Could not update subscription.');
    }
  }, [subscription]);

  /* ── Cancel subscription ── */
  const cancelSubscription = useCallback(() => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure? Your subscription will end after the current billing period.',
      [
        { text: 'Keep Active' },
        {
          text: 'Cancel', style: 'destructive', onPress: async () => {
            if (!subscription?.id) return;
            try {
              await updateDoc(doc(db, 'farmboxSubscriptions', subscription.id), {
                status: 'cancelled',
                cancelledAt: serverTimestamp(),
              });
              Alert.alert('Cancelled', 'Your subscription has been cancelled.');
            } catch (e) {
              Alert.alert('Error', 'Could not cancel subscription.');
            }
          }
        },
      ]
    );
  }, [subscription]);

  /* ── Skip this week ── */
  const skipWeek = useCallback(async () => {
    if (!subscription?.id) return;
    try {
      await updateDoc(doc(db, 'farmboxSubscriptions', subscription.id), {
        skippedWeeks: (subscription.skippedWeeks || 0) + 1,
        updatedAt: serverTimestamp(),
      });
      Alert.alert('Skipped ✅', "This week's delivery has been skipped.");
    } catch (e) {
      Alert.alert('Error', 'Could not skip this week.');
    }
  }, [subscription]);

  const isSubscribed = subscription && subscription.status === 'active';
  const isPaused = subscription && subscription.status === 'paused';

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#4A1D00', '#92400E']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Farm Box Subscription</Text>
        <Text style={styles.headerSub}>Weekly organic produce delivered from farm to your door</Text>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {['Choose Plan', "This Week's Box", 'My Subscription'].map((t, i) => (
          <TouchableOpacity key={t} style={[styles.tabBtn, tab === i && styles.tabBtnActive]} onPress={() => setTab(i)}>
            <Text style={[styles.tabTxt, tab === i && styles.tabTxtActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>

        {/* Choose Plan */}
        {tab === 0 && (
          <>
            <Text style={styles.sectionHead}>🌱 Choose Your Farm Box Plan</Text>
            {PLANS.map(p => (
              <PlanCard key={p.id} plan={p} selected={selectedPlan.id === p.id} onSelect={setSelectedPlan} />
            ))}
          </>
        )}

        {/* This Week's Box */}
        {tab === 1 && (
          <>
            <View style={styles.boxPreviewCard}>
              <LinearGradient colors={['#92400E', '#D97706']} style={styles.boxPreviewHeader}>
                <Text style={styles.boxPreviewTitle}>🌟 This Week's Premium Box</Text>
                <Text style={styles.boxPreviewDate}>Curated for this week</Text>
              </LinearGradient>
              <View style={styles.boxPreviewBody}>
                {BOX_CONTENTS_WEEK.map((item, i) => (
                  <View key={i} style={styles.boxItem}>
                    <Text style={styles.boxItemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.boxItemName}>{item.name} – {item.qty}</Text>
                      <Text style={styles.boxItemSource}>📍 {item.source}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <LinearGradient colors={['#FEF3C7', '#FDE68A']} style={styles.customizeCard}>
              <Text style={styles.customizeTitle}>🎨 Customize Your Box</Text>
              <Text style={styles.customizeSub}>Swap items based on your preferences. Available for Premium & Family plan subscribers.</Text>
              <TouchableOpacity style={styles.customizeBtn}
                onPress={() => Alert.alert('Customize Box', isSubscribed ? 'Customization coming soon! We will add this feature in the next update.' : 'Subscribe to a Premium or Family plan to unlock customization.')}>
                <Text style={styles.customizeBtnTxt}>Customize This Week's Box →</Text>
              </TouchableOpacity>
            </LinearGradient>
          </>
        )}

        {/* My Subscription */}
        {tab === 2 && (
          loadingSub ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
          ) : (isSubscribed || isPaused) ? (
            <>
              <LinearGradient colors={['#92400E', '#4A1D00']} style={styles.subCard}>
                <View style={styles.subRow}>
                  <View>
                    <Text style={styles.subPlan}>{subscription.planName}</Text>
                    <Text style={styles.subDate}>Active since {subscription.createdAt?.toDate?.()?.toLocaleDateString?.('en-IN', { month: 'short', year: 'numeric' }) || 'recently'}</Text>
                  </View>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeTxt}>{isPaused ? '⏸ Paused' : 'Active ✅'}</Text>
                  </View>
                </View>
                <View style={styles.subStats}>
                  <View style={styles.subStat}><Text style={styles.subStatVal}>{subscription.deliveriesCompleted || 0}</Text><Text style={styles.subStatLbl}>Boxes Delivered</Text></View>
                  <View style={styles.subStatDiv} />
                  <View style={styles.subStat}><Text style={styles.subStatVal}>₹{((subscription.deliveriesCompleted || 0) * subscription.price / 1000).toFixed(1)}K</Text><Text style={styles.subStatLbl}>Total Value</Text></View>
                  <View style={styles.subStatDiv} />
                  <View style={styles.subStat}><Text style={styles.subStatVal}>{subscription.frequency || 'Weekly'}</Text><Text style={styles.subStatLbl}>Frequency</Text></View>
                </View>
              </LinearGradient>

              <View style={styles.deliveryCard}>
                <Text style={styles.deliveryTitle}>🚚 Next Delivery</Text>
                <Text style={styles.deliveryDate}>{subscription.nextDelivery || 'Coming soon'}</Text>
                <Text style={styles.deliveryAddr}>📍 {subscription.address || 'Address not set'}</Text>
              </View>

              <View style={styles.manageCard}>
                <Text style={styles.manageTitle}>Manage Subscription</Text>
                <TouchableOpacity style={styles.manageBtn} onPress={skipWeek}>
                  <Text style={styles.manageBtnTxt}>📅 Skip This Week</Text>
                  <Text style={styles.manageBtnArrow}>→</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.manageBtn} onPress={() => setTab(0)}>
                  <Text style={styles.manageBtnTxt}>📦 Change Plan</Text>
                  <Text style={styles.manageBtnArrow}>→</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.manageBtn} onPress={() => Alert.alert('Change Address', 'Go to Profile > Edit Address to update your delivery address.')}>
                  <Text style={styles.manageBtnTxt}>📍 Change Address</Text>
                  <Text style={styles.manageBtnArrow}>→</Text>
                </TouchableOpacity>
                {isSubscribed ? (
                  <TouchableOpacity style={styles.manageBtn} onPress={() => updateSubStatus('paused')}>
                    <Text style={styles.manageBtnTxt}>⏸ Pause Subscription</Text>
                    <Text style={styles.manageBtnArrow}>→</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={styles.manageBtn} onPress={() => updateSubStatus('active')}>
                    <Text style={[styles.manageBtnTxt, { color: COLORS.primary }]}>▶ Resume Subscription</Text>
                    <Text style={styles.manageBtnArrow}>→</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={[styles.manageBtn, { borderTopWidth: 1, borderTopColor: '#FEE2E2' }]} onPress={cancelSubscription}>
                  <Text style={[styles.manageBtnTxt, { color: '#DC2626' }]}>✕ Cancel Subscription</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View style={styles.noSubCard}>
              <Text style={styles.noSubEmoji}>📦</Text>
              <Text style={styles.noSubTitle}>No Active Subscription</Text>
              <Text style={styles.noSubSub}>Subscribe to a Farm Box plan to get weekly organic produce delivered.</Text>
              <TouchableOpacity onPress={() => setTab(0)}>
                <LinearGradient colors={['#92400E', '#4A1D00']} style={styles.noSubBtn}>
                  <Text style={styles.noSubBtnTxt}>Choose a Plan</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )
        )}
      </ScrollView>

      {/* Subscribe CTA */}
      {tab === 0 && !isSubscribed && (
        <View style={styles.subscribeBar}>
          <View>
            <Text style={styles.subscribeBarPlan}>{selectedPlan.name}</Text>
            <Text style={styles.subscribeBarPrice}>₹{selectedPlan.price}/{selectedPlan.frequency.toLowerCase()}</Text>
          </View>
          <TouchableOpacity style={styles.subscribeBtnWrap} onPress={handleSubscribe} disabled={submitting}>
            <LinearGradient colors={['#92400E', '#4A1D00']} style={styles.subscribeGrad}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.subscribeTxt}>Subscribe Now</Text>}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

/* ─── Styles ─────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF8F0' },
  header: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  backTxt: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },

  tabRow: { flexDirection: 'row', backgroundColor: '#fff', padding: 6, gap: 6 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.md, backgroundColor: '#F5F0E8', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#92400E' },
  tabTxt: { fontSize: 11, fontWeight: '600', color: COLORS.textFaint },
  tabTxtActive: { color: '#fff' },

  sectionHead: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 12 },

  planCard: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 20, marginBottom: 14, borderWidth: 2, borderColor: 'transparent', ...SHADOW.sm },
  planCardSelected: { borderColor: '#92400E' },
  planCardPopular: { borderColor: '#D97706' },
  popularBadge: { backgroundColor: '#FEF3C7', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 10 },
  popularBadgeTxt: { fontSize: 11, fontWeight: '700', color: '#92400E' },
  planHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  planEmoji: { fontSize: 32, marginRight: 12 },
  planName: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  planTagline: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  planPrice: { fontSize: 22, fontWeight: '800', color: '#92400E', textAlign: 'right' },
  planFreq: { fontSize: 12, color: COLORS.textFaint, textAlign: 'right' },
  planSaving: { fontSize: 11, fontWeight: '600', color: COLORS.primary, textAlign: 'right', marginTop: 2 },
  planItems: { gap: 6 },
  planItem: { flexDirection: 'row', gap: 8 },
  planItemDot: { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  planItemTxt: { fontSize: 13, color: COLORS.textLight, flex: 1 },
  selectedIndicator: { backgroundColor: '#D1FAE5', borderRadius: RADIUS.md, padding: 10, marginTop: 12, alignItems: 'center' },
  selectedTxt: { fontSize: 14, fontWeight: '700', color: '#065F46' },

  boxPreviewCard: { backgroundColor: '#fff', borderRadius: RADIUS.xl, overflow: 'hidden', marginBottom: 14, ...SHADOW.sm },
  boxPreviewHeader: { padding: 16 },
  boxPreviewTitle: { fontSize: 17, fontWeight: '800', color: '#fff' },
  boxPreviewDate: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  boxPreviewBody: { padding: 16, gap: 10 },
  boxItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  boxItemEmoji: { fontSize: 26 },
  boxItemName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  boxItemSource: { fontSize: 12, color: COLORS.textFaint, marginTop: 2 },
  customizeCard: { borderRadius: RADIUS.lg, padding: 16, marginBottom: 4 },
  customizeTitle: { fontSize: 15, fontWeight: '800', color: '#4A1D00', marginBottom: 6 },
  customizeSub: { fontSize: 13, color: '#78350F', lineHeight: 18, marginBottom: 12 },
  customizeBtn: { backgroundColor: '#fff', borderRadius: RADIUS.md, padding: 12, alignItems: 'center' },
  customizeBtnTxt: { fontSize: 14, fontWeight: '700', color: '#92400E' },

  subCard: { borderRadius: RADIUS.xl, padding: 20, marginBottom: 14 },
  subRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  subPlan: { fontSize: 18, fontWeight: '800', color: '#fff' },
  subDate: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  activeBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  activeBadgeTxt: { fontSize: 12, fontWeight: '700', color: '#fff' },
  subStats: { flexDirection: 'row' },
  subStat: { flex: 1, alignItems: 'center' },
  subStatVal: { fontSize: 18, fontWeight: '800', color: '#fff' },
  subStatLbl: { fontSize: 10, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 2 },
  subStatDiv: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 4 },

  deliveryCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, ...SHADOW.sm },
  deliveryTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  deliveryDate: { fontSize: 18, fontWeight: '800', color: '#92400E', marginBottom: 4 },
  deliveryAddr: { fontSize: 13, color: COLORS.textLight },

  manageCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.sm },
  manageTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, padding: 16, paddingBottom: 8 },
  manageBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#F5F5F5' },
  manageBtnTxt: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  manageBtnArrow: { fontSize: 16, color: COLORS.textFaint },

  noSubCard: { alignItems: 'center', paddingVertical: 60 },
  noSubEmoji: { fontSize: 56, marginBottom: 12 },
  noSubTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  noSubSub: { fontSize: 14, color: COLORS.textLight, textAlign: 'center', marginBottom: 24 },
  noSubBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: RADIUS.lg },
  noSubBtnTxt: { fontSize: 16, fontWeight: '800', color: '#fff' },

  subscribeBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  subscribeBarPlan: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  subscribeBarPrice: { fontSize: 18, fontWeight: '800', color: '#92400E' },
  subscribeBtnWrap: { borderRadius: RADIUS.md, overflow: 'hidden' },
  subscribeGrad: { paddingHorizontal: 24, paddingVertical: 13, minWidth: 120, alignItems: 'center' },
  subscribeTxt: { fontSize: 15, fontWeight: '800', color: '#fff' },
});
