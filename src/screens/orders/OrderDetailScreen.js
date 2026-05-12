import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import {
  getOrder, confirmOrder, markOrderInTransit,
  markOrderDelivered, cancelOrder, raiseOrderDispute,
} from '../../firebase/services/orderService';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatDate, getStatusStyle } from '../../utils/formatters';

const STATUS_STEPS = ['pending', 'confirmed', 'in_transit', 'delivered'];

function StatusStepper({ status }) {
  const currentIdx = STATUS_STEPS.indexOf(status);
  return (
    <View style={styles.stepper}>
      {STATUS_STEPS.map((s, i) => (
        <React.Fragment key={s}>
          <View style={styles.stepCol}>
            <View style={[styles.stepDot, i <= currentIdx && styles.stepDotActive]}>
              {i < currentIdx && <Ionicons name="checkmark" size={12} color="#fff" />}
              {i === currentIdx && <View style={styles.stepDotInner} />}
            </View>
            <Text style={[styles.stepLabel, i === currentIdx && styles.stepLabelActive]}>
              {s.replace('_', '\n')}
            </Text>
          </View>
          {i < STATUS_STEPS.length - 1 && (
            <View style={[styles.stepLine, i < currentIdx && styles.stepLineActive]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

function InfoRow({ label, value, highlight }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, highlight && styles.infoValueHighlight]}>{value}</Text>
    </View>
  );
}

export default function OrderDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId } = route.params;
  const { userProfile } = useAuth();

  const [order, setOrder] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [actionLoading, setActionLoading] = React.useState('');

  React.useEffect(() => {
    getOrder(orderId).then(o => { setOrder(o); setIsLoading(false); }).catch(() => setIsLoading(false));
  }, [orderId]);

  const doAction = useCallback(async (actionFn, actionKey, successMsg) => {
    setActionLoading(actionKey);
    try {
      await actionFn(orderId);
      const updated = await getOrder(orderId);
      setOrder(updated);
      Alert.alert('Success', successMsg);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setActionLoading('');
    }
  }, [orderId]);

  if (isLoading) return <ActivityIndicator color={COLORS.primary} style={{ flex: 1, marginTop: 80 }} />;
  if (!order) return (
    <View style={styles.centered}>
      <Text style={styles.errorText}>Order not found.</Text>
    </View>
  );

  const isBuyer = order.buyerId === userProfile?.uid;
  const isSeller = order.sellerId === userProfile?.uid;
  const status = order.status;
  const statusStyle = getStatusStyle(status);

  const handleDispute = useCallback(() => {
    Alert.prompt('Raise Dispute', 'Describe the issue:', async (reason) => {
      if (!reason?.trim()) return;
      await doAction(() => raiseOrderDispute(orderId, reason), 'dispute', 'Dispute raised. Our team will review within 24 hours.');
    });
  }, [orderId, doAction]);

  return (
    <ScrollView style={styles.root} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order #{order.id?.slice(-6).toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.color }]}>{status?.replace('_', ' ')}</Text>
        </View>
      </View>

      {/* Status stepper */}
      {status !== 'cancelled' && status !== 'disputed' && (
        <View style={styles.section}>
          <StatusStepper status={status} />
        </View>
      )}

      {/* Order info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Order Details</Text>
        <InfoRow label="Item" value={order.listingTitle || '—'} />
        <InfoRow label="Quantity" value={`${order.quantity} ${order.unit}`} />
        <InfoRow label="Price / Unit" value={formatINR(order.pricePerUnit)} />
        <View style={styles.divider} />
        <InfoRow label="Subtotal" value={formatINR(order.subtotal)} />
        <InfoRow label="Platform Fee (2%)" value={formatINR(order.platformFee)} />
        <InfoRow label="Total" value={formatINR(order.totalAmount)} highlight />
        <View style={styles.divider} />
        <InfoRow label="Order Date" value={formatDate(order.createdAt?.toDate?.())} />
        <InfoRow label="Deliver To" value={`${order.deliveryAddress?.district}, ${order.deliveryAddress?.state}`} />
      </View>

      {/* Parties */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Parties</Text>
        <InfoRow label="Seller" value={order.sellerName || '—'} />
        <InfoRow label="Buyer" value={order.buyerName || '—'} />
      </View>

      {/* Notes */}
      {order.notes ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notes</Text>
          <Text style={styles.notesText}>{order.notes}</Text>
        </View>
      ) : null}

      {/* Actions */}
      <View style={styles.actionsCard}>
        {/* Seller actions */}
        {isSeller && status === 'pending' && (
          <TouchableOpacity
            style={styles.primaryBtn}
            disabled={!!actionLoading}
            onPress={() => doAction(confirmOrder, 'confirm', 'Order confirmed!')}
          >
            {actionLoading === 'confirm'
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.primaryBtnText}>✅ Confirm Order</Text>
            }
          </TouchableOpacity>
        )}
        {isSeller && status === 'confirmed' && (
          <TouchableOpacity
            style={styles.primaryBtn}
            disabled={!!actionLoading}
            onPress={() => doAction(markOrderInTransit, 'transit', 'Order marked in transit!')}
          >
            {actionLoading === 'transit'
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.primaryBtnText}>🚛 Mark In Transit</Text>
            }
          </TouchableOpacity>
        )}
        {isSeller && status === 'in_transit' && (
          <TouchableOpacity
            style={styles.primaryBtn}
            disabled={!!actionLoading}
            onPress={() => doAction(markOrderDelivered, 'delivered', 'Order marked delivered!')}
          >
            {actionLoading === 'delivered'
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.primaryBtnText}>✅ Mark Delivered</Text>
            }
          </TouchableOpacity>
        )}

        {/* Buyer actions */}
        {isBuyer && status === 'delivered' && (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('RateReview', { orderId })}
          >
            <Text style={styles.primaryBtnText}>⭐ Rate & Review</Text>
          </TouchableOpacity>
        )}

        {/* Cancel / Dispute */}
        {['pending', 'confirmed'].includes(status) && (
          <TouchableOpacity
            style={styles.cancelBtn}
            disabled={!!actionLoading}
            onPress={() => Alert.alert('Cancel Order', 'Are you sure?', [
              { text: 'No', style: 'cancel' },
              { text: 'Cancel', style: 'destructive', onPress: () => doAction(cancelOrder, 'cancel', 'Order cancelled.') },
            ])}
          >
            {actionLoading === 'cancel'
              ? <ActivityIndicator color={COLORS.error} />
              : <Text style={styles.cancelBtnText}>Cancel Order</Text>
            }
          </TouchableOpacity>
        )}

        {['in_transit', 'delivered'].includes(status) && (
          <TouchableOpacity style={styles.disputeBtn} onPress={handleDispute}>
            <Ionicons name="shield-alert-outline" size={16} color={COLORS.error} />
            <Text style={styles.disputeBtnText}>Raise Dispute</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { color: COLORS.error, fontFamily: FONTS.regular },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingTop: 52,
    paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  statusText: { fontSize: 12, fontFamily: FONTS.semiBold, textTransform: 'capitalize' },
  section: { backgroundColor: COLORS.white, marginTop: 16, marginHorizontal: 16, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  card: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12,
    borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm,
  },
  cardTitle: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 12 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  infoLabel: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.textLight },
  infoValue: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textDark, textAlign: 'right', flex: 1, marginLeft: 12 },
  infoValueHighlight: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.primary },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
  notesText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textMid, lineHeight: 22 },
  stepper: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  stepCol: { alignItems: 'center', flex: 1 },
  stepDot: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  stepDotActive: { backgroundColor: COLORS.primary },
  stepDotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  stepLabel: { fontSize: 9, fontFamily: FONTS.regular, color: COLORS.textFaint, textAlign: 'center' },
  stepLabelActive: { color: COLORS.primary, fontFamily: FONTS.medium },
  stepLine: { height: 2, flex: 1, backgroundColor: COLORS.border, marginBottom: 20 },
  stepLineActive: { backgroundColor: COLORS.primary },
  actionsCard: {
    marginHorizontal: 16, marginTop: 12, backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm, gap: 10,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: 14, alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 15 },
  cancelBtn: {
    borderWidth: 1.5, borderColor: COLORS.error, borderRadius: RADIUS.md,
    paddingVertical: 13, alignItems: 'center',
  },
  cancelBtnText: { color: COLORS.error, fontFamily: FONTS.semiBold, fontSize: 14 },
  disputeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 10,
  },
  disputeBtnText: { color: COLORS.error, fontFamily: FONTS.medium, fontSize: 14 },
});
