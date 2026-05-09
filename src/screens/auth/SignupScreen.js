import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const ROLES  = [
  { id: 'buyer',  label: 'Buyer',       emoji: '🛒', desc: 'I want to buy' },
  { id: 'seller', label: 'Seller',      emoji: '🌾', desc: 'I want to sell' },
  { id: 'both',   label: 'Buyer & Seller', emoji: '🔄', desc: 'Both' },
];
const STATES = ['Maharashtra','Gujarat','Punjab','Uttar Pradesh','Tamil Nadu','Karnataka','Rajasthan','Andhra Pradesh','Telangana','Other'];

export default function SignupScreen({ navigation }) {
  const [name, setName]       = useState('');
  const [role, setRole]       = useState('');
  const [state, setState]     = useState('');
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = () => {
    if (!name.trim() || !role || !state || !district.trim()) {
      Alert.alert('Missing Info', 'Please fill all fields to continue'); return;
    }
    setLoading(true);
    setTimeout(() => { setLoading(false); navigation.replace('MainApp'); }, 1000);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero header */}
      <View style={styles.hero}>
        <View style={styles.heroCircle} />
        <Text style={styles.heroTitle}>Almost there! 🎉</Text>
        <Text style={styles.heroSub}>Tell us a bit about yourself</Text>
      </View>

      <View style={styles.body}>
        {/* Name */}
        <Text style={styles.label}>Your Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Ravi Sharma"
          placeholderTextColor={COLORS.textFaint}
          value={name}
          onChangeText={setName}
        />

        {/* Role */}
        <Text style={styles.label}>I am a...</Text>
        <View style={styles.roleRow}>
          {ROLES.map((r) => {
            const active = role === r.id;
            return (
              <TouchableOpacity
                key={r.id}
                style={[styles.roleCard, active && styles.roleCardActive]}
                onPress={() => setRole(r.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.roleEmoji}>{r.emoji}</Text>
                <Text style={[styles.roleLabel, active && styles.roleLabelActive]}>{r.label}</Text>
                <Text style={[styles.roleDesc, active && styles.roleDescActive]}>{r.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* State */}
        <Text style={styles.label}>Your State</Text>
        <View style={styles.chipWrap}>
          {STATES.map((s) => {
            const active = state === s;
            return (
              <TouchableOpacity
                key={s}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setState(s)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{s}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* District */}
        <Text style={styles.label}>Your District</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Nashik"
          placeholderTextColor={COLORS.textFaint}
          value={district}
          onChangeText={setDistrict}
        />

        {/* CTA */}
        <TouchableOpacity
          style={[styles.btn, loading && styles.btnLoading]}
          onPress={handleSignup}
          disabled={loading}
          activeOpacity={0.88}
        >
          <Text style={styles.btnText}>
            {loading ? 'Setting up your account...' : 'Start Using Cropizy 🚀'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  hero: {
    backgroundColor: COLORS.primary, paddingTop: 60,
    paddingBottom: 36, paddingHorizontal: 24,
    overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute', top: -50, right: -50,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroTitle: { fontSize: FONTS.xxl, fontWeight: '800', color: '#fff', marginBottom: 6 },
  heroSub:   { fontSize: FONTS.md, color: 'rgba(255,255,255,0.7)' },
  body:      { padding: 20 },
  label: {
    fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textMid,
    marginTop: 20, marginBottom: 10,
    textTransform: 'uppercase', letterSpacing: 0.6,
  },
  input: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 15, fontSize: FONTS.md, color: COLORS.textDark,
    borderWidth: 1.5, borderColor: COLORS.border, ...SHADOW.sm,
  },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleCard: {
    flex: 1, backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg, padding: 14,
    alignItems: 'center', borderWidth: 2,
    borderColor: COLORS.border, ...SHADOW.sm,
  },
  roleCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaint },
  roleEmoji:      { fontSize: 24, marginBottom: 6 },
  roleLabel:      { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textDark },
  roleLabelActive:{ color: COLORS.primary },
  roleDesc:       { fontSize: 10, color: COLORS.textLight, marginTop: 2, textAlign: 'center' },
  roleDescActive: { color: COLORS.primaryMid },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: RADIUS.full, backgroundColor: COLORS.white,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:   { fontSize: FONTS.sm, color: COLORS.textMid, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  btn: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.lg,
    paddingVertical: 17, alignItems: 'center',
    marginTop: 28, ...SHADOW.md,
  },
  btnLoading: { backgroundColor: COLORS.accentMid },
  btnText:    { color: '#fff', fontSize: FONTS.lg, fontWeight: '800' },
});
