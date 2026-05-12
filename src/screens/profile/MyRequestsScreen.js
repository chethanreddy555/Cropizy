import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMyRequests } from '../../hooks/useRequests';
import { cancelRequest, repostRequest } from '../../firebase/services/requestService';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatRelativeTime, getStatusStyle } from '../../utils/formatters';

function RequestCard({ item, onCancel, onRepost }) {
  const status = getStatusStyle(item.status);
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={2}>{item.title || item.category}</Text>
        <View style={[styles.badge, { backgroundColor: status.bg }]}>
          <Text style={[styles.badgeText, { color: status.color }]}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.cardDetail}>
        {item.quantity} {item.unit} · {formatINR(item.maxBudget)}/unit max
      </Text>
      <Text style={styles.cardLocation}>
        📍 {item.district || ''}{item.district && item.state ? ', ' : ''}{item.state || ''}
      </Text>
      <Text style={styles.cardTime}>{formatRelativeTime(item.createdAt?.toDate?.())}</Text>
      {item.responseCount > 0 && (
        <Text style={styles.responses}>💬 {item.responseCount} seller response(s)</Text>
      )}
      <View style={styles.actions}>
        {item.status === 'open' && (
          <TouchableOpacity style={styles.cancelBtn} onPress={() => onCancel(item)}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        )}
        {item.status === 'expired' && (
          <TouchableOpacity style={styles.repostBtn} onPress={() => onRepost(item)}>
            <Ionicons name="refresh-outline" size={15} color={COLORS.primary} />
            <Text style={styles.repostBtnText}>Repost</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function MyRequestsScreen() {
  const navigation = useNavigation();
  const { requests, isLoading } = useMyRequests();
  const [actionId, setActionId] = useState('');

  const handleCancel = useCallback((item) => {
    Alert.alert('Cancel Request', 'Cancel this purchase request?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Cancel Request', style: 'destructive',
        onPress: async () => {
          setActionId(item.id);
          try { await cancelRequest(item.id); }
          catch (err) { Alert.alert('Error', err.message); }
          finally { setActionId(''); }
        },
      },
    ]);
  }, []);

  const handleRepost = useCallback(async (item) => {
    setActionId(item.id);
    try {
      await repostRequest(item.id);
      Alert.alert('Reposted! ✅', 'Your request is live again for 7 days.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setActionId('');
    }
  }, []);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Requests</Text>
        <TouchableOpacity onPress={() => navigation.navigate('CreateRequest')}>
          <Ionicons name="add" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : requests.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="document-text-outline" size={52} color={COLORS.textFaint} />
          <Text style={styles.emptyTitle}>No Requests</Text>
          <Text style={styles.emptyText}>Post a buy request to find sellers quickly</Text>
          <TouchableOpacity style={styles.postBtn} onPress={() => navigation.navigate('CreateRequest')}>
            <Text style={styles.postBtnText}>Post Request</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <RequestCard
              item={item}
              onCancel={handleCancel}
              onRepost={handleRepost}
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
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  list: { padding: 16 },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14,
    ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  cardTitle: { flex: 1, fontSize: 15, fontFamily: FONTS.semiBold, color: COLORS.textDark, lineHeight: 21 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  badgeText: { fontSize: 11, fontFamily: FONTS.semiBold, textTransform: 'capitalize' },
  cardDetail: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.textMid, marginBottom: 3 },
  cardLocation: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginBottom: 3 },
  cardTime: { fontSize: 11, fontFamily: FONTS.regular, color: COLORS.textFaint },
  responses: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.primary, marginTop: 6 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  cancelBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: COLORS.error, borderRadius: RADIUS.md,
  },
  cancelBtnText: { color: COLORS.error, fontFamily: FONTS.medium, fontSize: 13 },
  repostBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: COLORS.primary, borderRadius: RADIUS.md,
  },
  repostBtnText: { color: COLORS.primary, fontFamily: FONTS.medium, fontSize: 13 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginTop: 16 },
  emptyText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  postBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.md },
  postBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 15 },
});
