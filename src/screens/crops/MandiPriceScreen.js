// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — MandiPriceScreen (Firebase-wired)
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, FlatList, ActivityIndicator, RefreshControl, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { getCropPrices, subscribeMandiPrices } from '../../firebase/services/mandiService';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const { width } = Dimensions.get('window');

const CROPS = [
  { key: 'Wheat',   emoji: '🌾' }, { key: 'Rice',    emoji: '🍚' },
  { key: 'Maize',   emoji: '🌽' }, { key: 'Cotton',  emoji: '🌿' },
  { key: 'Soybean', emoji: '🫘' }, { key: 'Tomato',  emoji: '🍅' },
  { key: 'Onion',   emoji: '🧅' }, { key: 'Potato',  emoji: '🥔' },
];

function TrendIcon({ trend }) {
  if (trend === 'up')     return <Ionicons name="trending-up"   size={14} color="#16a34a" />;
  if (trend === 'down')   return <Ionicons name="trending-down" size={14} color="#dc2626" />;
  return <Ionicons name="remove" size={14} color={COLORS.textFaint} />;
}

export default function MandiPriceScreen() {
  const navigation = useNavigation();
  const [selectedCrop, setSelectedCrop] = useState('Wheat');
  const [prices, setPrices]             = useState([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [search, setSearch]             = useState('');

  const cropEmoji = CROPS.find(c => c.key === selectedCrop)?.emoji || '🌾';

  const loadPrices = useCallback(async () => {
    setIsLoading(true);
    const res = await getCropPrices(selectedCrop);
    if (res.success) setPrices(res.prices);
    setIsLoading(false);
  }, [selectedCrop]);

  useEffect(() => {
    loadPrices();
    // Live subscription
    const unsub = subscribeMandiPrices(selectedCrop, (data) => {
      setPrices(data);
      setIsLoading(false);
    });
    return unsub;
  }, [selectedCrop]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPrices();
    setRefreshing(false);
  };

  const filtered = prices.filter(p =>
    !search || (p.market || p.mandi || '').toLowerCase().includes(search.toLowerCase())
  );

  // Summary stats from prices
  const validPrices = prices.filter(p => p.price || p.modalPrice);
  const avgPrice    = validPrices.length > 0
    ? Math.round(validPrices.reduce((s, p) => s + (p.price || p.modalPrice || 0), 0) / validPrices.length)
    : 0;
  const maxPrice    = validPrices.length > 0
    ? Math.max(...validPrices.map(p => p.price || p.modalPrice || 0))
    : 0;
  const minPrice    = validPrices.length > 0
    ? Math.min(...validPrices.map(p => p.price || p.modalPrice || 0))
    : 0;

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>📊 Mandi Prices</Text>
          <Text style={styles.headerSub}>Live market rates · Updated daily</Text>
        </View>
      </LinearGradient>

      {/* Crop Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.cropRow}
        contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
      >
        {CROPS.map(c => (
          <TouchableOpacity
            key={c.key}
            style={[styles.cropChip, selectedCrop === c.key && styles.cropChipActive]}
            onPress={() => { setSelectedCrop(c.key); setSearch(''); }}
          >
            <Text style={styles.cropChipEmoji}>{c.emoji}</Text>
            <Text style={[styles.cropChipText, selectedCrop === c.key && styles.cropChipTextActive]}>
              {c.key}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Summary Card */}
      {!isLoading && validPrices.length > 0 && (
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Avg Price</Text>
            <Text style={styles.summaryVal}>₹{avgPrice}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Highest</Text>
            <Text style={[styles.summaryVal, { color: '#16a34a' }]}>₹{maxPrice}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Lowest</Text>
            <Text style={[styles.summaryVal, { color: '#dc2626' }]}>₹{minPrice}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Markets</Text>
            <Text style={styles.summaryVal}>{validPrices.length}</Text>
          </View>
        </View>
      )}

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={16} color={COLORS.textFaint} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by market / mandi..."
          placeholderTextColor={COLORS.textFaint}
        />
        {!!search && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textFaint} />
          </TouchableOpacity>
        )}
      </View>

      {/* Price List */}
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Fetching live prices...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item, i) => item.id || String(i)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>{cropEmoji}</Text>
              <Text style={styles.emptyTitle}>No prices found</Text>
              <Text style={styles.emptyText}>
                {search ? 'No market matches your search.' : 'Prices for this crop aren\'t available yet. Check back tomorrow.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const price   = item.price || item.modalPrice || 0;
            const prevPx  = item.prevPrice || item.minPrice || price;
            const change  = price - prevPx;
            const pct     = prevPx > 0 ? ((change / prevPx) * 100).toFixed(1) : '0.0';
            const trend   = change > 0 ? 'up' : change < 0 ? 'down' : 'stable';
            const dateStr = item.date?.toDate?.()?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                          || item.date || '';
            return (
              <View style={styles.priceCard}>
                <View style={styles.priceLeft}>
                  <Text style={styles.marketName}>{item.market || item.mandi || 'Unknown Market'}</Text>
                  <Text style={styles.marketCity}>{item.city || item.state || ''}{dateStr ? ` · ${dateStr}` : ''}</Text>
                </View>
                <View style={styles.priceRight}>
                  <Text style={styles.priceVal}>₹{price}</Text>
                  <Text style={styles.priceUnit}>/{item.unit || 'Quintal'}</Text>
                  <View style={styles.trendRow}>
                    <TrendIcon trend={trend} />
                    <Text style={[styles.changeTxt, { color: trend === 'up' ? '#16a34a' : trend === 'down' ? '#dc2626' : COLORS.textFaint }]}>
                      {change >= 0 ? '+' : ''}{change.toFixed(0)} ({pct}%)
                    </Text>
                  </View>
                </View>
              </View>
            );
          }}
        />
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
  cropRow: { backgroundColor: COLORS.white, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  cropChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border },
  cropChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  cropChipEmoji: { fontSize: 16 },
  cropChipText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  cropChipTextActive: { color: '#fff' },
  summaryCard: { flexDirection: 'row', backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12, borderRadius: RADIUS.lg, padding: 14, justifyContent: 'space-around', ...SHADOW.sm },
  summaryItem: { alignItems: 'center' },
  summaryLabel: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.medium, marginBottom: 4 },
  summaryVal: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark },
  summaryDivider: { width: 1, backgroundColor: COLORS.border },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 10, borderRadius: RADIUS.lg, paddingHorizontal: 14, paddingVertical: 10, ...SHADOW.sm },
  searchInput: { flex: 1, fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark },
  priceCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  priceLeft: { flex: 1 },
  marketName: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.textDark },
  marketCity: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 3 },
  priceRight: { alignItems: 'flex-end' },
  priceVal: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.textDark },
  priceUnit: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  changeTxt: { fontSize: 11, fontFamily: FONTS.medium },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  loadingText: { marginTop: 12, fontSize: 14, color: COLORS.textLight, fontFamily: FONTS.regular },
  emptyBox: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 8 },
  emptyText: { fontSize: 13, color: COLORS.textLight, fontFamily: FONTS.regular, textAlign: 'center', paddingHorizontal: 24 },
});
