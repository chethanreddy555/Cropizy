// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — TransportBookingScreen (Firebase-wired)
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMyBookings } from '../../hooks/useTransport';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const VEHICLE_TYPES = [
  { key: 'pickup',       label: 'Pickup',       emoji: '🛻', cap: 'Upto 1 Ton',  ratePerKm: 12 },
  { key: 'mini',         label: 'Mini Truck',   emoji: '🚛', cap: '1–3 Ton',     ratePerKm: 18 },
  { key: 'truck',        label: 'Full Truck',   emoji: '🚚', cap: '5–10 Ton',    ratePerKm: 28 },
  { key: 'tempo',        label: 'Tempo',        emoji: '🚐', cap: 'Upto 2 Ton',  ratePerKm: 15 },
  { key: 'refrigerated', label: 'Refrigerated', emoji: '❄️', cap: '2–5 Ton',     ratePerKm: 35 },
];

export default function TransportBookingScreen() {
  const navigation            = useNavigation();
  const route                 = useRoute();
  const { userProfile }       = useAuth();
  const { bookTransport }     = useMyBookings();

  const prefill = route.params || {};

  const [step, setStep]                 = useState(1);
  const [vehicle, setVehicle]           = useState(null);
  const [from, setFrom]                 = useState(prefill.from || userProfile?.district || '');
  const [to, setTo]                     = useState(prefill.to || '');
  const [weight, setWeight]             = useState(prefill.weight || '');
  const [distanceKm, setDistanceKm]     = useState('');
  const [cropType, setCropType]         = useState(prefill.crop || '');
  const [notes, setNotes]               = useState('');
  const [submitting, setSubmitting]     = useState(false);
  const [bookingId, setBookingId]       = useState(null);

  const selectedVehicle = VEHICLE_TYPES.find(v => v.key === vehicle);
  const estimatedCost   = selectedVehicle && distanceKm
    ? Math.round(selectedVehicle.ratePerKm * parseFloat(distanceKm))
    : null;

  const handleBook = async () => {
    if (!from.trim()) { Alert.alert('Missing info', 'Enter pickup location'); return; }
    if (!to.trim())   { Alert.alert('Missing info', 'Enter drop location');   return; }
    if (!weight)      { Alert.alert('Missing info', 'Enter weight');          return; }
    if (!vehicle)     { Alert.alert('Missing info', 'Select vehicle type');   return; }

    setSubmitting(true);
    const result = await bookTransport({
      vehicleType:   vehicle,
      fromLocation:  from.trim(),
      toLocation:    to.trim(),
      weightTons:    parseFloat(weight) || 0,
      distanceKm:    parseFloat(distanceKm) || 0,
      cropType:      cropType.trim(),
      notes:         notes.trim(),
      estimatedCost: estimatedCost || 0,
      farmerName:    userProfile?.name || '',
      farmerPhone:   userProfile?.phone || '',
      farmerState:   userProfile?.state || '',
    });
    setSubmitting(false);

    if (result?.success) {
      setBookingId(result.bookingId);
      setStep(3);
    } else {
      Alert.alert('Booking Failed', result?.error || 'Please try again.');
    }
  };

  // ── Success screen ────────────────────────────────────────────────────────
  if (step === 3) {
    return (
      <View style={styles.successRoot}>
        <LinearGradient colors={['#1E3A5F', '#2563EB']} style={styles.successGrad}>
          <Text style={styles.successEmoji}>🚚</Text>
          <Text style={styles.successTitle}>Transport Booked!</Text>
          <Text style={styles.successSub}>
            Your booking is live. Nearby transporters will accept and contact you shortly.
          </Text>
          <View style={styles.bookedCard}>
            <Text style={styles.bookedCardTitle}>Booking Summary</Text>
            <Text style={styles.bookedLine}>🚛 {selectedVehicle?.label}</Text>
            <Text style={styles.bookedLine}>📍 {from} → {to}</Text>
            <Text style={styles.bookedLine}>⚖️ {weight} Quintal · {cropType}</Text>
            {estimatedCost && <Text style={styles.bookedLine}>💰 Est. ₹{estimatedCost}</Text>}
            <Text style={styles.bookedLine}>🔖 #{bookingId?.slice(0, 8).toUpperCase()}</Text>
          </View>
          <TouchableOpacity style={styles.trackBtn} onPress={() => navigation.navigate('MyBookings')}>
            <Text style={styles.trackBtnText}>📍 View My Bookings →</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 12 }}>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontFamily: FONTS.medium }}>Back to Home</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
  }

  // ── Step 2: Vehicle selection ─────────────────────────────────────────────
  if (step === 2) {
    return (
      <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep(1)} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Select Vehicle</Text>
          <View style={{ width: 30 }} />
        </View>

        <View style={styles.stepInfo}>
          <Text style={styles.stepInfoText}>Step 2 of 2 — Choose your vehicle type</Text>
        </View>

        {/* Route Summary */}
        <View style={styles.routeCard}>
          <Text style={styles.routeLabel}>From</Text>
          <Text style={styles.routeVal}>{from}</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.primary} style={{ marginHorizontal: 8 }} />
          <Text style={styles.routeLabel}>To</Text>
          <Text style={styles.routeVal}>{to}</Text>
        </View>

        {VEHICLE_TYPES.map(v => (
          <TouchableOpacity
            key={v.key}
            style={[styles.vehicleCard, vehicle === v.key && styles.vehicleCardActive]}
            onPress={() => setVehicle(v.key)}
            activeOpacity={0.85}
          >
            <Text style={styles.vehicleEmoji}>{v.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.vehicleLabel, vehicle === v.key && { color: COLORS.primary }]}>{v.label}</Text>
              <Text style={styles.vehicleCap}>{v.cap}</Text>
            </View>
            <Text style={[styles.vehicleRate, vehicle === v.key && { color: COLORS.primary }]}>
              ₹{v.ratePerKm}/km
            </Text>
            {vehicle === v.key && (
              <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} style={{ marginLeft: 8 }} />
            )}
          </TouchableOpacity>
        ))}

        {estimatedCost && (
          <View style={styles.costEstimate}>
            <Text style={styles.costLabel}>Estimated Cost</Text>
            <Text style={styles.costVal}>₹{estimatedCost}</Text>
            <Text style={styles.costNote}>for {distanceKm} km · {selectedVehicle?.label}</Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.ctaBtn, (!vehicle || submitting) && styles.ctaBtnDisabled]}
          onPress={handleBook}
          disabled={!vehicle || submitting}
        >
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.ctaBtnText}>🚚 Confirm Booking</Text>}
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // ── Step 1: Route details ─────────────────────────────────────────────────
  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Transport</Text>
        <View style={{ width: 30 }} />
      </View>

      <View style={styles.stepInfo}>
        <Text style={styles.stepInfoText}>Step 1 of 2 — Enter shipment details</Text>
      </View>

      <View style={styles.card}>
        {[
          { label: 'Pickup Location *', val: from, set: setFrom, ph: 'Village / District / City', icon: '📍' },
          { label: 'Drop Location *', val: to, set: setTo, ph: 'Mandi / City / Address', icon: '🏁' },
          { label: 'Crop / Produce', val: cropType, set: setCropType, ph: 'e.g. Wheat, Rice, Onion', icon: '🌾' },
        ].map(f => (
          <View style={styles.field} key={f.label}>
            <Text style={styles.fieldLabel}>{f.label}</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>{f.icon}</Text>
              <TextInput
                style={styles.inputField}
                value={f.val}
                onChangeText={f.set}
                placeholder={f.ph}
                placeholderTextColor={COLORS.textFaint}
              />
            </View>
          </View>
        ))}

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.fieldLabel}>Weight (Quintals) *</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={COLORS.textFaint}
            />
          </View>
          <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.fieldLabel}>Est. Distance (km)</Text>
            <TextInput
              style={styles.input}
              value={distanceKm}
              onChangeText={setDistanceKm}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={COLORS.textFaint}
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Special Notes</Text>
          <TextInput
            style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Fragile goods, temperature requirements, etc."
            placeholderTextColor={COLORS.textFaint}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.ctaBtn, (!from || !to || !weight) && styles.ctaBtnDisabled]}
        onPress={() => setStep(2)}
        disabled={!from || !to || !weight}
      >
        <Text style={styles.ctaBtnText}>Next: Choose Vehicle →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  successRoot: { flex: 1 },
  successGrad: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  successEmoji: { fontSize: 60, marginBottom: 16 },
  successTitle: { fontSize: 26, fontFamily: FONTS.bold, color: '#fff', marginBottom: 8 },
  successSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginBottom: 24, fontFamily: FONTS.regular },
  bookedCard: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.lg, padding: 20, width: '100%', marginBottom: 24 },
  bookedCardTitle: { fontSize: 15, fontFamily: FONTS.bold, color: '#fff', marginBottom: 12 },
  bookedLine: { fontSize: 14, color: 'rgba(255,255,255,0.9)', fontFamily: FONTS.regular, marginBottom: 6 },
  trackBtn: { backgroundColor: '#fff', borderRadius: RADIUS.lg, paddingHorizontal: 28, paddingVertical: 14 },
  trackBtnText: { color: '#1E3A5F', fontFamily: FONTS.bold, fontSize: 15 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  stepInfo: { backgroundColor: COLORS.primaryFaint, paddingHorizontal: 16, paddingVertical: 10 },
  stepInfoText: { fontSize: 13, color: COLORS.primary, fontFamily: FONTS.medium },
  card: { backgroundColor: COLORS.white, margin: 16, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingLeft: 12 },
  inputIcon: { fontSize: 16, marginRight: 8 },
  inputField: { flex: 1, paddingVertical: 12, paddingRight: 14, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  input: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  row: { flexDirection: 'row' },
  routeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  routeLabel: { fontSize: 11, fontFamily: FONTS.medium, color: COLORS.textFaint },
  routeVal: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.textDark },
  vehicleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: 16, marginBottom: 10, borderRadius: RADIUS.lg, padding: 16, borderWidth: 1.5, borderColor: COLORS.border, ...SHADOW.sm },
  vehicleCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaint },
  vehicleEmoji: { fontSize: 30, marginRight: 14 },
  vehicleLabel: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark },
  vehicleCap: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 2 },
  vehicleRate: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.textMid },
  costEstimate: { backgroundColor: COLORS.white, marginHorizontal: 16, borderRadius: RADIUS.lg, padding: 16, alignItems: 'center', marginBottom: 16, ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.primary },
  costLabel: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.medium, marginBottom: 4 },
  costVal: { fontSize: 28, fontFamily: FONTS.bold, color: COLORS.primary },
  costNote: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 2 },
  ctaBtn: { backgroundColor: COLORS.primary, marginHorizontal: 16, borderRadius: RADIUS.lg, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  ctaBtnDisabled: { opacity: 0.5 },
  ctaBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 16 },
});
