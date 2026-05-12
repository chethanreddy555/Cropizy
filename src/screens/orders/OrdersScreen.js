import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../hooks/useOrders';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatRelativeTime, getStatusStyle } from '../../utils/formatters';

const TABS = ['buyer', 'seller'];

function OrderCard({ item, onPress }) {
  const status = getStatusStyle(item.status);
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item)} activeOpacity={0.88}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>#{item.id?.slice(-6).toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{item.status?.replace('_', ' ')}</Text>
        </View>
      </View>
      <Text style={styles.listingTitle} numberOfLines={1}>{item.listingTitle || 'Order'}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.metaText}>{item.quantity} {item.unit}</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.metaText}>{formatRelativeTime(item.createdAt?.toDate?.())}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.amount}>{formatINR(item.totalAmount)}</Text>
        <Ionicons name="chevron-forward" size={16} color={COLORS.textFaint} />
      </View>
    </TouchableOpacity>
  );
}

export default function OrdersScreen() {
  const navigation = useNavigation();
  const { userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('buyer');

  const { orders, isLoading, refresh } = useOrders(activeTab);

  const handlePress = useCallback((item) => {
    navigation.navigate('OrderDetail', { orderId: item.id });
  }, [navigation]);

  return (
    <View style={styles.root}>
      {/* Tabs */}
      <View style={styles.tabBar}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'buyer' ? '🛒 As Buyer' : '🌾 As Seller'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading && orders.length === 0 ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : orders.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="receipt-outline" size={52} color={COLORS.textFaint} />
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.emptyText}>
            {activeTab === 'buyer' ? 'Browse listings and place your first order.' : 'Post a listing to start receiving orders.'}
          </Text>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate(activeTab === 'buyer' ? 'Browse' : 'CreateListing')}
          >
            <Text style={styles.actionBtnText}>{activeTab === 'buyer' ? 'Browse Listings' : 'Post Listing'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <OrderCard item={item} onPress={handlePress} />}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={COLORS.primary} />}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListFooterComponent={<View style={{ height: 24 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  tabBar: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 13, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.semiBold },
  listContent: { padding: 16 },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14,
    ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderId: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.textLight },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  statusText: { fontSize: 11, fontFamily: FONTS.semiBold, textTransform: 'capitalize' },
  listingTitle: { fontSize: 15, fontFamily: FONTS.semiBold, color: COLORS.textDark, marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  metaText: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight },
  dot: { color: COLORS.textFaint },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.primary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginTop: 16 },
  emptyText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  actionBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.md },
  actionBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 15 },
});
