import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, Image, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMyListings, useListingActions } from '../../hooks/useListings';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatRelativeTime, getStatusStyle } from '../../utils/formatters';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'sold', label: 'Sold' },
  { key: 'paused', label: 'Paused' },
];

function ListingCard({ item, onEdit, onToggle, onDelete, onBoost }) {
  const status = getStatusStyle(item.status);
  const isBoosted = item.boosted && item.boostExpiresAt?.toDate?.() > new Date();

  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        {item.images?.[0] ? (
          <Image source={{ uri: item.images[0] }} style={styles.img} />
        ) : (
          <View style={styles.imgPlaceholder}>
            <Text style={{ fontSize: 24 }}>{item.section === 'livestock' ? '🐄' : '🌾'}</Text>
          </View>
        )}
        <View style={styles.info}>
          <View style={styles.topRow}>
            <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
            <View style={[styles.badge, { backgroundColor: status.bg }]}>
              <Text style={[styles.badgeText, { color: status.color }]}>{item.status}</Text>
            </View>
          </View>
          <Text style={styles.price}>{formatINR(item.pricePerUnit)}/{item.unit}</Text>
          <Text style={styles.qty}>{item.availableQty} {item.unit} available</Text>
          <Text style={styles.time}>{formatRelativeTime(item.createdAt?.toDate?.())}</Text>
          {isBoosted && (
            <View style={styles.boostTag}>
              <Ionicons name="flash" size={11} color={COLORS.accent} />
              <Text style={styles.boostText}>Boosted</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.viewRow}>
        <Ionicons name="eye-outline" size={13} color={COLORS.textLight} />
        <Text style={styles.views}>{item.viewCount || 0} views</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(item)}>
          <Ionicons name="create-outline" size={16} color={COLORS.primary} />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onToggle(item)}>
          <Ionicons name={item.status === 'active' ? 'pause-circle-outline' : 'play-circle-outline'} size={16} color={COLORS.warning} />
          <Text style={[styles.actionText, { color: COLORS.warning }]}>
            {item.status === 'active' ? 'Pause' : 'Activate'}
          </Text>
        </TouchableOpacity>
        {!isBoosted && item.status === 'active' && (
          <TouchableOpacity style={styles.actionBtn} onPress={() => onBoost(item)}>
            <Ionicons name="flash-outline" size={16} color={COLORS.accent} />
            <Text style={[styles.actionText, { color: COLORS.accent }]}>Boost</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.actionBtn} onPress={() => onDelete(item)}>
          <Ionicons name="trash-outline" size={16} color={COLORS.error} />
          <Text style={[styles.actionText, { color: COLORS.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function MyListingsScreen() {
  const navigation = useNavigation();
  const [filter, setFilter] = useState('');

  const { listings, isLoading } = useMyListings();
  const { toggle, del, boost, isLoading: actionLoading } = useListingActions();

  const filtered = filter ? listings.filter(l => l.status === filter) : listings;

  const handleToggle = useCallback(async (item) => {
    try {
      await toggle(item.id, item.status);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  }, [toggle]);

  const handleDelete = useCallback((item) => {
    Alert.alert('Delete Listing', `Delete "${item.title}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await del(item.id); }
        catch (err) { Alert.alert('Error', err.message); }
      }},
    ]);
  }, [del]);

  const handleBoost = useCallback(async (item) => {
    Alert.alert('Boost Listing', 'Boost this listing for 7 days to appear at top results?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Boost', onPress: async () => {
        try { await boost(item.id); Alert.alert('Success', 'Listing boosted for 7 days!'); }
        catch (err) { Alert.alert('Error', err.message); }
      }},
    ]);
  }, [boost]);

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Listings</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('CreateListing')}
        >
          <Ionicons name="add" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="leaf-outline" size={52} color={COLORS.textFaint} />
          <Text style={styles.emptyTitle}>No Listings</Text>
          <Text style={styles.emptyText}>{filter ? `No ${filter} listings` : 'Post your first crop or livestock listing'}</Text>
          <TouchableOpacity
            style={styles.postBtn}
            onPress={() => navigation.navigate('CreateListing')}
          >
            <Text style={styles.postBtnText}>+ Post Listing</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <ListingCard
              item={item}
              onEdit={i => navigation.navigate('CreateListing', { listingId: i.id })}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onBoost={handleBoost}
            />
          )}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListFooterComponent={<View style={{ height: 24 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  addBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  filterRow: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.full,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  filterTextActive: { color: '#fff' },
  list: { padding: 16 },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 12,
    ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  cardRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  img: { width: 80, height: 80, borderRadius: RADIUS.md },
  imgPlaceholder: {
    width: 80, height: 80, borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryFaint, alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 },
  title: { flex: 1, fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.textDark, lineHeight: 20 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: RADIUS.full },
  badgeText: { fontSize: 10, fontFamily: FONTS.semiBold, textTransform: 'capitalize' },
  price: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.primary, marginTop: 3 },
  qty: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 2 },
  time: { fontSize: 11, fontFamily: FONTS.regular, color: COLORS.textFaint, marginTop: 2 },
  boostTag: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 4 },
  boostText: { fontSize: 11, fontFamily: FONTS.semiBold, color: COLORS.accent },
  viewRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10, paddingTop: 4, borderTopWidth: 1, borderTopColor: COLORS.border },
  views: { fontSize: 11, color: COLORS.textLight, fontFamily: FONTS.regular },
  actions: { flexDirection: 'row', gap: 4 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: RADIUS.sm, backgroundColor: COLORS.bg },
  actionText: { fontSize: 11, fontFamily: FONTS.medium, color: COLORS.primary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginTop: 16 },
  emptyText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  postBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.md },
  postBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 15 },
});
