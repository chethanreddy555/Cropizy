import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useUser } from '../../context/UserContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatRelativeTime } from '../../utils/formatters';

const ICON_MAP = {
  order: { icon: 'receipt-outline', color: COLORS.primary },
  match: { icon: 'git-compare-outline', color: COLORS.accent },
  review: { icon: 'star-outline', color: COLORS.gold },
  dispute: { icon: 'shield-alert-outline', color: COLORS.error },
  payment: { icon: 'wallet-outline', color: COLORS.success },
  system: { icon: 'notifications-outline', color: COLORS.info },
};

function NotifCard({ item, onPress }) {
  const meta = ICON_MAP[item.type] || ICON_MAP.system;
  return (
    <TouchableOpacity
      style={[styles.card, !item.read && styles.cardUnread]}
      onPress={() => onPress(item)}
      activeOpacity={0.85}
    >
      <View style={[styles.iconWrap, { backgroundColor: meta.color + '18' }]}>
        <Ionicons name={meta.icon} size={20} color={meta.color} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.title, !item.read && styles.titleUnread]} numberOfLines={2}>
          {item.title}
        </Text>
        {item.body ? (
          <Text style={styles.bodyText} numberOfLines={2}>{item.body}</Text>
        ) : null}
        <Text style={styles.time}>{formatRelativeTime(item.createdAt?.toDate?.())}</Text>
      </View>
      {!item.read && <View style={styles.dot} />}
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead, isLoading } = useUser();

  const handleNotifPress = useCallback((item) => {
    if (!item.read) markNotificationRead(item.id);
    // Navigate to relevant screen based on type
    if (item.type === 'order' && item.orderId) {
      navigation.navigate('OrderDetail', { orderId: item.orderId });
    } else if (item.type === 'dispute' && item.disputeId) {
      navigation.navigate('Dispute');
    } else if (item.type === 'match') {
      navigation.navigate('Matches');
    }
  }, [markNotificationRead, navigation]);

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={markAllNotificationsRead} style={styles.markAllBtn}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        ) : <View style={{ width: 80 }} />}
      </View>

      {isLoading && notifications.length === 0 ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : notifications.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="notifications-off-outline" size={56} color={COLORS.textFaint} />
          <Text style={styles.emptyTitle}>All caught up!</Text>
          <Text style={styles.emptyText}>No notifications yet</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <NotifCard item={item} onPress={handleNotifPress} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={{ paddingVertical: 8 }}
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
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  markAllBtn: { padding: 4 },
  markAllText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.primary },
  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: COLORS.white, paddingHorizontal: 14, paddingVertical: 14,
  },
  cardUnread: { backgroundColor: COLORS.primaryFaint },
  iconWrap: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginRight: 12, flexShrink: 0,
  },
  body: { flex: 1 },
  title: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textMid, lineHeight: 20 },
  titleUnread: { fontFamily: FONTS.semiBold, color: COLORS.textDark },
  bodyText: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 2 },
  time: { fontSize: 11, fontFamily: FONTS.regular, color: COLORS.textFaint, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginTop: 6, flexShrink: 0 },
  separator: { height: 1, backgroundColor: COLORS.border, marginLeft: 66 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginTop: 16 },
  emptyText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 4 },
});
