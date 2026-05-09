import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const USER = { name:'Ravi Sharma', mobile:'+91 98765 43210', role:'Buyer & Seller', location:'Nashik, Maharashtra', verified:true };

const MENU = [
  { section:'My Activity', items:[
    { emoji:'📦', label:'My Listings',          sub:'3 active listings' },
    { emoji:'📋', label:'My Requests',           sub:'2 open requests' },
    { emoji:'🤝', label:'My Orders',             sub:'5 total orders' },
    { emoji:'🚚', label:'Transport Bookings',    sub:'1 upcoming' },
  ]},
  { section:'Settings', items:[
    { emoji:'🌐', label:'Change Language',       sub:'Currently: English' },
    { emoji:'🔔', label:'Notifications',         sub:'All enabled' },
    { emoji:'👤', label:'Edit Profile',          sub:'' },
  ]},
  { section:'Support', items:[
    { emoji:'❓', label:'Help & Support',        sub:'Chat with us' },
    { emoji:'⭐', label:'Rate the App',          sub:'Love Cropizy?' },
    { emoji:'📜', label:'Terms & Privacy',       sub:'' },
  ]},
  { section:'', items:[
    { emoji:'🚪', label:'Logout', sub:'', danger:true },
  ]},
];

export default function ProfileScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.heroCircle} />
        <View style={styles.heroRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{USER.name[0]}</Text>
          </View>
          <View style={styles.heroInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.heroName}>{USER.name}</Text>
              {USER.verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓ Verified</Text>
                </View>
              )}
            </View>
            <Text style={styles.heroMobile}>{USER.mobile}</Text>
            <Text style={styles.heroMeta}>{USER.role}  ·  {USER.location}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[['3','Listings'],['5','Orders'],['4.8★','Rating']].map(([val, label], i) => (
            <React.Fragment key={i}>
              <View style={styles.stat}>
                <Text style={styles.statVal}>{val}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
              {i < 2 && <View style={styles.statDiv} />}
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* Menu sections */}
      <View style={styles.menuWrap}>
        {MENU.map((section, si) => (
          <View key={si} style={styles.menuSection}>
            {section.section ? (
              <Text style={styles.sectionTitle}>{section.section}</Text>
            ) : null}
            <View style={styles.menuCard}>
              {section.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[styles.menuItem, ii < section.items.length - 1 && styles.menuItemBorder]}
                  activeOpacity={0.75}
                  onPress={() => item.label === 'Logout' && navigation.replace('OTPLogin')}
                >
                  <View style={[styles.menuIcon, item.danger && styles.menuIconDanger]}>
                    <Text style={styles.menuEmoji}>{item.emoji}</Text>
                  </View>
                  <View style={styles.menuText}>
                    <Text style={[styles.menuLabel, item.danger && styles.menuLabelDanger]}>
                      {item.label}
                    </Text>
                    {item.sub ? <Text style={styles.menuSub}>{item.sub}</Text> : null}
                  </View>
                  <Text style={styles.menuArrow}>{item.danger ? '' : '›'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.version}>Cropizy v1.0 MVP  ·  Made for Bharat 🇮🇳</Text>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.bg },
  hero: {
    backgroundColor: COLORS.primary,
    paddingTop: 52, paddingBottom: 24, paddingHorizontal: 20, overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute', top: -60, right: -60,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  heroRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatar: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#fff', alignItems: 'center',
    justifyContent: 'center', marginRight: 16,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText:   { fontSize: 28, fontWeight: '800', color: COLORS.primary },
  heroInfo:     { flex: 1 },
  nameRow:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  heroName:     { fontSize: FONTS.xl, fontWeight: '800', color: '#fff' },
  verifiedBadge:{
    backgroundColor: COLORS.gold, borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  verifiedText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  heroMobile:   { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.7)', marginBottom: 2 },
  heroMeta:     { fontSize: FONTS.xs, color: 'rgba(255,255,255,0.55)' },
  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: RADIUS.lg, padding: 14,
  },
  stat:         { flex: 1, alignItems: 'center' },
  statVal:      { fontSize: FONTS.xl, fontWeight: '800', color: '#fff' },
  statLabel:    { fontSize: FONTS.xs, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  statDiv:      { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  menuWrap:     { padding: 16 },
  menuSection:  { marginBottom: 8 },
  sectionTitle: { fontSize: FONTS.xs, fontWeight: '700', color: COLORS.textLight, marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.8 },
  menuCard:     { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, ...SHADOW.sm, overflow: 'hidden' },
  menuItem:     { flexDirection: 'row', alignItems: 'center', padding: 14 },
  menuItemBorder:{ borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuIcon: {
    width: 38, height: 38, borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryFaint, alignItems: 'center',
    justifyContent: 'center', marginRight: 12,
  },
  menuIconDanger:{ backgroundColor: '#FEF2F2' },
  menuEmoji:    { fontSize: 18 },
  menuText:     { flex: 1 },
  menuLabel:    { fontSize: FONTS.md, fontWeight: '700', color: COLORS.textDark },
  menuLabelDanger:{ color: COLORS.error },
  menuSub:      { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 2 },
  menuArrow:    { fontSize: 22, color: COLORS.textFaint },
  version:      { textAlign: 'center', color: COLORS.textFaint, fontSize: FONTS.xs, marginTop: 8 },
});
