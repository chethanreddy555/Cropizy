import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const VENDOR_TYPES = [
  { key: 'wholesaler', label: 'Wholesaler', emoji: '🏭', desc: 'Buy in bulk from farmers' },
  { key: 'hotel', label: 'Hotel / Restaurant', emoji: '🏨', desc: 'Daily fresh supply needed' },
  { key: 'mill', label: 'Flour / Oil Mill', emoji: '⚙️', desc: 'Raw grain & oilseed buyer' },
  { key: 'exporter', label: 'Exporter', emoji: '🌍', desc: 'Export-quality produce' },
  { key: 'dairy', label: 'Dairy Plant', emoji: '🥛', desc: 'Milk & livestock buyer' },
  { key: 'retailer', label: 'Organic Retailer', emoji: '🛒', desc: 'Premium organic products' },
];

const STEPS = ['Business Type', 'Documents', 'Details', 'Review'];

export default function VendorRegistrationScreen() {
  const navigation        = useNavigation();
  const { user, userProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [vendorType, setVendorType] = useState(null);
  const [docs, setDocs] = useState({ gst: false, fssai: false, trade: false });
  const [form, setForm] = useState({ businessName: '', contact: userProfile?.phone || '', city: userProfile?.district || '', email: '', gstNo: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canNext0 = !!vendorType;
  const canNext1 = docs.gst || docs.trade;
  const canNext2 = form.businessName && form.contact && form.city;

  const handleFinalSubmit = useCallback(async () => {
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'vendorApplications'), {
        userId:       user.uid,
        userName:     userProfile?.name || '',
        vendorType,
        businessName: form.businessName.trim(),
        contact:      form.contact.trim(),
        city:         form.city.trim(),
        state:        userProfile?.state || '',
        email:        form.email.trim(),
        gstNo:        form.gstNo.trim(),
        docsProvided: docs,
        status:       'pending',
        createdAt:    serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      Alert.alert('Submission failed', err.message);
    } finally {
      setSubmitting(false);
    }
  }, [user, userProfile, vendorType, form, docs]);

  if (submitted) {
    return (
      <View style={styles.successRoot}>
        <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.successGrad}>
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={styles.successTitle}>Application Submitted!</Text>
          <Text style={styles.successSub}>Our team will verify your documents within 24–48 hours. You'll receive an SMS once approved.</Text>
          <View style={styles.successCard}>
            <Text style={styles.successCardTitle}>What happens next?</Text>
            <Text style={styles.successStep}>📋 Document review by Cropizy team</Text>
            <Text style={styles.successStep}>✅ Approval in 24–48 hours</Text>
            <Text style={styles.successStep}>🏅 Vendor badge on your profile</Text>
            <Text style={styles.successStep}>📦 Start placing bulk orders</Text>
          </View>
          <TouchableOpacity style={styles.successBtn} onPress={() => navigation?.navigate('MainApp')}>
            <Text style={styles.successBtnText}>Go to Dashboard →</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#1E1B4B', '#4338CA']} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => step > 0 ? setStep(step - 1) : navigation?.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>🏢 Vendor Registration</Text>
          <Text style={styles.headerSub}>Step {step + 1} of {STEPS.length}</Text>
        </View>
      </LinearGradient>

      {/* Step indicator */}
      <View style={styles.stepRow}>
        {STEPS.map((s, i) => (
          <View key={i} style={styles.stepItem}>
            <View style={[styles.stepCircle, i <= step && styles.stepCircleActive]}>
              <Text style={[styles.stepNum, i <= step && styles.stepNumActive]}>{i < step ? '✓' : i + 1}</Text>
            </View>
            {i < STEPS.length - 1 && <View style={[styles.stepLine, i < step && styles.stepLineActive]} />}
          </View>
        ))}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.padded}>

          {/* STEP 0 — Business Type */}
          {step === 0 && (
            <>
              <Text style={styles.stepTitle}>What kind of business?</Text>
              <Text style={styles.stepHint}>Select the type that best describes you</Text>
              <View style={styles.typeGrid}>
                {VENDOR_TYPES.map((v) => (
                  <TouchableOpacity key={v.key} style={[styles.typeTile, vendorType === v.key && styles.typeTileActive]}
                    onPress={() => setVendorType(v.key)}>
                    <Text style={styles.typeEmoji}>{v.emoji}</Text>
                    <Text style={[styles.typeLabel, vendorType === v.key && styles.typeLabelActive]}>{v.label}</Text>
                    <Text style={styles.typeDesc}>{v.desc}</Text>
                    {vendorType === v.key && <View style={styles.typeCheck}><Text style={styles.typeCheckText}>✓</Text></View>}
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* STEP 1 — Documents */}
          {step === 1 && (
            <>
              <Text style={styles.stepTitle}>Upload Documents</Text>
              <Text style={styles.stepHint}>At least GST or Trade License is required for verification</Text>

              {[
                { key: 'gst', label: 'GST Certificate', emoji: '📋', required: false },
                { key: 'fssai', label: 'FSSAI License', emoji: '🛡️', required: false },
                { key: 'trade', label: 'Trade License', emoji: '📜', required: false },
              ].map((doc) => (
                <TouchableOpacity key={doc.key} style={[styles.docCard, docs[doc.key] && styles.docCardDone]}
                  onPress={() => setDocs(d => ({ ...d, [doc.key]: !d[doc.key] }))}>
                  <View style={[styles.docIcon, { backgroundColor: docs[doc.key] ? COLORS.primaryLight : COLORS.bg }]}>
                    <Text style={styles.docEmoji}>{docs[doc.key] ? '✅' : doc.emoji}</Text>
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docLabel}>{doc.label}</Text>
                    <Text style={styles.docStatus}>{docs[doc.key] ? 'Uploaded ✓' : 'Tap to upload'}</Text>
                  </View>
                  <View style={[styles.docBtn, docs[doc.key] && styles.docBtnDone]}>
                    <Text style={[styles.docBtnText, docs[doc.key] && styles.docBtnTextDone]}>
                      {docs[doc.key] ? '✓' : '+ Upload'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}

              <View style={styles.infoBanner}>
                <Text style={styles.infoText}>🔒 Your documents are stored securely and only used for Cropizy verification. They are never shared.</Text>
              </View>
            </>
          )}

          {/* STEP 2 — Business Details */}
          {step === 2 && (
            <>
              <Text style={styles.stepTitle}>Business Details</Text>
              <Text style={styles.stepHint}>Help buyers know about your business</Text>

              {[
                { key: 'businessName', label: 'Business Name', placeholder: 'e.g. Sharma Agro Traders', icon: '🏢' },
                { key: 'gstNo', label: 'GST Number', placeholder: 'e.g. 29ABCDE1234F1Z5', icon: '📋' },
                { key: 'contact', label: 'Contact Number', placeholder: '+91 XXXXX XXXXX', icon: '📞' },
                { key: 'email', label: 'Business Email', placeholder: 'business@email.com', icon: '📧' },
                { key: 'city', label: 'City / District', placeholder: 'e.g. Ludhiana, Punjab', icon: '📍' },
              ].map((f) => (
                <View key={f.key} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{f.label}</Text>
                  <View style={styles.inputWrap}>
                    <Text style={styles.inputIcon}>{f.icon}</Text>
                    <TextInput
                      style={styles.input}
                      placeholder={f.placeholder}
                      placeholderTextColor={COLORS.textFaint}
                      value={form[f.key]}
                      onChangeText={(t) => setForm(prev => ({ ...prev, [f.key]: t }))}
                    />
                  </View>
                </View>
              ))}
            </>
          )}

          {/* STEP 3 — Review & Submit */}
          {step === 3 && (
            <>
              <Text style={styles.stepTitle}>Review & Submit</Text>
              <Text style={styles.stepHint}>Check all details before submitting</Text>

              <View style={styles.reviewCard}>
                <Text style={styles.reviewSection}>Business Type</Text>
                <Text style={styles.reviewVal}>{VENDOR_TYPES.find(v => v.key === vendorType)?.emoji} {VENDOR_TYPES.find(v => v.key === vendorType)?.label}</Text>
                <View style={styles.reviewDivider} />
                <Text style={styles.reviewSection}>Documents</Text>
                {Object.entries(docs).filter(([, v]) => v).map(([k]) => (
                  <Text key={k} style={styles.reviewVal}>✅ {k.toUpperCase()}</Text>
                ))}
                <View style={styles.reviewDivider} />
                <Text style={styles.reviewSection}>Business Info</Text>
                <Text style={styles.reviewVal}>🏢 {form.businessName}</Text>
                <Text style={styles.reviewVal}>📍 {form.city}</Text>
                <Text style={styles.reviewVal}>📞 {form.contact}</Text>
              </View>

              <View style={styles.agreeBox}>
                <Text style={styles.agreeText}>
                  By submitting, I confirm that all documents are genuine and I agree to Cropizy's
                  Vendor Terms & Conditions and Privacy Policy.
                </Text>
              </View>
            </>
          )}

          {/* Navigation */}
          <View style={styles.navRow}>
            {step > 0 && (
              <TouchableOpacity style={styles.backBtn2} onPress={() => setStep(step - 1)}>
                <Text style={styles.backBtn2Text}>← Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.nextBtn, { opacity: [canNext0, canNext1, canNext2, true][step] && !submitting ? 1 : 0.5 }]}
              onPress={() => {
                if (step < 3) setStep(step + 1);
                else handleFinalSubmit();
              }}
              disabled={submitting}
            >
              <LinearGradient colors={['#4338CA', '#1E1B4B']} style={styles.nextBtnGrad}>
                {submitting
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.nextBtnText}>{step === 3 ? '🚀 Submit Application' : 'Next →'}</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </View>

        </View>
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
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sm },
  stepRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: COLORS.border },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.bg, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  stepCircleActive: { backgroundColor: '#4338CA', borderColor: '#4338CA' },
  stepNum: { fontSize: FONTS.xs, fontWeight: '800', color: COLORS.textFaint },
  stepNumActive: { color: '#fff' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginHorizontal: 4 },
  stepLineActive: { backgroundColor: '#4338CA' },
  scroll: { flex: 1 },
  padded: { padding: 20 },
  stepTitle: { fontSize: FONTS.xxl, fontWeight: '900', color: COLORS.textDark, marginBottom: 6 },
  stepHint: { fontSize: FONTS.sm, color: COLORS.textLight, marginBottom: 20 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeTile: { width: '47%', backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 14, borderWidth: 2, borderColor: COLORS.border, ...SHADOW.sm, position: 'relative' },
  typeTileActive: { borderColor: '#4338CA', backgroundColor: '#EEF2FF' },
  typeEmoji: { fontSize: 30, marginBottom: 8 },
  typeLabel: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark, marginBottom: 4 },
  typeLabelActive: { color: '#4338CA' },
  typeDesc: { fontSize: FONTS.xs, color: COLORS.textLight },
  typeCheck: { position: 'absolute', top: 10, right: 10, width: 22, height: 22, borderRadius: 11, backgroundColor: '#4338CA', alignItems: 'center', justifyContent: 'center' },
  typeCheckText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  docCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 14, marginBottom: 12, gap: 12, borderWidth: 1.5, borderColor: COLORS.border, ...SHADOW.sm },
  docCardDone: { borderColor: COLORS.primary },
  docIcon: { width: 48, height: 48, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  docEmoji: { fontSize: 24 },
  docInfo: { flex: 1 },
  docLabel: { fontSize: FONTS.md, fontWeight: '700', color: COLORS.textDark },
  docStatus: { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 2 },
  docBtn: { backgroundColor: COLORS.bg, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1.5, borderColor: COLORS.border },
  docBtnDone: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  docBtnText: { fontSize: FONTS.xs, fontWeight: '800', color: COLORS.textMid },
  docBtnTextDone: { color: COLORS.primary },
  infoBanner: { backgroundColor: '#EFF6FF', borderRadius: RADIUS.lg, padding: 12, borderWidth: 1, borderColor: '#BFDBFE' },
  infoText: { fontSize: FONTS.sm, color: '#1E40AF' },
  formGroup: { marginBottom: 16 },
  formLabel: { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textDark, marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1.5, borderColor: COLORS.border, gap: 8 },
  inputIcon: { fontSize: 16 },
  input: { flex: 1, fontSize: FONTS.md, color: COLORS.textDark },
  reviewCard: { backgroundColor: '#fff', borderRadius: RADIUS.xl, padding: 20, marginBottom: 16, ...SHADOW.sm },
  reviewSection: { fontSize: FONTS.xs, fontWeight: '800', color: COLORS.textLight, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  reviewVal: { fontSize: FONTS.md, color: COLORS.textDark, marginBottom: 4 },
  reviewDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  agreeBox: { backgroundColor: '#FFFBEB', borderRadius: RADIUS.lg, padding: 12, borderWidth: 1, borderColor: '#FDE68A', marginBottom: 16 },
  agreeText: { fontSize: FONTS.sm, color: COLORS.textMid, lineHeight: 20 },
  navRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  backBtn2: { paddingHorizontal: 20, paddingVertical: 15, borderRadius: RADIUS.lg, backgroundColor: '#fff', borderWidth: 1.5, borderColor: COLORS.border },
  backBtn2Text: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textMid },
  nextBtn: { flex: 1, borderRadius: RADIUS.lg, overflow: 'hidden' },
  nextBtnGrad: { paddingVertical: 15, alignItems: 'center' },
  nextBtnText: { color: '#fff', fontWeight: '900', fontSize: FONTS.lg },
  successRoot: { flex: 1 },
  successGrad: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  successEmoji: { fontSize: 80, marginBottom: 16 },
  successTitle: { fontSize: FONTS.xxxl, fontWeight: '900', color: '#fff', marginBottom: 12 },
  successSub: { fontSize: FONTS.md, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  successCard: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.xl, padding: 20, width: '100%', marginBottom: 24 },
  successCardTitle: { fontSize: FONTS.md, fontWeight: '800', color: '#fff', marginBottom: 12 },
  successStep: { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.9)', marginBottom: 8 },
  successBtn: { backgroundColor: '#fff', borderRadius: RADIUS.lg, paddingHorizontal: 32, paddingVertical: 14 },
  successBtnText: { color: '#4338CA', fontWeight: '900', fontSize: FONTS.lg },
});
