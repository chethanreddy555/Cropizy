import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, ActivityIndicator, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../context/UserContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { getInitials } from '../../utils/formatters';

const STATES = [
  'Andhra Pradesh', 'Bihar', 'Chhattisgarh', 'Gujarat', 'Haryana',
  'Karnataka', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Odisha', 'Jharkhand', 'Himachal Pradesh', 'Assam', 'Kerala',
];

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const { userProfile } = useAuth();
  const { updateProfile, uploadAvatar, isUploadingAvatar } = useUser();

  const [name, setName] = useState(userProfile?.name || '');
  const [district, setDistrict] = useState(userProfile?.district || '');
  const [state, setState] = useState(userProfile?.state || '');
  const [farmSize, setFarmSize] = useState(userProfile?.farmSize?.toString() || '');
  const [bio, setBio] = useState(userProfile?.bio || '');
  const [showStateList, setShowStateList] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handlePickAvatar = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Allow photo library access to change avatar.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!result.canceled) {
      try {
        await uploadAvatar(result.assets[0].uri);
      } catch (err) {
        Alert.alert('Upload failed', err.message);
      }
    }
  }, [uploadAvatar]);

  const handleSave = useCallback(async () => {
    if (!name.trim()) { setError('Name cannot be empty'); return; }
    setError('');
    setIsSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        district: district.trim(),
        state,
        farmSize: farmSize ? parseFloat(farmSize) : null,
        bio: bio.trim(),
      });
      navigation.goBack();
    } catch (err) {
      setError(err.message || 'Save failed. Try again.');
    } finally {
      setIsSaving(false);
    }
  }, [name, district, state, farmSize, bio, updateProfile, navigation]);

  const avatarUrl = userProfile?.avatarUrl;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity
          style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.saveBtnText}>Save</Text>}
        </TouchableOpacity>
      </View>

      {/* Avatar */}
      <TouchableOpacity style={styles.avatarWrapper} onPress={handlePickAvatar} disabled={isUploadingAvatar}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitials}>{getInitials(name || 'You')}</Text>
          </View>
        )}
        <View style={styles.avatarEdit}>
          {isUploadingAvatar ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="camera" size={14} color="#fff" />}
        </View>
      </TouchableOpacity>
      <Text style={styles.avatarHint}>Tap to change photo</Text>

      {/* Fields */}
      <View style={styles.card}>
        <View style={styles.field}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={COLORS.textFaint}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Mobile</Text>
          <View style={[styles.input, styles.readOnly]}>
            <Text style={styles.readOnlyText}>{userProfile?.phone || '—'}</Text>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>State *</Text>
          <TouchableOpacity
            style={[styles.input, styles.pickerRow]}
            onPress={() => setShowStateList(v => !v)}
          >
            <Text style={state ? styles.pickerValue : styles.pickerPlaceholder}>
              {state || 'Select state'}
            </Text>
            <Ionicons name={showStateList ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.textLight} />
          </TouchableOpacity>
          {showStateList && (
            <View style={styles.dropdown}>
              <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                {STATES.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.dropdownItem, state === s && styles.dropdownItemActive]}
                    onPress={() => { setState(s); setShowStateList(false); }}
                  >
                    <Text style={[styles.dropdownText, state === s && styles.dropdownTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>District</Text>
          <TextInput
            style={styles.input}
            value={district}
            onChangeText={setDistrict}
            placeholder="Your district"
            placeholderTextColor={COLORS.textFaint}
            autoCapitalize="words"
          />
        </View>

        {userProfile?.userType === 'farmer' && (
          <View style={styles.field}>
            <Text style={styles.label}>Farm Size (acres)</Text>
            <TextInput
              style={styles.input}
              value={farmSize}
              onChangeText={setFarmSize}
              placeholder="e.g. 5.5"
              placeholderTextColor={COLORS.textFaint}
              keyboardType="decimal-pad"
            />
          </View>
        )}

        <View style={styles.field}>
          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={bio}
            onChangeText={setBio}
            placeholder="Tell buyers/sellers about yourself..."
            placeholderTextColor={COLORS.textFaint}
            multiline
            numberOfLines={3}
          />
        </View>
      </View>

      {!!error && <Text style={styles.errorText}>{error}</Text>}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },
  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  saveBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.md },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 14 },
  avatarWrapper: { alignSelf: 'center', marginTop: 24, marginBottom: 4 },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  avatarPlaceholder: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarInitials: { color: '#fff', fontSize: 28, fontFamily: FONTS.bold },
  avatarEdit: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: COLORS.accent, borderRadius: 12,
    width: 26, height: 26, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.white,
  },
  avatarHint: { textAlign: 'center', fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular, marginBottom: 20 },
  card: {
    backgroundColor: COLORS.white, marginHorizontal: 16, borderRadius: RADIUS.lg,
    padding: 16, ...SHADOW.sm,
  },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  readOnly: { justifyContent: 'center' },
  readOnlyText: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textLight },
  pickerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pickerValue: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  pickerPlaceholder: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textFaint },
  dropdown: {
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, marginTop: 4, ...SHADOW.sm, overflow: 'hidden',
  },
  dropdownItem: { paddingHorizontal: 16, paddingVertical: 11 },
  dropdownItemActive: { backgroundColor: COLORS.primaryFaint },
  dropdownText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark },
  dropdownTextActive: { color: COLORS.primary, fontFamily: FONTS.medium },
  errorText: { color: COLORS.error, fontSize: 13, fontFamily: FONTS.regular, textAlign: 'center', marginTop: 12 },
});
