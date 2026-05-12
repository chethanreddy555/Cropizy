import React, { useCallback, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  FlatList, ActivityIndicator, Image, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../context/UserContext';
import { useListingsFeed } from '../../hooks/useListings';
import { useMandiPrices } from '../../hooks/useMandiPrices';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatRelativeTime, getSectionColor } from '../../utils/formatters';

const SECTIONS = [
  { key: 'crops', label: 'Crops', icon: '🌾', color: '#E6F4ED' },
  { key: 'livestock', label: 'Livestock', icon: '🐄', color: '#FFF8E6' },
  { key: 'organic', label: 'Organic', icon: '🌿', color: '#F5F0E8' },
  { key: 'vendor', label: 'Vendor', icon: '🏪', color: '#EEF2FF' },
  { key: 'transport', label: 'Transport', icon: '🚛', color: '#EFF6FF' },
];

const QUICK_ACTIONS = [
  { key: 'sell', label: 'Sell Crop', icon: 'leaf-outline', screen: 'CreateListing', color: COLORS.primary },
  { key: 'buy', label: 'Buy / Browse', icon: 'search-outline', screen: 'Browse', color: COLORS.accent },
  { key: 'mandi', label: 'Mandi Rates', icon: 'trending-up-outline', screen: 'MandiPrice', color: '#D97706' },
  { key: 'transport', label: 'Transport', icon: 'car-outline', screen: 'TransportBooking', color: '#2563EB' },
];

function ListingCard({ item, onPress }) {
  const sectionColor = getSectionColor(item.section);
  return (
    <TouchableOpacity style={styles.listingCard} onPress={() => onPress(item)} activeOpacity={0.88}>
      {item.images?.[0] ? (
        <Image source={{ uri: item.images[0] }} style={styles.listingImg} />
      ) : (
        <View style={[styles.listingImgPlaceholder, { backgroundColor: sectionColor.bg }]}>
          <Text style={{ fontSize: 28 }}>{SECTIONS.find(s => s.key === item.section)?.icon || '📦'}</Text>
        </View>
      )}
      <View style={styles.listingInfo}>
        <Text style={styles.listingTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.listingPrice}>{formatINR(item.pricePerUnit)} / {item.unit}</Text>
        <View style={styles.listingMeta}>
          <Ionicons name="location-outline" size={11} color={COLORS.textLight} />
          <Text style={styles.listingLocation}>{item.district}, {item.state}</Text>
          <Text style={styles.listingTime}> · {formatRelativeTime(item.createdAt?.toDate?.())}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function MandiTickerItem({ item }) {
  const change = item.change || 0;
  return (
    <View style={styles.mandiItem}>
      <Text style={styles.mandiCrop}>{item.crop}</Text>
      <Text style={styles.mandiPrice}>{formatINR(item.price)}/q</Text>
      <Text style={[styles.mandiChange, change >= 0 ? styles.up : styles.down]}>
        {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(0)}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const { userProfile } = useAuth();
  const { unreadCount } = useUser();
  const { listings, isLoading, refresh } = useListingsFeed({ limit: 10 });
  const { prices: mandiPrices } = useMandiPrices();

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const handleListingPress = useCallback((item) => {
    navigation.navigate('CropDetail', { listingId: item.id });
  }, [navigation]);

  return (
    <ScrollView
      style={styles.root}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <LinearGradient colors={['#0F4526', '#1A6B3C']} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.userName}>{userProfile?.name || 'Farmer'} 👋</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Search bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation.navigate('Browse')}
          activeOpacity={0.9}
        >
          <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
          <Text style={styles.searchPlaceholder}>Search crops, livestock, organic...</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Mandi ticker */}
      {mandiPrices?.length > 0 && (
        <View style={styles.mandiBar}>
          <Text style={styles.mandiLabel}>MANDI</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {mandiPrices.slice(0, 8).map((p, i) => (
              <MandiTickerItem key={i} item={p} />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map(action => (
            <TouchableOpacity
              key={action.key}
              style={styles.quickCard}
              onPress={() => navigation.navigate(action.screen)}
              activeOpacity={0.85}
            >
              <View style={[styles.quickIcon, { backgroundColor: action.color + '22' }]}>
                <Ionicons name={action.icon} size={22} color={action.color} />
              </View>
              <Text style={styles.quickLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {SECTIONS.map(s => (
            <TouchableOpacity
              key={s.key}
              style={[styles.catChip, { backgroundColor: s.color }]}
              onPress={() => navigation.navigate('Browse', { section: s.key })}
              activeOpacity={0.85}
            >
              <Text style={styles.catIcon}>{s.icon}</Text>
              <Text style={styles.catLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Fresh Listings */}
      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Fresh Listings</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Browse')}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {isLoading && listings.length === 0 ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : listings.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No listings yet. Be the first to sell!</Text>
            <TouchableOpacity
              style={styles.postBtn}
              onPress={() => navigation.navigate('CreateListing')}
            >
              <Text style={styles.postBtnText}>+ Post Listing</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={listings}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <ListingCard item={item} onPress={handleListingPress} />
            )}
            contentContainerStyle={{ paddingRight: 16 }}
          />
        )}
      </View>

      {/* Matches CTA */}
      <TouchableOpacity
        style={styles.matchCTA}
        onPress={() => navigation.navigate('Matches')}
        activeOpacity={0.88}
      >
        <LinearGradient colors={['#E8611A', '#FF8042']} style={styles.matchGradient}>
          <Ionicons name="git-compare-outline" size={22} color="#fff" />
          <View style={styles.matchText}>
            <Text style={styles.matchTitle}>Smart Matches</Text>
            <Text style={styles.matchSub}>See buyers & sellers matched for you</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingTop: 52, paddingBottom: 20, paddingHorizontal: 16 },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  greeting: { fontSize: 13, color: '#B8D4C0', fontFamily: FONTS.regular },
  userName: { fontSize: 20, color: '#fff', fontFamily: FONTS.bold },
  bellBtn: { position: 'relative', padding: 4 },
  badge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: COLORS.accent, borderRadius: 8,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: COLORS.primary,
  },
  badgeText: { color: '#fff', fontSize: 9, fontFamily: FONTS.bold },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 11,
  },
  searchPlaceholder: { color: COLORS.textLight, fontSize: 14, fontFamily: FONTS.regular },
  mandiBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    paddingVertical: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  mandiLabel: { fontSize: 10, fontFamily: FONTS.bold, color: COLORS.primary, marginRight: 10, letterSpacing: 1 },
  mandiItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16, gap: 4 },
  mandiCrop: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.textDark },
  mandiPrice: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textMid },
  mandiChange: { fontSize: 11, fontFamily: FONTS.medium },
  up: { color: COLORS.success },
  down: { color: COLORS.error },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 12 },
  seeAll: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.primary },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickCard: {
    width: '45%', backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, alignItems: 'center', ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  quickIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  quickLabel: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textDark, textAlign: 'center' },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.full, marginRight: 10,
  },
  catIcon: { fontSize: 16 },
  catLabel: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textDark },
  listingCard: {
    width: 200, backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    marginLeft: 16, overflow: 'hidden', ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  listingImg: { width: '100%', height: 110 },
  listingImgPlaceholder: { width: '100%', height: 110, alignItems: 'center', justifyContent: 'center' },
  listingInfo: { padding: 10 },
  listingTitle: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.textDark },
  listingPrice: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.primary, marginTop: 2 },
  listingMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  listingLocation: { fontSize: 11, color: COLORS.textLight, fontFamily: FONTS.regular, marginLeft: 2 },
  listingTime: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular },
  emptyBox: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { color: COLORS.textLight, fontFamily: FONTS.regular, fontSize: 14, marginBottom: 12 },
  postBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: RADIUS.md },
  postBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 14 },
  matchCTA: { marginHorizontal: 16, marginTop: 20, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.md },
  matchGradient: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  matchText: { flex: 1 },
  matchTitle: { color: '#fff', fontSize: 16, fontFamily: FONTS.bold },
  matchSub: { color: '#FFE8D6', fontSize: 12, fontFamily: FONTS.regular, marginTop: 2 },
});
