import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, Image, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useListingsFeed } from '../../hooks/useListings';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatRelativeTime, getSectionColor } from '../../utils/formatters';

const SECTIONS = [
  { key: '', label: 'All' },
  { key: 'crops', label: '🌾 Crops' },
  { key: 'livestock', label: '🐄 Livestock' },
  { key: 'organic', label: '🌿 Organic' },
  { key: 'vendor', label: '🏪 Vendor' },
  { key: 'transport', label: '🚛 Transport' },
];

const SORT_OPTIONS = [
  { key: 'createdAt_desc', label: 'Newest First' },
  { key: 'pricePerUnit_asc', label: 'Price: Low→High' },
  { key: 'pricePerUnit_desc', label: 'Price: High→Low' },
];

function ListingRow({ item, onPress }) {
  const sc = getSectionColor(item.section);
  return (
    <TouchableOpacity style={styles.row} onPress={() => onPress(item)} activeOpacity={0.88}>
      {item.images?.[0] ? (
        <Image source={{ uri: item.images[0] }} style={styles.rowImg} />
      ) : (
        <View style={[styles.rowImgPlaceholder, { backgroundColor: sc?.bg || COLORS.primaryFaint }]}>
          <Text style={{ fontSize: 24 }}>
            {item.section === 'livestock' ? '🐄' : item.section === 'organic' ? '🌿' : '🌾'}
          </Text>
        </View>
      )}
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.rowSub}>{item.category} · {item.availableQty} {item.unit}</Text>
        <View style={styles.rowMeta}>
          <Ionicons name="location-outline" size={11} color={COLORS.textLight} />
          <Text style={styles.rowLocation}>{item.district}, {item.state}</Text>
        </View>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.rowPrice}>{formatINR(item.pricePerUnit)}</Text>
        <Text style={styles.rowUnit}>/{item.unit}</Text>
        <Text style={styles.rowTime}>{formatRelativeTime(item.createdAt?.toDate?.())}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function BrowseScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState(route.params?.section || '');
  const [activeSort, setActiveSort] = useState('createdAt_desc');
  const [showSort, setShowSort] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const [sortField, sortDir] = activeSort.split('_');

  const filters = {
    section: activeSection || undefined,
    search: debouncedSearch || undefined,
    sortField,
    sortDir,
    limit: 20,
  };

  const { listings, isLoading, hasMore, loadMore, refresh } = useListingsFeed(filters);

  const handleListingPress = useCallback((item) => {
    navigation.navigate('CropDetail', { listingId: item.id });
  }, [navigation]);

  const renderFooter = () => {
    if (!hasMore) return <View style={{ height: 24 }} />;
    if (isLoading && listings.length > 0) return <ActivityIndicator color={COLORS.primary} style={{ padding: 16 }} />;
    return (
      <TouchableOpacity style={styles.loadMore} onPress={loadMore}>
        <Text style={styles.loadMoreText}>Load more</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.root}>
      {/* Search bar */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search crops, livestock, items..."
          placeholderTextColor={COLORS.textFaint}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => { setSearch(''); setDebouncedSearch(''); }}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => setShowSort(v => !v)} style={styles.sortBtn}>
          <Ionicons name="options-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Sort dropdown */}
      {showSort && (
        <View style={styles.sortDropdown}>
          {SORT_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.sortOption, activeSort === opt.key && styles.sortOptionActive]}
              onPress={() => { setActiveSort(opt.key); setShowSort(false); }}
            >
              <Text style={[styles.sortOptionText, activeSort === opt.key && styles.sortOptionTextActive]}>
                {opt.label}
              </Text>
              {activeSort === opt.key && <Ionicons name="checkmark" size={16} color={COLORS.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Section filter chips */}
      <FlatList
        data={SECTIONS}
        keyExtractor={s => s.key}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filterChip, activeSection === item.key && styles.filterChipActive]}
            onPress={() => setActiveSection(item.key)}
          >
            <Text style={[styles.filterChipText, activeSection === item.key && styles.filterChipTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}
      />

      {/* Listings */}
      {isLoading && listings.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : listings.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="leaf-outline" size={48} color={COLORS.textFaint} />
          <Text style={styles.emptyText}>
            {debouncedSearch ? `No results for "${debouncedSearch}"` : 'No listings in this category yet'}
          </Text>
          <TouchableOpacity
            style={styles.postBtn}
            onPress={() => navigation.navigate('CreateListing')}
          >
            <Text style={styles.postBtnText}>+ Post a Listing</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <ListingRow item={item} onPress={handleListingPress} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && listings.length === 0}
              onRefresh={refresh}
              tintColor={COLORS.primary}
            />
          }
          onEndReached={hasMore ? loadMore : null}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingTop: 4 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.white, margin: 12, borderRadius: RADIUS.md,
    paddingHorizontal: 12, paddingVertical: 10,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark },
  sortBtn: { marginLeft: 4, padding: 2 },
  sortDropdown: {
    backgroundColor: COLORS.white, marginHorizontal: 12,
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
    ...SHADOW.md, overflow: 'hidden', marginBottom: 4,
  },
  sortOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  sortOptionActive: { backgroundColor: COLORS.primaryFaint },
  sortOptionText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark },
  sortOptionTextActive: { color: COLORS.primary, fontFamily: FONTS.medium },
  filterBar: { flexGrow: 0 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.full,
    backgroundColor: COLORS.white, marginRight: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  filterChipTextActive: { color: '#fff' },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, paddingHorizontal: 12, paddingVertical: 12,
  },
  rowImg: { width: 72, height: 72, borderRadius: RADIUS.md },
  rowImgPlaceholder: { width: 72, height: 72, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  rowBody: { flex: 1, marginHorizontal: 12 },
  rowTitle: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.textDark, lineHeight: 20 },
  rowSub: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 3 },
  rowMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  rowLocation: { fontSize: 11, color: COLORS.textLight, fontFamily: FONTS.regular, marginLeft: 2 },
  rowRight: { alignItems: 'flex-end', minWidth: 60 },
  rowPrice: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.primary },
  rowUnit: { fontSize: 11, color: COLORS.textLight, fontFamily: FONTS.regular },
  rowTime: { fontSize: 10, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 4 },
  separator: { height: 1, backgroundColor: COLORS.border, marginLeft: 96 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyText: { fontSize: 14, color: COLORS.textLight, fontFamily: FONTS.regular, textAlign: 'center', marginTop: 12, marginBottom: 16 },
  postBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: RADIUS.md },
  postBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 14 },
  loadMore: { alignItems: 'center', paddingVertical: 16 },
  loadMoreText: { color: COLORS.primary, fontFamily: FONTS.medium, fontSize: 14 },
});
