import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TextInput, TouchableOpacity, ScrollView, Dimensions,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const { width } = Dimensions.get('window');

const CROPS = [
  { id:'1', emoji:'🌽', name:'Maize',         seller:'Ramesh Patil',  location:'Nashik, MH',  qty:'2000 kg', price:'₹20/kg', grade:'A',  available:'Now',       verified:true,  rating:4.8 },
  { id:'2', emoji:'🌾', name:'Basmati Rice',  seller:'Suresh Kumar',  location:'Pune, MH',    qty:'500 kg',  price:'₹45/kg', grade:'A+', available:'In 10 days', verified:true,  rating:4.5 },
  { id:'3', emoji:'🌿', name:'Tur Dal',       seller:'Mohan Singh',   location:'Aurangabad',  qty:'300 kg',  price:'₹90/kg', grade:'B',  available:'Now',       verified:false, rating:4.1 },
  { id:'4', emoji:'🌱', name:'Wheat',         seller:'Harish Yadav',  location:'Nagpur, MH',  qty:'1000 kg', price:'₹22/kg', grade:'A',  available:'Now',       verified:true,  rating:4.7 },
];

const LIVESTOCK = [
  { id:'1', emoji:'🐄', name:'Gir Cow',   breed:'Gir',    age:'4 yrs', milk:'10L/day', price:'₹65,000', seller:'Dinesh Patel', location:'Anand, GJ',  verified:true,  rating:4.9 },
  { id:'2', emoji:'🐐', name:'Goat',      breed:'Sirohi', age:'2 yrs', milk:'N/A',     price:'₹12,000', seller:'Ahmed Khan',   location:'Rajkot, GJ', verified:true,  rating:4.3 },
  { id:'3', emoji:'🐃', name:'Murrah Buffalo', breed:'Murrah', age:'5 yrs', milk:'12L/day', price:'₹80,000', seller:'Vijay Rao', location:'Amravati', verified:false, rating:4.0 },
];

const CROP_FILTERS     = ['All','Grains','Vegetables','Pulses','Rice','Wheat'];
const LIVESTOCK_FILTERS = ['All','Cow','Buffalo','Goat','Sheep','Poultry'];

export default function BrowseScreen({ route }) {
  const [mode, setMode]           = useState('crops');
  const [search, setSearch]       = useState('');
  const [activeFilter, setFilter] = useState('All');

  const data    = mode === 'crops' ? CROPS : LIVESTOCK;
  const filters = mode === 'crops' ? CROP_FILTERS : LIVESTOCK_FILTERS;

  const renderCropCard = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.88}>
      {/* Card header */}
      <View style={styles.cardHead}>
        <View style={[styles.emojiBox, { backgroundColor: COLORS.cropBg }]}>
          <Text style={styles.cardEmoji}>{item.emoji}</Text>
        </View>
        <View style={styles.cardHeadText}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardLocation}>📍 {item.location}</Text>
        </View>
        <View style={styles.gradeTag}>
          <Text style={styles.gradeText}>Grade {item.grade}</Text>
        </View>
      </View>

      {/* Info pills */}
      <View style={styles.pillRow}>
        <View style={styles.infoPill}><Text style={styles.infoPillText}>📦 {item.qty}</Text></View>
        <View style={[styles.infoPill, styles.pricePill]}><Text style={[styles.infoPillText, styles.priceText]}>{item.price}</Text></View>
        <View style={styles.infoPill}><Text style={styles.infoPillText}>📅 {item.available}</Text></View>
      </View>

      {/* Footer */}
      <View style={styles.cardFoot}>
        <View style={styles.sellerRow}>
          <View style={styles.avatarMini}>
            <Text style={styles.avatarText}>{item.seller[0]}</Text>
          </View>
          <View>
            <Text style={styles.sellerName}>
              {item.seller} {item.verified ? '✓' : ''}
            </Text>
            <Text style={styles.rating}>⭐ {item.rating}</Text>
          </View>
        </View>
        <View style={styles.cardBtns}>
          <TouchableOpacity style={styles.viewBtn}><Text style={styles.viewBtnText}>View</Text></TouchableOpacity>
          <TouchableOpacity style={styles.matchBtn}><Text style={styles.matchBtnText}>Match</Text></TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderLivestockCard = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.88}>
      <View style={styles.cardHead}>
        <View style={[styles.emojiBox, { backgroundColor: COLORS.livestockBg }]}>
          <Text style={styles.cardEmoji}>{item.emoji}</Text>
        </View>
        <View style={styles.cardHeadText}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardLocation}>📍 {item.location}</Text>
        </View>
        <Text style={styles.livestockPrice}>{item.price}</Text>
      </View>

      <View style={styles.pillRow}>
        <View style={styles.infoPill}><Text style={styles.infoPillText}>🐾 {item.breed}</Text></View>
        <View style={styles.infoPill}><Text style={styles.infoPillText}>🗓 {item.age}</Text></View>
        <View style={styles.infoPill}><Text style={styles.infoPillText}>🥛 {item.milk}</Text></View>
      </View>

      <View style={styles.cardFoot}>
        <View style={styles.sellerRow}>
          <View style={styles.avatarMini}>
            <Text style={styles.avatarText}>{item.seller[0]}</Text>
          </View>
          <View>
            <Text style={styles.sellerName}>
              {item.seller} {item.verified ? '✓' : ''}
            </Text>
            <Text style={styles.rating}>⭐ {item.rating}</Text>
          </View>
        </View>
        <View style={styles.cardBtns}>
          <TouchableOpacity style={styles.viewBtn}><Text style={styles.viewBtnText}>View</Text></TouchableOpacity>
          <TouchableOpacity style={styles.matchBtn}><Text style={styles.matchBtnText}>Match</Text></TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Browse</Text>
        {/* Toggle */}
        <View style={styles.toggle}>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'crops' && styles.toggleActive]}
            onPress={() => { setMode('crops'); setFilter('All'); }}
          >
            <Text style={[styles.toggleText, mode === 'crops' && styles.toggleTextActive]}>🌾 Crops</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'livestock' && styles.toggleActive]}
            onPress={() => { setMode('livestock'); setFilter('All'); }}
          >
            <Text style={[styles.toggleText, mode === 'livestock' && styles.toggleTextActive]}>🐄 Livestock</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search bar */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder={mode === 'crops' ? 'Search crops...' : 'Search animals...'}
          placeholderTextColor={COLORS.textFaint}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Result count */}
      <Text style={styles.resultCount}>{data.length} results found</Text>

      {/* List */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={mode === 'crops' ? renderCropCard : renderLivestockCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20,
  },
  headerTitle:    { fontSize: FONTS.xxl, fontWeight: '800', color: '#fff', marginBottom: 14 },
  toggle: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: RADIUS.full, padding: 3,
  },
  toggleBtn: {
    flex: 1, paddingVertical: 8, borderRadius: RADIUS.full, alignItems: 'center',
  },
  toggleActive:   { backgroundColor: '#fff' },
  toggleText:     { fontSize: FONTS.sm, fontWeight: '700', color: 'rgba(255,255,255,0.75)' },
  toggleTextActive:{ color: COLORS.primary },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, marginHorizontal: 16,
    marginTop: 14, borderRadius: RADIUS.lg,
    paddingHorizontal: 14, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchIcon:   { fontSize: 16, marginRight: 10 },
  searchInput:  { flex: 1, paddingVertical: 13, fontSize: FONTS.md, color: COLORS.textDark },
  clearBtn:     { fontSize: 14, color: COLORS.textLight, paddingLeft: 8 },
  filterScroll: { maxHeight: 48, marginTop: 10 },
  filterContent:{ paddingHorizontal: 16, gap: 8 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.full,
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText:     { fontSize: FONTS.sm, color: COLORS.textMid, fontWeight: '600' },
  filterTextActive:{ color: '#fff' },
  resultCount: {
    fontSize: FONTS.xs, color: COLORS.textLight,
    paddingHorizontal: 20, marginTop: 10, marginBottom: 4,
  },
  listContent: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 100 },

  // Card
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 16, marginBottom: 14,
    ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  cardHead:     { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  emojiBox: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  cardEmoji:    { fontSize: 28 },
  cardHeadText: { flex: 1 },
  cardName:     { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.textDark },
  cardLocation: { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 3 },
  gradeTag: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.sm,
    paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: COLORS.border,
  },
  gradeText:      { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  livestockPrice: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.primary },
  pillRow:        { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 },
  infoPill: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: COLORS.border,
  },
  pricePill:      { backgroundColor: COLORS.primaryLight, borderColor: COLORS.border },
  infoPillText:   { fontSize: 12, color: COLORS.textMid, fontWeight: '600' },
  priceText:      { color: COLORS.primary, fontWeight: '800' },
  cardFoot: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: 12,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  sellerRow:    { flexDirection: 'row', alignItems: 'center' },
  avatarMini: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.primaryLight, alignItems: 'center',
    justifyContent: 'center', marginRight: 8,
  },
  avatarText:   { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  sellerName:   { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textDark },
  rating:       { fontSize: 11, color: COLORS.textLight, marginTop: 1 },
  cardBtns:     { flexDirection: 'row', gap: 8 },
  viewBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.primary,
  },
  viewBtnText:  { color: COLORS.primary, fontSize: FONTS.sm, fontWeight: '700' },
  matchBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: RADIUS.md, backgroundColor: COLORS.primary,
  },
  matchBtnText: { color: '#fff', fontSize: FONTS.sm, fontWeight: '700' },
});
