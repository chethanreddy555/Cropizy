import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Image, ActivityIndicator, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useListingActions } from '../../hooks/useListings';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const SECTIONS = [
  { key: 'crops', label: '🌾 Crops', categories: ['Wheat', 'Rice', 'Maize', 'Pulses', 'Oilseeds', 'Vegetables', 'Fruits', 'Spices', 'Cotton', 'Sugarcane', 'Other'] },
  { key: 'livestock', label: '🐄 Livestock', categories: ['Cattle', 'Buffalo', 'Goat', 'Sheep', 'Poultry', 'Fish', 'Milk', 'Eggs', 'Wool', 'Other'] },
  { key: 'organic', label: '🌿 Organic', categories: ['Organic Vegetables', 'Organic Fruits', 'Organic Grains', 'Herbal', 'Other'] },
  { key: 'vendor', label: '🏪 Vendor', categories: ['Seeds', 'Fertilizer', 'Pesticides', 'Tools', 'Equipment', 'Other'] },
];

const UNITS = ['kg', 'quintal', 'ton', 'litre', 'piece', 'dozen', 'bag', 'acre'];

export default function CreateListingScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { userProfile } = useAuth();
  const { create, isLoading } = useListingActions();

  const isEdit = !!route.params?.listingId;

  const [section, setSection] = useState('crops');
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [unit, setUnit] = useState('kg');
  const [availableQty, setAvailableQty] = useState('');
  const [minOrderQty, setMinOrderQty] = useState('1');
  const [images, setImages] = useState([]);
  const [showCatList, setShowCatList] = useState(false);
  const [showUnitList, setShowUnitList] = useState(false);
  const [error, setError] = useState('');

  const currentSection = SECTIONS.find(s => s.key === section);

  const pickImage = useCallback(async () => {
    if (images.length >= 4) { Alert.alert('Max 4 photos allowed'); return; }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true, selectionLimit: 4 - images.length,
      quality: 0.75,
    });
    if (!result.canceled) {
      setImages(prev => [...prev, ...result.assets.map(a => a.uri)].slice(0, 4));
    }
  }, [images]);

  const removeImage = useCallback((idx) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  }, []);

  const validate = useCallback(() => {
    if (!title.trim()) { setError('Enter a title for your listing'); return false; }
    if (!category) { setError('Select a category'); return false; }
    if (!pricePerUnit || isNaN(parseFloat(pricePerUnit))) { setError('Enter a valid price'); return false; }
    if (!availableQty || isNaN(parseFloat(availableQty))) { setError('Enter available quantity'); return false; }
    return true;
  }, [title, category, pricePerUnit, availableQty]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;
    setError('');
    try {
      await create({
        section,
        category,
        title: title.trim(),
        description: description.trim(),
        pricePerUnit: parseFloat(pricePerUnit),
        unit,
        availableQty: parseFloat(availableQty),
        minOrderQty: parseFloat(minOrderQty) || 1,
        state: userProfile?.state || '',
        district: userProfile?.district || '',
      }, images);
      Alert.alert('Success! 🎉', 'Your listing is now live.', [
        { text: 'View Listings', onPress: () => navigation.navigate('MyListings') },
        { text: 'Post Another', style: 'cancel', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setError(err.message || 'Failed to create listing. Try again.');
    }
  }, [validate, create, section, category, title, description, pricePerUnit, unit, availableQty, minOrderQty, images, userProfile, navigation]);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Listing' : 'New Listing'}</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Section chips */}
      <View style={styles.sectionRow}>
        {SECTIONS.map(s => (
          <TouchableOpacity
            key={s.key}
            style={[styles.sectionChip, section === s.key && styles.sectionChipActive]}
            onPress={() => { setSection(s.key); setCategory(''); }}
          >
            <Text style={[styles.sectionChipText, section === s.key && styles.sectionChipTextActive]}>
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        {/* Category */}
        <View style={styles.field}>
          <Text style={styles.label}>Category *</Text>
          <TouchableOpacity
            style={[styles.input, styles.pickerRow]}
            onPress={() => setShowCatList(v => !v)}
          >
            <Text style={category ? styles.pickerVal : styles.pickerPH}>{category || 'Select category'}</Text>
            <Ionicons name={showCatList ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.textLight} />
          </TouchableOpacity>
          {showCatList && (
            <View style={styles.dropdown}>
              <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled>
                {currentSection?.categories.map(cat => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.dropItem, category === cat && styles.dropItemActive]}
                    onPress={() => { setCategory(cat); setShowCatList(false); }}
                  >
                    <Text style={[styles.dropText, category === cat && styles.dropTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.label}>Listing Title *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Fresh Wheat Grade A - Ready for pickup"
            placeholderTextColor={COLORS.textFaint}
            maxLength={80}
          />
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Quality, harvest date, storage conditions, etc."
            placeholderTextColor={COLORS.textFaint}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Price + Unit */}
        <View style={styles.row}>
          <View style={[styles.field, { flex: 1.5, marginRight: 8 }]}>
            <Text style={styles.label}>Price (₹) *</Text>
            <View style={styles.priceRow}>
              <Text style={styles.rupee}>₹</Text>
              <TextInput
                style={styles.priceInput}
                value={pricePerUnit}
                onChangeText={setPricePerUnit}
                placeholder="0"
                placeholderTextColor={COLORS.textFaint}
                keyboardType="decimal-pad"
              />
            </View>
          </View>
          <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Per Unit *</Text>
            <TouchableOpacity
              style={[styles.input, styles.pickerRow]}
              onPress={() => setShowUnitList(v => !v)}
            >
              <Text style={styles.pickerVal}>{unit}</Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textLight} />
            </TouchableOpacity>
            {showUnitList && (
              <View style={[styles.dropdown, { zIndex: 999 }]}>
                <ScrollView style={{ maxHeight: 160 }} nestedScrollEnabled>
                  {UNITS.map(u => (
                    <TouchableOpacity
                      key={u}
                      style={[styles.dropItem, unit === u && styles.dropItemActive]}
                      onPress={() => { setUnit(u); setShowUnitList(false); }}
                    >
                      <Text style={[styles.dropText, unit === u && styles.dropTextActive]}>{u}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </View>

        {/* Qty */}
        <View style={styles.row}>
          <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Available Qty *</Text>
            <TextInput
              style={styles.input}
              value={availableQty}
              onChangeText={setAvailableQty}
              placeholder="0"
              placeholderTextColor={COLORS.textFaint}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Min Order Qty</Text>
            <TextInput
              style={styles.input}
              value={minOrderQty}
              onChangeText={setMinOrderQty}
              placeholder="1"
              placeholderTextColor={COLORS.textFaint}
              keyboardType="decimal-pad"
            />
          </View>
        </View>
      </View>

      {/* Photos */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Photos (up to 4)</Text>
        <View style={styles.photoRow}>
          {images.map((uri, i) => (
            <View key={i} style={styles.photoThumb}>
              <Image source={{ uri }} style={styles.thumbImg} />
              <TouchableOpacity style={styles.removePhoto} onPress={() => removeImage(i)}>
                <Ionicons name="close-circle" size={18} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          ))}
          {images.length < 4 && (
            <TouchableOpacity style={styles.addPhoto} onPress={pickImage}>
              <Ionicons name="camera-outline" size={24} color={COLORS.primary} />
              <Text style={styles.addPhotoText}>Add Photo</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity
        style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={isLoading}
        activeOpacity={0.88}
      >
        {isLoading
          ? <ActivityIndicator color="#fff" />
          : (
            <>
              <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>{isEdit ? 'Update Listing' : 'Publish Listing'}</Text>
            </>
          )
        }
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  sectionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  sectionChip: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.full,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
  },
  sectionChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sectionChipText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  sectionChipTextActive: { color: '#fff' },
  card: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginBottom: 12,
    borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm,
  },
  cardTitle: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 14 },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  pickerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pickerVal: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  pickerPH: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textFaint },
  dropdown: {
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, marginTop: 4, ...SHADOW.sm, overflow: 'hidden',
  },
  dropItem: { paddingHorizontal: 16, paddingVertical: 11 },
  dropItemActive: { backgroundColor: COLORS.primaryFaint },
  dropText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark },
  dropTextActive: { color: COLORS.primary, fontFamily: FONTS.medium },
  row: { flexDirection: 'row' },
  priceRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingLeft: 12, overflow: 'hidden',
  },
  rupee: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.primary, marginRight: 4 },
  priceInput: { flex: 1, paddingVertical: 12, paddingRight: 14, fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoThumb: { width: 76, height: 76, borderRadius: RADIUS.md, overflow: 'hidden' },
  thumbImg: { width: '100%', height: '100%' },
  removePhoto: { position: 'absolute', top: 2, right: 2 },
  addPhoto: {
    width: 76, height: 76, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  addPhotoText: { fontSize: 10, fontFamily: FONTS.medium, color: COLORS.primary },
  errorText: { color: COLORS.error, fontSize: 13, fontFamily: FONTS.regular, textAlign: 'center', marginHorizontal: 16, marginBottom: 8 },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.primary, marginHorizontal: 16, borderRadius: RADIUS.lg,
    paddingVertical: 16, marginTop: 4,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 16 },
});
