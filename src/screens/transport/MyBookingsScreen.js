import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMyBookings } from '../../hooks/useTransport';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatDate, getStatusStyle } from '../../utils/formatters';

const VEHICLE_ICONS = {
  mini_truck: '🚐',
  pickup: '🛻',
  tractor_trolley: '🚜',
  large_truck: '🚛',
  tempo: '🚌',
};

function BookingCard({ item, onPress }) {
  const status = getStatusStyle(item.status);
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item)} activeOpacity={0.88}>
      <View style={styles.cardHeader}>
        <Text style={styles.vehicleIcon}>{VEHICLE_ICONS[item.vehicleType] || '🚛'}</Text>
        <View style={styles.cardInfo}>
          <Text style={styles.cardRoute} numberOfLines={1}>
            {item.pickupAddress?.district || '—'} → {item.dropAddress?.district || '—'}
          </Text>
          <Text style={styles.cardDate}>{formatDate(item.pickupDate?.toDate?.())}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: status.bg }]}>
          <Text style={[styles.badgeText, { color: status.color }]}>{item.status?.replace('_', ' ')}</Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardWeight}>{item.estimatedWeight} ton · {item.vehicleType?.replace('_', ' ')}</Text>
        <Text style={styles.cardFare}>{formatINR(item.estimatedFare)}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function MyBookingsScreen() {
  const navigation = useNavigation();
  const { userProfile } = useAuth();
  const { bookings, availableJobs, isLoading, refresh } = useMyBookings();

  const isTransporter = userProfile?.userType === 'transporter';

  const data = isTransporter ? availableJobs : bookings;

  const handlePress = useCallback((item) => {
    // For now navigate to booking detail (can expand later)
    Alert.alert(
      `Booking ${item.id?.slice(-6).toUpperCase()}`,
      `Route: ${item.pickupAddress?.district} → ${item.dropAddress?.district}\nStatus: ${item.status}\nFare: ${formatINR(item.estimatedFare)}`,
    );
  }, []);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isTransporter ? 'Available Jobs' : 'My Bookings'}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('TransportBooking')}>
          <Ionicons name="add" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : data.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 52 }}>🚛</Text>
          <Text style={styles.emptyTitle}>
            {isTransporter ? 'No Jobs Available' : 'No Bookings Yet'}
          </Text>
          <Text style={styles.emptyText}>
            {isTransporter ? 'Check back later for new transport jobs' : 'Book transport for your produce'}
          </Text>
          {!isTransporter && (
            <TouchableOpacity style={styles.bookBtn} onPress={() => navigation.navigate('TransportBooking')}>
              <Text style={styles.bookBtnText}>Book Transport</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <BookingCard item={item} onPress={handlePress} />}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={COLORS.primary} />}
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
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  list: { padding: 16 },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14,
    ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  vehicleIcon: { fontSize: 28 },
  cardInfo: { flex: 1 },
  cardRoute: { fontSize: 15, fontFamily: FONTS.semiBold, color: COLORS.textDark },
  cardDate: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  badgeText: { fontSize: 11, fontFamily: FONTS.semiBold, textTransform: 'capitalize' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  cardWeight: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.textLight },
  cardFare: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.primary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginTop: 16 },
  emptyText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  bookBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.md },
  bookBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 15 },
});
