// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — CreateRequestScreen (Firebase-wired)
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { createRequest } from '../../firebase/services/requestService';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const CROP_EMOJIS = [
  { label: 'Wheat',   emoji: '🌾' }, { label: 'Rice',    emoji: '🍚' },
  { label: 'Maize',   emoji: '🌽' }, { label: 'Cotton',  emoji: '🌿' },
  { label: 'Tomato',  emoji: '🍅' }, { label: 'Onion',   emoji: '🧅' },
  { label: 'Potato',  emoji: '🥔' }, { label: 'Soybean', emoji: '🫘' },
  { label: 'Mustard', emoji: '🌻' }, { label: 'Pulses',  emoji: '🫘' },
  { label: 'Spices',  emoji: '🌶️' }, { label: 'Other',   emoji: '📦' },
];

const SECTIONS = [
  { key: 'crops', label: '🌾 Crops' },
  { key: 'livestock', label: '🐄 Livestock' },
  { key: 'organic', label: '🌿 Organic' },
  { key: 'vendor', label: '🏪 Vendor' },
];

const UNITS   = ['kg', 'Quintal', 'Ton', 'Crate', 'Bag', 'Piece'];
const URGENCY = ['Within 24 hrs', '2–3 days', 'This week', 'This month', 'Flexible'];

export default function CreateRequestScreen() {
  const navigation          = useNavigation();
  const { user, userProfile } = useAuth();
  const progressAnim        = useRef(new Animated.Value(0.5)).current;

  const [step, setStep]           = useState(1);
  const [section, setSection]     = useState('crops');
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [cropName, setCropName]   = useState('');
  const [qty, setQty]             = useState('');
  const [unit, setUnit]           = useState('Quintal');
  const [maxPrice, setMaxPrice]   = useState('');
  const [urgency, setUrgency]     = useState('This week');
  const [notes, setNotes]         = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState(null);

  const goStep = (n) => {
    setStep(n);
    Animated.timing(progressAnim, {
      toValue: n / 2,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const validate = useCallback(() => {
    const name = cropName.trim() || selectedCrop?.label;
    if (!name) { Alert.alert('Missing info', 'Select or enter a crop/produce name'); return false; }
    if (!qty || isNaN(parseFloat(qty))) { Alert.alert('Missing info', 'Enter quantity needed'); return false; }
    if (!maxPrice || isNaN(parseFloat(maxPrice))) { Alert.alert('Missing info', 'Enter your max budget per unit'); return false; }
    return true;
  }, [cropName, selectedCrop, qty, maxPrice]);

  const submit = useCallback(async () => {
    if (!validate()) return;
    if (!user || !userProfile) { Alert.alert('Not logged in'); return; }

    setSubmitting(true);
    try {
      const name = cropName.trim() || selectedCrop?.label || 'Produce';
      const result = await createRequest(user.uid, userProfile, {
        section,
        category:         name,
        title:            `Need ${qty} ${unit} of ${name}`,
        quantityNeeded:   parseFloat(qty),
        unit,
        maxBudgetPerUnit: parseFloat(maxPrice),
        deliveryState:    userProfile.state || '',
        deliveryDistrict: userProfile.district || '',
        neededBy:         urgency,
        notes:            notes.trim(),
      });

      if (result.success) {
        setRequestId(result.requestId);
        setStep(3);
      } else {
        Alert.alert('Failed', result.error || 'Could not post request. Try again.');
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  }, [validate, user, userProfile, section, cropName, selectedCrop, qty, unit, maxPrice, urgency, notes]);

  // ── Progress bar width ────────────────────────────────────────────────────
  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  // ── Success Screen ────────────────────────────────────────────────────────
  if (step === 3) {
    const cropLabel = cropName.trim() || selectedCrop?.label || 'Produce';
    return (
      <View style={styles.successRoot}>
        <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.successGrad}>
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={styles.successTitle}>Request Posted!</Text>
          <Text style={styles.successSub}>
            Your request for {qty} {unit} of {cropLabel} has been sent to nearby farmers. You'll get matched within minutes.
          </Text>
          <View style={styles.successCard}>
            <Text style={styles.successCardTitle}>What happens next?</Text>
            <Text style={styles.successStep}>📱 Farmers nearby will see your request</Text>
            <Text style={styles.successStep}>🤝 Matches will appear in your Matches tab</Text>
            <Text style={styles.successStep}>💬 Chat directly to finalise the deal</Text>
          </View>
          <TouchableOpacity style={styles.viewBtn} onPress={() => navigation.navigate('MyRequests')}>
            <Text style={styles.viewBtnText}>View My Requests →</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 12 }}>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontFamily: FONTS.medium }}>Back to Home</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step > 1 ? goStep(step - 1) : navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post Buy Request</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
      </View>
      <Text style={styles.stepText}>Step {step} of 2</Text>

      {/* ── STEP 1: Crop & Quantity ── */}
      {step === 1 && (
        <>
          {/* Section */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Section</Text>
            <View style={styles.sectionRow}>
              {SECTIONS.map(s => (
                <TouchableOpacity
                  key={s.key}
                  style={[styles.sectionChip, section === s.key && styles.sectionChipActive]}
                  onPress={() => setSection(s.key)}
                >
                  <Text style={[styles.sectionChipText, section === s.key && styles.sectionChipTextActive]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Crop Grid */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>What do you need?</Text>
            <View style={styles.cropGrid}>
              {CROP_EMOJIS.map(c => (
                <TouchableOpacity
                  key={c.label}
                  style={[styles.cropTile, selectedCrop?.label === c.label && styles.cropTileActive]}
                  onPress={() => { setSelectedCrop(c); setCropName(''); }}
                >
                  <Text style={styles.cropTileEmoji}>{c.emoji}</Text>
                  <Text style={[styles.cropTileText, selectedCrop?.label === c.label && styles.cropTileTextActive]}>
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Or type custom crop name</Text>
              <TextInput
                style={styles.input}
                value={cropName}
                onChangeText={(t) => { setCropName(t); if (t) setSelectedCrop(null); }}
                placeholder="e.g. Jowar, Arhar, Sugarcane..."
                placeholderTextColor={COLORS.textFaint}
              />
            </View>
          </View>

          {/* Qty + Unit */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Quantity Needed</Text>
            <View style={styles.row}>
              <View style={[styles.field, { flex: 1.5, marginRight: 8 }]}>
                <Text style={styles.fieldLabel}>Quantity *</Text>
                <TextInput
                  style={styles.input}
                  value={qty}
                  onChangeText={setQty}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={COLORS.textFaint}
                />
              </View>
              <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.fieldLabel}>Unit</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 2 }}>
                  {UNITS.map(u => (
                    <TouchableOpacity
                      key={u}
                      style={[styles.unitChip, unit === u && styles.unitChipActive]}
                      onPress={() => setUnit(u)}
                    >
                      <Text style={[styles.unitChipText, unit === u && styles.unitChipTextActive]}>{u}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.nextBtn, (!selectedCrop && !cropName) && styles.nextBtnDisabled]}
            onPress={() => { if (selectedCrop || cropName.trim()) goStep(2); else Alert.alert('Select a crop first'); }}
          >
            <Text style={styles.nextBtnText}>Next: Pricing & Urgency →</Text>
          </TouchableOpacity>
        </>
      )}

      {/* ── STEP 2: Price, Urgency, Notes ── */}
      {step === 2 && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Budget & Timing</Text>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Max Budget per {unit} (₹) *</Text>
              <View style={styles.priceRow}>
                <Text style={styles.rupee}>₹</Text>
                <TextInput
                  style={styles.priceInput}
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={COLORS.textFaint}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>When do you need it?</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {URGENCY.map(u => (
                  <TouchableOpacity
                    key={u}
                    style={[styles.urgencyChip, urgency === u && styles.urgencyChipActive]}
                    onPress={() => setUrgency(u)}
                  >
                    <Text style={[styles.urgencyText, urgency === u && styles.urgencyTextActive]}>{u}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Additional Notes</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                value={notes}
                onChangeText={setNotes}
                multiline
                placeholder="Quality requirements, grading, packaging preferences..."
                placeholderTextColor={COLORS.textFaint}
              />
            </View>
          </View>

          {/* Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Request Summary</Text>
            <Text style={styles.summaryLine}>📦 {qty} {unit} of {cropName || selectedCrop?.label}</Text>
            <Text style={styles.summaryLine}>💰 Max ₹{maxPrice}/{unit}</Text>
            <Text style={styles.summaryLine}>⏰ {urgency}</Text>
            <Text style={styles.summaryLine}>📍 {userProfile?.district || userProfile?.state || 'Your location'}</Text>
          </View>

          <TouchableOpacity
            style={[styles.nextBtn, submitting && styles.nextBtnDisabled]}
            onPress={submit}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.nextBtnText}>🚀 Post My Request</Text>}
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  successRoot: { flex: 1 },
  successGrad: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  successEmoji: { fontSize: 60, marginBottom: 16 },
  successTitle: { fontSize: 26, fontFamily: FONTS.bold, color: '#fff', marginBottom: 8 },
  successSub: { fontSize: 14, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginBottom: 24, fontFamily: FONTS.regular },
  successCard: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.lg, padding: 20, width: '100%', marginBottom: 24 },
  successCardTitle: { fontSize: 15, fontFamily: FONTS.bold, color: '#fff', marginBottom: 12 },
  successStep: { fontSize: 14, color: 'rgba(255,255,255,0.9)', fontFamily: FONTS.regular, marginBottom: 8 },
  viewBtn: { backgroundColor: '#fff', borderRadius: RADIUS.lg, paddingHorizontal: 28, paddingVertical: 14 },
  viewBtnText: { color: COLORS.primary, fontFamily: FONTS.bold, fontSize: 15 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  progressTrack: { height: 4, backgroundColor: COLORS.border, marginTop: 2 },
  progressFill: { height: 4, backgroundColor: COLORS.primary },
  stepText: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.medium, textAlign: 'center', paddingVertical: 10 },
  card: { backgroundColor: COLORS.white, marginHorizontal: 16, marginBottom: 12, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  cardTitle: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 14 },
  sectionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border },
  sectionChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sectionChipText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  sectionChipTextActive: { color: '#fff' },
  cropGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  cropTile: { width: 72, alignItems: 'center', padding: 10, borderRadius: RADIUS.md, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border },
  cropTileActive: { backgroundColor: COLORS.primaryFaint, borderColor: COLORS.primary },
  cropTileEmoji: { fontSize: 24, marginBottom: 4 },
  cropTileText: { fontSize: 11, fontFamily: FONTS.medium, color: COLORS.textMid, textAlign: 'center' },
  cropTileTextActive: { color: COLORS.primary },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  input: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  unitChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, marginRight: 8 },
  unitChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  unitChipText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  unitChipTextActive: { color: '#fff' },
  priceRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingLeft: 12, overflow: 'hidden' },
  rupee: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.primary, marginRight: 4 },
  priceInput: { flex: 1, paddingVertical: 12, paddingRight: 14, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  urgencyChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.full, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, marginRight: 8 },
  urgencyChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  urgencyText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  urgencyTextActive: { color: '#fff' },
  summaryCard: { backgroundColor: COLORS.primaryFaint, marginHorizontal: 16, borderRadius: RADIUS.lg, padding: 16, borderWidth: 1.5, borderColor: COLORS.primary, marginBottom: 16 },
  summaryTitle: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.primary, marginBottom: 10 },
  summaryLine: { fontSize: 14, color: COLORS.textDark, fontFamily: FONTS.regular, marginBottom: 5 },
  nextBtn: { backgroundColor: COLORS.primary, marginHorizontal: 16, borderRadius: RADIUS.lg, paddingVertical: 16, alignItems: 'center' },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 16 },
});
