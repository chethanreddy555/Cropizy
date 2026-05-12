import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  collection, addDoc, onSnapshot, query, where, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Category reference data ─────────────────────────── */
const FEED_CATEGORIES = [
  { id: 'hay', label: 'Hay & Fodder', emoji: '🌿', count: 28 },
  { id: 'conc', label: 'Concentrates', emoji: '🌾', count: 45 },
  { id: 'silage', label: 'Silage', emoji: '🥗', count: 12 },
  { id: 'mineral', label: 'Minerals', emoji: '💊', count: 19 },
  { id: 'bypass', label: 'Bypass Protein', emoji: '🧪', count: 8 },
  { id: 'salt', label: 'Mineral Blocks', emoji: '🧂', count: 14 },
];

/* ─── Feed Card ─────────────────────────────────────── */
function FeedCard({ item, onAddToCart }) {
  const [qty, setQty] = useState('');
  const stockColor = item.stock === 'In Stock' ? COLORS.primary : item.stock === 'Limited' ? '#F59E0B' : '#DC2626';
  const badgeColors = { 'Best Seller': '#059669', 'Top Rated': '#7C3AED', 'Vet Recommended': '#2563EB', 'High Yield': '#D97706' };

  return (
    <View style={styles.feedCard}>
      {item.badge && (
        <View style={[styles.feedBadge, { backgroundColor: (badgeColors[item.badge] || '#555') + '15' }]}>
          <Text style={[styles.feedBadgeTxt, { color: badgeColors[item.badge] || '#555' }]}>{item.badge}</Text>
        </View>
      )}
      <View style={styles.feedRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.feedName}>{item.title || item.name}</Text>
          <View style={styles.feedVendorRow}>
            <Text style={styles.feedVendor}>{item.vendor || item.sellerName || 'Verified Vendor'}</Text>
            {item.verified && <Text style={styles.verBadge}>✓ Verified</Text>}
          </View>
        </View>
        <View>
          <Text style={styles.feedPrice}>₹{item.price || item.pricePerUnit}/{item.unit || 'kg'}</Text>
          <Text style={styles.feedMin}>Min: {item.minOrder || '10 kg'}</Text>
        </View>
      </View>

      {(item.protein || item.moisture) && (
        <View style={styles.nutriRow}>
          {item.protein && <View style={styles.nutriPill}><Text style={styles.nutriTxt}>🧬 Protein: {item.protein}</Text></View>}
          {item.moisture && <View style={styles.nutriPill}><Text style={styles.nutriTxt}>💧 Moisture: {item.moisture}</Text></View>}
          <View style={[styles.nutriPill, { backgroundColor: stockColor + '15' }]}>
            <Text style={[styles.nutriTxt, { color: stockColor }]}>{item.stock || 'In Stock'}</Text>
          </View>
        </View>
      )}

      <View style={styles.feedMeta}>
        <Text style={styles.feedRating}>⭐ {item.rating || '4.5'} ({item.reviews || 0})</Text>
        <Text style={styles.feedDelivery}>🚚 {item.delivery || '1-2 days'}</Text>
      </View>

      <View style={styles.cartRow}>
        <TextInput
          style={styles.qtyInput}
          placeholder={`Qty (${item.unit || 'kg'})`}
          keyboardType="decimal-pad"
          value={qty}
          onChangeText={setQty}
        />
        <TouchableOpacity style={styles.addCartBtn} onPress={() => {
          if (!qty) { Alert.alert('Enter Quantity'); return; }
          onAddToCart && onAddToCart(item, qty);
          setQty('');
        }}>
          <LinearGradient colors={['#D97706', '#92400E']} style={styles.addCartGrad}>
            <Text style={styles.addCartTxt}>Add to Cart</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ─── Main Screen ───────────────────────────────────── */
export default function FeedMarketplaceScreen() {
  const navigation = useNavigation();
  const { user, userProfile } = useAuth();
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [listings, setListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  /* ── Load feed listings from Firestore (category = feed/livestock) ── */
  useEffect(() => {
    const q = query(
      collection(db, 'listings'),
      where('type', 'in', ['feed', 'livestock_feed']),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setListings(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoadingListings(false);
    }, () => setLoadingListings(false));
    return unsub;
  }, []);

  /* ── Load user's cart count ── */
  useEffect(() => {
    if (!user?.uid) return;
    const q = query(
      collection(db, 'cartItems'),
      where('buyerId', '==', user.uid),
      where('status', '==', 'active')
    );
    const unsub = onSnapshot(q, snap => setCartCount(snap.size), () => {});
    return unsub;
  }, [user?.uid]);

  /* ── Add to cart (writes to Firestore cartItems) ── */
  const addToCart = useCallback(async (item, qty) => {
    if (!user?.uid) { Alert.alert('Login Required', 'Please login to add items to cart.'); return; }
    setAddingToCart(true);
    try {
      await addDoc(collection(db, 'cartItems'), {
        buyerId: user.uid,
        buyerName: userProfile?.fullName || userProfile?.name || 'Buyer',
        listingId: item.id,
        title: item.title || item.name,
        vendor: item.vendor || item.sellerName || '',
        sellerId: item.sellerId || '',
        price: item.price || item.pricePerUnit || 0,
        unit: item.unit || 'kg',
        qty: parseFloat(qty),
        totalCost: (item.price || item.pricePerUnit || 0) * parseFloat(qty),
        status: 'active',
        createdAt: serverTimestamp(),
      });
      Alert.alert('Added to Cart ✅', `${qty} ${item.unit || 'kg'} of ${item.title || item.name} added.`);
    } catch (e) {
      Alert.alert('Error', 'Could not add to cart. Please try again.');
    } finally {
      setAddingToCart(false);
    }
  }, [user, userProfile]);

  /* ── Filter listings ── */
  const filtered = listings.filter(f => {
    const matchCat = activeCategory === 'All' || f.category === activeCategory || f.feedCategory === activeCategory;
    const title = f.title || f.name || '';
    const vendor = f.vendor || f.sellerName || '';
    const matchSearch = title.toLowerCase().includes(search.toLowerCase()) || vendor.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#7C3A00', '#D97706']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Feed Marketplace</Text>
            <Text style={styles.headerSub}>Buy animal feed from verified vendors</Text>
          </View>
          <TouchableOpacity style={styles.cartIcon} onPress={() => Alert.alert('Cart', `${cartCount} items in cart`)}>
            <Text style={styles.cartEmoji}>🛒</Text>
            {cartCount > 0 && <View style={styles.cartBadge}><Text style={styles.cartBadgeNum}>{cartCount}</Text></View>}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Search */}
      <View style={styles.searchWrap}>
        <TextInput style={styles.searchBar} placeholder="🔍 Search feed, vendor..." value={search} onChangeText={setSearch} />
      </View>

      {/* Categories */}
      <View style={styles.catWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity style={[styles.catChip, activeCategory === 'All' && styles.catChipActive]}
            onPress={() => setActiveCategory('All')}>
            <Text style={[styles.catTxt, activeCategory === 'All' && styles.catTxtActive]}>All</Text>
          </TouchableOpacity>
          {FEED_CATEGORIES.map(c => (
            <TouchableOpacity key={c.id} style={[styles.catChip, activeCategory === c.id && styles.catChipActive]}
              onPress={() => setActiveCategory(c.id)}>
              <Text style={styles.catEmoji}>{c.emoji}</Text>
              <Text style={[styles.catTxt, activeCategory === c.id && styles.catTxtActive]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Category Grid */}
        {activeCategory === 'All' && search === '' && (
          <>
            <Text style={styles.sectionHead}>Browse by Category</Text>
            <View style={styles.catGrid}>
              {FEED_CATEGORIES.map(c => (
                <TouchableOpacity key={c.id} style={styles.catGridCard} onPress={() => setActiveCategory(c.id)}>
                  <Text style={styles.catGridEmoji}>{c.emoji}</Text>
                  <Text style={styles.catGridLabel}>{c.label}</Text>
                  <Text style={styles.catGridCount}>{c.count} items</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.sectionHead, { marginTop: 20 }]}>⭐ Featured Listings</Text>
          </>
        )}

        {loadingListings ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌿</Text>
            <Text style={styles.emptyTitle}>No feed found</Text>
            <Text style={styles.emptySub}>Try a different category or search term</Text>
          </View>
        ) : (
          filtered.map(f => <FeedCard key={f.id} item={f} onAddToCart={addToCart} />)
        )}

        {addingToCart && (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 10 }} />
        )}
      </ScrollView>
    </View>
  );
}

/* ─── Styles ─────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF8F0' },
  header: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  backTxt: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  cartIcon: { position: 'relative', padding: 4 },
  cartEmoji: { fontSize: 26 },
  cartBadge: { position: 'absolute', top: 0, right: 0, backgroundColor: '#DC2626', width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  cartBadgeNum: { fontSize: 10, fontWeight: '800', color: '#fff' },

  searchWrap: { backgroundColor: '#fff', padding: 12 },
  searchBar: { backgroundColor: '#F5F5F5', borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },

  catWrap: { backgroundColor: '#fff', paddingHorizontal: 12, paddingBottom: 10 },
  catChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F5F5F0', marginRight: 8, gap: 4 },
  catChipActive: { backgroundColor: '#D97706' },
  catEmoji: { fontSize: 14 },
  catTxt: { fontSize: 12, fontWeight: '600', color: COLORS.textFaint },
  catTxtActive: { color: '#fff' },

  sectionHead: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catGridCard: { width: '30%', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 14, alignItems: 'center', ...SHADOW.sm },
  catGridEmoji: { fontSize: 28, marginBottom: 6 },
  catGridLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  catGridCount: { fontSize: 11, color: COLORS.textFaint, marginTop: 2 },

  feedCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, ...SHADOW.sm },
  feedBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 8 },
  feedBadgeTxt: { fontSize: 11, fontWeight: '700' },
  feedRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  feedName: { fontSize: 15, fontWeight: '800', color: COLORS.text, flex: 1, marginRight: 8 },
  feedVendorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  feedVendor: { fontSize: 12, color: COLORS.textLight },
  verBadge: { fontSize: 10, fontWeight: '700', color: COLORS.primary, backgroundColor: '#D1FAE5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  feedPrice: { fontSize: 16, fontWeight: '800', color: '#D97706', textAlign: 'right' },
  feedMin: { fontSize: 11, color: COLORS.textFaint, textAlign: 'right', marginTop: 2 },
  nutriRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  nutriPill: { backgroundColor: '#F0FAF4', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  nutriTxt: { fontSize: 11, fontWeight: '600', color: COLORS.primary },
  feedMeta: { flexDirection: 'row', gap: 14, marginBottom: 10 },
  feedRating: { fontSize: 12, color: COLORS.textLight },
  feedDelivery: { fontSize: 12, color: COLORS.textLight },
  cartRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  qtyInput: { flex: 1, borderWidth: 1.5, borderColor: '#E0E0E0', borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  addCartBtn: { flex: 2, borderRadius: RADIUS.md, overflow: 'hidden' },
  addCartGrad: { paddingVertical: 12, alignItems: 'center' },
  addCartTxt: { fontSize: 14, fontWeight: '800', color: '#fff' },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.textFaint, marginTop: 6 },
});
