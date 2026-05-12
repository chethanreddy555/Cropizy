import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { label: 'Grains & Cereals', emoji: '🌾', count: '142 listings', color: '#FFF4E8', border: '#FFD4A8' },
  { label: 'Cold-Press Oils',  emoji: '🫙', count: '67 listings',  color: '#FFF9C4', border: '#FDE047' },
  { label: 'A2 Dairy',         emoji: '🥛', count: '93 listings',  color: '#E0F2FE', border: '#7DD3FC' },
  { label: 'Honey & Jaggery', emoji: '🍯', count: '55 listings',  color: '#FEF3C7', border: '#FCD34D' },
  { label: 'Dried & Pulses',   emoji: '🫘', count: '118 listings', color: '#ECFDF5', border: '#86EFAC' },
  { label: 'Spices & Herbs',   emoji: '🌿', count: '84 listings',  color: '#FDF4FF', border: '#D8B4FE' },
  { label: 'Fresh Vegetables', emoji: '🥦', count: '220 listings', color: '#F0FDF4', border: '#86EFAC' },
  { label: 'Farm Box',         emoji: '📦', count: 'Subscribe',    color: '#FFF0F5', border: '#FBCFE8' },
];

const FEATURED = [
  { name: 'A2 Gir Cow Ghee', emoji: '🧈', price: '₹1,200/kg', seller: 'Govardhan Farm', badge: 'FSSAI Certified', rating: 4.9 },
  { name: 'Black Sesame Oil', emoji: '🫙', price: '₹380/L',   seller: 'Rajasthan Organic', badge: 'Cold Press', rating: 4.7 },
  { name: 'Organic Jaggery',  emoji: '🍯', price: '₹85/kg',   seller: 'Kolhapur Farm', badge: 'No Chemicals', rating: 4.8 },
  { name: 'Desi Moong Dal',   emoji: '🫘', price: '₹160/kg',  seller: 'MP Organics', badge: 'Lab Tested', rating: 4.6 },
];

const FARMBOX_PLANS = [
  { name: 'Essential Box', emoji: '📦', items: '8–10 items', price: '₹999/month', tag: 'Best Value', color: COLORS.primary },
  { name: 'Premium Box',   emoji: '🎁', items: '14–16 items', price: '₹1,799/month', tag: 'Most Popular', color: COLORS.accent },
];

export default function OrganicHomeScreen({ navigation }) {
  const [subTab, setSubTab] = useState('shop');

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#4A1D00', '#92400E', '#D97706']} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>🌿 Organic & Food</Text>
            <Text style={styles.headerSub}>Pure, certified, farm-to-table</Text>
          </View>
          <TouchableOpacity style={styles.cartBtn}>
            <Text style={styles.cartEmoji}>🛒</Text>
            <View style={styles.cartBadge}><Text style={styles.cartCount}>3</Text></View>
          </TouchableOpacity>
        </View>
        {/* Sub tabs */}
        <View style={styles.subTabRow}>
          {['shop', 'farmbox', 'vendors'].map((t) => (
            <TouchableOpacity key={t} style={[styles.subTab, subTab === t && styles.subTabActive]} onPress={() => setSubTab(t)}>
              <Text style={[styles.subTabText, subTab === t && styles.subTabTextActive]}>
                {t === 'shop' ? '🛒 Shop' : t === 'farmbox' ? '📦 Farm Box' : '🏢 Vendors'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {subTab === 'shop' && (
          <>
            {/* Organic Promise Banner */}
            <View style={styles.promiseBanner}>
              {['✅ Lab Tested', '🌿 No Chemicals', '📜 FSSAI Certified', '🚜 Direct Farm'].map((p, i) => (
                <View key={i} style={styles.promisePill}>
                  <Text style={styles.promisePillText}>{p}</Text>
                </View>
              ))}
            </View>

            {/* Category Grid */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shop by Category</Text>
            </View>
            <View style={styles.catGrid}>
              {CATEGORIES.map((c, i) => (
                <TouchableOpacity key={i} style={[styles.catTile, { backgroundColor: c.color, borderColor: c.border }]}>
                  <Text style={styles.catEmoji}>{c.emoji}</Text>
                  <Text style={styles.catLabel}>{c.label}</Text>
                  <Text style={styles.catCount}>{c.count}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Featured Products */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⭐ Featured Products</Text>
              <TouchableOpacity><Text style={styles.seeAll}>See all →</Text></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
              {FEATURED.map((f, i) => (
                <View key={i} style={styles.featCard}>
                  <View style={styles.featEmojiBg}>
                    <Text style={styles.featEmoji}>{f.emoji}</Text>
                  </View>
                  <View style={styles.featBadge}><Text style={styles.featBadgeText}>{f.badge}</Text></View>
                  <Text style={styles.featName}>{f.name}</Text>
                  <Text style={styles.featSeller}>{f.seller}</Text>
                  <View style={styles.featBottom}>
                    <Text style={styles.featPrice}>{f.price}</Text>
                    <Text style={styles.featRating}>⭐{f.rating}</Text>
                  </View>
                  <TouchableOpacity style={styles.addBtn}>
                    <Text style={styles.addBtnText}>+ Add</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            {/* Seasonal Picks */}
            <View style={styles.seasonalBanner}>
              <LinearGradient colors={['#064E3B', '#059669']} style={styles.seasonalGrad}>
                <View style={styles.seasonalLeft}>
                  <Text style={styles.seasonalTag}>🌾 SEASONAL</Text>
                  <Text style={styles.seasonalTitle}>New Harvest Wheat</Text>
                  <Text style={styles.seasonalSub}>Direct from Punjab farms · ₹42/kg</Text>
                  <TouchableOpacity style={styles.seasonalBtn}>
                    <Text style={styles.seasonalBtnText}>Shop Now →</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.seasonalEmoji}>🌾</Text>
              </LinearGradient>
            </View>
          </>
        )}

        {subTab === 'farmbox' && (
          <View style={styles.padded}>
            <Text style={styles.farmboxTitle}>🎁 Farm Box — Weekly Delivery</Text>
            <Text style={styles.farmboxSub}>Curated organic produce delivered to your doorstep every week</Text>

            {FARMBOX_PLANS.map((plan, i) => (
              <LinearGradient key={i} colors={plan.color === COLORS.primary ? [COLORS.primaryDark, COLORS.primary] : [COLORS.accent, '#C94D10']} style={styles.planCard}>
                <View style={styles.planTag}><Text style={styles.planTagText}>{plan.tag}</Text></View>
                <Text style={styles.planEmoji}>{plan.emoji}</Text>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planItems}>{plan.items} of organic produce</Text>
                <Text style={styles.planPrice}>{plan.price}</Text>
                <TouchableOpacity style={styles.subscribeBtn}>
                  <Text style={styles.subscribeBtnText}>Subscribe Now →</Text>
                </TouchableOpacity>
              </LinearGradient>
            ))}

            <View style={styles.sampleBox}>
              <Text style={styles.sampleTitle}>📋 Sample Box Contents</Text>
              {[
                '🌾 500g Organic Wheat Flour',
                '🫘 250g Moong Dal',
                '🧄 200g Desi Garlic',
                '🍯 100ml Wild Honey',
                '🥛 500ml A2 Milk (3 days)',
                '🌿 Seasonal vegetables (2 types)',
                '🫙 50ml Cold Press Oil',
                '📜 Vet/Lab cert included',
              ].map((item, i) => (
                <Text key={i} style={styles.sampleItem}>{item}</Text>
              ))}
            </View>
          </View>
        )}

        {subTab === 'vendors' && (
          <View style={styles.padded}>
            <Text style={styles.vendorTitle}>🏢 Verified Organic Vendors</Text>
            <Text style={styles.vendorSub}>Hotels, restaurants & businesses sourcing in bulk</Text>
            {[
              { name: 'Green Harvest Foods', type: 'FPO', emoji: '🏭', location: 'Pune, MH', products: 'Grains, Pulses, Spices', verified: true },
              { name: 'Pure Earth Organics', type: 'Distributor', emoji: '🚚', location: 'Delhi NCR', products: 'All organic categories', verified: true },
              { name: 'Farm Fresh Hotels', type: 'Buyer', emoji: '🏨', location: 'Mumbai, MH', products: 'Bulk vegetables, dairy', verified: true },
            ].map((v, i) => (
              <View key={i} style={styles.vendorCard}>
                <View style={styles.vendorIcon}><Text style={styles.vendorEmoji}>{v.emoji}</Text></View>
                <View style={styles.vendorInfo}>
                  <View style={styles.vendorRow}>
                    <Text style={styles.vendorName}>{v.name}</Text>
                    {v.verified && <View style={styles.vendorBadge}><Text style={styles.vendorBadgeText}>✓ GST</Text></View>}
                  </View>
                  <Text style={styles.vendorType}>{v.type} · {v.location}</Text>
                  <Text style={styles.vendorProducts}>{v.products}</Text>
                </View>
                <TouchableOpacity style={styles.connectBtn}>
                  <Text style={styles.connectBtnText}>Connect</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingTop: 52, paddingBottom: 0, paddingHorizontal: 16 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  headerTitle: { color: '#fff', fontSize: FONTS.xl, fontWeight: '900' },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sm },
  cartBtn: { position: 'relative' },
  cartEmoji: { fontSize: 26 },
  cartBadge: { position: 'absolute', top: -4, right: -4, backgroundColor: COLORS.error, borderRadius: RADIUS.full, width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  cartCount: { color: '#fff', fontSize: 9, fontWeight: '900' },
  subTabRow: { flexDirection: 'row', gap: 0 },
  subTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderColor: 'transparent' },
  subTabActive: { borderColor: '#fff' },
  subTabText: { color: 'rgba(255,255,255,0.6)', fontSize: FONTS.sm, fontWeight: '700' },
  subTabTextActive: { color: '#fff' },
  scroll: { flex: 1 },
  promiseBanner: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: COLORS.border },
  promisePill: { backgroundColor: COLORS.primaryFaint, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: COLORS.border },
  promisePillText: { fontSize: FONTS.xs, color: COLORS.primary, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 16, marginBottom: 10 },
  sectionTitle: { fontSize: FONTS.lg, fontWeight: '900', color: COLORS.textDark },
  seeAll: { fontSize: FONTS.sm, color: COLORS.primary, fontWeight: '700' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  catTile: { width: (width - 52) / 2, borderRadius: RADIUS.lg, padding: 14, borderWidth: 1.5, ...SHADOW.sm },
  catEmoji: { fontSize: 30, marginBottom: 6 },
  catLabel: { fontSize: FONTS.sm, fontWeight: '800', color: COLORS.textDark, marginBottom: 2 },
  catCount: { fontSize: FONTS.xs, color: COLORS.textLight },
  featCard: { width: 160, backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 12, ...SHADOW.md },
  featEmojiBg: { width: '100%', height: 80, backgroundColor: '#FFFBEB', borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  featEmoji: { fontSize: 40 },
  featBadge: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: 6 },
  featBadgeText: { fontSize: 9, color: COLORS.primary, fontWeight: '700' },
  featName: { fontSize: FONTS.sm, fontWeight: '800', color: COLORS.textDark, marginBottom: 2 },
  featSeller: { fontSize: FONTS.xs, color: COLORS.textLight, marginBottom: 8 },
  featBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  featPrice: { fontSize: FONTS.md, fontWeight: '900', color: COLORS.textDark },
  featRating: { fontSize: FONTS.xs, fontWeight: '700' },
  addBtn: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, paddingVertical: 7, alignItems: 'center' },
  addBtnText: { color: COLORS.primary, fontWeight: '900', fontSize: FONTS.sm },
  seasonalBanner: { marginHorizontal: 16, marginVertical: 10, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.md },
  seasonalGrad: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  seasonalLeft: { flex: 1 },
  seasonalTag: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.xs, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  seasonalTitle: { color: '#fff', fontSize: FONTS.xl, fontWeight: '900', marginBottom: 4 },
  seasonalSub: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sm, marginBottom: 12 },
  seasonalBtn: { backgroundColor: '#fff', borderRadius: RADIUS.full, paddingHorizontal: 16, paddingVertical: 7, alignSelf: 'flex-start' },
  seasonalBtnText: { color: COLORS.primary, fontWeight: '900', fontSize: FONTS.sm },
  seasonalEmoji: { fontSize: 60 },
  padded: { padding: 16 },
  farmboxTitle: { fontSize: FONTS.xl, fontWeight: '900', color: COLORS.textDark, marginBottom: 4 },
  farmboxSub: { fontSize: FONTS.sm, color: COLORS.textLight, marginBottom: 20 },
  planCard: { borderRadius: RADIUS.xl, padding: 20, marginBottom: 14, position: 'relative', ...SHADOW.lg },
  planTag: { position: 'absolute', top: 16, right: 16, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  planTagText: { color: '#fff', fontSize: FONTS.xs, fontWeight: '800' },
  planEmoji: { fontSize: 40, marginBottom: 8 },
  planName: { color: '#fff', fontSize: FONTS.xl, fontWeight: '900', marginBottom: 4 },
  planItems: { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.sm, marginBottom: 8 },
  planPrice: { color: '#fff', fontSize: FONTS.xxl, fontWeight: '900', marginBottom: 16 },
  subscribeBtn: { backgroundColor: '#fff', borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center' },
  subscribeBtnText: { color: COLORS.primary, fontWeight: '900', fontSize: FONTS.md },
  sampleBox: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 16, ...SHADOW.sm },
  sampleTitle: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark, marginBottom: 12 },
  sampleItem: { fontSize: FONTS.sm, color: COLORS.textMid, marginBottom: 8 },
  vendorTitle: { fontSize: FONTS.lg, fontWeight: '900', color: COLORS.textDark, marginBottom: 4 },
  vendorSub: { fontSize: FONTS.sm, color: COLORS.textLight, marginBottom: 16 },
  vendorCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 14, marginBottom: 12, gap: 12, ...SHADOW.sm },
  vendorIcon: { width: 48, height: 48, borderRadius: RADIUS.lg, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  vendorEmoji: { fontSize: 24 },
  vendorInfo: { flex: 1 },
  vendorRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  vendorName: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark },
  vendorBadge: { backgroundColor: COLORS.goldLight, borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 2 },
  vendorBadgeText: { fontSize: FONTS.xs, color: COLORS.gold, fontWeight: '700' },
  vendorType: { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 2 },
  vendorProducts: { fontSize: FONTS.xs, color: COLORS.textMid, marginTop: 2 },
  connectBtn: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 7 },
  connectBtnText: { color: COLORS.primary, fontSize: FONTS.xs, fontWeight: '800' },
});
