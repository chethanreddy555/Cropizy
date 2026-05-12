// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — AIDiseaseScanner (Firebase-wired)
//  Lets farmers scan crops with camera, saves results to Firestore
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, ActivityIndicator, Alert, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import {
  collection, query, where, orderBy, addDoc, onSnapshot,
  serverTimestamp, limit,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

// Placeholder AI analysis — in production, call a Cloud Function / Vision API
const DEMO_DISEASES = [
  { name: 'Powdery Mildew', confidence: 91, severity: 'Medium', affected: 'Wheat, Barley', treatment: 'Apply Propiconazole 25 EC @ 0.1% spray. Remove infected parts.', prevention: 'Use resistant varieties. Avoid excess nitrogen.' },
  { name: 'Late Blight', confidence: 87, severity: 'High', affected: 'Tomato, Potato', treatment: 'Apply Mancozeb 75 WP @ 2.5g/L. Remove infected tissue immediately.', prevention: 'Use certified seeds. Ensure good drainage.' },
  { name: 'Leaf Rust', confidence: 82, severity: 'Medium', affected: 'Wheat, Barley', treatment: 'Spray Tebuconazole 25 EC @ 1ml/L. Repeat after 14 days if needed.', prevention: 'Grow resistant varieties. Early sowing.' },
  { name: 'Blast', confidence: 78, severity: 'High', affected: 'Rice, Wheat', treatment: 'Apply Tricyclazole 75 WP @ 0.6g/L. Multiple sprays needed.', prevention: 'Avoid excessive nitrogen. Use blast-resistant varieties.' },
  { name: 'Healthy Crop', confidence: 96, severity: 'None', affected: '—', treatment: 'No treatment needed.', prevention: 'Maintain regular monitoring.' },
];

const severityColor = { None: '#16a34a', Low: '#84cc16', Medium: '#f59e0b', High: '#ef4444', Critical: '#7f1d1d' };

export default function AIDiseaseScanner() {
  const navigation        = useNavigation();
  const { user, userProfile } = useAuth();
  const [scanning, setScanning]       = useState(false);
  const [scannedImage, setScannedImage] = useState(null);
  const [result, setResult]           = useState(null);
  const [history, setHistory]         = useState([]);
  const [tab, setTab]                 = useState('scan');
  const [saving, setSaving]           = useState(false);

  // Subscribe to user's scan history
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'diseaseScans'),
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsub = onSnapshot(q, snap => {
      setHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});
    return unsub;
  }, [user]);

  const pickImage = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera roll access is required to scan crops.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      analyzeImage(res.assets[0].uri);
    }
  }, []);

  const takePhoto = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera access is required to scan crops.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!res.canceled && res.assets[0]) {
      analyzeImage(res.assets[0].uri);
    }
  }, []);

  const analyzeImage = async (uri) => {
    setScannedImage(uri);
    setScanning(true);
    setResult(null);

    // Simulate AI analysis delay (replace with real Cloud Function call)
    await new Promise(r => setTimeout(r, 2500));

    // Pick a random demo result (in production: call Cloud Function)
    const demo = DEMO_DISEASES[Math.floor(Math.random() * DEMO_DISEASES.length)];
    setResult(demo);
    setScanning(false);
  };

  const saveResult = useCallback(async () => {
    if (!result || !scannedImage || !user) return;
    setSaving(true);
    try {
      // Upload image to Storage
      const response  = await fetch(scannedImage);
      const blob      = await response.blob();
      const storageRef = ref(storage, `diseaseScans/${user.uid}/${Date.now()}.jpg`);
      await uploadBytes(storageRef, blob);
      const imageUrl = await getDownloadURL(storageRef);

      // Save to Firestore
      await addDoc(collection(db, 'diseaseScans'), {
        farmerId:    user.uid,
        farmerName:  userProfile?.name || '',
        imageUrl,
        disease:     result.name,
        confidence:  result.confidence,
        severity:    result.severity,
        treatment:   result.treatment,
        prevention:  result.prevention,
        cropName:    result.affected,
        createdAt:   serverTimestamp(),
      });

      Alert.alert('Saved! 📋', 'Scan result saved to your history.');
      setTab('history');
    } catch (err) {
      Alert.alert('Save failed', err.message);
    } finally {
      setSaving(false);
    }
  }, [result, scannedImage, user, userProfile]);

  const reset = () => {
    setScannedImage(null);
    setResult(null);
    setScanning(false);
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#14532D', '#166534', '#16A34A']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>🤖 AI Disease Scanner</Text>
          <Text style={styles.headerSub}>Detect crop diseases instantly</Text>
        </View>
        <View style={styles.aiBadge}><Text style={styles.aiBadgeText}>AI</Text></View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {[{ key: 'scan', label: '🔬 Scan' }, { key: 'history', label: `📋 History (${history.length})` }].map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'scan' ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
          {/* Scan Area */}
          <View style={styles.scanBox}>
            {scannedImage ? (
              <Image source={{ uri: scannedImage }} style={styles.scannedImg} resizeMode="cover" />
            ) : (
              <View style={styles.scanPlaceholder}>
                <Ionicons name="leaf-outline" size={64} color={COLORS.primary} style={{ opacity: 0.4 }} />
                <Text style={styles.scanPlaceholderText}>Take or upload a photo of your crop</Text>
              </View>
            )}

            {scanning && (
              <View style={styles.scanningOverlay}>
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.scanningText}>Analyzing with AI...</Text>
              </View>
            )}
          </View>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cameraBtn} onPress={takePhoto} disabled={scanning}>
              <Ionicons name="camera" size={20} color="#fff" />
              <Text style={styles.cameraBtnText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.galleryBtn} onPress={pickImage} disabled={scanning}>
              <Ionicons name="image-outline" size={20} color={COLORS.primary} />
              <Text style={styles.galleryBtnText}>Upload Photo</Text>
            </TouchableOpacity>
          </View>

          {/* Result */}
          {result && !scanning && (
            <View style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultDisease}>{result.name}</Text>
                  <Text style={styles.resultAffects}>Affects: {result.affected}</Text>
                </View>
                <View style={[styles.severityBadge, { backgroundColor: (severityColor[result.severity] || '#888') + '20' }]}>
                  <Text style={[styles.severityText, { color: severityColor[result.severity] || '#888' }]}>
                    {result.severity}
                  </Text>
                </View>
              </View>

              <View style={styles.confidenceRow}>
                <Text style={styles.confidenceLabel}>Confidence</Text>
                <View style={styles.confidenceBar}>
                  <View style={[styles.confidenceFill, { width: `${result.confidence}%` }]} />
                </View>
                <Text style={styles.confidencePct}>{result.confidence}%</Text>
              </View>

              <View style={styles.treatmentBox}>
                <Text style={styles.treatmentTitle}>💊 Treatment</Text>
                <Text style={styles.treatmentText}>{result.treatment}</Text>
              </View>

              <View style={styles.prevBox}>
                <Text style={styles.prevTitle}>🛡️ Prevention</Text>
                <Text style={styles.prevText}>{result.prevention}</Text>
              </View>

              <View style={styles.resultActions}>
                <TouchableOpacity style={styles.resetBtn} onPress={reset}>
                  <Text style={styles.resetBtnText}>Scan Again</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                  onPress={saveResult}
                  disabled={saving}
                >
                  {saving
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.saveBtnText}>Save Result</Text>}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Info box */}
          {!scannedImage && !scanning && (
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>How to get best results</Text>
              {['Take photo in good natural light', 'Focus on the affected leaf or plant part', 'Avoid blurry or dark images', 'Scan multiple leaves if unsure'].map((tip, i) => (
                <Text key={i} style={styles.infoTip}>• {tip}</Text>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        <FlatList
          data={history}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🔬</Text>
              <Text style={styles.emptyTitle}>No scans yet</Text>
              <Text style={styles.emptyText}>Scan your crops and save results to build your disease history.</Text>
              <TouchableOpacity style={styles.switchBtn} onPress={() => setTab('scan')}>
                <Text style={styles.switchBtnText}>Start Scanning →</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.histCard}>
              {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={styles.histImg} />
              )}
              <View style={styles.histInfo}>
                <View style={styles.histHeader}>
                  <Text style={styles.histDisease}>{item.disease}</Text>
                  <View style={[styles.histSeverity, { backgroundColor: (severityColor[item.severity] || '#888') + '20' }]}>
                    <Text style={[styles.histSeverityText, { color: severityColor[item.severity] || '#888' }]}>
                      {item.severity}
                    </Text>
                  </View>
                </View>
                <Text style={styles.histCrop}>{item.cropName}</Text>
                <Text style={styles.histDate}>
                  {item.createdAt?.toDate?.()?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) || ''}
                  {' · '}{item.confidence}% confidence
                </Text>
              </View>
            </View>
          )}
        />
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
  aiBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  aiBadgeText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 11 },
  tabRow: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  scanBox: { margin: 16, height: 220, borderRadius: RADIUS.xl, overflow: 'hidden', backgroundColor: COLORS.white, borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  scannedImg: { width: '100%', height: '100%' },
  scanPlaceholder: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  scanPlaceholderText: { fontSize: 14, color: COLORS.textFaint, fontFamily: FONTS.regular, textAlign: 'center' },
  scanningOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', gap: 12 },
  scanningText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  btnRow: { flexDirection: 'row', marginHorizontal: 16, gap: 12, marginBottom: 16 },
  cameraBtn: { flex: 1, backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  cameraBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  galleryBtn: { flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderColor: COLORS.primary },
  galleryBtnText: { color: COLORS.primary, fontFamily: FONTS.bold, fontSize: 14 },
  resultCard: { backgroundColor: COLORS.white, marginHorizontal: 16, borderRadius: RADIUS.xl, padding: 18, ...SHADOW.md, marginBottom: 16 },
  resultHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  resultDisease: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.textDark },
  resultAffects: { fontSize: 13, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 2 },
  severityBadge: { borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5 },
  severityText: { fontSize: 12, fontFamily: FONTS.bold },
  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  confidenceLabel: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.medium, width: 72 },
  confidenceBar: { flex: 1, height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden' },
  confidenceFill: { height: 8, backgroundColor: COLORS.primary, borderRadius: 4 },
  confidencePct: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.primary, width: 36, textAlign: 'right' },
  treatmentBox: { backgroundColor: '#fef3c7', borderRadius: RADIUS.md, padding: 14, marginBottom: 10, borderLeftWidth: 3, borderLeftColor: '#f59e0b' },
  treatmentTitle: { fontSize: 13, fontFamily: FONTS.bold, color: '#92400e', marginBottom: 6 },
  treatmentText: { fontSize: 13, color: '#78350f', fontFamily: FONTS.regular, lineHeight: 20 },
  prevBox: { backgroundColor: '#f0fdf4', borderRadius: RADIUS.md, padding: 14, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: '#16a34a' },
  prevTitle: { fontSize: 13, fontFamily: FONTS.bold, color: '#14532d', marginBottom: 6 },
  prevText: { fontSize: 13, color: '#166534', fontFamily: FONTS.regular, lineHeight: 20 },
  resultActions: { flexDirection: 'row', gap: 12 },
  resetBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  resetBtnText: { fontFamily: FONTS.medium, color: COLORS.textMid, fontSize: 14 },
  saveBtn: { flex: 2, paddingVertical: 12, borderRadius: RADIUS.lg, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
  infoBox: { backgroundColor: COLORS.white, marginHorizontal: 16, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  infoTitle: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 10 },
  infoTip: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, marginBottom: 6 },
  histCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, overflow: 'hidden', flexDirection: 'row', ...SHADOW.sm },
  histImg: { width: 76, height: 76 },
  histInfo: { flex: 1, padding: 12 },
  histHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  histDisease: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark, flex: 1 },
  histSeverity: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3 },
  histSeverityText: { fontSize: 10, fontFamily: FONTS.bold },
  histCrop: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular, marginBottom: 4 },
  histDate: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular },
  emptyBox: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 24 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.textLight, fontFamily: FONTS.regular, textAlign: 'center', marginBottom: 20 },
  switchBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingHorizontal: 24, paddingVertical: 12 },
  switchBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 14 },
});
