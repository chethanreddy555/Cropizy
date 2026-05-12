// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — ExportDocScreen (Firebase-wired)
//  Apply for export documentation; track status in real time
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, FlatList, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  collection, query, where, orderBy, addDoc,
  onSnapshot, serverTimestamp, limit,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const DOC_TYPES = [
  { id: 'phyto', label: 'Phytosanitary Certificate', emoji: '🌿', desc: 'For plant-based exports (wheat, rice, spices)', govtBody: 'NPPO / Ministry of Agriculture' },
  { id: 'origin', label: 'Certificate of Origin', emoji: '🏭', desc: 'Certifies country of origin of goods', govtBody: 'Export Inspection Agency' },
  { id: 'packing', label: 'Packing List', emoji: '📦', desc: 'Itemized list of goods in shipment', govtBody: 'Self-generated' },
  { id: 'invoice', label: 'Commercial Invoice', emoji: '🧾', desc: 'Invoice for customs declaration', govtBody: 'Self-generated' },
  { id: 'customs', label: 'Shipping Bill (Customs)', emoji: '✈️', desc: 'Shipping bill for export clearance', govtBody: 'ICEGATE / Customs' },
  { id: 'apeda', label: 'APEDA Certificate', emoji: '📋', desc: 'For agricultural product exports', govtBody: 'APEDA' },
];

const STATUS_COLOR = {
  pending:     { bg: '#fef3c7', text: '#d97706', label: 'Pending Review' },
  'under review': { bg: '#dbeafe', text: '#1d4ed8', label: 'Under Review' },
  approved:    { bg: '#dcfce7', text: '#16a34a', label: 'Approved' },
  rejected:    { bg: '#fee2e2', text: '#dc2626', label: 'Rejected' },
};

/* ─── Doc Type Card ── */
function DocTypeCard({ item, onApply }) {
  return (
    <TouchableOpacity style={styles.docTypeCard} onPress={() => onApply(item)} activeOpacity={0.85}>
      <View style={styles.docTypeRow}>
        <Text style={styles.docTypeEmoji}>{item.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.docTypeName}>{item.label}</Text>
          <Text style={styles.docTypeDesc}>{item.desc}</Text>
          <Text style={styles.docTypeBody}>Issued by: {item.govtBody}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textFaint} />
      </View>
    </TouchableOpacity>
  );
}

/* ─── Application Form ── */
function DocApplicationForm({ docType, onCancel, onSubmit, submitting }) {
  const [crop, setCrop]           = useState('');
  const [qty, setQty]             = useState('');
  const [destination, setDestination] = useState('');
  const [buyer, setBuyer]         = useState('');

  const fields = [
    { label: 'Crop / Product Name *', val: crop, set: setCrop, ph: 'e.g. Basmati Rice' },
    { label: 'Quantity *', val: qty, set: setQty, ph: 'e.g. 10 Tons', kb: 'decimal-pad' },
    { label: 'Destination Country *', val: destination, set: setDestination, ph: 'e.g. UAE, Germany' },
    { label: 'Buyer / Importer Name', val: buyer, set: setBuyer, ph: 'e.g. Al Fardan Trading LLC' },
  ];

  return (
    <View style={styles.formCard}>
      <View style={styles.formHeader}>
        <Text style={styles.formEmoji}>{docType.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.formTitle}>{docType.label}</Text>
          <Text style={styles.formGovt}>Issued by: {docType.govtBody}</Text>
        </View>
        <TouchableOpacity onPress={onCancel}>
          <Ionicons name="close" size={22} color={COLORS.textFaint} />
        </TouchableOpacity>
      </View>
      <Text style={styles.formDesc}>{docType.desc}</Text>

      {fields.map(f => (
        <View key={f.label} style={styles.formField}>
          <Text style={styles.formLabel}>{f.label}</Text>
          <TextInput
            style={styles.formInput}
            value={f.val}
            onChangeText={f.set}
            placeholder={f.ph}
            placeholderTextColor={COLORS.textFaint}
            keyboardType={f.kb || 'default'}
          />
        </View>
      ))}

      <View style={styles.formBtns}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.applyBtn, (submitting || !crop || !qty || !destination) && { opacity: 0.5 }]}
          onPress={() => onSubmit({ crop, qty, destination, buyer })}
          disabled={submitting || !crop || !qty || !destination}
        >
          {submitting
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.applyBtnText}>Submit Application</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ExportDocScreen() {
  const navigation        = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab]     = useState('browse');
  const [myDocs, setMyDocs]         = useState([]);
  const [applying, setApplying]     = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isLoading, setIsLoading]   = useState(true);

  // Subscribe to user's doc applications
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'exportDocs'),
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const unsub = onSnapshot(q, snap => {
      setMyDocs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setIsLoading(false);
    }, () => setIsLoading(false));
    return unsub;
  }, [user]);

  const handleSubmit = useCallback(async (formData) => {
    if (!applying || !user) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'exportDocs'), {
        farmerId:    user.uid,
        farmerName:  userProfile?.name || '',
        farmerPhone: userProfile?.phone || '',
        farmerState: userProfile?.state || '',
        docTypeId:   applying.id,
        docTypeName: applying.label,
        docTypeEmoji: applying.emoji,
        govtBody:    applying.govtBody,
        cropName:    formData.crop.trim(),
        quantity:    formData.qty.trim(),
        destination: formData.destination.trim(),
        buyerName:   formData.buyer.trim(),
        status:      'pending',
        createdAt:   serverTimestamp(),
        updatedAt:   serverTimestamp(),
      });

      Alert.alert('Application Submitted! 📋', 'Your export document application has been received. You\'ll be notified when it\'s processed.');
      setApplying(null);
      setTab('my');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  }, [applying, user, userProfile]);

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#1e3a5f', '#1d4ed8']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>✈️ Export Documents</Text>
          <Text style={styles.headerSub}>Apply for phytosanitary & export certs</Text>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {[{ key: 'browse', label: 'Apply' }, { key: 'my', label: `My Docs (${myDocs.length})` }].map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => { setTab(t.key); setApplying(null); }}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'browse' ? (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 48 }}>
          {applying ? (
            <DocApplicationForm
              docType={applying}
              onCancel={() => setApplying(null)}
              onSubmit={handleSubmit}
              submitting={submitting}
            />
          ) : (
            <>
              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>🌐 Export your produce globally</Text>
                <Text style={styles.infoText}>
                  Apply for official export documents directly through Cropizy. We partner with APEDA, EIA, and NPPO to make export paperwork easy for farmers.
                </Text>
              </View>
              {DOC_TYPES.map(dt => (
                <DocTypeCard key={dt.id} item={dt} onApply={setApplying} />
              ))}
            </>
          )}
        </ScrollView>
      ) : (
        isLoading ? (
          <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
        ) : (
          <FlatList
            data={myDocs}
            keyExtractor={item => item.id}
            contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyEmoji}>📋</Text>
                <Text style={styles.emptyTitle}>No applications yet</Text>
                <Text style={styles.emptyText}>Apply for an export document to get started.</Text>
                <TouchableOpacity style={styles.switchBtn} onPress={() => setTab('browse')}>
                  <Text style={styles.switchBtnText}>Apply Now →</Text>
                </TouchableOpacity>
              </View>
            }
            renderItem={({ item }) => {
              const s = STATUS_COLOR[item.status?.toLowerCase()] || STATUS_COLOR.pending;
              const dateStr = item.createdAt?.toDate?.()?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) || '';
              return (
                <View style={styles.docCard}>
                  <View style={styles.docCardHeader}>
                    <Text style={styles.docCardEmoji}>{item.docTypeEmoji || '📄'}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docCardType}>{item.docTypeName}</Text>
                      <Text style={styles.docCardId}>#{(item.id || '').slice(0, 8).toUpperCase()}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
                      <Text style={[styles.statusText, { color: s.text }]}>{s.label}</Text>
                    </View>
                  </View>
                  <View style={styles.docCardDetails}>
                    <Text style={styles.docDetail}>🌾 {item.cropName} · {item.quantity}</Text>
                    <Text style={styles.docDetail}>🌍 {item.destination}</Text>
                    {!!item.buyerName && <Text style={styles.docDetail}>🏢 {item.buyerName}</Text>}
                  </View>
                  {!!dateStr && <Text style={styles.docDate}>Applied: {dateStr}</Text>}
                  {item.status === 'rejected' && item.note && (
                    <View style={styles.rejNote}>
                      <Text style={styles.rejNoteText}>❌ {item.note}</Text>
                    </View>
                  )}
                  {item.status === 'approved' && (
                    <View style={styles.approvedNote}>
                      <Ionicons name="checkmark-circle" size={14} color="#16a34a" />
                      <Text style={styles.approvedNoteText}>Document approved — contact {item.govtBody || 'authority'} to collect</Text>
                    </View>
                  )}
                </View>
              );
            }}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingTop: 52, paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontFamily: FONTS.bold, color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', fontFamily: FONTS.regular },
  tabRow: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  infoCard: { backgroundColor: '#dbeafe', borderRadius: RADIUS.lg, padding: 16, borderLeftWidth: 4, borderLeftColor: '#1d4ed8' },
  infoTitle: { fontSize: 15, fontFamily: FONTS.bold, color: '#1e3a5f', marginBottom: 6 },
  infoText: { fontSize: 13, color: '#1d4ed8', fontFamily: FONTS.regular, lineHeight: 20 },
  docTypeCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  docTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  docTypeEmoji: { fontSize: 28 },
  docTypeName: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark },
  docTypeDesc: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 2 },
  docTypeBody: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.medium, marginTop: 3 },
  formCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20, ...SHADOW.md },
  formHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  formEmoji: { fontSize: 28 },
  formTitle: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark },
  formGovt: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 2 },
  formDesc: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, marginBottom: 16, lineHeight: 18 },
  formField: { marginBottom: 14 },
  formLabel: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  formInput: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  formBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  cancelBtnText: { fontFamily: FONTS.medium, color: COLORS.textMid, fontSize: 14 },
  applyBtn: { flex: 2, paddingVertical: 13, borderRadius: RADIUS.lg, backgroundColor: '#1d4ed8', alignItems: 'center' },
  applyBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  docCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  docCardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
  docCardEmoji: { fontSize: 24 },
  docCardType: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark },
  docCardId: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.medium, marginTop: 2 },
  statusBadge: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontFamily: FONTS.bold },
  docCardDetails: { gap: 5, marginBottom: 8 },
  docDetail: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular },
  docDate: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular },
  rejNote: { backgroundColor: '#fee2e2', borderRadius: RADIUS.md, padding: 10, marginTop: 10, borderLeftWidth: 3, borderLeftColor: '#dc2626' },
  rejNoteText: { fontSize: 12, color: '#dc2626', fontFamily: FONTS.medium },
  approvedNote: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, backgroundColor: '#dcfce7', borderRadius: RADIUS.md, padding: 10 },
  approvedNoteText: { fontSize: 12, color: '#15803d', fontFamily: FONTS.medium, flex: 1 },
  emptyBox: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 24 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.textLight, fontFamily: FONTS.regular, textAlign: 'center', marginBottom: 20 },
  switchBtn: { backgroundColor: '#1d4ed8', borderRadius: RADIUS.lg, paddingHorizontal: 24, paddingVertical: 12 },
  switchBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
});
