import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const VETS = [
  { id: 1, name: 'Dr. Rajesh Kumar', emoji: '👨‍⚕️', speciality: 'Cattle & Buffalo', exp: '12 yrs', rating: 4.9, reviews: 342, location: 'Hisar, HR', available: true, fee: 300, online: true },
  { id: 2, name: 'Dr. Priya Singh', emoji: '👩‍⚕️', speciality: 'Poultry & Goat', exp: '8 yrs', rating: 4.7, reviews: 198, location: 'Karnal, HR', available: true, fee: 250, online: true },
  { id: 3, name: 'Dr. Mohan Reddy', emoji: '👨‍⚕️', speciality: 'All Animals', exp: '15 yrs', rating: 4.8, reviews: 510, location: 'Guntur, AP', available: false, fee: 400, online: false },
  { id: 4, name: 'Dr. Anita Patel', emoji: '👩‍⚕️', speciality: 'Dairy Animals', exp: '10 yrs', rating: 4.6, reviews: 267, location: 'Anand, GJ', available: true, fee: 350, online: true },
];

const QUICK_CONSULT = [
  { q: 'My animal is not eating', emoji: '😟' },
  { q: 'Sudden drop in milk', emoji: '🥛' },
  { q: 'Swollen leg / limping', emoji: '🦵' },
  { q: 'High fever / dullness', emoji: '🌡️' },
  { q: 'Diarrhea / loose stool', emoji: '🤒' },
  { q: 'Eye discharge', emoji: '👁️' },
];

export default function VetSupportScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('consult');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQ, setSelectedQ] = useState(null);

  const filteredVets = VETS.filter(v =>
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.speciality.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#1E3A5F', '#2563EB']} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation?.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>👨‍⚕️ Vet Support</Text>
          <Text style={styles.headerSub}>Online & on-field veterinary help</Text>
        </View>
        <View style={styles.liveBadge}><View style={styles.liveDot} /><Text style={styles.liveText}>ONLINE</Text></View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {[
          { key: 'consult', label: '💬 Quick Consult' },
          { key: 'find', label: '🔍 Find Vet' },
          { key: 'emergency', label: '🚨 Emergency' },
        ].map((t) => (
          <TouchableOpacity key={t.key} style={[styles.tab, activeTab === t.key && styles.tabActive]} onPress={() => setActiveTab(t.key)}>
            <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── QUICK CONSULT ── */}
        {activeTab === 'consult' && (
          <View style={styles.padded}>
            <Text style={styles.sectionTitle}>What's wrong with your animal?</Text>
            <Text style={styles.sectionSub}>Select the issue for instant AI-powered first advice</Text>

            <View style={styles.quickGrid}>
              {QUICK_CONSULT.map((q, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.quickTile, selectedQ === i && styles.quickTileActive]}
                  onPress={() => setSelectedQ(selectedQ === i ? null : i)}
                >
                  <Text style={styles.quickEmoji}>{q.emoji}</Text>
                  <Text style={[styles.quickLabel, selectedQ === i && styles.quickLabelActive]}>{q.q}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {selectedQ !== null && (
              <View style={styles.adviceCard}>
                <View style={styles.adviceHeader}>
                  <Text style={styles.adviceIcon}>🤖</Text>
                  <Text style={styles.adviceTitle}>AI First Aid Advice</Text>
                </View>
                <Text style={styles.adviceText}>
                  {selectedQ === 0 && 'If your animal is not eating for more than 12 hours, check for fever (normal: 101-102.5°F). Offer fresh water immediately. Check for bloating in abdomen. If symptom persists for 24 hours, consult a vet immediately.'}
                  {selectedQ === 1 && 'Sudden milk drop can be caused by stress, mastitis, or nutritional deficiency. Check udder for redness or heat — if present, mastitis is likely. Ensure consistent feeding routine and fresh water access. Test milk for clots.'}
                  {selectedQ === 2 && 'Swollen leg may indicate foot-and-mouth disease or foot rot. Isolate the animal immediately. Clean the hoof with antiseptic solution. Contact a vet within 24 hours as this may be contagious.'}
                  {selectedQ === 3 && 'High fever (above 104°F) needs immediate attention. Keep the animal in shade, provide fresh water. Do not give human medicines. Call a vet within 2-4 hours. It may be HS, FMD, or other infections.'}
                  {selectedQ === 4 && 'Diarrhea can cause rapid dehydration in animals. Give oral rehydration solution (ORS) — mix 1 litre water + 1 tsp salt + 2 tsp sugar. Feed only dry hay. Avoid green fodder temporarily. Vet visit recommended if continues.'}
                  {selectedQ === 5 && 'Eye discharge may indicate pink eye (infectious keratoconjunctivitis) or dust irritation. Clean eye with clean cotton and saline. Provide shade. Isolate from other animals as it can spread. Consult vet for antibiotic eye drops.'}
                </Text>
                <View style={styles.adviceActions}>
                  <TouchableOpacity style={styles.callVetBtn}>
                    <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.callVetGrad}>
                      <Text style={styles.callVetText}>📞 Call Vet Now</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.chatVetBtn}>
                    <Text style={styles.chatVetText}>💬 Chat with Vet</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Text your question */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle2}>Or describe the problem</Text>
              <View style={styles.inputBox}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Describe symptoms in Hindi or English..."
                  placeholderTextColor={COLORS.textFaint}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <TouchableOpacity style={styles.askBtn}>
                <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.askBtnGrad}>
                  <Text style={styles.askBtnText}>Ask a Vet →</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── FIND VET ── */}
        {activeTab === 'find' && (
          <View style={styles.padded}>
            {/* Search */}
            <View style={styles.searchBar}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search vet by name or speciality..."
                placeholderTextColor={COLORS.textFaint}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {filteredVets.map((vet) => (
              <View key={vet.id} style={styles.vetCard}>
                <View style={styles.vetTop}>
                  <View style={styles.vetAvatarBox}>
                    <Text style={styles.vetAvatarEmoji}>{vet.emoji}</Text>
                    {vet.available && <View style={styles.onlineDot} />}
                  </View>
                  <View style={styles.vetInfo}>
                    <View style={styles.vetNameRow}>
                      <Text style={styles.vetName}>{vet.name}</Text>
                      {vet.online && <View style={styles.onlineBadge}><Text style={styles.onlineBadgeText}>Online</Text></View>}
                    </View>
                    <Text style={styles.vetSpec}>{vet.speciality} · {vet.exp} exp</Text>
                    <View style={styles.vetMeta}>
                      <Text style={styles.vetRating}>⭐ {vet.rating}</Text>
                      <Text style={styles.vetDot}>·</Text>
                      <Text style={styles.vetReviews}>{vet.reviews} reviews</Text>
                      <Text style={styles.vetDot}>·</Text>
                      <Text style={styles.vetLoc}>📍 {vet.location}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.vetBottom}>
                  <View style={styles.feePill}>
                    <Text style={styles.feeText}>₹{vet.fee}/consult</Text>
                  </View>
                  <View style={styles.vetActions}>
                    <TouchableOpacity style={styles.callBtn}>
                      <Text style={styles.callBtnText}>📞 Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.bookBtn}>
                      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.bookBtnGrad}>
                        <Text style={styles.bookBtnText}>Book →</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── EMERGENCY ── */}
        {activeTab === 'emergency' && (
          <View style={styles.padded}>
            <View style={styles.emergencyHero}>
              <Text style={styles.emergencyEmoji}>🚨</Text>
              <Text style={styles.emergencyTitle}>Animal Emergency?</Text>
              <Text style={styles.emergencySub}>Connect to a vet in under 60 seconds</Text>
            </View>

            <TouchableOpacity style={styles.emergencyBtn}>
              <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.emergencyBtnGrad}>
                <Text style={styles.emergencyBtnText}>📞 CALL EMERGENCY VET NOW</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.section}>
              <Text style={styles.sectionTitle2}>Nearest Government Vets</Text>
              {[
                { name: 'Govt. Veterinary Dispensary', dist: '4 km', city: 'Hisar', phone: '01662-123456' },
                { name: 'LUVAS Referral Clinic', dist: '12 km', city: 'Hisar', phone: '01662-789000' },
              ].map((g, i) => (
                <View key={i} style={styles.govtVetRow}>
                  <View>
                    <Text style={styles.govtVetName}>{g.name}</Text>
                    <Text style={styles.govtVetCity}>📍 {g.city} · {g.dist}</Text>
                  </View>
                  <TouchableOpacity style={styles.govtCallBtn}>
                    <Text style={styles.govtCallText}>📞 {g.phone}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <View style={styles.tipsCard}>
              <Text style={styles.tipsTitle}>⚡ While You Wait for Vet</Text>
              {[
                'Isolate the sick animal from the herd',
                'Ensure fresh water is accessible',
                'Do not give any medicine without vet advice',
                'Note symptoms and time they started',
                'Keep the animal in shaded, calm area',
              ].map((tip, i) => (
                <Text key={i} style={styles.tipItem}>• {tip}</Text>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 52, paddingBottom: 16, paddingHorizontal: 16, gap: 12 },
  backBtn: { width: 36, height: 36, borderRadius: RADIUS.full, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  backIcon: { color: '#fff', fontSize: 18 },
  headerTitle: { color: '#fff', fontSize: FONTS.xl, fontWeight: '900' },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.xs },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4, gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80' },
  liveText: { color: '#4ADE80', fontSize: FONTS.xs, fontWeight: '800' },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderColor: '#2563EB' },
  tabText: { fontSize: FONTS.xs, fontWeight: '700', color: COLORS.textLight },
  tabTextActive: { color: '#2563EB' },
  scroll: { flex: 1 },
  padded: { padding: 16 },
  sectionTitle: { fontSize: FONTS.lg, fontWeight: '900', color: COLORS.textDark, marginBottom: 4 },
  sectionTitle2: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark, marginBottom: 12 },
  sectionSub: { fontSize: FONTS.sm, color: COLORS.textLight, marginBottom: 16 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  quickTile: { width: '31%', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 12, alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, ...SHADOW.sm },
  quickTileActive: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  quickEmoji: { fontSize: 28, marginBottom: 6 },
  quickLabel: { fontSize: FONTS.xs, fontWeight: '700', color: COLORS.textMid, textAlign: 'center' },
  quickLabelActive: { color: '#2563EB' },
  adviceCard: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#BFDBFE', ...SHADOW.md },
  adviceHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  adviceIcon: { fontSize: 20 },
  adviceTitle: { fontSize: FONTS.md, fontWeight: '800', color: '#1E40AF' },
  adviceText: { fontSize: FONTS.sm, color: COLORS.textMid, lineHeight: 20, marginBottom: 14 },
  adviceActions: { flexDirection: 'row', gap: 10 },
  callVetBtn: { flex: 1, borderRadius: RADIUS.md, overflow: 'hidden' },
  callVetGrad: { paddingVertical: 12, alignItems: 'center' },
  callVetText: { color: '#fff', fontWeight: '900', fontSize: FONTS.sm },
  chatVetBtn: { flex: 1, backgroundColor: '#EFF6FF', borderRadius: RADIUS.md, paddingVertical: 12, alignItems: 'center' },
  chatVetText: { color: '#1E40AF', fontWeight: '800', fontSize: FONTS.sm },
  section: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 10, ...SHADOW.sm },
  inputBox: { backgroundColor: COLORS.bg, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12 },
  textInput: { fontSize: FONTS.md, color: COLORS.textDark, minHeight: 60, textAlignVertical: 'top' },
  askBtn: { borderRadius: RADIUS.lg, overflow: 'hidden' },
  askBtnGrad: { paddingVertical: 13, alignItems: 'center' },
  askBtnText: { color: '#fff', fontWeight: '900', fontSize: FONTS.md },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.lg, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 14, ...SHADOW.sm, gap: 8 },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: FONTS.md, color: COLORS.textDark },
  vetCard: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 16, marginBottom: 12, ...SHADOW.md },
  vetTop: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  vetAvatarBox: { width: 56, height: 56, borderRadius: RADIUS.full, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  vetAvatarEmoji: { fontSize: 28 },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#4ADE80', borderWidth: 2, borderColor: '#fff' },
  vetInfo: { flex: 1 },
  vetNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  vetName: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark },
  onlineBadge: { backgroundColor: '#D1FAE5', borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 2 },
  onlineBadgeText: { fontSize: FONTS.xs, color: '#059669', fontWeight: '700' },
  vetSpec: { fontSize: FONTS.sm, color: COLORS.textMid, marginTop: 2 },
  vetMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  vetRating: { fontSize: FONTS.xs, fontWeight: '700', color: COLORS.textDark },
  vetDot: { color: COLORS.textFaint },
  vetReviews: { fontSize: FONTS.xs, color: COLORS.textLight },
  vetLoc: { fontSize: FONTS.xs, color: COLORS.textLight },
  vetBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  feePill: { backgroundColor: COLORS.goldLight, borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5 },
  feeText: { color: COLORS.gold, fontSize: FONTS.sm, fontWeight: '800' },
  vetActions: { flexDirection: 'row', gap: 8 },
  callBtn: { backgroundColor: '#EFF6FF', borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 8 },
  callBtnText: { color: '#2563EB', fontWeight: '800', fontSize: FONTS.sm },
  bookBtn: { borderRadius: RADIUS.md, overflow: 'hidden' },
  bookBtnGrad: { paddingHorizontal: 16, paddingVertical: 8 },
  bookBtnText: { color: '#fff', fontWeight: '900', fontSize: FONTS.sm },
  emergencyHero: { alignItems: 'center', padding: 24, backgroundColor: '#FFF1F2', borderRadius: RADIUS.xl, marginBottom: 16, borderWidth: 1, borderColor: '#FCA5A5' },
  emergencyEmoji: { fontSize: 60, marginBottom: 12 },
  emergencyTitle: { fontSize: FONTS.xl, fontWeight: '900', color: '#DC2626', marginBottom: 4 },
  emergencySub: { fontSize: FONTS.sm, color: '#EF4444' },
  emergencyBtn: { borderRadius: RADIUS.xl, overflow: 'hidden', marginBottom: 16 },
  emergencyBtnGrad: { paddingVertical: 18, alignItems: 'center' },
  emergencyBtnText: { color: '#fff', fontWeight: '900', fontSize: FONTS.lg, letterSpacing: 0.5 },
  govtVetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: COLORS.border },
  govtVetName: { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textDark },
  govtVetCity: { fontSize: FONTS.xs, color: COLORS.textLight },
  govtCallBtn: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 6 },
  govtCallText: { fontSize: FONTS.xs, color: COLORS.primary, fontWeight: '800' },
  tipsCard: { backgroundColor: '#FFFBEB', borderRadius: RADIUS.lg, padding: 16, borderWidth: 1, borderColor: '#FDE68A' },
  tipsTitle: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.warning, marginBottom: 10 },
  tipItem: { fontSize: FONTS.sm, color: COLORS.textMid, marginBottom: 6 },
});
