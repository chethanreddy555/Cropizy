import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Dimensions,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const { width } = Dimensions.get('window');

const MODES = [
  {
    id: 'crops', emoji: '🌾', label: 'Buy Crops',
    sub: 'Rice, Maize, Wheat...',
    bg: COLORS.cropBg, border: COLORS.cropBorder, iconBg: '#C8E6C9',
  },
  {
    id: 'livestock', emoji: '🐄', label: 'Livestock',
    sub: 'Cows, Goats, Poultry...',
    bg: COLORS.livestockBg, border: COLORS.livestockBorder, iconBg: '#FFE0B2',
  },
  {
    id: 'sell', emoji: '💰', label: 'Sell Now',
    sub: 'List your produce',
    bg: '#F0F5FF', border: '#BFDBFE', iconBg: '#DBEAFE',
  },
  {
    id: 'request', emoji: '📋', label: 'Post Request',
    sub: 'Tell us what you need',
    bg: COLORS.requestBg, border: COLORS.requestBorder, iconBg: '#FCE7F3',
  },
];

const REQUESTS = [
  { id: '1', type: 'crop',      emoji: '🌽', title: '1000 kg Maize',        budget: '₹18/kg',     due: '15 days',  km: '12 km', urgent: true  },
  { id: '2', type: 'livestock', emoji: '🐄', title: '2 Gir Cows (10L milk)', budget: '₹60k each',  due: '30 days',  km: '8 km',  urgent: false },
  { id: '3', type: 'crop',      emoji: '🌾', title: '500 kg Basmati Rice',   budget: '₹42/kg',     due: '7 days',   km: '5 km',  urgent: true  },
];

const STATS = [
  { label: 'Active Listings', value: '2,480', emoji: '📦' },
  { label: 'Open Requests',   value: '340',   emoji: '📋' },
  { label: 'Deals Today',     value: '128',   emoji: '🤝' },
];

export default function HomeScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>

      {/* ── STICKY HEADER ─────────────────────────────── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.location}>📍 Nashik, Maharashtra</Text>
          <Text style={styles.greeting}>Good morning, Ravi 👋</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Text style={styles.notifEmoji}>🔔</Text>
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      {/* ── MARKET PULSE STRIP ────────────────────────── */}
      <View style={styles.statsStrip}>
        {STATS.map((s, i) => (
          <React.Fragment key={i}>
            <View style={styles.statItem}>
              <Text style={styles.statEmoji}>{s.emoji}</Text>
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
            {i < STATS.length - 1 && <View style={styles.statDivider} />}
          </React.Fragment>
        ))}
      </View>

      {/* ── MODE GRID ─────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What do you need?</Text>
        <View style={styles.modeGrid}>
          {MODES.map((mode) => (
            <TouchableOpacity
              key={mode.id}
              style={[styles.modeTile, { backgroundColor: mode.bg, borderColor: mode.border }]}
              onPress={() => navigation.navigate('Browse', { type: mode.id })}
              activeOpacity={0.82}
            >
              <View style={[styles.modeIconBox, { backgroundColor: mode.iconBg }]}>
                <Text style={styles.modeEmoji}>{mode.emoji}</Text>
              </View>
              <Text style={styles.modeLabel}>{mode.label}</Text>
              <Text style={styles.modeSub}>{mode.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── TRANSPORT QUICK ACCESS ────────────────────── */}
      <TouchableOpacity style={styles.transportBanner} activeOpacity={0.88}>
        <View style={styles.transportLeft}>
          <Text style={styles.transportEmoji}>🚚</Text>
          <View>
            <Text style={styles.transportTitle}>Need Transport?</Text>
            <Text style={styles.transportSub}>Book a truck or animal van instantly</Text>
          </View>
        </View>
        <View style={styles.transportArrow}>
          <Text style={styles.transportArrowText}>→</Text>
        </View>
      </TouchableOpacity>

      {/* ── ACTIVE REQUESTS NEAR YOU ──────────────────── */}
      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>🔔 Requests Near You</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.sectionSub}>Sellers — match with these buyers</Text>

        {REQUESTS.map((req) => (
          <TouchableOpacity key={req.id} style={styles.requestCard} activeOpacity={0.88}>
            {req.urgent && (
              <View style={styles.urgentBadge}>
                <Text style={styles.urgentText}>⚡ Urgent</Text>
              </View>
            )}
            <View style={styles.requestTop}>
              <View style={[
                styles.requestEmojiBox,
                { backgroundColor: req.type === 'crop' ? COLORS.cropBg : COLORS.livestockBg }
              ]}>
                <Text style={styles.requestEmoji}>{req.emoji}</Text>
              </View>
              <View style={styles.requestInfo}>
                <Text style={styles.requestTitle}>{req.title}</Text>
                <View style={styles.requestMeta}>
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaBadgeText}>💰 {req.budget}</Text>
                  </View>
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaBadgeText}>📅 {req.due}</Text>
                  </View>
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaBadgeText}>📍 {req.km}</Text>
                  </View>
                </View>
              </View>
            </View>
            <TouchableOpacity style={styles.matchBtn} activeOpacity={0.88}>
              <Text style={styles.matchBtnText}>I Can Supply This →</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', backgroundColor: COLORS.primary,
    paddingHorizontal: 20, paddingTop: 52, paddingBottom: 18,
  },
  location: { fontSize: FONTS.xs, color: 'rgba(255,255,255,0.65)', marginBottom: 3 },
  greeting: { fontSize: FONTS.xl, fontWeight: '800', color: '#fff' },
  notifBtn: {
    width: 42, height: 42, borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  notifEmoji: { fontSize: 20 },
  notifDot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.accent,
    borderWidth: 1.5, borderColor: COLORS.primary,
  },

  // Stats strip
  statsStrip: {
    flexDirection: 'row', backgroundColor: COLORS.primaryDark,
    paddingVertical: 14, paddingHorizontal: 20,
  },
  statItem:   { flex: 1, alignItems: 'center' },
  statEmoji:  { fontSize: 16, marginBottom: 3 },
  statVal:    { fontSize: FONTS.lg, fontWeight: '800', color: '#fff' },
  statLabel:  { fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 1 },
  statDivider:{ width: 1, backgroundColor: 'rgba(255,255,255,0.12)' },

  // Section
  section:      { paddingHorizontal: 20, marginTop: 24 },
  sectionRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.textDark },
  sectionSub:   { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 2, marginBottom: 14 },
  seeAll:       { fontSize: FONTS.sm, color: COLORS.primary, fontWeight: '700' },

  // Mode grid
  modeGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 12, marginTop: 14,
  },
  modeTile: {
    width: (width - 52) / 2,
    borderRadius: RADIUS.xl, padding: 16,
    borderWidth: 1.5, ...SHADOW.sm,
  },
  modeIconBox: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  modeEmoji:  { fontSize: 26 },
  modeLabel:  { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark },
  modeSub:    { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 3 },

  // Transport banner
  transportBanner: {
    marginHorizontal: 20, marginTop: 20,
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.xl, padding: 18,
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', ...SHADOW.md,
  },
  transportLeft:      { flexDirection: 'row', alignItems: 'center' },
  transportEmoji:     { fontSize: 32, marginRight: 14 },
  transportTitle:     { fontSize: FONTS.md, fontWeight: '800', color: '#fff' },
  transportSub:       { fontSize: FONTS.xs, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  transportArrow: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  transportArrowText: { color: '#fff', fontSize: 18, fontWeight: '700' },

  // Request cards
  requestCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 16, marginBottom: 12, ...SHADOW.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  urgentBadge: {
    alignSelf: 'flex-start', backgroundColor: '#FFF0E8',
    borderRadius: RADIUS.full, paddingHorizontal: 10,
    paddingVertical: 3, marginBottom: 10,
    borderWidth: 1, borderColor: '#FFD4A8',
  },
  urgentText:    { fontSize: 11, fontWeight: '700', color: COLORS.accent },
  requestTop:    { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  requestEmojiBox: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  requestEmoji:  { fontSize: 26 },
  requestInfo:   { flex: 1 },
  requestTitle:  { fontSize: FONTS.md, fontWeight: '700', color: COLORS.textDark, marginBottom: 8 },
  requestMeta:   { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  metaBadge: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: COLORS.border,
  },
  metaBadgeText: { fontSize: 11, color: COLORS.textMid, fontWeight: '600' },
  matchBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    paddingVertical: 12, alignItems: 'center',
  },
  matchBtnText: { color: '#fff', fontSize: FONTS.sm, fontWeight: '700' },
});
