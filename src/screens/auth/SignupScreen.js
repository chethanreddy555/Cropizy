import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { getInitials } from '../../utils/formatters';

const ROLES = [
  { key: 'farmer', label: 'Farmer', icon: '🌾', desc: 'Sell crops, livestock & produce' },
  { key: 'buyer', label: 'Buyer', icon: '🛒', desc: 'Buy fresh produce directly' },
  { key: 'vendor', label: 'Vendor / Trader', icon: '🏪', desc: 'Bulk trading & supply' },
  { key: 'transporter', label: 'Transporter', icon: '🚛', desc: 'Offer transport services' },
  { key: 'veterinarian', label: 'Veterinarian', icon: '🐄', desc: 'Animal health services' },
];

const STATES = [
  'Andhra Pradesh', 'Bihar', 'Chhattisgarh', 'Gujarat', 'Haryana',
  'Karnataka', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Odisha', 'Jharkhand', 'Himachal Pradesh', 'Assam', 'Kerala',
];

export default function SignupScreen() {
  const { completeProfile, isLoading, user } = useAuth();

  const [step, setStep] = useState(1); // 1 = role, 2 = profile details
  const [selectedRole, setSelectedRole] = useState('');
  const [name, setName] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [farmSize, setFarmSize] = useState('');
  const [avatarUri, setAvatarUri] = useState(null);
  const [showStateList, setShowStateList] = useState(false);
  const [error, setError] = useState('');

  const pickAvatar = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.7,
    });
    if (!result.canceled) setAvatarUri(result.assets[0].uri);
  }, []);

  const handleNext = useCallback(() => {
    if (!selectedRole) { setError('Please select your role'); return; }
    setError('');
    setStep(2);
  }, [selectedRole]);

  const handleSubmit = useCallback(async () => {
    if (!name.trim()) { setError('Enter your full name'); return; }
    if (!state) { setError('Select your state'); return; }
    setError('');
    try {
      await completeProfile({
        name: name.trim(),
        userType: selectedRole,
        state,
        district: district.trim(),
        farmSize: farmSize ? parseFloat(farmSize) : null,
        avatarUri,
      });
      // RootNavigator automatically navigates to MainApp
    } catch (err) {
      setError(err.message || 'Failed to save profile. Try again.');
    }
  }, [name, state, district, farmSize, selectedRole, avatarUri, completeProfile]);

  if (step === 1) {
    return (
      <ScrollView style={styles.root} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerBox}>
          <Text style={styles.headerTitle}>Welcome to Cropizy 🌱</Text>
          <Text style={styles.headerSub}>Choose your role to get started</Text>
        </View>

        {ROLES.map(role => (
          <TouchableOpacity
            key={role.key}
            style={[styles.roleCard, selectedRole === role.key && styles.roleCardSelected]}
            onPress={() => { setSelectedRole(role.key); setError(''); }}
            activeOpacity={0.8}
          >
            <Text style={styles.roleIcon}>{role.icon}</Text>
            <View style={styles.roleInfo}>
              <Text style={[styles.roleLabel, selectedRole === role.key && styles.roleLabelSelected]}>
                {role.label}
              </Text>
              <Text style={styles.roleDesc}>{role.desc}</Text>
            </View>
            {selectedRole === role.key && (
              <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
            )}
          </TouchableOpacity>
        ))}

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity style={styles.primaryBtn} onPress={handleNext} activeOpacity={0.8}>
          <Text style={styles.primaryBtnText}>Continue</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 6 }} />
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.backRow} onPress={() => { setStep(1); setError(''); }}>
        <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Your Profile</Text>
      <Text style={styles.sectionSub}>Let farmers & buyers know who you are</Text>

      {/* Avatar */}
      <TouchableOpacity style={styles.avatarWrapper} onPress={pickAvatar} activeOpacity={0.8}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitials}>{getInitials(name || 'You')}</Text>
          </View>
        )}
        <View style={styles.avatarEdit}>
          <Ionicons name="camera" size={14} color="#fff" />
        </View>
      </TouchableOpacity>

      {/* Name */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Your full name"
          placeholderTextColor={COLORS.textFaint}
          value={name}
          onChangeText={t => { setName(t); setError(''); }}
          autoCapitalize="words"
        />
      </View>

      {/* Phone (read-only from Auth) */}
      {user?.phoneNumber && (
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Mobile</Text>
          <View style={[styles.input, styles.readOnly]}>
            <Text style={styles.readOnlyText}>{user.phoneNumber}</Text>
          </View>
        </View>
      )}

      {/* State picker */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>State *</Text>
        <TouchableOpacity
          style={[styles.input, styles.picker]}
          onPress={() => setShowStateList(v => !v)}
          activeOpacity={0.8}
        >
          <Text style={state ? styles.pickerValue : styles.pickerPlaceholder}>
            {state || 'Select state'}
          </Text>
          <Ionicons name={showStateList ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.textLight} />
        </TouchableOpacity>
        {showStateList && (
          <View style={styles.stateDropdown}>
            <ScrollView style={{ maxHeight: 220 }} nestedScrollEnabled>
              {STATES.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.stateOption, state === s && styles.stateOptionSelected]}
                  onPress={() => { setState(s); setShowStateList(false); }}
                >
                  <Text style={[styles.stateOptionText, state === s && styles.stateOptionTextSelected]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* District */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>District</Text>
        <TextInput
          style={styles.input}
          placeholder="Your district (optional)"
          placeholderTextColor={COLORS.textFaint}
          value={district}
          onChangeText={setDistrict}
          autoCapitalize="words"
        />
      </View>

      {/* Farm size (for farmers only) */}
      {(selectedRole === 'farmer') && (
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Farm Size (acres)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 5.5"
            placeholderTextColor={COLORS.textFaint}
            value={farmSize}
            onChangeText={setFarmSize}
            keyboardType="decimal-pad"
          />
        </View>
      )}

      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity
        style={[styles.primaryBtn, isLoading && styles.disabledBtn]}
        onPress={handleSubmit}
        disabled={isLoading}
        activeOpacity={0.8}
      >
        {isLoading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.primaryBtnText}>Create Profile</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerBox: { marginBottom: 24, marginTop: 16 },
  headerTitle: { fontSize: 24, fontFamily: FONTS.bold, color: COLORS.textDark },
  headerSub: { fontSize: 14, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 4 },
  roleCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 16, marginBottom: 12, borderWidth: 1.5, borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  roleCardSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaint },
  roleIcon: { fontSize: 28, marginRight: 14 },
  roleInfo: { flex: 1 },
  roleLabel: { fontSize: 16, fontFamily: FONTS.semiBold, color: COLORS.textDark },
  roleLabelSelected: { color: COLORS.primary },
  roleDesc: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 2 },
  sectionTitle: { fontSize: 22, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 4 },
  sectionSub: { fontSize: 13, color: COLORS.textLight, fontFamily: FONTS.regular, marginBottom: 24 },
  avatarWrapper: { alignSelf: 'center', marginBottom: 24 },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  avatarPlaceholder: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarInitials: { color: '#fff', fontSize: 28, fontFamily: FONTS.bold },
  avatarEdit: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: COLORS.accent, borderRadius: 12,
    width: 24, height: 24, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.white,
  },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark,
  },
  readOnly: { justifyContent: 'center', backgroundColor: COLORS.bg },
  readOnlyText: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textLight },
  picker: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 13,
  },
  pickerValue: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  pickerPlaceholder: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textFaint },
  stateDropdown: {
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, marginTop: 4, ...SHADOW.sm, overflow: 'hidden',
  },
  stateOption: { paddingHorizontal: 16, paddingVertical: 12 },
  stateOptionSelected: { backgroundColor: COLORS.primaryFaint },
  stateOptionText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark },
  stateOptionTextSelected: { color: COLORS.primary, fontFamily: FONTS.medium },
  backRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backText: { color: COLORS.primary, fontSize: 14, fontFamily: FONTS.medium, marginLeft: 6 },
  errorText: { color: COLORS.error, fontSize: 13, fontFamily: FONTS.regular, marginBottom: 12 },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: 16, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', marginTop: 8,
  },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontFamily: FONTS.bold },
});
