import React, { useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Image, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../context/UserContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatRating, getInitials } from '../../utils/formatters';

const ROLE_LABELS = {
  farmer: 'Farmer 🌾',
  buyer: 'Buyer 🛒',
  vendor: 'Vendor / Trader 🏪',
  transporter: 'Transporter 🚛',
  veterinarian: 'Veterinarian 🐄',
};

function MenuItem({ icon, label, onPress, badge, danger }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.menuIcon, danger && styles.menuIconDanger]}>
        <Ionicons name={icon} size={20} color={danger ? COLORS.error : COLORS.primary} />
      </View>
      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      {badge ? (
        <View style={styles.menuBadge}>
          <Text style={styles.menuBadgeText}>{badge}</Text>
        </View>
      ) : null}
      {!danger && <Ionicons name="chevron-forward" size={16} color={COLORS.textFaint} />}
    </TouchableOpacity>
  );
}

function StatBox({ label, value, color }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, color && { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { userProfile, logout } = useAuth();
  const { unreadCount, earningsSummary } = useUser();

  const handleLogout = useCallback(() => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  }, [logout]);

  const name = userProfile?.name || 'Farmer';
  const role = userProfile?.userType || 'farmer';
  const state = userProfile?.state || '';
  const rating = userProfile?.rating?.average || 0;
  const reviewCount = userProfile?.rating?.count || 0;
  const isVerified = userProfile?.kycVerified || false;
  const avatarUrl = userProfile?.avatarUrl || null;
  const totalEarnings = earningsSummary?.totalNet || 0;

  return (
    <ScrollView style={styles.root} showsVerticalScrollIndicator={false}>
      {/* Header gradient */}
      <LinearGradient colors={['#0F4526', '#1A6B3C']} style={styles.headerGrad}>
        <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('EditProfile')}>
          <Ionicons name="create-outline" size={20} color="#fff" />
        </TouchableOpacity>

        {/* Avatar */}
        <TouchableOpacity onPress={() => navigation.navigate('EditProfile')} style={styles.avatarWrapper}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitials}>{getInitials(name)}</Text>
            </View>
          )}
          {isVerified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.name}>{name}</Text>
        <Text style={styles.roleText}>{ROLE_LABELS[role] || role}</Text>
        {state ? <Text style={styles.stateText}>📍 {state}</Text> : null}

        {/* Rating */}
        {reviewCount > 0 && (
          <TouchableOpacity
            style={styles.ratingRow}
            onPress={() => navigation.navigate('RateReview')}
          >
            <Ionicons name="star" size={14} color={COLORS.gold} />
            <Text style={styles.ratingText}>{formatRating(rating)} ({reviewCount} reviews)</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatBox label="Earnings" value={formatINR(totalEarnings, true)} color={COLORS.primary} />
        <View style={styles.statDivider} />
        <StatBox label="Notifications" value={unreadCount} color={unreadCount > 0 ? COLORS.accent : COLORS.textDark} />
        <View style={styles.statDivider} />
        <StatBox label="Matches" value="View" color={COLORS.info} />
      </View>

      {/* Menu sections */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>My Activity</Text>
        <MenuItem icon="list-outline" label="My Listings" onPress={() => navigation.navigate('MyListings')} />
        <MenuItem icon="receipt-outline" label="My Orders" onPress={() => navigation.navigate('Orders')} />
        <MenuItem icon="document-text-outline" label="My Requests" onPress={() => navigation.navigate('MyRequests')} />
        <MenuItem icon="git-compare-outline" label="My Matches" onPress={() => navigation.navigate('Matches')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Finance</Text>
        <MenuItem icon="wallet-outline" label="Earnings & Payouts" onPress={() => navigation.navigate('Earnings')} />
        <MenuItem icon="document-attach-outline" label="Export Documents" onPress={() => navigation.navigate('ExportDoc')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Notifications & Reviews</Text>
        <MenuItem
          icon="notifications-outline"
          label="Notifications"
          badge={unreadCount > 0 ? unreadCount : null}
          onPress={() => navigation.navigate('Notifications')}
        />
        <MenuItem icon="star-outline" label="Ratings & Reviews" onPress={() => navigation.navigate('RateReview')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Support</Text>
        <MenuItem icon="shield-outline" label="Disputes" onPress={() => navigation.navigate('Dispute')} />
        <MenuItem icon="help-circle-outline" label="Help & FAQ" onPress={() => {}} />
      </View>

      <View style={styles.section}>
        <MenuItem icon="log-out-outline" label="Logout" onPress={handleLogout} danger />
      </View>

      <Text style={styles.version}>Cropizy v1.0.0</Text>
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  headerGrad: { paddingTop: 56, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 16 },
  editBtn: { position: 'absolute', top: 56, right: 16, padding: 8 },
  avatarWrapper: { position: 'relative', marginBottom: 12 },
  avatar: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: '#fff' },
  avatarPlaceholder: {
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#fff',
  },
  avatarInitials: { color: '#fff', fontSize: 28, fontFamily: FONTS.bold },
  verifiedBadge: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: COLORS.success, borderRadius: 12,
    borderWidth: 2, borderColor: '#fff',
  },
  name: { fontSize: 22, fontFamily: FONTS.bold, color: '#fff', marginBottom: 2 },
  roleText: { fontSize: 14, color: '#B8D4C0', fontFamily: FONTS.regular },
  stateText: { fontSize: 12, color: '#B8D4C0', fontFamily: FONTS.regular, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 4 },
  ratingText: { color: '#FFE082', fontSize: 13, fontFamily: FONTS.medium },
  statsRow: {
    flexDirection: 'row', backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: -20,
    borderRadius: RADIUS.lg, paddingVertical: 16, paddingHorizontal: 8,
    ...SHADOW.md, alignItems: 'center',
  },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark },
  statLabel: { fontSize: 11, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 2 },
  statDivider: { width: 1, height: 32, backgroundColor: COLORS.border },
  section: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 16,
    borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.sm,
  },
  sectionHeader: {
    fontSize: 11, fontFamily: FONTS.semiBold, color: COLORS.textLight,
    letterSpacing: 0.8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4,
    textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  menuIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.primaryFaint, alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  menuIconDanger: { backgroundColor: '#FEF2F2' },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  menuLabelDanger: { color: COLORS.error },
  menuBadge: {
    backgroundColor: COLORS.accent, borderRadius: 10,
    minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 5, marginRight: 6,
  },
  menuBadgeText: { color: '#fff', fontSize: 11, fontFamily: FONTS.bold },
  version: { textAlign: 'center', fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 20 },
});
