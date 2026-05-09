import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, Switch,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const LISTING_TYPES = [
  { id:'crop',      emoji:'🌾', label:'Crop' },
  { id:'livestock', emoji:'🐄', label:'Livestock' },
];
const CROP_TYPES   = ['Maize','Rice','Wheat','Vegetables','Pulses','Grains','Other'];
const GRADES       = ['A+','A','B','C'];
const ANIMALS      = ['Cow','Buffalo','Goat','Sheep','Poultry','Other'];

export default function CreateListingScreen() {
  const [type, setType]         = useState('crop');
  const [cropType, setCropType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice]       = useState('');
  const [grade, setGrade]       = useState('');
  const [availNow, setAvailNow] = useState(true);
  const [animal, setAnimal]     = useState('');
  const [breed, setBreed]       = useState('');
  const [age, setAge]           = useState('');
  const [weight, setWeight]     = useState('');
  const [milk, setMilk]         = useState('');
  const [lstPrice, setLstPrice] = useState('');
  const [desc, setDesc]         = useState('');

  const handleSubmit = () => {
    Alert.alert('✅ Submitted!', 'Your listing is under review. Admin will approve it shortly and buyers will be notified.', [{ text: 'Done' }]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Create Listing</Text>
        <Text style={styles.headerSub}>Let buyers find your produce</Text>
      </View>

      <View style={styles.body}>
        {/* Type selector */}
        <Text style={styles.label}>What are you listing?</Text>
        <View style={styles.typeRow}>
          {LISTING_TYPES.map((t) => {
            const active = type === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                style={[styles.typeCard, active && styles.typeCardActive]}
                onPress={() => setType(t.id)}
                activeOpacity={0.82}
              >
                <Text style={styles.typeEmoji}>{t.emoji}</Text>
                <Text style={[styles.typeLabel, active && styles.typeLabelActive]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── CROP FORM ── */}
        {type === 'crop' && (
          <>
            <Text style={styles.label}>Crop Type</Text>
            <View style={styles.chipWrap}>
              {CROP_TYPES.map((c) => (
                <TouchableOpacity key={c} style={[styles.chip, cropType === c && styles.chipActive]} onPress={() => setCropType(c)}>
                  <Text style={[styles.chipText, cropType === c && styles.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.row}>
              <View style={styles.halfWrap}>
                <Text style={styles.label}>Quantity (kg)</Text>
                <TextInput style={styles.input} placeholder="e.g. 2000" placeholderTextColor={COLORS.textFaint} keyboardType="numeric" value={quantity} onChangeText={setQuantity} />
              </View>
              <View style={styles.halfWrap}>
                <Text style={styles.label}>Price / kg (₹)</Text>
                <TextInput style={styles.input} placeholder="e.g. 20" placeholderTextColor={COLORS.textFaint} keyboardType="numeric" value={price} onChangeText={setPrice} />
              </View>
            </View>

            <Text style={styles.label}>Quality Grade</Text>
            <View style={styles.gradeRow}>
              {GRADES.map((g) => (
                <TouchableOpacity key={g} style={[styles.gradeBtn, grade === g && styles.gradeBtnActive]} onPress={() => setGrade(g)}>
                  <Text style={[styles.gradeBtnText, grade === g && styles.gradeBtnTextActive]}>Grade {g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.switchRow}>
              <View>
                <Text style={styles.label}>Available Immediately</Text>
                <Text style={styles.switchSub}>Toggle off to set a future date</Text>
              </View>
              <Switch value={availNow} onValueChange={setAvailNow} trackColor={{ true: COLORS.primary, false: COLORS.border }} thumbColor="#fff" />
            </View>
          </>
        )}

        {/* ── LIVESTOCK FORM ── */}
        {type === 'livestock' && (
          <>
            <Text style={styles.label}>Animal Type</Text>
            <View style={styles.chipWrap}>
              {ANIMALS.map((a) => (
                <TouchableOpacity key={a} style={[styles.chip, animal === a && styles.chipActive]} onPress={() => setAnimal(a)}>
                  <Text style={[styles.chipText, animal === a && styles.chipTextActive]}>{a}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Breed</Text>
            <TextInput style={styles.input} placeholder="e.g. Gir, Murrah, Sirohi" placeholderTextColor={COLORS.textFaint} value={breed} onChangeText={setBreed} />

            <View style={styles.row}>
              <View style={styles.halfWrap}>
                <Text style={styles.label}>Age (years)</Text>
                <TextInput style={styles.input} placeholder="e.g. 4" placeholderTextColor={COLORS.textFaint} keyboardType="numeric" value={age} onChangeText={setAge} />
              </View>
              <View style={styles.halfWrap}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput style={styles.input} placeholder="e.g. 320" placeholderTextColor={COLORS.textFaint} keyboardType="numeric" value={weight} onChangeText={setWeight} />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.halfWrap}>
                <Text style={styles.label}>Milk / day (L)</Text>
                <TextInput style={styles.input} placeholder="e.g. 10" placeholderTextColor={COLORS.textFaint} keyboardType="numeric" value={milk} onChangeText={setMilk} />
              </View>
              <View style={styles.halfWrap}>
                <Text style={styles.label}>Price (₹)</Text>
                <TextInput style={styles.input} placeholder="e.g. 65000" placeholderTextColor={COLORS.textFaint} keyboardType="numeric" value={lstPrice} onChangeText={setLstPrice} />
              </View>
            </View>
          </>
        )}

        {/* Common fields */}
        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Any extra details about quality, freshness, health certifications..."
          placeholderTextColor={COLORS.textFaint}
          value={desc} onChangeText={setDesc} multiline
        />

        {/* Photo upload placeholder */}
        <TouchableOpacity style={styles.photoBox}>
          <Text style={styles.photoEmoji}>📷</Text>
          <Text style={styles.photoTitle}>Add Photos / Videos</Text>
          <Text style={styles.photoSub}>Good visuals get 3× more responses</Text>
        </TouchableOpacity>

        {/* Location */}
        <TouchableOpacity style={styles.locationBtn}>
          <Text style={styles.locationText}>📍  Use My Current Location</Text>
        </TouchableOpacity>

        {/* Submit */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.88}>
          <Text style={styles.submitText}>Submit Listing  →</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 52, paddingBottom: 24, paddingHorizontal: 20,
  },
  headerTitle:{ fontSize: FONTS.xxl, fontWeight: '800', color: '#fff' },
  headerSub:  { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  body:       { padding: 20 },
  label: {
    fontSize: FONTS.xs, fontWeight: '700', color: COLORS.textMid,
    marginTop: 20, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.6,
  },
  typeRow: { flexDirection: 'row', gap: 12 },
  typeCard: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 18, alignItems: 'center', borderWidth: 2,
    borderColor: COLORS.border, ...SHADOW.sm,
  },
  typeCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaint },
  typeEmoji: { fontSize: 30, marginBottom: 8 },
  typeLabel: { fontSize: FONTS.md, fontWeight: '700', color: COLORS.textDark },
  typeLabelActive: { color: COLORS.primary },
  chipWrap:   { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full,
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
  },
  chipActive:     { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:       { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.textMid },
  chipTextActive: { color: '#fff' },
  row:        { flexDirection: 'row', gap: 12 },
  halfWrap:   { flex: 1 },
  input: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, fontSize: FONTS.md, color: COLORS.textDark,
    borderWidth: 1.5, borderColor: COLORS.border, ...SHADOW.sm,
  },
  textArea:   { height: 90, textAlignVertical: 'top' },
  gradeRow:   { flexDirection: 'row', gap: 10 },
  gradeBtn: {
    flex: 1, paddingVertical: 10, borderRadius: RADIUS.md,
    backgroundColor: COLORS.white, borderWidth: 1.5,
    borderColor: COLORS.border, alignItems: 'center',
  },
  gradeBtnActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  gradeBtnText:   { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textMid },
  gradeBtnTextActive: { color: COLORS.primary },
  switchRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 },
  switchSub:  { fontSize: FONTS.xs, color: COLORS.textFaint, marginTop: 2 },
  photoBox: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed',
    padding: 28, alignItems: 'center', marginTop: 20, ...SHADOW.sm,
  },
  photoEmoji: { fontSize: 32, marginBottom: 8 },
  photoTitle: { fontSize: FONTS.md, fontWeight: '700', color: COLORS.textMid },
  photoSub:   { fontSize: FONTS.xs, color: COLORS.textFaint, marginTop: 4 },
  locationBtn: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg,
    padding: 15, alignItems: 'center', marginTop: 14,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  locationText: { color: COLORS.primary, fontSize: FONTS.md, fontWeight: '700' },
  submitBtn: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.lg,
    paddingVertical: 17, alignItems: 'center', marginTop: 20, ...SHADOW.md,
  },
  submitText: { color: '#fff', fontSize: FONTS.lg, fontWeight: '800' },
});
