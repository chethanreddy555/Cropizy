import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, FlatList,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { raiseDispute, getMyDisputes } from '../../firebase/services/disputeService';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatDate, getStatusStyle } from '../../utils/formatters';

const DISPUTE_REASONS = [
  'Item not received',
  'Item quality mismatch',
  'Wrong item delivered',
  'Quantity mismatch',
  'Payment issue',
  'Seller/Buyer unresponsive',
  'Other',
];

function DisputeCard({ item }) {
  const status = getStatusStyle(item.status);
  return (
    <View style={styles.disputeCard}>
      <View style={styles.dcHeader}>
        <Text style={styles.dcId}>{item.caseId}</Text>
        <View style={[styles.dcBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.dcBadgeText, { color: status.color }]}>{item.status?.replace('_', ' ')}</Text>
        </View>
      </View>
      <Text style={styles.dcReason}>{item.reason}</Text>
      {item.description ? <Text style={styles.dcDesc}>{item.description}</Text> : null}
      <Text style={styles.dcDate}>{formatDate(item.createdAt?.toDate?.())}</Text>
      {item.resolution ? (
        <View style={styles.dcResolution}>
          <Ionicons name="checkmark-circle-outline" size={14} color={COLORS.success} />
          <Text style={styles.dcResolutionText}>{item.resolution}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function DisputeScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId: prefilledOrderId } = route.params || {};
  const { userProfile } = useAuth();

  const [disputes, setDisputes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list');

  // Form
  const [orderId, setOrderId] = useState(prefilledOrderId || '');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceUris, setEvidenceUris] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userProfile?.uid) return;
    getMyDisputes(userProfile.uid)
      .then(d => { setDisputes(d); setIsLoading(false); })
      .catch(() => setIsLoading(false));
  }, [userProfile?.uid]);

  const pickEvidence = useCallback(async () => {
    if (evidenceUris.length >= 3) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true, selectionLimit: 3 - evidenceUris.length, quality: 0.7,
    });
    if (!result.canceled) {
      setEvidenceUris(prev => [...prev, ...result.assets.map(a => a.uri)].slice(0, 3));
    }
  }, [evidenceUris]);

  const handleSubmit = useCallback(async () => {
    if (!orderId.trim()) { setError('Enter the Order ID'); return; }
    if (!reason) { setError('Select a reason'); return; }
    setError('');
    setSubmitting(true);
    try {
      const dispute = await raiseDispute({
        orderId: orderId.trim(),
        reason,
        description: description.trim(),
        evidenceUris,
        reporterId: userProfile.uid,
      });
      Alert.alert('Dispute Raised ✅', `Case ID: ${dispute.caseId}\nOur team will review within 24 hours.`);
      setDisputes(prev => [dispute, ...prev]);
      setActiveTab('list');
      setOrderId('');
      setReason('');
      setDescription('');
      setEvidenceUris([]);
    } catch (err) {
      setError(err.message || 'Failed to raise dispute.');
    } finally {
      setSubmitting(false);
    }
  }, [orderId, reason, description, evidenceUris, userProfile]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Disputes</Text>
        <TouchableOpacity style={styles.newBtn} onPress={() => setActiveTab('new')}>
          <Ionicons name="add" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {['list', 'new'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'list' ? 'My Disputes' : 'Raise New'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'list' ? (
        isLoading ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
        ) : disputes.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="shield-checkmark-outline" size={52} color={COLORS.textFaint} />
            <Text style={styles.emptyTitle}>No Active Disputes</Text>
            <Text style={styles.emptyText}>All your transactions are problem-free 🎉</Text>
          </View>
        ) : (
          <FlatList
            data={disputes}
            keyExtractor={item => item.id}
            renderItem={({ item }) => <DisputeCard item={item} />}
            contentContainerStyle={{ padding: 16 }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          />
        )
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>File a Dispute</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Order ID *</Text>
              <TextInput
                style={styles.input}
                value={orderId}
                onChangeText={setOrderId}
                placeholder="Paste order ID from My Orders"
                placeholderTextColor={COLORS.textFaint}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Reason *</Text>
              {DISPUTE_REASONS.map(r => (
                <TouchableOpacity
                  key={r}
                  style={[styles.reasonRow, reason === r && styles.reasonRowActive]}
                  onPress={() => setReason(r)}
                >
                  <View style={[styles.radio, reason === r && styles.radioActive]}>
                    {reason === r && <View style={styles.radioInner} />}
                  </View>
                  <Text style={[styles.reasonText, reason === r && styles.reasonTextActive]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe what happened in detail..."
                placeholderTextColor={COLORS.textFaint}
                multiline numberOfLines={4}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Evidence Photos (up to 3)</Text>
              <View style={styles.evidenceRow}>
                {evidenceUris.map((uri, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.evidenceThumb}
                    onPress={() => setEvidenceUris(prev => prev.filter((_, j) => j !== i))}
                  >
                    <Ionicons name="image" size={28} color={COLORS.primary} />
                    <Ionicons name="close-circle" size={16} color={COLORS.error} style={{ position: 'absolute', top: 2, right: 2 }} />
                  </TouchableOpacity>
                ))}
                {evidenceUris.length < 3 && (
                  <TouchableOpacity style={styles.evidenceAdd} onPress={pickEvidence}>
                    <Ionicons name="camera-outline" size={22} color={COLORS.primary} />
                    <Text style={styles.evidenceAddText}>Add</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {!!error && <Text style={styles.errorText}>{error}</Text>}

            <TouchableOpacity
              style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.submitBtnText}>Raise Dispute</Text>
              }
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  newBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 13, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.error },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.error, fontFamily: FONTS.semiBold },
  disputeCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, ...SHADOW.sm,
    borderLeftWidth: 4, borderLeftColor: COLORS.error,
  },
  dcHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  dcId: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.textLight },
  dcBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  dcBadgeText: { fontSize: 11, fontFamily: FONTS.semiBold, textTransform: 'capitalize' },
  dcReason: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.textDark, marginBottom: 4 },
  dcDesc: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.textMid, lineHeight: 20, marginBottom: 6 },
  dcDate: { fontSize: 11, fontFamily: FONTS.regular, color: COLORS.textFaint },
  dcResolution: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  dcResolutionText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.success, flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark },
  emptyText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight },
  formCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16, ...SHADOW.sm },
  formTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 16 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark,
  },
  textArea: { height: 96, textAlignVertical: 'top' },
  reasonRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  reasonRowActive: {},
  radio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: COLORS.error },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.error },
  reasonText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark },
  reasonTextActive: { fontFamily: FONTS.medium, color: COLORS.error },
  evidenceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  evidenceThumb: {
    width: 72, height: 72, borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryFaint, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  evidenceAdd: {
    width: 72, height: 72, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  evidenceAddText: { fontSize: 10, fontFamily: FONTS.medium, color: COLORS.primary },
  errorText: { color: COLORS.error, fontSize: 13, fontFamily: FONTS.regular, marginBottom: 10, textAlign: 'center' },
  submitBtn: { backgroundColor: COLORS.error, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  submitBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 15 },
});
